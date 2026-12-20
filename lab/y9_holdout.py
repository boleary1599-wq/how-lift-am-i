"""Y9 fresh anthology titles, frozen Y6 and Y8 thresholds. No production claims."""
import json, hashlib, time, sys, urllib.request, concurrent.futures
from pathlib import Path
from y7_test import parse, mutate, KINDS
from y8_test import Background
from y6_alignment import score
import numpy, numba
ROOT=Path(__file__).resolve().parent
def read(name):return json.loads((ROOT/name).read_text())
def save(name,obj):(ROOT/name).write_text(json.dumps(obj,sort_keys=True,indent=2)+'\n')
def h(b):return hashlib.sha256(b).hexdigest()
def download(row):
    p=ROOT/'scores'/f"{row['id']}.xml"
    if not p.exists():
        req=urllib.request.Request(f"https://dataverse.lib.virginia.edu/api/access/datafile/{row['id']}",headers={'User-Agent':'LIFTED research Y9'})
        with urllib.request.urlopen(req,timeout=45) as r:b=r.read()
        if hashlib.md5(b).hexdigest()!=row['md5']:raise ValueError('download checksum mismatch')
        p.write_bytes(b)
    if hashlib.md5(p.read_bytes()).hexdigest()!=row['md5']:raise ValueError('cached checksum mismatch')
    return parse(p,row['md5'])
def main():
    prior=read('y7-anthology-manifest.json')+read('y8-anthology-manifest.json')
    excluded_ids={r['id'] for r in prior}
    md=json.loads(Path(sys.argv[1]).read_bytes())['data']['latestVersion']
    assert md['license']['rightsIdentifier']=='CC0-1.0' and (md['versionNumber'],md['versionMinorNumber'])==(1,1)
    pool=[dict(id=f['dataFile']['id'],name=f['label'],md5=f['dataFile']['md5']) for f in md['files'] if f['label'].lower().endswith('.xml') and not f['restricted'] and f['dataFile']['id'] not in excluded_ids]
    pool.sort(key=lambda r:h(f"Y9-2026-12-20:{r['id']}".encode()))
    # First 24 parser-eligible titles by locked order. No score-based selection.
    fresh=pool[:36];background=[r for r in prior if r.get('group')=='background']
    plan={'selection':'first 24 parser-eligible of 36 SHA256 ordered new titles','exclude_ids':sorted(excluded_ids),'fresh_order':fresh,'background':background,'methods':{'Y5_original':[1,60],'Y6_binary':[1,40],'Y6_cap3':[3,27],'Y8_IDF':[3,14,15]},'positions':['opening','middle','end'],'conditions':KINDS,'negative_panel':'unchanged other titles; source transformed as Y7','dataset':'doi:10.18130/V3/C4RD06 v1.1 CC0-1.0','version':{'python':sys.version,'numpy':numpy.__version__,'numba':numba.__version__}}
    save('y9-plan.json',plan); print('Locked plan',h((ROOT/'y9-plan.json').read_bytes()),flush=True)
    (ROOT/'scores').mkdir(exist_ok=True)
    outcomes={}
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as ex:
        futures={ex.submit(download,row):row for row in background+fresh}
        for f in concurrent.futures.as_completed(futures):
            row=futures[f]
            try:outcomes[row['id']]=f.result()
            except Exception as e:outcomes[row['id']]=str(type(e).__name__)+': '+str(e)
    fails=[dict(r,reason=outcomes[r['id']]) for r in background+fresh if isinstance(outcomes[r['id']],str)]
    save('y9-download-status.json',{'failures':fails,'success_ids':sorted(k for k,v in outcomes.items() if not isinstance(v,str))})
    # No transport/checksum failures silently omitted.
    assert all(not isinstance(outcomes[r['id']],str) for r in background),fails
    assert not any(not f['reason'].startswith('AssertionError:') for f in fails),fails
    chosen=[r for r in fresh if not isinstance(outcomes[r['id']],str)][:24];assert len(chosen)==24
    assert len({r['id'] for r in chosen})==24 and not {r['id'] for r in chosen}&excluded_ids
    bg=Background([list(zip(*outcomes[r['id']][0]))[0] for r in background])
    old=read('y8-frozen.json');assert all(abs(a-b)<1e-10 for a,b in zip(bg.centers,old['background_centers']))
    assert old['locks'][2]==dict(cut=14,method='idf',w=15)
    songs=[outcomes[r['id']][0] for r in chosen]
    save('y9-manifest.json',{'sources':[dict(r,**outcomes[r['id']][1]) for r in chosen],'excluded':fails,'background_centers':bg.centers})
    # All candidate tracks fully searched. Proxy absence uses original other-title scores, not independent musical annotation.
    rows=[];t=time.monotonic()
    originals=[list(map(list,zip(*x))) for x in songs]
    for pos in ('opening','middle','end'):
        for i,x in enumerate(songs):
            s={'opening':0,'middle':len(x)//2-5,'end':len(x)-10}[pos]
            p,d=map(list,zip(*x[s:s+10]));feature=bg.features(p)[0]
            negatives={}
            for cap in (1,3):
                ns=[(score(p,c,d,cd,(20,0,0),cap),j) for j,(c,cd) in enumerate(originals) if j!=i]
                negatives[cap]=min((1000000 if v is None else v,j) for v,j in ns)
            for kind in KINDS:
                c,cd=mutate(x,s,kind);scores={cap:score(p,c,d,cd,(20,0,0),cap) for cap in (1,3)}
                for name,cap,cut in [('Y5_original',1,60),('Y6_binary',1,40),('Y6_cap3',3,27),('Y8_IDF',3,14+15*feature)]:
                    v=scores[cap];v=1000000 if v is None else v
                    neg,j=negatives[cap]
                    rows.append(dict(method=name,id=chosen[i]['id'],position=pos,kind=kind,source=v,absent=neg,absent_id=chosen[j]['id'],cut=cut))
        print('Completed',pos,flush=True)
    def stat(rs):
        return dict(n=len(rs),top1=sum(r['source']<r['absent'] for r in rs),correct=sum(r['source']<r['absent'] and r['source']<r['cut'] for r in rs),false=sum(r['absent']<r['cut'] for r in rs),false_fragments=len({(r['id'],r['position']) for r in rs if r['absent']<r['cut']}),false_titles=len({r['id'] for r in rs if r['absent']<r['cut']}))
    summary={}
    for method in plan['methods']:
        rs=[r for r in rows if r['method']==method]
        summary[method]=dict(**stat(rs),by_kind={k:stat([r for r in rs if r['kind']==k]) for k in KINDS})
    result={'summary':summary,'seconds':time.monotonic()-t,'alignments':2*3*24*(23+len(KINDS)),'rows':rows}
    save('y9-results.json',result); print(json.dumps({k:v for k,v in result.items() if k!='rows'},indent=2),flush=True)
if __name__=='__main__':main()
