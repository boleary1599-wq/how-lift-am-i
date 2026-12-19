"""Experimental Y6 pitch/relative-duration/contour weighted semiglobal alignment."""
import numpy as np
from numba import njit
from y4_alignment import _validate

@njit(cache=True)
def _solve(q,c,qd,cd,offsets,wp,wr,wc,cap,minimum):
    m,n=len(q),len(c);best=1000000
    # Relative durations normalize median from entire supplied sequence, tempo-invariant.
    rq=qd/np.median(qd);rc=cd/np.median(cd)
    for k in offsets:
        d=np.full((m+1,n+1,minimum+1),1000000,np.int32)
        d[0,:,0]=0
        for i in range(1,m+1):
            for j in range(n+1):
                for h in range(minimum+1):
                    v=d[i-1,j,h]+20
                    if v<d[i,j,h]:d[i,j,h]=v
                    if j:
                        v=d[i,j-1,h]+20
                        if v<d[i,j,h]:d[i,j,h]=v
                        error=abs(q[i-1]+k-c[j-1]);same=error==0
                        pitch=int(round(wp*min(1.,error/cap)))
                        rhythm=int(round(wr*min(1.,abs(np.log2(rq[i-1]/rc[j-1])))))
                        contour=0
                        if i>1 and j>1:
                            contour=wc*int(np.sign(q[i-1]-q[i-2])!=np.sign(c[j-1]-c[j-2]))
                        hh=min(minimum,h+int(same))
                        v=d[i-1,j-1,h]+pitch+rhythm+contour
                        if v<d[i,j,hh]:d[i,j,hh]=v
                        if j>=2 and same and c[j-2]==c[j-1]:
                            ratio=rq[i-1]/(rc[j-1]+rc[j-2])
                            if wr==0 or (2/3<=ratio<=1.5):
                                rhythm2=int(round(wr*min(1.,abs(np.log2(ratio)))))
                                contour2=0
                                if i>1 and j>2:
                                    contour2=wc*int(np.sign(q[i-1]-q[i-2])!=np.sign(c[j-2]-c[j-3]))
                                v=d[i-1,j-2,h]+10+rhythm2+contour2
                                if v<d[i,j,hh]:d[i,j,hh]=v
        for j in range(n+1):
            if d[m,j,minimum]<best:best=d[m,j,minimum]
    return best

def score(q,c,qd,cd,weights=(20,0,0),cap=1,minimum=6):
    _validate(q,c)
    if len(qd)!=len(q) or len(cd)!=len(c):raise ValueError("duration count mismatch")
    a=np.asarray(q,dtype=np.int64);b=np.asarray(c,dtype=np.int64)
    ad=np.asarray(qd,dtype=np.float64);bd=np.asarray(cd,dtype=np.float64)
    if not np.all(np.isfinite(ad)) or not np.all(np.isfinite(bd)) or np.any(ad<=0) or np.any(bd<=0):raise ValueError("positive finite durations required")
    if len(weights)!=3 or sum(weights)!=20 or any(type(x)!=int or x<0 for x in weights) or cap not in (1,3) or not 0<=minimum<=len(q):raise ValueError("invalid parameters")
    offsets=np.unique((b[:,None]-a[None,:]).ravel())
    v=int(_solve(a,b,ad,bd,offsets,*weights,cap,minimum))
    return None if v>=1000000 else v
