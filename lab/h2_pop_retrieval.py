"""Original BiMMuDa LAB pilot, known source only and proxy absence, not lift verdict."""
import pathlib,sys,json,mido,hashlib,time
from i1_audio_to_spock import Event,validate,match
root=pathlib.Path(sys.argv[1]);manifest=json.loads((root/'manifest.json').read_text())
data={}
for row in manifest:
 p=root/pathlib.Path(row['path']).name;b=p.read_bytes()
 assert hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()==row['sha']
 mid=mido.MidiFile(p);t=0.;active={};events=[]
 for msg in mid:
  t+=msg.time
  if msg.type=='note_on' and msg.velocity>0:
   assert not active;active[(msg.channel,msg.note)]=t
  elif msg.type in ('note_off','note_on'):
   onset=active.pop((msg.channel,msg.note));events.append(Event(msg.note,onset,t-onset))
 assert not active
 data[p.stem.removesuffix('_full')]=validate(events)
rows=[];start=time.monotonic()
for id,ev in data.items():
 for label,idx in [('opening',0),('middle',len(ev)//2-5),('ending',len(ev)-10)]:
  q=ev[idx:idx+10];r=match(q,data)
  origin=next(x for x in r['ranked'] if x['id']==id)
  assert origin['cost']==0
  absent=[x for x in r['ranked'] if x['id']!=id]
  rows.append(dict(source=id,window=label,origin_unique=r['unique_accepted_lead']==id,
    absent_any=any(x['below_lab_cutoff'] for x in absent),nearest_proxy_cost=absent[0]['cost'],
    tied_other=sum(x['cost']==0 for x in absent)))
print(json.dumps({'schema':'H2-frozen-known-origin-proxy-absence','n_songs':len(data),'pairs':len(rows)*len(data),'rows':rows,'seconds':time.monotonic()-start},indent=2))
