import random,json,hashlib,time
from y5_alignment import weighted
from y6_alignment import score
CONFIGS={'pitch_only':((20,0,0),1),'p85_r15':((17,3,0),1),'p70_r30':((14,6,0),1),'p85_c15':((17,0,3),1),'p70_r15_c15':((14,3,3),1),'p55_r25_c20':((11,5,4),1),'p70_r15_c15_cap3':((14,3,3),3),'pitch_cap3':((20,0,0),3)}
KINDS=['exact_tempo','pitch2','rhythm2','both','split2','mixed','melodic_variation']
def log(x):print(json.dumps(x,sort_keys=True),flush=True)
def check():
    q=[60,64,61,67,63,69,65,70,62,66];d=[4,8,4,12,4,8,4,4,8,12]
    assert score(q,[p+7 for p in q],d,[x*1.7 for x in d],(14,3,3))==0
    c=q[:4]+[q[4]]+q[4:];cd=d[:4]+[d[4]/2,d[4]/2]+d[5:]
    assert score(q,c,[8]*10,[8]*4+[4,4]+[8]*5,(14,3,3))==10
    log({"variable_duration_split_cost":score(q,c,d,cd,(14,3,3)),"note":"median changes after split; exact half penalty not guaranteed"})
    assert score(q,q,d,[8,4,12,4,8,4,12,8,4,4],(14,6,0))>0
    rng=random.Random(616)
    for i in range(60):
        a=[rng.randrange(60,68) for _ in range(10)];b=[rng.randrange(60,68) for _ in range(14)]
        if i%3==0:b[2:12]=[p+2 for p in a]
        z=weighted(a,b,4,2,6);v=score(a,b,[rng.randrange(2,15) for _ in a],[rng.randrange(2,15) for _ in b]);assert v==(None if z is None else z*5)
    log({'controls':3,'y5_equivalence':60,'pass':True})
def fixtures(seed):
    rng=random.Random(seed);motifs=[]
    pitches=[60,62,64,65,67,69,71,72];durations=[4,4,6,8,8,12,16]
    while len(motifs)<12:
        p=[rng.choice(pitches) for _ in range(10)];d=[rng.choice(durations) for _ in p]
        if len(set(p))>=5 and p not in [x[0] for x in motifs]:motifs.append((p,d))
    def flank(p,d):
        shift=rng.choice([-5,-3,3,5]);tempo=rng.choice([.75,1,1.25,1.5])
        p=[rng.choice(pitches) for _ in range(2)]+p+[rng.choice(pitches) for _ in range(2)]
        d=[rng.choice(durations) for _ in range(2)]+d+[rng.choice(durations) for _ in range(2)]
        return ([x+shift for x in p],[x*tempo for x in d])
    def alter(p,d,kind):
        p=p.copy();d=d.copy()
        if kind in ['pitch2','both']:p[2]+=1;p[7]-=1
        if kind in ['rhythm2','both']:d[1]*=1.5;d[6]*=.67
        if kind=='split2':
            for i in [6,2]:p[i:i+1]=[p[i]]*2;d[i:i+1]=[d[i]/2]*2
        if kind=='mixed':
            i=1;d[i-1]+=d[i];del p[i];del d[i]
            i=4;p[i:i+1]=[p[i]]*2;d[i:i+1]=[d[i]/2]*2
            i=7;p.insert(i,p[i-1]+1);d.insert(i,d[i-1]/2);d[i-1]/=2
        if kind=='melodic_variation':
            p[1]+=2;p[4]-=1;d[4]*=1.5;d[8]*=.67
        return flank(p,d)
    panels=[]
    for kind in KINDS:
        positive=[alter(p,d,kind) for p,d in motifs];neg=[]
        for p,d in motifs:
            # Shared opening, changed tail; matched rhythm for one negative.
            t=p[:6]+[rng.choice([x for x in pitches if x!=p[i]]) for i in range(6,10)]
            neg.append(flank(t,d.copy()))
            # Hard proxy: same 7 pitches but 3 different, substantially changed rhythmic pattern.
            t=p.copy()
            for i in [1,4,8]:t[i]=rng.choice([x for x in pitches if x!=p[i]])
            nd=[rng.choice([x for x in [2,4,8,16,24] if x!=z]) for z in d]
            neg.append(flank(t,nd))
        panels.append((kind,positive+neg))
    return motifs,panels
def evaluate(data,config):
    motifs,panels=data;rows=[];t=time.monotonic();weights,cap=config
    for kind,panel in panels:
        for i,(p,d) in enumerate(motifs):
            ss=[score(p,c,d,cd,weights,cap) for c,cd in panel];s=[1000000 if v is None else v for v in ss]
            rows.append((kind,s[i],min(x for j,x in enumerate(s) if j!=i)))
    return rows,time.monotonic()-t
def metrics(rows,cut):
    return {'n':len(rows),'unique_top1':sum(p<n for _,p,n in rows),'true_accept':sum(p<n and p<cut and p<1000000 for _,p,n in rows),'false_accept':sum(n<cut and n<1000000 for _,p,n in rows),'cut_exclusive':cut,
    'by_kind':{k:[sum(t==k and p<n and p<cut and p<1000000 for t,p,n in rows),sum(t==k and n<cut and n<1000000 for t,p,n in rows)] for k in KINDS}}
def main():
    check();digest=lambda x:hashlib.sha256(json.dumps(x).encode()).hexdigest()
    cal=fixtures(61051);log({'seed':61051,'cal_hash':digest(cal),'configs':CONFIGS})
    results={}
    for name,c in CONFIGS.items():
        rows,secs=evaluate(cal,c);cut=min(n for _,p,n in rows);m=metrics(rows,cut);results[name]=m
        log({'split':'cal','config':name,'seconds':secs,**m,'rows':rows})
    winner=max(CONFIGS,key=lambda n:results[n]['true_accept'])
    locks={name:{'config':CONFIGS[name],'cut':results[name]['cut_exclusive']} for name in dict.fromkeys(['pitch_only',winner])}
    with open('frozen.json','w') as f:json.dump({'winner':winner,'locks':locks,'cal_hash':digest(cal)},f,sort_keys=True)
    log({'winner':winner,'locks':locks})
    held=fixtures(61052)
    assert not {tuple(p) for p,d in cal[0]}&{tuple(p) for p,d in held[0]}
    log({'seed':61052,'diagnostic_hash':digest(held)})
    for name,l in locks.items():
        rows,secs=evaluate(held,l['config']);log({'split':'diagnostic','config':name,'seconds':secs,**metrics(rows,l['cut']),'rows':rows})
        if name=='pitch_only':log({'split':'diagnostic','config':'original_frozen_Y5_cut','seconds':secs,**metrics(rows,60)})
if __name__=='__main__':main()
