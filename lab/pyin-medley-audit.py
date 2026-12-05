#!/usr/bin/env python3
"""Compare librosa pYIN f0 against MedleyDB MELODY1/2 continuous f0."""
import csv, json, math, sys
import numpy as np
import librosa
from pathlib import Path

audio_path, annotation_path = sys.argv[1:3]
y, sr = librosa.load(audio_path, sr=16000, mono=True)
f0, voiced_flag, voiced_prob = librosa.pyin(
    y, fmin=librosa.note_to_hz('A1'), fmax=librosa.note_to_hz('C7'),
    sr=sr, frame_length=2048, hop_length=256, fill_na=np.nan
)
times = librosa.times_like(f0, sr=sr, hop_length=256)
reference=[]
with open(annotation_path, newline='') as f:
    for row in csv.reader(f):
        if len(row)<2: continue
        try: t,hz=float(row[0]),float(row[1])
        except ValueError: continue
        if math.isfinite(t) and math.isfinite(hz) and hz>0:
            reference.append((t,hz))
if not reference:
    print(json.dumps({"status":"NO_VOICED_REFERENCE","audioSeconds":round(len(y)/sr,3),"pyinVoicedFrames":int(np.isfinite(f0).sum())}))
    raise SystemExit(0)
rt=np.array([x[0] for x in reference]); rhz=np.array([x[1] for x in reference])
valid=[]
for t,p in zip(times,f0):
    if not np.isfinite(p): continue
    idx=int(np.argmin(np.abs(rt-t)))
    if abs(rt[idx]-t)>0.035: continue
    ref=rhz[idx]
    cents=1200*math.log2(float(p)/ref)
    valid.append((float(t),float(p),float(ref),cents))
if not valid:
    print(json.dumps({"status":"NO_ALIGNED_VOICED_FRAMES","audioSeconds":len(y)/sr,"pyinVoicedFrames":int(np.isfinite(f0).sum()),"referenceVoicedFrames":len(reference)}))
    raise SystemExit(0)
c=np.array([x[3] for x in valid])
# Fold octave errors to the nearest pitch class for a diagnostic secondary metric.
# This does not turn a wrong-register pitch into a correct melody note.
octave_folded=((c+600.0)%1200.0)-600.0
result={
 "status":"SCORED","audio":Path(audio_path).name,"annotation":Path(annotation_path).name,
 "audioSeconds":round(len(y)/sr,3),"referenceVoicedFrames":len(reference),
 "pyinVoicedFrames":int(np.isfinite(f0).sum()),"alignedComparisons":len(valid),
 "matchedReferenceSampleRatio":round(len(valid)/max(1,sum(1 for t,_ in reference if t<=len(y)/sr)),4),
 "within50cents":int(np.sum(np.abs(c)<=50)),
 "within100cents":int(np.sum(np.abs(c)<=100)),
 "octaveFoldedWithin50cents":int(np.sum(np.abs(octave_folded)<=50)),
 "octaveFoldedWithin100cents":int(np.sum(np.abs(octave_folded)<=100)),
 "octaveFoldedSemitoneRate":round(float(np.mean(np.abs(octave_folded)<=100)),4),
 "medianAbsoluteOctaveFoldedCents":round(float(np.median(np.abs(octave_folded))),1),
 "withinSemitoneRate":round(float(np.mean(np.abs(c)<=100)),4),
 "medianAbsoluteCents":round(float(np.median(np.abs(c))),1),
 "medianSignedCents":round(float(np.median(c)),1),
 "sampleErrorsCents":[round(float(x),1) for x in c[::max(1,len(c)//20)]]
}
print(json.dumps(result,indent=2))
