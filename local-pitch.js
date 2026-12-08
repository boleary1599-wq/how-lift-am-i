(function(root){
 // This estimates one dominant periodic pitch per frame. It is not a polyphonic melody transcription system.
 function extractPitch(samples,sr){
  const step=Math.max(1,Math.round(sr/8000)),rate=sr/step;
  const frame=512,hop=256,minLag=Math.ceil(rate/1000),maxLag=Math.floor(rate/80);
  const result=[];
  for(let offset=0;offset+frame*step<=samples.length;offset+=hop*step){
   const x=Array.from({length:frame},(_,i)=>samples[offset+i*step]);
   const mean=x.reduce((a,b)=>a+b,0)/frame;
   for(let i=0;i<frame;i++)x[i]-=mean;
   const rms=Math.sqrt(x.reduce((a,b)=>a+b*b,0)/frame);
   if(rms<0.005)continue;
   const scores=[];
   for(let lag=minLag;lag<=maxLag;lag++){
    let ab=0,aa=0,bb=0;
    for(let i=0;i<frame-lag;i++){ab+=x[i]*x[i+lag];aa+=x[i]*x[i];bb+=x[i+lag]*x[i+lag]}
    scores[lag]=ab/Math.sqrt(aa*bb||1);
   }
   const peak=Math.max(...scores.slice(minLag));
   if(peak<0.85)continue;
   let lag=minLag;
   for(;lag<maxLag;lag++)if(scores[lag]>=peak*0.95&&scores[lag]>= (scores[lag-1]??-1)&&scores[lag]>=scores[lag+1])break;
   if(lag===maxLag&&scores[lag]<peak*0.95)continue;
   // Refine the correlation peak without changing peak selection.
   const left=scores[lag-1],center=scores[lag],right=scores[lag+1];
   const curvature=left-2*center+right;
   const delta=Number.isFinite(curvature)&&curvature< -1e-9?Math.max(-0.5,Math.min(0.5,0.5*(left-right)/curvature)):0;
   const hz=rate/(lag+delta);
   result.push({time:offset/sr,hz,midi:69+12*Math.log2(hz/440),confidence:scores[lag]});
  }
  return result;
 }
 extractPitch.capabilities=Object.freeze({output:'single-pitch-frame-track',scope:'monophonic-or-dominant-periodic-component',polyphonicMelodyValidated:false});
 root.HowLiftPitch={extractPitch};
 if(typeof module!=="undefined")module.exports={extractPitch};
})(typeof window!=="undefined"?window:globalThis);
