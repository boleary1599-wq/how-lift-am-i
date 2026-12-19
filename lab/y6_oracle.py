"""Independent exhaustive recursive score audit on short original sequences."""
import math,random,statistics
from functools import lru_cache
from y6_alignment import score
def oracle(q,c,qd,cd,w,cap,minimum):
    wp,wr,wc=w; a=[x/statistics.median(qd) for x in qd]; b=[x/statistics.median(cd) for x in cd]
    sign=lambda x:(x>0)-(x<0)
    def contour(i,j):
        return wc*int(i>0 and j>0 and sign(q[i]-q[i-1])!=sign(c[j]-c[j-1]))
    def rhythm(x,y):return round(wr*min(1,abs(math.log2(x/y))))
    best=1000000
    for k in {y-x for x in q for y in c}:
        for start in range(len(c)+1):
            for stop in range(start,len(c)+1):
                @lru_cache(None)
                def rec(i,j,h):
                    if i==len(q) and j==stop:return 0 if h>=minimum else 1000000
                    vals=[1000000]
                    if i<len(q):vals.append(20+rec(i+1,j,h))
                    if j<stop:vals.append(20+rec(i,j+1,h))
                    if i<len(q) and j<stop:
                        e=abs(q[i]+k-c[j]);same=int(e==0)
                        vals.append(round(wp*min(1,e/cap))+rhythm(a[i],b[j])+contour(i,j)+rec(i+1,j+1,h+same))
                        if j+1<stop and same and c[j]==c[j+1]:
                            ratio=a[i]/(b[j]+b[j+1])
                            if wr==0 or 2/3<=ratio<=1.5:
                                vals.append(10+rhythm(a[i],b[j]+b[j+1])+contour(i,j)+rec(i+1,j+2,h+1))
                    return min(vals)
                best=min(best,rec(0,start,0))
    return None if best>=1000000 else best
r=random.Random(61617)
for _ in range(24):
    q=[r.randrange(60,65) for _ in range(4)];c=[r.randrange(60,65) for _ in range(5)]
    qd=[r.choice([4,8,12]) for _ in q];cd=[r.choice([4,8,12]) for _ in c]
    for w,cap in [((20,0,0),3),((14,3,3),3),((14,6,0),1)]:
        expected=oracle(q,c,qd,cd,w,cap,2);actual=score(q,c,qd,cd,w,cap,2)
        assert expected==actual,(q,c,qd,cd,w,cap,expected,actual)
print('72 independent score-oracle comparisons PASS')
