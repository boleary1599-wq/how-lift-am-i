# Y3b — annotated human vocal transcription pilot, 20 December 2026 JST

## Scope and attribution
One real human vocal track (vocadito_1, 33.2122449 s), two original musician annotations (59 and 64 events). Bittner, R., Pasalo, K., Bosch, J. J., Meseguer Brocal, G., & Rubinstein, D. (2021), vocadito, Zenodo DOI 10.5281/zenodo.5578807, CC BY 4.0: https://zenodo.org/records/5578807 and https://archives.ismir.net/ismir2021/latebreaking/000044.pdf . Full archive download returned HTTP 403 for four URL variants. Used the public mirdata test fixture at commit 956cc12f6b9530ab5c9fd9a9af74bc6ad8813eac, https://github.com/mir-dataset-loaders/mirdata/tree/956cc12f6b9530ab5c9fd9a9af74bc6ad8813eac/tests/resources/mir_datasets/vocadito ; three downloaded file Git blob IDs independently rehashed and matched upstream tree (audio d70a38119e550afd08544800f7b45e57eb90d8ec; A1 4e309e1ac742171f638ecad18c93779f2008386e; A2 348173c42e704ea966f9315662646131477166b4). No original archive checksum verification possible. Source fixture only, no audio or note sequences committed. Added original fixed synthetic bass/plucked chord/noise accompaniment at equal RMS, one source mixture for A/B/C. No source-derived arrangement or annotation leakage into backing creation.

## Protocol and result
A exact experimental spectral estimator from research/local-idyom-five lab/audio_ingest_v1.py blob e941915c6472b473157a81ae9ccab8240c471537 (SHA256 50f0c3b0daac16a3b625f0171251ebf7e42170cb9481eda682c0fa359db10a1c); B actual htdemucs vocal stem via the same committed separation_job and extractor; C YourMT3+ direct annotated singing voice track on identical mixture. Clean A and clean C as diagnostics only. Reference Hz rounded to nearest semitone; exact MIDI pitch and onset ±50ms, no offset constraint; one-to-one maximum bipartite matching and separately executed mir_eval matcher agreed on all valid counts. No retiming or threshold adjustment.
 
| Method | Notes predicted | A1 TP / ref | A1 F1 | A2 TP / ref | A2 F1 | Mean F1 | CPU inference/extraction s |
|---|---:|---:|---:|---:|---:|---:|---:|
| A mix | 82 | 9/59 | .127660 | 7/64 | .095890 | .111775 | .177 |
| B Demucs vocals | 77 | 13/59 | .191176 | 10/64 | .141844 | .166510 | 39.895 |
| C direct YourMT3+ | 57 | 31/59 | .534483 | 38/64 | .628099 | .581291 | 33.123 |
| Diagnostic A clean | 73 | 13/59 | .196970 | 10/64 | .145985 | .171478 | .224 |
| Diagnostic C clean | 61 | 34/59 | .566667 | 43/64 | .688000 | .627333 | 28.153 |

C beat A 5.200x and B 3.491x in mean F1 on this one track; not population estimates. Model inference times exclude loading (Demucs .391s, YourMT3+ 1.924s). A retains frame-start timing bias; clean A also poor. B almost matches clean A here. C mixture labeled 57 events Singing Voice and 200 Electric Piano; clean 61 events Singing Voice. The model's private internal programs 100/101 are remapped by MIDI writer to playable instrument 65/53; initial scorer incorrectly tested exported program 100. Independent source inspection of upstream amt/src/utils/midi.py and actual named MIDI tracks caught this defect. Corrected code uses explicit Singing Voice track name and scores already-produced MIDI files (no new inference or selection by expected score). Synthetic Y3 lead/mix tracks named Reed (program 64) so previous synthetic negative conclusion remains. In raw logs initial C zeros are INVALID and superseded by rescore logs.

