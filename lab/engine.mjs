export function detect(samples){
 const N=1920;if(samples.length!==N)throw Error('Expected 1920 samples at 16 kHz');
 const w=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(N-1))), y=Float64Array.from(samples,(v,i)=>v*w[i]);
 const dot=(a,b)=>{let s=0;for(let i=0;i<N;i++)s+=a[i]*b[i];return s};const energy=dot(y,y);if(!energy)return null;
 const cache=new Map();function basis(f,p){const key=f.toFixed(8)+':'+p;if(!cache.has(key))cache.set(key,Float64Array.from(w,(v,i)=>v*(p?Math.sin(2*Math.PI*f*i/16000):Math.cos(2*Math.PI*f*i/16000))));return cache.get(key)}
 function fit(a,b,H){const cols=[],map=[],freq=[];for(const m of [a,b])for(let h=1;h<=H;h++)for(let p=0;p<2;p++){const f=440*2**((m-69)/12)*h;const c=basis(f,p);let j=cols.indexOf(c);if(j<0){j=cols.length;cols.push(c)}map.push(j)}
 const q=[],R=[];for(let j=0;j<cols.length;j++){const v=cols[j].slice();R[j]=[];for(let k=0;k<j;k++){const d=dot(q[k],v);R[k][j]=d;for(let i=0;i<N;i++)v[i]-=d*q[k][i]}const norm=Math.sqrt(dot(v,v));R[j][j]=norm;for(let i=0;i<N;i++)v[i]/=norm;q.push(v)}const z=q.map(v=>dot(v,y));const err=Math.max(0,energy-z.reduce((s,v)=>s+v*v,0));const c=z.slice();for(let j=c.length-1;j>=0;j--){for(let k=j+1;k<c.length;k++)c[j]-=R[j][k]*c[k];c[j]/=R[j][j]}const count=cols.map((_,j)=>map.filter(k=>k===j).length);const amp=map.map(j=>c[j]/count[j]);let penalty=0;for(const i of [0,2*H])penalty+=100*Math.max(0,Math.hypot(amp[i+2],amp[i+3])-2.1*Math.hypot(amp[i],amp[i+1]))**2;return {a,b,err,penalty}}
 function scan(H){const all=[];for(let a=45;a<=88;a++)for(let b=a+1;b<=88;b++)all.push(fit(a,b,H));all.sort((a,b)=>a.err-b.err);return all}
 let all=scan(2),H=2;if(all[0].err>1e-8*energy){all=scan(4);H=4}let best=all.slice(0,12).sort((a,b)=>a.err+a.penalty-b.err-b.penalty)[0];if(best.b-best.a===24){const alt=all.find(x=>x.a===best.a&&x.b===best.a+12);if(alt.err<=best.err+1e-6*energy)best=alt}return {notes:[best.a,best.b],harmonics:H,residual:best.err/energy};
}
