// Independent edit-alignment research route; no calibrated lift rating.
export function alignVariant(q,t){
 if(q.length<5||t.length<5)throw Error('Need five notes');
 for(const a of [q,t])for(let i=0;i<a.length;i++)if(!Number.isFinite(a[i].pitch)||!Number.isFinite(a[i].start)||(i&&a[i].start<=a[i-1].start))throw Error('Invalid ordered notes');
 const span=a=>a.at(-1).start-a[0].start;
 const shifts=new Set(q.flatMap(a=>t.map(b=>b.pitch-a.pitch)));
 let best={distance:Infinity};
 for(const shift of shifts){
 const m=q.length,n=t.length,d=Array.from({length:m+1},()=>Array(n+1).fill(0)),p=Array.from({length:m+1},()=>Array(n+1).fill(''));
 for(let i=1;i<=m;i++){d[i][0]=i*.7;p[i][0]='D';}
 for(let j=1;j<=n;j++){d[0][j]=j*.7;p[0][j]='I';}
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){
 const pitch=Math.min(1,Math.abs(q[i-1].pitch+shift-t[j-1].pitch)/3);
 const time=Math.abs((q[i-1].start-q[0].start)/span(q)-(t[j-1].start-t[0].start)/span(t));
 const opts=[[d[i-1][j-1]+.85*pitch+.15*time,'M'],[d[i-1][j]+.7,'D'],[d[i][j-1]+.7,'I']].sort((a,b)=>a[0]-b[0]);
 [d[i][j],p[i][j]]=opts[0];
 }
 const distance=d[m][n]/Math.max(m,n);
 if(distance>=best.distance)continue;
 let i=m,j=n;const pairs=[];let inserted=0,deleted=0;
 while(i||j){const op=p[i][j];if(op==='M'){pairs.push([--i,--j]);}else if(op==='D'){i--;deleted++;}else{j--;inserted++;}}
 pairs.reverse();
 best={distance,shift,inserted,deleted,pairs,exactPitchMatches:pairs.filter(([a,b])=>q[a].pitch+shift===t[b].pitch).length,queryCoverage:pairs.length/m};
 }
 return best;
}