## Reproduction
Set up runtime per [Y3](Y3-YOURMT3-SMOKE-2026-12-20.md). Place corrected [y3b_vocal_pilot.py](y3b_vocal_pilot.py) and [y3b_rescore.py](y3b_rescore.py) in runtime root with exact upstream clone and exact baseline module. Install Demucs 4.0.1 in existing CPU venv; pip check passed; downloaded official https://dl.fbaipublicfiles.com/demucs/hybrid_transformer/955717e8-8726e21a.th and verified SHA256 8726e21a993978c7ba086d3872e7608d7d5bfca646ca4aca459ffda844faa8b4. Put checkpoint and three fixtures (Audio/vocadito_1.wav, Annotations/Notes/vocadito_1_notesA1.csv and A2) into runtime-root/y3b. YourMT3+ previous checksum verified again. Run corrected pilot with venv Python. Model licenses commercial HOLD. No audio outputs published. Runtime and exact score source recorded; corrected re-score executed on saved MIDI, not a second full model execution.

## Technical Editor challenge
Two independent human annotators disagree in note count; same singer and same source mixture, not independent cases, no population accuracy or production superiority claim. Accompaniment is synthetic, not real dense pop multitrack; backing-only controls already tested in Y3 (different synthetic signal) but not this exact backing, no diverse singers, commercial material or confirmed held-out training membership. Baseline timing bias is a confound; no offset metric, octave-error decomposition, split/insert/delete analysis or calibrated retrieval score. Vocal label mapping can be audited without changing model output. Score code checked via second matcher, not independent human review. Sufficient research engineering pilot to prioritize YourMT3+ for expanded test and Y4 error-tolerant alignment work, not sufficient scientific acceptance or automatic replacement of production engine. No production change. Full archive acquisition remains open.

