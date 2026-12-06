"""Compare predominant melody extractors on the same reference time grid."""
import sys,json
import numpy as np
import librosa
import essentia.standard as es
import mir_eval
audio,ref=sys.argv[1:3]
label=sys.argv[3] if len(sys.argv)>3 else 'mix'
r=np.loadtxt(ref,delimiter=',',ndmin=2)
y,sr=librosa.load(audio,sr=44100,mono=True)
r=r[(r[:,0]>=0)&(r[:,0]<len(y)/sr)]
def score(name,t,p):
    p=np.nan_to_num(p,nan=0.0)
    result=mir_eval.melody.evaluate(r[:,0],r[:,1],t,p)
    print(json.dumps(dict(method=name,audio=audio,reference=ref,metrics={k:float(v) for k,v in result.items()})))
f,_,_=librosa.pyin(y,fmin=55,fmax=2093,sr=sr,frame_length=4096,hop_length=256)
score('pYIN '+label,librosa.times_like(f,sr=sr,hop_length=256),f)
pitch,confidence=es.PredominantPitchMelodia(frameSize=2048,hopSize=128,sampleRate=44100)(y.astype(np.float32))
score('MELODIA '+label,np.arange(len(pitch))*128/44100,pitch)
