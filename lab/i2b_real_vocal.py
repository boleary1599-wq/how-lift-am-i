"""Research-only I2b: real human vocal audio -> existing frozen FFT -> SP0CK.
Known-origin retrieval, not independent works, and other-title proxy negatives.
No audio, annotation sequences or derived note sequences written to shared outputs.
"""
from pathlib import Path
import json, hashlib, wave, math, time, sys, tempfile
import numpy as np
from i1_audio_to_spock import Event, extract_audio, match, validate
from y7_test import parse
from y6_alignment import score
ROOT=Path(__file__).resolve().parent
DATA=ROOT/'private'
YR=ROOT.parent/'y9'
HASHES={'vocadito_1.wav':'b509768315efad8120183b48e01d6090f1649d5bcc691241940dc7a100274ab8','vocadito_1_notesA1.csv':'974fdcddce8db5c7bca52e2752d70f6f60efac105a46a6536a11c6f02d33c7b3','vocadito_1_notesA2.csv':'726bc1527d766e85a9cfbb013c5393be7f93814fdd4ab3bb77f0783232484786'}
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def refs(name):
    a=np.loadtxt(DATA/f'vocadito_1_notes{name}.csv',delimiter=',')
    es=[]
    for i,(on,hz,dur) in enumerate(a):
        # deposited decimal boundaries may overlap by 1 ns; clip that rounding only.
        if i+1<len(a) and on+dur>a[i+1,0]:
            assert on+dur-a[i+1,0]<2e-9
            dur=a[i+1,0]-on
        es.append(Event(int(np.rint(69+12*np.log2(hz/440))),float(on),float(dur)))
    return validate(es)
def symbolic_negatives():
    m=json.loads((YR/'y9-manifest.json').read_text())
    out={}
    for r in m['sources']:
        notes,_=parse(YR/'scores'/f"{r['id']}.xml",r['md5']);t=0.;events=[]
        for p,d in notes:
            events.append(Event(p,t,d));t+=d
        out[f"title_{r['id']}"]=validate(events)
    assert len(out)==24
    return out
def mix_file(path):
    # Reuse Y3b's fixed accompaniment recipe; independent wave PCM writer.
    with wave.open(str(DATA/'vocadito_1.wav'),'rb') as r:
        sr=r.getframerate();assert (r.getnchannels(),r.getsampwidth(),sr)==(1,2,44100)
        voice=np.frombuffer(r.readframes(r.getnframes()),dtype='<i2').astype(float)/32768
    rng=np.random.default_rng(17);back=np.zeros_like(voice)
    def add(start,seconds,pitches,amp,noise=False):
        i=int(start*sr);n=min(int(seconds*sr),len(back)-i)
        if n<=0:return
        t=np.arange(n)/sr;env=np.minimum(1,t/.008)*np.exp(-t*5)*np.minimum(1,(n/sr-t)/.015)
        sig=rng.normal(0,1,n) if noise else sum((np.sin(2*np.pi*440*2**((p-69)/12)*t)+.25*np.sin(4*np.pi*440*2**((p-69)/12)*t)) for p in pitches)/len(pitches)
        back[i:i+n]+=amp*sig*env
    for i,start in enumerate(np.arange(0,len(voice)/sr,.5)):
        p=[48,53,55,50][i//4%4];add(start,.46,[p],.7);add(start+.12,.36,[p+12,p+16,p+19],.4);add(start+.25,.06,[],.16,True)
    rms=lambda v:np.sqrt(np.mean(v*v))
    back*=rms(voice)/rms(back);mix=voice+back;gain=min(1.,.95/np.max(np.abs(mix)));mix*=gain
    with wave.open(str(path),'wb') as f:f.setparams((1,2,sr,0,'NONE','not compressed'));f.writeframes(np.floor(mix*32768).astype('<i2').tobytes())
    return {'seconds':len(voice)/sr,'voice_backing_db':20*np.log10(rms(voice)/rms(back)),'gain':gain,'mix_sha256':digest(path)}
def windows(es):
    assert len(es)>=30
    for name,s in [('opening',0),('middle',len(es)//2-5),('ending',len(es)-10)]:yield name,es[s:s+10]
def audit_match(ref,obs):
    # independent bipartite matching by augmenting paths, exact pitch and +/-50 ms.
    edges=[[j for j,o in enumerate(obs) if o.pitch==r.pitch and abs(o.onset-r.onset)<=.05+1e-10] for r in ref]
    used={}
    def visit(i,seen):
        for j in edges[i]:
            if j in seen:continue
            seen.add(j)
            if j not in used or visit(used[j],seen):used[j]=i;return True
        return False
    tp=sum(visit(i,set()) for i in range(len(ref)))
    return {'ref':len(ref),'pred':len(obs),'tp':tp,'f1':2*tp/(len(ref)+len(obs))}
def audit_cost(q,c):
    # Direct API crosscheck with frozen scorer, independent of adapter sorting.
    return score([x.pitch for x in q],[x.pitch for x in c],[x.duration for x in q],[x.duration for x in c],(20,0,0),3) if len(c)>=6 else None
def main():
    assert all(digest(DATA/n)==h for n,h in HASHES.items())
    annotations={k:refs(k) for k in ('A1','A2')}
    neg=symbolic_negatives();results=[];t=time.monotonic()
    with tempfile.TemporaryDirectory(prefix='lifted-i2b-') as td:
        path=Path(td)/'mix.wav';mix_meta=mix_file(path)
        audio={'clean':extract_audio(DATA/'vocadito_1.wav'),'mix':extract_audio(path)}
        assert audio['clean']==extract_audio(DATA/'vocadito_1.wav')
        for method,obs in audio.items():
            for ann,ref in annotations.items():
                for direction,queries,origin in [('reference_to_audio',ref,obs),('audio_to_reference',obs,ref)]:
                    for pos,q in windows(queries):
                        present=match(q,dict(neg,origin=origin));absent=match(q,neg)
                        a=next(r for r in present['ranked'] if r['id']=='origin')
                        assert a['cost']==audit_cost(q,origin)
                        assert absent['ranked']==[r for r in present['ranked'] if r['id']!='origin']
                        assert all(r['below_lab_cutoff']==(r['cost'] is not None and r['cost']<27) for r in present['ranked'])
                        results.append({'audio':method,'annotation':ann,'direction':direction,'window':pos,'query_onset_range':[q[0].onset,q[-1].onset+q[-1].duration],'origin_cost':a['cost'],'origin_rank':1+sum(r['cost'] is not None and (a['cost'] is None or r['cost']<a['cost']) for r in absent['ranked']),'unique_accepted_origin':present['unique_accepted_lead']=='origin','any_absent_below_cutoff':any(r['below_lab_cutoff'] for r in absent['ranked']),'absent_unique_accepted':absent['unique_accepted_lead'],'nearest_proxy':absent['ranked'][0]})
        diagnostics={method:{ann:audit_match(ref,obs) for ann,ref in annotations.items()} for method,obs in audio.items()}
        print(json.dumps({'schema':'I2b-real-vocal-known-origin','source':'vocadito_1 CC BY 4.0','model':'audio-ingest-v1 dominant events and frozen Y6 cap3','mix':mix_meta,'note_event_diagnostic':diagnostics,'negative_count':len(neg),'rows':results,'duration_seconds':time.monotonic()-t},indent=2))
    assert not path.exists() and all(digest(DATA/n)==h for n,h in HASHES.items())
if __name__=='__main__':main()
