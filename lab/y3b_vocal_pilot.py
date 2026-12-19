import os,sys,pathlib,time,json,hashlib
os.environ.update(WANDB_MODE='disabled',HF_HUB_OFFLINE='1',TRANSFORMERS_OFFLINE='1',HF_HUB_DISABLE_TELEMETRY='1')
root=pathlib.Path(__file__).parent
work=root/'y3b'
upstream=root/'upstream'
os.chdir(upstream)
sys.path[:0]=[str(root),str(upstream/'amt/src'),str(upstream)]
import numpy as np, torch, mido, soundfile as sf
from model_helper import load_model_checkpoint, transcribe
from demucs.states import load_model
from audio_ingest_v1 import dominant_events,decode,separation_job
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import maximum_bipartite_matching
import mir_eval
torch.set_num_threads(4);torch.set_num_interop_threads(1)
torch.manual_seed(0)
ck='mc13_256_g4_all_v7_mt3f_sqr_rms_moe_wf4_n8k2_silu_rope_rp_b36_nops@last.ckpt'
args=[ck,'-p','2024','-tk','mc13_full_plus_256','-dec','multi-t5','-nl','26','-enc','perceiver-tf','-sqr','1','-ff','moe','-wf','4','-nmoe','8','-kmoe','2','-act','silu','-epe','rope','-rp','1','-ac','spec','-hop','300','-atc','1','-pr','32']
def log(**kw): print('AUDIT',json.dumps(kw),flush=True)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(root/'model.ckpt')=='ae38e415c79efd5592dcb9b658cdb99ddb11d4c4e1eaa364cab04a052473fc25'
assert sha(work/'955717e8-8726e21a.th')=='8726e21a993978c7ba086d3872e7608d7d5bfca646ca4aca459ffda844faa8b4'
voice,sr=sf.read(work/'vocadito_1.wav')
assert sr==44100 and voice.ndim==1
refs={}
for a in ('A1','A2'):
 x=np.loadtxt(work/f'vocadito_1_notes{a}.csv',delimiter=',')
 assert np.all(x[:,0]>=0) and np.all(x[:,1]>0) and np.all(x[:,2]>0) and np.all(x[:,0]+x[:,2]<=len(voice)/sr+.01)
 refs[a]=np.stack([x[:,0],np.rint(69+12*np.log2(x[:,1]/440))],axis=1)
log(dataset='vocadito_1',duration=len(voice)/sr,refs={k:len(v) for k,v in refs.items()},file_hashes={p.name:sha(p) for p in work.glob('vocadito*')})
# Fixed accompaniment independent of annotation: bass + plucked chord triads + short noise hi-hat.
rng=np.random.default_rng(17);back=np.zeros_like(voice)
def add(start,seconds,pitches,amp,noise=False):
 i=int(start*sr); n=min(int(seconds*sr),len(back)-i)
 if n<=0:return
 t=np.arange(n)/sr
 env=np.minimum(1,t/.008)*np.exp(-t*5)*np.minimum(1,(n/sr-t)/.015)
 sig=rng.normal(0,1,n) if noise else sum((np.sin(2*np.pi*440*2**((p-69)/12)*t)+.25*np.sin(4*np.pi*440*2**((p-69)/12)*t)) for p in pitches)/len(pitches)
 back[i:i+n]+=amp*sig*env
for i,start in enumerate(np.arange(0,len(voice)/sr,.5)):
 p=[48,53,55,50][i//4%4]
 add(start,.46,[p],.7);add(start+.12,.36,[p+12,p+16,p+19],.4);add(start+.25,.06,[],.16,True)
rms=lambda v:np.sqrt(np.mean(v*v))
back*=rms(voice)/rms(back)
mix=voice+back;g=min(1.,.95/np.max(np.abs(mix)));mix*=g
mixpath=work/'mix.wav';sf.write(mixpath,mix,sr,subtype='PCM_16')
log(mix_sha=sha(mixpath),voice_backing_rms_db=20*np.log10(rms(voice)/rms(back)),gain=g)
def baseline(p):return np.array([(e['start_frame']*1024/22050,e['pitch']) for e in dominant_events(decode(p,22050,1))]).reshape(-1,2)
def score(method,notes,seconds):
 for a,ref in refs.items():
  edges=(np.abs(ref[:,None,0]-notes[None,:,0])<=.05+1e-10)&(ref[:,None,1]==notes[None,:,1])
  hit=int(np.count_nonzero(maximum_bipartite_matching(csr_matrix(edges),perm_type='column')!=-1)) if len(notes) else 0
  # independent solver using mir_eval with exact semitone criterion and onset-only intervals
  def iv(v):return np.c_[v[:,0],v[:,0]+.1]
  check=mir_eval.transcription.match_notes(iv(ref),440*2**((ref[:,1]-69)/12),iv(notes),440*2**((notes[:,1]-69)/12),onset_tolerance=.05,pitch_tolerance=.01,offset_ratio=None)
  assert hit==len(check),(hit,len(check))
  log(method=method,annotator=a,ref=len(ref),pred=len(notes),tp=hit,precision=hit/len(notes) if len(notes) else 0,recall=hit/len(ref),f1=2*hit/(len(ref)+len(notes)),seconds=seconds)
start=time.monotonic();notes=baseline(mixpath);score('A_full_mix',notes,time.monotonic()-start)
start=time.monotonic();notes=baseline(work/'vocadito_1.wav');score('oracle_clean_A',notes,time.monotonic()-start)
start=time.monotonic();demucs=load_model(work/'955717e8-8726e21a.th');log(demucs_loaded_s=time.monotonic()-start)
start=time.monotonic()
with separation_job(mixpath,demucs) as (paths,diag):
 notes=baseline(paths['vocals']); log(demucs_diagnostics=diag)
score('B_demucs_vocal',notes,time.monotonic()-start)
del demucs
torch.set_num_threads(4)
start=time.monotonic();model=load_model_checkpoint(args=args);log(yourmt3_loaded_s=time.monotonic()-start)
for method,path in [('C_yourmt3_mix',mixpath),('C_yourmt3_clean',work/'vocadito_1.wav')]:
 start=time.monotonic()
 with torch.inference_mode(): midi=transcribe(model,{'filepath':str(path),'track_name':method})
 mid=mido.MidiFile(midi); programs={}; notes=[];t=0;counts={}
 vocal_channels={msg.channel for track in mid.tracks if track.name=='Singing Voice' for msg in track if msg.type=='program_change'}
 log(method=method,track_names=[track.name for track in mid.tracks],vocal_channels=sorted(vocal_channels))
 for msg in mid:
  t+=msg.time
  if msg.type=='program_change':programs[msg.channel]=msg.program
  if msg.type=='note_on' and msg.velocity>0:
   program=programs.get(msg.channel,0);counts[str(program)]=counts.get(str(program),0)+1
   if msg.channel in vocal_channels and msg.channel!=9:notes.append((t,msg.note))
 log(method=method,program_counts=counts)
 score(method,np.array(notes).reshape(-1,2),time.monotonic()-start)
