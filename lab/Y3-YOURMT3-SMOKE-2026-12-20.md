# Y3 — YourMT3+ local CPU smoke test, 20 December 2026 JST

Research-only. Original synthetic signals, not a singing-voice dataset; no commercial release or calibrated detector.

## Reproduction
- Source: https://huggingface.co/spaces/mimbres/YourMT3-cpu at bd69fbac7da881df0dfb67d8f4068a3d473df347 (clone with LFS skip smudge).
- Official checkpoint: https://huggingface.co/mimbres/YourMT3/tree/e45ebd70398682d54b7bb1901a5216e18f3b1824 ; file logs/2024/mc13_256_g4_all_v7_mt3f_sqr_rms_moe_wf4_n8k2_silu_rope_rp_b36_nops/checkpoints/last.ckpt, 561544628 bytes. SHA256 ae38e415c79efd5592dcb9b658cdb99ddb11d4c4e1eaa364cab04a052473fc25 checked against HF API LFS metadata; actual sha256sum -c OK. Put checkpoint in corresponding upstream/amt/logs directory before running.
- Python 3.12.16, CPU only, PyTorch/torchaudio 2.5.1+cpu, four torch threads maximum. Dependency freeze below, pip check no broken requirements. Actual upstream Space is Apache-2.0 labelled and relevant Python headers say Apache-2.0; separate GitHub root GPL-3.0 label remains a provenance/PRO clearance issue. No full rights/SBOM certification.
- Local inference executed with HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 WANDB_MODE=disabled. Upstream helper uses torch.load with pickle and strict=False; exact state-key audit not done, use only trusted checksum-pinned upstream in isolated LAB. No public audio or models uploaded.
- Four generated 4-second signals. Synthetic lead is formant-weighted harmonic synthesis, not real human singing. Same six-note lead in lead and mix. Reference starts 0.15,0.75,1.35,1.95,2.55,3.15 seconds; pitches 60,64,62,67,65,69. Bass reference 43,48,45,47. Voice program 100 vs chorus 101 confirmed in actual upstream config vocabulary; exported program 64 means soprano saxophone.
- Prior frozen framework v1 not modified. Exact exploratory baseline A loaded from research/local-idyom-five lab/audio_ingest_v1.py blob e941915c6472b473157a81ae9ccab8240c471537; note start_frame*1024/22050 used unchanged, frame-start bias is meaningful. No Demucs run; isolated generated lead is an oracle diagnostic only, not method B.

## Baseline actual outputs
lead: (60,0), (72,.1393), (64,.6037), (74,1.2539), (67,1.8112), (65,2.4149), (69,3.0186); .228s.
mix: (72,.1393), (64,.6502), (48,.9288), (74,1.3468), (45,1.9505), (67,2.1362), (45,2.322), (65,2.5078), (47,2.9257), (69,3.1579), (47,3.5294); .160s.
instrument_only: (45,0), (48,.8359), (45,1.904), (47,2.8793); .102s. silence: no notes, .107s.
Model emitted no lead/chorus program notes, two pitch-correct but wrong-program notes on each positive clip, none on controls. Synthetic timbre confound means no rank or superiority judgement about genuine singing; no user-supplied commercial song use. Speed not representative of full song or Mac. Next genuine rights-cleared singing reference, same mixture across actual A/B/C, actual B Demucs vocal stem, onset and pitch P/R/F1 with independent annotations; no threshold change.

