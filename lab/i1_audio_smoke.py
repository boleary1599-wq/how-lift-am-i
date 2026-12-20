"""Actual synthesized WAV -> frozen FFT baseline -> ten event query -> Y6.
Test engineering only; no synthetic audio published.
"""
import tempfile,wave,json,math,hashlib
from pathlib import Path
import numpy as np
from i1_audio_to_spock import Event,validate,extract_audio,match
def render(path,notes,tempo=1):
    sr=22050;parts=[]
    for p in notes:
        n=int(sr*.5*tempo);t=np.arange(n)/sr
        f=440*2**((p-69)/12)
        envelope=np.minimum(1,t/.015)*np.minimum(1,(n/sr-t)/.015)
        sig=.55*np.sin(2*np.pi*f*t)*envelope
        parts.extend([sig,np.zeros(int(sr*.21*tempo))])
    y=np.concatenate(parts) if parts else np.zeros(sr*2)
    with wave.open(str(path),'wb') as w:w.setparams((1,2,sr,0,'NONE','not compressed'));w.writeframes(np.rint(y*32767).astype('<i2').tobytes())
def digest(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def main():
    motif=[57,61,64,62,69,65,60,67,63,59]
    cases={'query':motif,'origin':[p+5 for p in motif], 'other1':[62,62,63,64,65,66,67,68,69,70], 'other2':[71,65,68,62,66,70,57,59,64,60], 'silence':[]}
    with tempfile.TemporaryDirectory() as d:
        p=Path(d)
        for name,notes in cases.items():render(p/(name+'.wav'),notes,1.2 if name=='origin' else 1)
        hashes={name:digest(p/(name+'.wav')) for name in cases}
        ev={name:extract_audio(p/(name+'.wav')) for name in cases}
        assert len(ev['query'])==10 and len(ev['origin'])==10 and not ev['silence']
        assert ev['query']==extract_audio(p/'query.wav')
        result=match(ev['query'],{k:v for k,v in ev.items() if k!='query'})
        absence=match(ev['query'],{k:v for k,v in ev.items() if k not in ('query','origin')})
        ties=match(ev['query'],{'a':ev['origin'],'b':ev['origin']})
        assert ties['unique_accepted_lead'] is None
        assert all(digest(p/(name+'.wav'))==h for name,h in hashes.items())
        try:validate([Event(60,1,.2),Event(61,.9,.3)]);raise AssertionError('overlap accepted')
        except ValueError:pass
        print(json.dumps({'extracted_counts':{k:len(v) for k,v in ev.items()},'present':result,'absent':absence,'tie_abstained':True,'sources_unchanged':True},indent=2))
        assert result['unique_accepted_lead']=='origin' and absence['unique_accepted_lead'] is None
if __name__=='__main__':main()
