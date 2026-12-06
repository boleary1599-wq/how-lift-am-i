(function(root){
 function notes(frames){
  const out=[];let run=[];
  const flush=()=>{if(run.length>=3){const p=run.map(x=>x.midi).sort((a,b)=>a-b);out.push({pitch:Math.round(p[Math.floor(p.length/2)]),start:run[0].time})}run=[]};
  for(const f of frames){
   if(!Number.isFinite(f.midi)||!Number.isFinite(f.time))continue;
   if(run.length&&(Math.abs(f.midi-run[0].midi)>0.8||f.time-run.at(-1).time>0.09))flush();
   run.push(f);
  }flush();return out;
 }
 function compare(a,b){
  const minimum=6;if(a.length<minimum||b.length<minimum)return null;
  let best=null;
  for(let n=minimum;n<=Math.min(12,a.length,b.length);n++)for(let i=0;i<=a.length-n;i++)for(let j=0;j<=b.length-n;j++){
   const x=a.slice(i,i+n),y=b.slice(j,j+n);
   const sx=x.at(-1).start-x[0].start,sy=y.at(-1).start-y[0].start;
   if(sx<=0||sy<=0||new Set(x.map(z=>z.pitch)).size<3||new Set(y.map(z=>z.pitch)).size<3)continue;
   let pitch=0,timing=0;
   for(let k=1;k<n;k++){
    pitch+=Math.min(1,Math.abs((x[k].pitch-x[k-1].pitch)-(y[k].pitch-y[k-1].pitch))/3);
    timing+=Math.abs((x[k].start-x[0].start)/sx-(y[k].start-y[0].start)/sy);
   }
   const distance=(0.85*pitch+0.15*timing)/(n-1);
   // Prefer extended agreement over an equally good short fragment; never hide raw distance.
   const rank=distance+0.025*(12-n);
   if(!best||rank<best.rank-1e-10||(Math.abs(rank-best.rank)<1e-10&&n>best.notes))best={distance,rank,targetStart:x[0].start,candidateStart:y[0].start,notes:n,shift:y[0].pitch-x[0].pitch,tempoRatio:sx/sy};
  }return best;
 }
 root.HowLiftCompare={notes,compare};
 if(typeof module!=="undefined")module.exports={notes,compare};
})(typeof window!=="undefined"?window:globalThis);
