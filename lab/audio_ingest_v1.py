"""LIFTED experimental audio intake and shared Demucs job core.
No network requests or permanent source copies. No calibrated melody verdict.
"""
from contextlib import contextmanager
from pathlib import Path
import hashlib
import json
import subprocess
import tempfile
import wave
import numpy as np

VERSION = "audio-ingest-v1"
MAX_BYTES = 100 * 1024 * 1024
MAX_SECONDS = 900
STEMS = ("drums", "bass", "other", "vocals")

def decode(path, rate=44100, channels=2):
    path = Path(path).resolve(strict=True)
    if not path.is_file() or not 0 < path.stat().st_size <= MAX_BYTES:
        raise ValueError("input must be a nonempty local file of at most 100 MiB")
    if (rate, channels) not in ((44100, 2), (22050, 1)):
        raise ValueError("unsupported intake configuration")
    # Limit decoded output as well as compressed bytes; do not silently truncate.
    command = ["ffmpeg", "-nostdin", "-v", "error", "-xerror",
               "-protocol_whitelist", "file,pipe", "-i", str(path),
               "-map", "0:a:0", "-vn", "-sn", "-dn", "-ac", str(channels),
               "-ar", str(rate), "-t", str(MAX_SECONDS + 1),
               "-f", "f32le", "-c:a", "pcm_f32le", "pipe:1"]
    result = subprocess.run(command, capture_output=True, timeout=180)
    if result.returncode or not result.stdout or len(result.stdout) % (4 * channels):
        raise ValueError("audio decoding failed or no audio stream")
    pcm = np.frombuffer(result.stdout, dtype="<f4").reshape(-1, channels)
    if len(pcm) > rate * MAX_SECONDS or not np.isfinite(pcm).all():
        raise ValueError("invalid samples or decoded audio exceeds 15 minutes")
    return pcm

def dominant_events(pcm):
    """Frozen exploratory spectral estimator; not validated melodic transcription."""
    x = np.asarray(pcm).reshape(-1)
    n, hop, sr = 4096, 1024, 22050
    if len(x) < n or not np.isfinite(x).all():
        return []
    window = np.hanning(n)
    pitches = np.arange(45, 89)
    fundamental = np.rint(440 * 2 ** ((pitches - 69)/12) * n / sr).astype(int)
    harmonics = fundamental[:,None] * np.arange(1, 6)[None,:]
    weights = 1.0 / np.arange(1,6)
    peak = float(np.max(np.abs(x)))
    if peak == 0:
        return []
    # Explicit fixed relative RMS gate to avoid silent-frame phantom notes.
    gate = peak * 0.001
    frames = []
    for start in range(0, len(x)-n+1, hop):
        chunk = x[start:start+n].astype(np.float64)
        if np.sqrt(np.mean(chunk * chunk)) <= gate:
            frames.append(None)
        else:
            spec = np.abs(np.fft.rfft(chunk * window))
            scores = (spec[harmonics] * weights).sum(axis=1)
            frames.append(int(pitches[np.argmax(scores)]))
    events = []
    i = 0
    while i < len(frames):
        j = i+1
        while j < len(frames) and frames[j] == frames[i]:
            j += 1
        if frames[i] is not None and j-i >= 3:
            events.append({"pitch": frames[i], "start_frame": i,
                           "frame_count": j-i})
        i = j
    return events

def inspect_file(path):
    pcm = decode(path, 22050, 1)
    events = dominant_events(pcm)
    return {
        "version": VERSION, "sample_rate": 22050,
        "samples": len(pcm), "seconds": len(pcm)/22050,
        "pcm_sha256": hashlib.sha256(pcm.tobytes()).hexdigest(),
        "event_count": len(events),
        "event_sha256": hashlib.sha256(json.dumps(events, separators=(",", ":")).encode()).hexdigest(),
        "rms": float(np.sqrt(np.mean(pcm.astype(np.float64)**2))),
    }

@contextmanager
def separation_job(path, model=None):
    """Yield four verified PCM WAV paths + diagnostic in an ephemeral job.
    The caller may stream previews/downloads while the context is open.
    Job directory vanishes on normal exit and Python exception; persistent
    service-level expiry, process-kill recovery and auth remain deployment work.
    """
    with tempfile.TemporaryDirectory(prefix="lifted-stems-") as work:
        root = Path(work)
        pcm = decode(path)
        import torch
        from demucs.pretrained import get_model
        from demucs.apply import apply_model
        torch.set_num_threads(2)
        model = model if model is not None else get_model("htdemucs")
        model.eval()
        if tuple(model.sources) != STEMS or model.samplerate != 44100 or model.audio_channels != 2:
            raise ValueError("unexpected model contract")
        mix = torch.from_numpy(pcm.copy().T)
        ref = mix.mean(0)
        mean, scale = ref.mean(), ref.std()
        if not torch.isfinite(scale) or scale <= 1e-8:
            # Stereo anti-phase or silence: reject instead of dividing by zero.
            raise ValueError("no usable mono reference energy for Demucs normalization")
        with torch.inference_mode():
            out = apply_model(model, ((mix-mean)/scale)[None], device="cpu",
                              shifts=0, split=True, overlap=.25, progress=False)[0]
            out = (out * scale + mean).cpu().numpy()
        if out.shape != (4, 2, len(pcm)) or not np.isfinite(out).all():
            raise ValueError("model output shape or samples invalid")
        peak = float(np.max(np.abs(out)))
        gain = min(1., .999 / peak) if peak > 0 else 1.
        paths, diagnostics = {}, {}
        for stem, data in zip(STEMS, out):
            dest = root / (stem + ".wav")
            # Common gain retains relative stem levels; no per-stem normalization.
            samples = np.rint(data.T * gain * 32767).astype("<i2")
            with wave.open(str(dest), "wb") as f:
                f.setnchannels(2); f.setsampwidth(2); f.setframerate(44100)
                f.writeframes(samples.tobytes())
            with wave.open(str(dest), "rb") as f:
                assert (f.getnchannels(), f.getsampwidth(), f.getframerate(), f.getnframes()) == (2, 2, 44100, len(pcm))
                assert f.readframes(len(pcm)) == samples.tobytes()
            paths[stem] = dest
            diagnostics[stem] = {"frames": len(pcm), "bytes": dest.stat().st_size,
                                 "rms": float(np.sqrt(np.mean(data.astype(np.float64)**2)))}
        reconstruction = out.sum(axis=0).T
        error = float(np.sqrt(np.mean((reconstruction-pcm).astype(np.float64)**2)))
        yield paths, {"version":VERSION,"seconds":len(pcm)/44100, "gain":gain,
                      "reconstruction_rms_error":error,"stems":diagnostics}
