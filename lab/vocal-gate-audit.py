"""Reference-independent vocal gates; report every predeclared setting, not a fitted winner."""
import sys,json
import numpy as np
import librosa
import essentia.standard as es
import mir_eval
audio,ref=sys.argv[1:3]
y,sr=librosa.load(audio,sr=44100,mono=True)
r=np.loadtxt(ref,delimiter=',',ndmin=2)
r=r[(r[:,0]>=0)&(r[:,0]<len(y)/sr)]
p,c=es.PredominantPitchMelodia(frameSize=2048,hopSize=128,sampleRate=sr)(y.astype(np.float32))
t=np.arange(len(p))*128/sr
rms=librosa.feature.rms(y=y,frame_length=2048,hop_length=128)[0]
db=20*np.log10(np.maximum(rms,1e-10)/max(np.max(rms),1e-10))
db=np.interp(t,np.arange(len(db))*128/sr,db)
f,_,prob=librosa.pyin(y,fmin=55,fmax=2093,sr=sr,frame_length=4096,hop_length=256)
ft=np.arange(len(f))*256/sr
nearest=np.clip(np.round(t*sr/256).astype(int),0,len(f)-1)
agreement=np.isfinite(f[nearest]) & (np.abs(1200*np.log2(np.maximum(p,1e-10)/np.maximum(f[nearest],1e-10)))<=100)
for name,mask in [('baseline',np.ones(len(p),bool)),('energy-45',db>=-45),('energy-35',db>=-35),('energy-25',db>=-25),('agreement',agreement),('energy-35+agreement',(db>=-35)&agreement)]:
    gated=np.where(mask,p,0)
    metrics=mir_eval.melody.evaluate(r[:,0],r[:,1],t,gated)
    print(json.dumps({'gate':name,'reference':ref,'metrics':{k:float(v) for k,v in metrics.items()}}))
