"""Research-only weighted semiglobal edit alignment; costs in quarter units."""
import numpy as np
from numba import njit
from y4_alignment import _validate

@njit(cache=True)
def _solve(q,c,offsets,gap,split,minimum):
    m,n=len(q),len(c)
    limit=minimum
    best=100000
    for k in offsets:
        # state h = capped count of exact query-pitch matches, not substitutions.
        d=np.full((m+1,n+1,limit+1),100000,np.int32)
        d[0,:,0]=0
        for i in range(1,m+1):
            for j in range(n+1):
                for h in range(limit+1):
                    v=d[i-1,j,h]+gap
                    if v<d[i,j,h]:d[i,j,h]=v
                    if j:
                        v=d[i,j-1,h]+gap
                        if v<d[i,j,h]:d[i,j,h]=v
                        same=q[i-1]+k==c[j-1]
                        hh=min(limit,h+int(same))
                        v=d[i-1,j-1,h]+(0 if same else 4)
                        if v<d[i,j,hh]:d[i,j,hh]=v
                        # one exact query pitch against two equal consecutive candidate pitches.
                        if split>=0 and j>=2 and same and c[j-2]==c[j-1]:
                            v=d[i-1,j-2,h]+split
                            if v<d[i,j,hh]:d[i,j,hh]=v
        for j in range(n+1):
            if d[m,j,limit]<best:best=d[m,j,limit]
    return best

def weighted(q,c,gap=4,split=-1,minimum=0):
    _validate(q,c)
    if type(gap)!=int or type(split)!=int or type(minimum)!=int or not 1<=gap<=20 or not -1<=split<=20 or not 0<=minimum<=len(q):
        raise ValueError("invalid quarter-unit costs or minimum exact matches")
    a=np.array(q,dtype=np.int64);b=np.array(c,dtype=np.int64)
    shifts=np.unique((b[:,None]-a[None,:]).ravel())
    score=int(_solve(a,b,shifts,gap,split,minimum))
    return None if score>=100000 else score
