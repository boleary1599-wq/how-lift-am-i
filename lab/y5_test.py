import json,random,time,hashlib,sys
from functools import lru_cache
from y5_alignment import weighted
from y4_alignment import gapped

CONFIGS={'unit':(4,-1,0),'cheap_gap':(3,-1,0),'expensive_gap':(6,-1,0),'coverage6':(4,-1,6),'coverage7':(4,-1,7),'split6':(4,2,6),'split6_expensive':(6,2,6)}
KINDS=['exact','delete2','insert2','split2','mixed','pitch2']
def log(x):print(json.dumps(x,sort_keys=True),flush=True)
def oracle(q,c,gap,split,minimum):
    best=100000
    for k in {b-a for a in q for b in c}:
        for s in range(len(c)+1):
            for e in range(s,len(c)+1):
                @lru_cache(None)
                def rec(i,j,h):
                    if i==len(q) and j==e:return 0 if h>=minimum else 100000
                    v=100000
                    if i<len(q):v=min(v,gap+rec(i+1,j,h))
                    if j<e:v=min(v,gap+rec(i,j+1,h))
                    if i<len(q) and j<e:
                        same=q[i]+k==c[j]
                        v=min(v,(0 if same else 4)+rec(i+1,j+1,h+int(same)))
                        if split>=0 and same and j+1<e and c[j+1]==c[j]:
                            v=min(v,split+rec(i+1,j+2,h+1))
                    return v
                best=min(best,rec(0,s,0))
    return None if best>=100000 else best
def controls():
    q=[60,64,61,67,63,69,65,70,62,66]
    c=q[:4]+[q[4]]+q[4:]
    assert weighted(q,c,4,2,6)==2
    assert weighted(q,q[:4]+q[5:],4,-1,6)==4
    assert weighted(q,[60]*10,4,-1,6) is None
    assert weighted(q,q[:4],4,-1,6) is None
    assert weighted(q,[x+7 for x in q],6,2,7)==0
    rng=random.Random(514)
    for _ in range(48):
        a=[rng.randint(60,65) for i in range(rng.randrange(1,6))]
        b=[rng.randint(60,65) for i in range(rng.randrange(1,7))]
        assert weighted(a,b)==4*gapped(a,b).edits
        for params in [(3,-1,0),(6,2,min(2,len(a))),(4,-1,min(3,len(a)))]:
            assert weighted(a,b,*params)==oracle(a,b,*params),(a,b,params)
    log({'controls':5,'y4_equivalence':48,'independent_oracle_checks':144,'pass':True})
def fixtures(seed):
    rng=random.Random(seed);motifs=[]
    while len(motifs)<12:
        # Diatonic original lines, including repeated notes; narrower pitch vocabulary than Y4.
        p=[rng.choice([60,62,64,65,67,69,71,72]) for _ in range(10)]
        if p not in motifs and len(set(p))>=5:motifs.append(p)
    def alter(p,kind):
        p=p.copy()
        if kind=='delete2':p=[x for i,x in enumerate(p) if i not in (1,6)]
        if kind=='insert2':p=p[:3]+[p[2]+1]+p[3:7]+[p[6]-1]+p[7:]
        if kind=='split2':p=p[:3]+[p[2]]+p[3:7]+[p[6]]+p[7:]
        if kind=='mixed':p=p[:1]+p[2:5]+[p[4]]+p[5:8]+[p[7]+1]+p[8:]
        if kind=='pitch2':p[2]+=1;p[7]-=1
        return p
    def flank(p):
        shift=rng.choice([-5,-3,3,5]);p=[x+shift for x in p]
        return [rng.choice([60,62,64,65,67,69,71,72])+shift for _ in range(2)]+p+[rng.choice([60,62,64,65,67,69,71,72])+shift for _ in range(2)]
    panels=[]
    for kind in KINDS:
        pos=[flank(alter(p,kind)) for p in motifs]
        # Each hard negative shares a five-note opening then changes at least four of the remaining five notes.
        hard=[]
        for p in motifs:
            t=p[:5]+[rng.choice([x for x in [60,62,64,65,67,69,71,72] if x!=p[i]]) for i in range(5,10)]
            hard.append(flank(t))
        panels.append((kind,pos+hard))
    return motifs,panels
def evaluate(data,params):
    motifs,panels=data;rows=[]
    start=time.monotonic()
    for kind,panel in panels:
        for i,q in enumerate(motifs):
            scores=[weighted(q,c,*params) for c in panel]
            safe=lambda s:100000 if s is None else s
            pos=safe(scores[i])
            neg=min(safe(s) for j,s in enumerate(scores) if i!=j)
            hard=safe(scores[len(motifs)+i])
            rows.append((kind,pos,neg,hard))
    return rows,time.monotonic()-start
def metrics(rows,cut):
    unique=sum(p<n for _,p,n,_ in rows)
    correct=sum(p<n and p<cut and p<100000 for _,p,n,_ in rows)
    false=sum(n<cut and n<100000 for _,p,n,_ in rows)
    return {'n':len(rows),'unique_top1':unique,'true_accept':correct,'absent_false_accept':false,'cut_exclusive_quarter_units':cut,
        'unavailable_source':sum(p>=100000 for _,p,n,_ in rows),'unavailable_absent':sum(n>=100000 for _,p,n,_ in rows),
        'by_kind':{kind:{'true_accept':sum(k==kind and p<n and p<cut and p<100000 for k,p,n,_ in rows),'false_accept':sum(k==kind and n<cut and n<100000 for k,p,n,_ in rows)} for kind in KINDS}}
def main():
    controls()
    # Do not generate diagnostic data until after calibration winner locked to disk.
    cal=fixtures(51051);digest=lambda obj:hashlib.sha256(json.dumps(obj).encode()).hexdigest()
    log({'cal_seed':51051,'cal_sha256':digest(cal),'configurations':CONFIGS})
    results={}
    for name,params in CONFIGS.items():
        rows,seconds=evaluate(cal,params);cut=min(n for _,p,n,_ in rows)
        info=metrics(rows,cut);log({'split':'cal','config':name,'seconds':seconds,**info,'rows':rows})
        results[name]=info
    # Maximise correctly accepted source count subject to zero observed calibration
    # absent accepts; tie: prefer unit if tied, else earlier predeclared config.
    winner=max(CONFIGS,key=lambda name:results[name]['true_accept'])
    locks={name:{'params':CONFIGS[name],'cut':results[name]['cut_exclusive_quarter_units']} for name in dict.fromkeys(['unit',winner])}
    with open('frozen.json','w') as f:json.dump({'winner':winner,'locks':locks,'cal_sha256':digest(cal)},f,sort_keys=True)
    log({'frozen_winner':winner,'locks':locks})
    diagnostic=fixtures(51052)
    assert not set(map(tuple,cal[0]))&set(map(tuple,diagnostic[0]))
    log({'diagnostic_seed':51052,'diagnostic_sha256':digest(diagnostic)})
    for name,lock in locks.items():
        rows,seconds=evaluate(diagnostic,lock['params'])
        log({'split':'diagnostic','config':name,'seconds':seconds,**metrics(rows,lock['cut']),'rows':rows})
if __name__=='__main__':main()
