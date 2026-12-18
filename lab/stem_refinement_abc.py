import numpy as np
from scipy.io import wavfile
from scipy.signal import stft, istft
from scipy.ndimage import gaussian_filter
from pathlib import Path
import json
import argparse
parser=argparse.ArgumentParser()
parser.add_argument('mix',type=Path,help='Aligned stereo float32 44.1kHz WAV')
parser.add_argument('stems',type=Path,help='Directory containing PCM16 stereo WAV stems')
parser.add_argument('out',type=Path,help='Output directory for level-matched other-stem previews')
a=parser.parse_args()
a.out.mkdir(parents=True,exist_ok=True)
names=['drums','bass','vocals','other']
fs,x=wavfile.read(a.mix)
inputs=[wavfile.read(a.stems/(n+'.wav')) for n in names]
assert fs==44100 and x.dtype==np.float32 and x.ndim==2 and x.shape[1]==2 and np.isfinite(x).all()
assert all(rate==fs and y.dtype==np.int16 and y.shape==x.shape for rate,y in inputs)
s=np.array([y.astype('float32')/32768 for _,y in inputs])
def spec(a):
    return stft(a.T,fs=fs,nperseg=2048,noverlap=1536,axis=-1)[2]
X=spec(x); S=np.array([spec(y) for y in s])
# Joint stereo power, smooth modestly in time/frequency to avoid isolated spectral holes.
P=gaussian_filter(np.sum(np.abs(S)**2,axis=1),sigma=(0,.65,1.3))
P+=1e-12
W=P/P.sum(axis=0,keepdims=True)
res=X-S.sum(axis=0)
R=S+W[:,None]*res[None]
# Blend soft mixture masks with residual-corrected stems, not an aggressive hard gate.
Q=P**1.15; Q/=Q.sum(axis=0,keepdims=True)
C=.7*R+.3*Q[:,None]*X[None]
def inverse(Z):
    return np.array([istft(z,fs=fs,nperseg=2048,noverlap=1536, time_axis=-1,freq_axis=-2)[1].T[:len(x)] for z in Z])
r=inverse(R); c=inverse(C)
rms=lambda a:float(np.sqrt(np.mean(a*a)))
def err(a):return rms(x-a.sum(axis=0))
metrics={'baseline_reconstruction_rms':err(s),'residual_reconstruction_rms':err(r),'mask_reconstruction_rms':err(c),'baseline_other_rms':rms(s[3]),'residual_other_rms':rms(r[3]),'mask_other_rms':rms(c[3]),'residual_other_change_rms':rms(r[3]-s[3]),'mask_other_change_rms':rms(c[3]-s[3])}
assert np.isfinite(c).all() and err(c)<1e-6 and err(r)<1e-6
# Level-matched A/B, common safety gain for all three.
variants=[s[3],r[3],c[3]]
target=rms(variants[0]); variants=[y*target/max(rms(y),1e-12) for y in variants]
g=min(1,.98/max(np.max(np.abs(y)) for y in variants))
for name,y in zip(['A-baseline','B-residual','C-soft-mask'],variants):
    y=y*g
    assert np.max(np.abs(y))<=.981
    wavfile.write(a.out/(name+'.wav'),fs,np.round(y*32767).astype('int16'))
metrics['comparison_common_gain']=float(g)
print(json.dumps(metrics,indent=2))
(a.out/'metrics.json').write_text(json.dumps(metrics,indent=2))

