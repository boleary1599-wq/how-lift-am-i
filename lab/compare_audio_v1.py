"""Exploratory full-window comparison of two user-provided local files.
Not a calibrated detector; historical symbolic cutoffs are descriptive only.
"""
import argparse
import json
import numpy as np
from numpy.lib.stride_tricks import sliding_window_view
from audio_ingest_v1 import decode, dominant_events

def compare(a,b,length,cut):
    p=np.array([x['pitch'] for x in a], dtype=np.int16)
    q=np.array([x['pitch'] for x in b], dtype=np.int16)
    if min(len(p),len(q))<length:
        return {'length':length,'pairs':0,'status':'insufficient events'}
    A=sliding_window_view(p,length).copy(); A-=A[:,:1].copy()
    B=sliding_window_view(q,length).copy(); B-=B[:,:1].copy()
    best=length+1; below=0; ties=0; first=None
    for i in range(0,len(A),32):
        aa=A[i:i+32]; shape=(len(aa),len(B))
        prev=[np.full(shape,j,dtype=np.int16) for j in range(length+1)]
        for ii in range(1,length+1):
            curr=[np.full(shape,ii,dtype=np.int16)]
            for jj in range(1,length+1):
                curr.append(np.minimum(np.minimum(prev[jj]+1,curr[jj-1]+1),prev[jj-1]+(aa[:,ii-1,None]!=B[None,:,jj-1])))
            prev=curr
        d=prev[-1]; m=int(d.min())
        below+=int(np.sum(d<cut*length-1e-9))
        if m<best:
            best=m;ties=0
            x,y=np.argwhere(d==m)[0];first=(i+int(x),int(y))
        if m==best: ties+=int(np.sum(d==m))
    x,y=first
    return {'length':length,'pairs':len(A)*len(B),'min_edits':best,
            'below_prior_symbolic_cutoff':below,'ties':ties,
            'starts_seconds':[round(a[x]['start_frame']*1024/22050,3),round(b[y]['start_frame']*1024/22050,3)]}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('a'); parser.add_argument('b')
    args=parser.parse_args()
    a,b=[dominant_events(decode(p,22050,1)) for p in (args.a,args.b)]
    results=[compare(a,b,n,c) for n,c in [(10,.3),(14,6/14),(18,4/9)]]
    print(json.dumps({'status':'exploratory, no verdict','event_counts':[len(a),len(b)],'results':results},indent=2))

if __name__=='__main__':
    main()