## Actual logs
```text
AUDIT {"dataset": "vocadito_1", "duration": 33.21224489795918, "refs": {"A1": 59, "A2": 64}, "file_hashes": {"vocadito_1.wav": "b509768315efad8120183b48e01d6090f1649d5bcc691241940dc7a100274ab8", "vocadito_1_notesA1.csv": "974fdcddce8db5c7bca52e2752d70f6f60efac105a46a6536a11c6f02d33c7b3", "vocadito_1_notesA2.csv": "726bc1527d766e85a9cfbb013c5393be7f93814fdd4ab3bb77f0783232484786"}}
AUDIT {"mix_sha": "a03cc86b80e242d9b817b15e9e38b1fa1001c521886dc198eb5490b708bfdf44", "voice_backing_rms_db": 1.928654933106574e-15, "gain": 1.0}
AUDIT {"method": "A_full_mix", "annotator": "A1", "ref": 59, "pred": 82, "tp": 9, "precision": 0.10975609756097561, "recall": 0.15254237288135594, "f1": 0.1276595744680851, "seconds": 0.17671479699993142}
AUDIT {"method": "A_full_mix", "annotator": "A2", "ref": 64, "pred": 82, "tp": 7, "precision": 0.08536585365853659, "recall": 0.109375, "f1": 0.0958904109589041, "seconds": 0.17671479699993142}
AUDIT {"method": "oracle_clean_A", "annotator": "A1", "ref": 59, "pred": 73, "tp": 13, "precision": 0.1780821917808219, "recall": 0.22033898305084745, "f1": 0.19696969696969696, "seconds": 0.2244357280000031}
AUDIT {"method": "oracle_clean_A", "annotator": "A2", "ref": 64, "pred": 73, "tp": 10, "precision": 0.136986301369863, "recall": 0.15625, "f1": 0.145985401459854, "seconds": 0.2244357280000031}
AUDIT {"demucs_loaded_s": 0.3910329329999058}
AUDIT {"demucs_diagnostics": {"version": "audio-ingest-v1", "seconds": 33.21224489795918, "gain": 1.0, "reconstruction_rms_error": 0.0015021912189577184, "stems": {"drums": {"frames": 1464660, "bytes": 5858684, "rms": 0.0018065108090426405}, "bass": {"frames": 1464660, "bytes": 5858684, "rms": 0.009022263752174279}, "other": {"frames": 1464660, "bytes": 5858684, "rms": 0.005310179813306347}, "vocals": {"frames": 1464660, "bytes": 5858684, "rms": 0.011272218556857604}}}}
AUDIT {"method": "B_demucs_vocal", "annotator": "A1", "ref": 59, "pred": 77, "tp": 13, "precision": 0.16883116883116883, "recall": 0.22033898305084745, "f1": 0.19117647058823528, "seconds": 39.894907321000005}
AUDIT {"method": "B_demucs_vocal", "annotator": "A2", "ref": 64, "pred": 77, "tp": 10, "precision": 0.12987012987012986, "recall": 0.15625, "f1": 0.14184397163120568, "seconds": 39.894907321000005}
AUDIT {"yourmt3_loaded_s": 1.924309057999949}
AUDIT {"method": "C_yourmt3_mix", "program_counts": {"2": 200, "65": 57}}
AUDIT {"method": "C_yourmt3_mix", "annotator": "A1", "ref": 59, "pred": 0, "tp": 0, "precision": 0, "recall": 0.0, "f1": 0.0, "seconds": 33.12339831299994}
AUDIT {"method": "C_yourmt3_mix", "annotator": "A2", "ref": 64, "pred": 0, "tp": 0, "precision": 0, "recall": 0.0, "f1": 0.0, "seconds": 33.12339831299994}
AUDIT {"method": "C_yourmt3_clean", "program_counts": {"65": 61}}
AUDIT {"method": "C_yourmt3_clean", "annotator": "A1", "ref": 59, "pred": 0, "tp": 0, "precision": 0, "recall": 0.0, "f1": 0.0, "seconds": 28.153189917000077}
AUDIT {"method": "C_yourmt3_clean", "annotator": "A2", "ref": 64, "pred": 0, "tp": 0, "precision": 0, "recall": 0.0, "f1": 0.0, "seconds": 28.153189917000077}
AUDIT {"method": "C_yourmt3_clean", "track_names": ["", "Singing Voice"], "vocal_channels": [0]}
AUDIT {"method": "C_yourmt3_clean", "annotator": "A1", "ref": 59, "pred": 61, "tp": 34, "precision": 0.5573770491803278, "recall": 0.576271186440678, "f1": 0.5666666666666667, "seconds": null}
AUDIT {"method": "C_yourmt3_clean", "annotator": "A2", "ref": 64, "pred": 61, "tp": 43, "precision": 0.7049180327868853, "recall": 0.671875, "f1": 0.688, "seconds": null}
AUDIT {"method": "C_yourmt3_mix", "track_names": ["", "Electric Piano", "Singing Voice"], "vocal_channels": [1]}
AUDIT {"method": "C_yourmt3_mix", "annotator": "A1", "ref": 59, "pred": 57, "tp": 31, "precision": 0.543859649122807, "recall": 0.5254237288135594, "f1": 0.5344827586206896, "seconds": null}
AUDIT {"method": "C_yourmt3_mix", "annotator": "A2", "ref": 64, "pred": 57, "tp": 38, "precision": 0.6666666666666666, "recall": 0.59375, "f1": 0.628099173553719, "seconds": null}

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
demucs==4.0.1
Deprecated==1.2.14
docker-pycreds==0.4.0
dora_search==0.1.13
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
julius==0.2.8
kiwisolver==1.5.1
lameenc==1.9.0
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
omegaconf==2.4.0
openunmix==1.3.0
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
retrying==1.4.2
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
submitit==1.5.4
sympy==1.13.1
threadpoolctl==3.8.0
tokenizers==0.19.1
torch==2.5.1+cpu
torchaudio==2.5.1+cpu
torchmetrics==1.9.0
tqdm==4.70.2
transformers==4.43.3
treetable==0.2.6
typing_extensions==4.16.0
tzdata==2026.6
urllib3==2.8.1
wandb==0.17.9
wrapt==1.17.3
yarl==1.25.1

```
