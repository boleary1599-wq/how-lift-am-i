"""Disjoint historical-score rarity/PMI pilot, not a borrowing verdict."""
import json,math,statistics,hashlib,time
from collections import Counter
from pathlib import Path
from y7_test import parse,mutate,KINDS
from y6_alignment import score

def grams(a,n):return [tuple(a[i:i+n]) for i in range(len(a)-n+1)]
def intervals(p):return [b-a for a,b in zip(p,p[1:])]
class Background:
    def __init__(self,pitches):
        self.N=len(pitches);self.df=Counter();self.count=Counter();self.uni=Counter()
        for p in pitches:
            a=intervals(p);g=grams(a,3);self.df.update(set(g));self.count.update(g);self.uni.update(a)
        self.total=sum(self.count.values());self.u=sum(self.uni.values())
        self.centers=[0,0]
        features=[self.raw(p[i:i+10]) for p in pitches for i in range(len(p)-9)]
        self.centers=[statistics.median([f[j] for f in features]) for j in (0,1)]
    def raw(self,p):
        a=intervals(p);g=grams(a,3)
        def marginal(x):return (self.uni[x]+1)/(self.u+255)
        def pmi(x):
            independent=math.prod(marginal(i) for i in x)
            joint=(self.count[x]+10*independent)/(self.total+10)
            return math.log2(joint/independent)
        return [statistics.mean(-math.log2((self.df[x]+1)/(self.N+1)) for x in g),statistics.mean(pmi(x) for x in g)]
    def features(self,p):
        f=self.raw(p)
        return [max(-2,min(2,v-c)) for v,c in zip(f,self.centers)]
def read():
    m=json.load(open('manifest.json')); groups={g:[] for g in ('background','calibration','diagnostic')};excluded=[]
    assert len({x['id'] for x in m})==len(m)
    for x in m:
        try:a,meta=parse(str(x['id'])+'.xml',x['md5'])
        except AssertionError:
            excluded.append({'id':x['id'],'name':x['name'],'group':x['group'],'reason':'Y7 single-voice/tie/length parser assertion'});continue
        groups[x['group']].append((x['id'],a))
    assert all(len(v)>=6 for v in groups.values()) and len(groups['background'])>=12
    return groups,excluded
def panel(songs,bg):
    rows=[]
    for pos in ('opening','middle'):
        starts=[0 if pos=='opening' else len(x)//2-5 for _,x in songs]
        for kind in KINDS:
            cs=[mutate(x,s,kind) for (_,x),s in zip(songs,starts)]
            for i,((id,x),s) in enumerate(zip(songs,starts)):
                p,d=map(list,zip(*x[s:s+10]));vals=[score(p,c,d,cd,(20,0,0),3) for c,cd in cs]
                vals=[1000000 if v is None else v for v in vals]
                j=min((j for j in range(len(vals)) if j!=i),key=lambda j:vals[j])
                rows.append(dict(id=id,pos=pos,kind=kind,source=vals[i],absent=vals[j],absent_id=songs[j][0],features=bg.features(p)))
    return rows
def stat(rows,cut,method,w):
    def threshold(r):
        if method=='constant':return cut
        if method=='idf':return cut+w*r['features'][0]
        if method=='pmi':return cut-w*r['features'][1]
        return cut+w*(r['features'][0]-r['features'][1])/2
    return dict(n=len(rows),top1=sum(r['source']<r['absent'] for r in rows),correct=sum(r['source']<r['absent'] and r['source']<threshold(r) for r in rows),false=sum(r['absent']<threshold(r) for r in rows))
def lock(rows,method):
    valid=[]
    for w in ([0] if method=='constant' else [0,3,6,10,15]):
        for cut in range(14,61):
            s=stat(rows,cut,method,w)
            if s['false']==0:valid.append((s['correct'],-w,-cut,dict(method=method,w=w,cut=cut)))
    return max(valid,key=lambda x:x[:3])[3] if valid else dict(method=method,w=0,cut=0)
def main():
    groups,excluded=read();bg=Background([list(zip(*x))[0] for _,x in groups['background']])
    assert bg.features([60,62,64,65,67,69,71,72,74,76])==bg.features([p+5 for p in [60,62,64,65,67,69,71,72,74,76]])
    # Toy count oracle: a repeated interval motif counted once per song and more common is less surprising.
    toy=Background([[60,61,62,63,64,65,66,67,68,69],[60,61,62,63,64,65,66,67,68,69],[60,62,64,66,68,70,72,74,76,78]])
    assert toy.df[(1,1,1)]==2 and toy.count[(1,1,1)]==14
    assert toy.raw([60,61,62,63,64,65,66,67,68,69])[0]<toy.raw([60,62,64,66,68,70,72,74,76,78])[0]
    assert all(math.isfinite(x) for x in toy.raw([60,61,62,65,67,70,72,76,79,80]))
    t=time.monotonic();cal=panel(groups['calibration'],bg)
    locks=[dict(method='constant',w=0,cut=27)]+[lock(cal,m) for m in ('constant','idf','pmi','combined')]
    frozen=dict(locks=locks,cal_sha256=hashlib.sha256(json.dumps(cal,sort_keys=True).encode()).hexdigest(),background_centers=bg.centers)
    Path('frozen.json').write_text(json.dumps(frozen,sort_keys=True)+'\n')
    print(json.dumps(dict(stage='calibration',frozen=frozen,groups={g:[i for i,_ in v] for g,v in groups.items()},excluded=excluded,background=dict(songs=bg.N,windows=bg.total,unique=len(bg.df)),summary=[dict(lock=l,**stat(cal,**l)) for l in locks])),flush=True)
    diag=panel(groups['diagnostic'],bg)
    assert json.loads(Path('frozen.json').read_text())==frozen
    out=dict(stage='diagnostic',summary=[dict(lock=l,**stat(diag,**l),by_kind={k:stat([r for r in diag if r['kind']==k],**l) for k in KINDS}) for l in locks],cal=cal,diag=diag,seconds=time.monotonic()-t)
    Path('results.json').write_text(json.dumps(out,sort_keys=True)+'\n')
    print(json.dumps({k:v for k,v in out.items() if k not in ('cal','diag')}),flush=True)
if __name__=='__main__':main()
