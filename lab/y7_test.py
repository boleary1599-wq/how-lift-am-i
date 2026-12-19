"""Historical popular song symbolic retrieval benchmark; no modern pop or borrowing verdicts."""
import json,hashlib,xml.etree.ElementTree as ET,time,statistics
from pathlib import Path
from y6_alignment import score

KINDS=['exact','pitch2','split2','missing2','mixed','pitch_and_tempo']
STEPS={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def log(x):print(json.dumps(x,sort_keys=True),flush=True)
def parse(path,md5):
    data=Path(path).read_bytes();assert hashlib.md5(data).hexdigest()==md5
    root=ET.fromstring(data);parts=root.findall('part');assert len(parts)==1
    out=[];active=None;div=0;raw=stops=rests=0
    for measure in parts[0].findall('measure'):
        for n in measure:
            if n.tag=='attributes':
                v=n.findtext('divisions')
                if v:div=int(v)
            if n.tag!='note':continue
            assert div>0 and n.find('chord') is None and n.find('grace') is None and n.findtext('voice')=='1'
            duration=int(n.findtext('duration'))/div;assert duration>0
            if n.find('rest') is not None:
                assert active is None;rests+=1;continue
            p=n.find('pitch');assert p is not None
            pitch=12*(int(p.findtext('octave'))+1)+STEPS[p.findtext('step')]+int(p.findtext('alter','0'));assert 0<=pitch<=127
            types={t.get('type') for t in n.findall('tie')};raw+=1
            if 'stop' in types:
                assert active==pitch and out[-1][0]==pitch;out[-1][1]+=duration;stops+=1
            else:
                assert active is None;out.append([pitch,duration])
            active=pitch if 'start' in types else None
    assert active is None and len(out)==raw-stops and len(out)>=30
    return out,{'raw_pitched':raw,'tie_stops':stops,'rests':rests,'events':len(out),'creator':[x.text for x in root.findall('identification/creator')]}
def mutate(events,start,kind):
    p,d=map(list,zip(*events));q=p[start:start+10];r=d[start:start+10]
    if kind in ('pitch2','pitch_and_tempo'):q[2]+=1;q[7]-=1
    if kind=='split2':
        for i in (6,2):q[i:i+1]=[q[i]]*2;r[i:i+1]=[r[i]/2]*2
    if kind=='missing2':
        for i in (6,1):r[i-1]+=r[i];del q[i];del r[i]
    if kind=='mixed':
        r[0]+=r[1];del q[1];del r[1]
        i=4;q[i:i+1]=[q[i]]*2;r[i:i+1]=[r[i]/2]*2
        i=7;q.insert(i,q[i-1]+1);r.insert(i,r[i-1]/2);r[i-1]/=2
    p=p[:start]+q+p[start+10:];d=d[:start]+r+d[start+10:]
    p=[x+3 for x in p]
    if kind=='pitch_and_tempo':d=[x*1.5 for x in d]
    assert all(0<=x<=127 for x in p)
    return p,d
def main():
    manifest=json.load(open('manifest.json'));sources=[]
    for m in manifest:
        data,meta=parse(str(m['id'])+'.xml',m['md5']);sources.append(data);log({'source':m,**meta})
    assert len(sources)==12
    configs={'Y5_original':(1,60),'Y6_binary_recal':(1,40),'Y6_cap3':(3,27)}
    # No threshold or weight selection, no tuning. Source-present and absent panels share rows.
    results={k:[] for k in configs};t=time.monotonic()
    for position in ('opening','middle'):
        starts=[0 if position=='opening' else len(x)//2-5 for x in sources]
        queries=[list(zip(*x[s:s+10])) for x,s in zip(sources,starts)]
        for kind in KINDS:
            candidates=[mutate(x,s,kind) for x,s in zip(sources,starts)]
            rows={1:[],3:[]}
            for cap in (1,3):
                for i,(p,d) in enumerate(queries):
                    vals=[score(list(p),c,list(d),cd,(20,0,0),cap) for c,cd in candidates]
                    vals=[1000000 if v is None else v for v in vals]
                    rows[cap].append((vals[i],min(v for j,v in enumerate(vals) if j!=i)))
            for name,(cap,cut) in configs.items():
                results[name].extend((position,kind,idx,p,n) for idx,(p,n) in enumerate(rows[cap]))
    for name,(_,cut) in configs.items():
        rows=results[name]
        def stat(rows):
            return {'n':len(rows),'unique_top1':sum(p<n for _,_,_,p,n in rows),'correct_accept':sum(p<n and p<cut for _,_,_,p,n in rows),'absent_false_accept':sum(n<cut for _,_,_,p,n in rows)}
        log({'method':name,'cut':cut,**stat(rows),'by_kind':{k:stat([r for r in rows if r[1]==k]) for k in KINDS},'by_position':{k:stat([r for r in rows if r[0]==k]) for k in ('opening','middle')},'rows':rows})
    log({'seconds':time.monotonic()-t,'alignments':2*2*len(KINDS)*12*12})
if __name__=='__main__':main()
