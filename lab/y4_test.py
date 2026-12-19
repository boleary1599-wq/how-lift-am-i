"""Deterministic original motif benchmark; no tuning or catalogue claims."""
import itertools,random,json,time,statistics
from functools import lru_cache
from y4_alignment import gapped,anchored_fixed,edit

def brute(q,c):
    # Independent exhaustive enumeration of every segment and every possible transposition;
    # recursive edit recurrence rather than the semi-global matrix.
    best=len(q)
    for i in range(len(c)+1):
        for j in range(i,len(c)+1):
            for k in range(-127,128):
                @lru_cache(None)
                def f(a,b):
                    if a==len(q):return j-i-b
                    if b==j-i:return len(q)-a
                    return min(1+f(a+1,b),1+f(a,b+1),int(q[a]+k!=c[i+b])+f(a+1,b+1))
                best=min(best,f(0,0))
    return best

def validate_trace(q,c,r):
    i,j=0,r.start;edits=0
    for op in r.operations:
        if op in ('M','S'):
            assert (q[i]+r.offset==c[j])==(op=='M');i+=1;j+=1
        elif op=='D':i+=1
        elif op=='I':j+=1
        else:assert False
        edits+=op!='M'
    assert (i,j,edits)==(len(q),r.end,r.edits)
    assert 0<=r.start<=r.end<=len(c)

def log(x):print(json.dumps(x),flush=True)
q=[60,65,62,69,67,71,64,68,63,66]
cases={
'exact_transposed':[p+5 for p in q],
'missing_middle':q[:4]+q[5:],
'extra_middle':q[:4]+[77]+q[4:],
'split_middle':q[:4]+[q[4]]+q[4:],
'missing_first':q[1:],
'mixed':q[:2]+[77]+q[2:5]+q[6:],
'unrelated_repeated':[60]*10
}
expected={'exact_transposed':0,'missing_middle':1,'extra_middle':1,'split_middle':1,'missing_first':1,'mixed':2,'unrelated_repeated':9}
for name,c in cases.items():
    r=gapped(q,c);validate_trace(q,c,r);assert r.edits==expected[name],(name,r)
    log({'control':name,'fixed':anchored_fixed(q,c),'gapped':r.edits,'offset':r.offset,'segment':[r.start,r.end],'operations':''.join(r.operations)})
# Independent small exhaustive oracle and traceback tests, including shorter candidates.
rng=random.Random(401)
for _ in range(30):
    a=[rng.randrange(60,65) for i in range(rng.randrange(1,5))]
    b=[rng.randrange(60,65) for i in range(rng.randrange(1,6))]
    r=gapped(a,b);validate_trace(a,b,r);assert r.edits==brute(a,b),(a,b,r)
log({'oracle_checks':30,'status':'pass'})
for a,b in [([],q),(q,[]),([128],q),([60.3],q)]:
    try:gapped(a,b);assert False
    except ValueError:pass
# 12 distinct original motifs; generate a candidate per source and condition, with
# independent transpositions and unrelated flanks. All 12 queries share the panel.
rng=random.Random(20261220)
motifs=[]
while len(motifs)<12:
    p=[60]
    for _ in range(9):p.append(p[-1]+rng.choice([-5,-4,-3,-2,2,3,4,5]))
    if max(p)-min(p)<=22 and p not in motifs:motifs.append(p)
def variant(p,kind):
    shift=rng.choice([-7,-5,4,7]);p=[x+shift for x in p]
    if kind=='delete2':p=[x for i,x in enumerate(p) if i not in (0,5)]
    if kind=='insert2':p=p[:2]+[p[1]+1]+p[2:7]+[p[6]-1]+p[7:]
    if kind=='split2':p=p[:2]+[p[1]]+p[2:7]+[p[6]]+p[7:]
    if kind=='mixed':p=p[1:5]+[p[4]+1]+p[5:7]+[p[6]]+p[7:]
    return [rng.randrange(48,73) for _ in range(3)]+p+[rng.randrange(48,73) for _ in range(3)]
for kind in ['exact','delete2','insert2','split2','mixed']:
    panel=[variant(p,kind) for p in motifs]
    for method in ['fixed','gapped']:
        start=time.monotonic();source=[];negative=[];wins=0;ties=0
        for i,p in enumerate(motifs):
            if method=='fixed':scores=[anchored_fixed(p,c) for c in panel]
            else:
                results=[gapped(p,c) for c in panel]
                for c,r in zip(panel,results):validate_trace(p,c,r)
                scores=[r.edits for r in results]
            s=scores[i];n=min(v for j,v in enumerate(scores) if j!=i)
            source.append(s);negative.append(n);wins+=s<n;ties+=s==n
        log({'condition':kind,'method':method,'queries':12,'comparisons':144,'unique_top1':wins,'ties_for_top1':ties,'source_edits':source,'closest_absent_edits':negative,
             'mean_source_edits':statistics.mean(source),'mean_closest_absent_edits':statistics.mean(negative),'seconds':time.monotonic()-start})
