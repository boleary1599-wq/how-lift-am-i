# Re-score saved model outputs with exporter-aware channel mapping; no rerun inference.
import pathlib,json,numpy as np,mido,mir_eval
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import maximum_bipartite_matching
root=pathlib.Path(__file__).parent
work=root/'y3b';refs={}
for a in ('A1','A2'):
 x=np.loadtxt(work/f'vocadito_1_notes{a}.csv',delimiter=',')
 refs[a]=np.stack([x[:,0],np.rint(69+12*np.log2(x[:,1]/440))],axis=1)
def log(**kw):print('AUDIT',json.dumps(kw),flush=True)
def score(method,notes,seconds):
 for a,ref in refs.items():
  edges=(np.abs(ref[:,None,0]-notes[None,:,0])<=.05+1e-10)&(ref[:,None,1]==notes[None,:,1])
  hit=int(np.count_nonzero(maximum_bipartite_matching(csr_matrix(edges),perm_type='column')!=-1)) if len(notes) else 0
  # independent solver using mir_eval with exact semitone criterion and onset-only intervals
  def iv(v):return np.c_[v[:,0],v[:,0]+.1]
  check=mir_eval.transcription.match_notes(iv(ref),440*2**((ref[:,1]-69)/12),iv(notes),440*2**((notes[:,1]-69)/12),onset_tolerance=.05,pitch_tolerance=.01,offset_ratio=None)
  assert hit==len(check),(hit,len(check))
  log(method=method,annotator=a,ref=len(ref),pred=len(notes),tp=hit,precision=hit/len(notes) if len(notes) else 0,recall=hit/len(ref),f1=2*hit/(len(ref)+len(notes)),seconds=seconds)
for path in sorted((root/'upstream/model_output').glob('C_yourmt3_*.mid')):
 mid=mido.MidiFile(path);channels={m.channel for tr in mid.tracks if tr.name=='Singing Voice' for m in tr if m.type=='program_change'}
 notes=[];t=0
 for msg in mid:
  t+=msg.time
  if msg.type=='note_on' and msg.velocity>0 and msg.channel in channels:notes.append((t,msg.note))
 log(method=path.stem,track_names=[tr.name for tr in mid.tracks],vocal_channels=sorted(channels))
 score(path.stem,np.asarray(notes).reshape(-1,2),None)