## Exact test source and runtime dependency freeze / output
```text
import os, sys, pathlib, time, json, wave, hashlib
os.environ['WANDB_MODE']='disabled'
os.environ['HF_HUB_DISABLE_TELEMETRY']='1'
root=pathlib.Path(__file__).parent/'upstream'
os.chdir(root)
sys.path.insert(0,str(root/'amt/src'));sys.path.insert(0,str(root))
import numpy as np
import torch, mido
from model_helper import load_model_checkpoint, transcribe
torch.set_num_threads(min(4,os.cpu_count() or 1));torch.set_num_interop_threads(1)
ck='mc13_256_g4_all_v7_mt3f_sqr_rms_moe_wf4_n8k2_silu_rope_rp_b36_nops@last.ckpt'
args=[ck,'-p','2024','-tk','mc13_full_plus_256','-dec','multi-t5','-nl','26','-enc','perceiver-tf','-sqr','1','-ff','moe','-wf','4','-nmoe','8','-kmoe','2','-act','silu','-epe','rope','-rp','1','-ac','spec','-hop','300','-atc','1','-pr','32']
start=time.monotonic(); model=load_model_checkpoint(args=args);print('MODEL_LOADED',time.monotonic()-start,flush=True)
sr=16000; total=4; melody=[60,64,62,67,65,69]; starts=[.15,.75,1.35,1.95,2.55,3.15]; voice=np.zeros(sr*total); backing=np.zeros_like(voice)
for p,on in zip(melody,starts):
 t=np.arange(int(sr*.48))/sr; f=440*2**((p-69)/12); env=np.minimum(1,t/.03)*np.minimum(1,(len(t)/sr-t)/.05); v=np.zeros_like(t)
 for k in range(1, int(7500/f)+1):
  a=(.25+np.exp(-((k*f-700)/220)**2)+.7*np.exp(-((k*f-1200)/260)**2))/k
  v+=a*np.sin(2*np.pi*k*f*t)
 v*=env; v/=max(abs(v)); idx=int(on*sr); voice[idx:idx+len(v)]+=.28*v
for p,on in zip([43,48,45,47],[0,1,2,3]):
 t=np.arange(sr)/sr; f=440*2**((p-69)/12); backing[int(on*sr):int(on*sr)+sr]=.35*np.sin(2*np.pi*f*t)*np.exp(-t*2)
for name,data in [('lead',voice),('mix',voice+backing),('instrument_only',backing),('silence',np.zeros_like(voice))]:
 path=root/(name+'.wav')
 with wave.open(str(path),'wb') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((data*32767).astype('<i2').tobytes())
 start=time.monotonic()
 with torch.inference_mode(): midi=transcribe(model,{'filepath':str(path),'track_name':name})
 mid=mido.MidiFile(midi); programs={}; notes=[]; t=0
 for msg in mid:
  t+=msg.time
  if msg.type=='program_change': programs[msg.channel]=msg.program
  if msg.type=='note_on' and msg.velocity>0:notes.append({'p':msg.note,'t':round(t,4),'program':programs.get(msg.channel,0),'channel':msg.channel})
 print('RESULT',json.dumps({'case':name,'runtime_s':round(time.monotonic()-start,3),'notes':notes}),flush=True)

---LOCK---
aiohappyeyeballs==2.7.1
aiohttp==3.14.5
aiosignal==1.4.0
attrs==26.1.0
audioread==3.1.0
certifi==2026.11.20
cffi==2.1.1
charset-normalizer==3.5.3
click==8.5.1
cloudpickle==3.1.3
contourpy==1.3.3
cycler==0.12.1
decorator==5.3.2
Deprecated==1.2.14
docker-pycreds==0.4.0
einops==0.8.0
filelock==4.6.1
fonttools==4.69.1
frozenlist==1.8.0
fsspec==2025.12.0
future==1.0.0
gitdb==4.0.12
GitPython==3.2.1
hf-xet==1.8.2
huggingface_hub==0.36.2
idna==3.22
Jinja2==3.1.6
joblib==1.6.0
kiwisolver==1.5.1
lazy-loader==0.6
librosa==0.10.2.post1
lightning==2.4.0
lightning-utilities==0.15.3
llvmlite==0.50.0
MarkupSafe==3.0.3
matplotlib==3.9.2
mido==1.3.3
mir_eval==0.7
mpmath==1.3.0
msgpack==1.2.4
multidict==7.3.0
narwhals==2.31.0
networkx==3.7
numba==0.68.1
numpy==1.26.4
packaging==24.2
pillow==13.0.0
platformdirs==4.16.0
pooch==1.9.0
propcache==0.5.4
protobuf==5.29.6
psutil==7.2.2
pycparser==3.12
pyparsing==3.3.4
python-dateutil==4.0.0
pytorch-lightning==2.6.6
PyYAML==6.0.5
regex==2026.12.19
requests==2.34.2
safetensors==0.8.0
scikit-learn==1.10.0
scipy==1.14.1
sentry-sdk==3.1.0
setproctitle==1.3.8
setuptools==78.1.0
six==1.17.0
smart-open==7.0.4
smmap==5.0.3
soundfile==0.14.0
soxr==1.2.0
sympy==1.13.1
threadpoolctl==3.8.0
tokenizers==0.19.1
torch==2.5.1+cpu
torchaudio==2.5.1+cpu
torchmetrics==1.9.0
tqdm==4.70.2
transformers==4.43.3
typing_extensions==4.16.0
tzdata==2026.6
urllib3==2.8.1
wandb==0.17.9
wrapt==1.17.3
yarl==1.25.1

---RESULTS---
MODEL_LOADED 5.2418955280001
RESULT {"case": "lead", "runtime_s": 3.569, "notes": [{"p": 65, "t": 2.5104, "program": 64, "channel": 0}, {"p": 69, "t": 3.1104, "program": 64, "channel": 0}]}
RESULT {"case": "mix", "runtime_s": 2.603, "notes": [{"p": 65, "t": 2.5104, "program": 64, "channel": 0}, {"p": 69, "t": 3.1104, "program": 64, "channel": 0}]}
RESULT {"case": "instrument_only", "runtime_s": 1.817, "notes": []}
RESULT {"case": "silence", "runtime_s": 2.203, "notes": []}

```
