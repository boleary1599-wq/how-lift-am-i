"""Y4 research-only, pitch-only gapped local query matching. No lift verdict."""
from dataclasses import dataclass

@dataclass(frozen=True)
class Alignment:
    edits: int
    offset: int
    start: int
    end: int
    operations: tuple
    query_length: int
    @property
    def distance(self):
        return self.edits / self.query_length

def _validate(q,c):
    if not q or not c or any(type(p) is not int or not 0<=p<=127 for p in (*q,*c)):
        raise ValueError("nonempty MIDI pitch sequences required")

def edit(q,c):
    """Unit substitution/insertion/deletion, global boundaries."""
    row=list(range(len(c)+1))
    for i,p in enumerate(q,1):
        nextrow=[i]
        for j,r in enumerate(c,1):
            nextrow.append(min(row[j]+1,nextrow[-1]+1,row[j-1]+(p!=r)))
        row=nextrow
    return row[-1]

def anchored_fixed(q,c):
    """Existing baseline restricted to one full query, all equal-length candidate windows."""
    _validate(q,c)
    if len(c)<len(q): return None
    a=[p-q[0] for p in q]
    return min(edit(a,[p-w[0] for p in w]) for i in range(len(c)-len(q)+1)
               for w in [c[i:i+len(q)]])

def _offsets(q,c):
    # Complete: any optimum with a pitch match uses one such offset;
    # all-mismatch solutions cannot get cheaper from a different offset.
    return sorted({b-a for a in q for b in c},key=lambda k:(abs(k),k))

def gapped(q,c):
    """Semi-global Needleman-Wunsch unit-cost distance, whole query to any candidate segment.
    Free candidate flanks, paid internal gaps; explicit global transposition search.
    A repeated/split note may be skipped as one insertion; no special merge discount yet.
    """
    _validate(q,c)
    m,n=len(q),len(c)
    result=None;bestkey=None
    for k in _offsets(q,c):
        # Each cell stores (edits, -exact matches) to break traceback ties.
        d=[[(0,0) for _ in range(n+1)] for _ in range(m+1)]
        ptr=[['' for _ in range(n+1)] for _ in range(m+1)]
        for i in range(1,m+1):
            d[i][0]=(i,0);ptr[i][0]='D'
            for j in range(1,n+1):
                same=q[i-1]+k==c[j-1]
                a,b=d[i-1][j-1]; diag=(a+int(not same),b-int(same))
                a,b=d[i-1][j]; delete=(a+1,b)
                a,b=d[i][j-1]; insert=(a+1,b)
                value,op=min(((diag,'M' if same else 'S'),(delete,'D'),(insert,'I')),key=lambda z:z[0])
                d[i][j]=value;ptr[i][j]=op
        for end in range(n+1):
            key=(*d[m][end],abs(k),k,end)
            if bestkey is not None and key>=bestkey:continue
            i,j=m,end;ops=[]
            while i:
                op=ptr[i][j];ops.append(op)
                if op in ('M','S'):i-=1;j-=1
                elif op=='D':i-=1
                elif op=='I':j-=1
                else:raise AssertionError("traceback")
            result=Alignment(d[m][end][0],k,j,end,tuple(reversed(ops)),m)
            bestkey=key
    return result
