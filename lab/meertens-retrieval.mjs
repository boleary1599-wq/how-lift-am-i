import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {bestLocalMatch} from './melodic-analysis.mjs';
const rows=gunzipSync(readFileSync(process.argv[2])).toString().trim().split('\n').map(JSON.parse);
const tunes=[];let skipped=0;
for(const r of rows){const f=r.features;let start=0;const notes=f.midipitch.map((pitch,i)=>{const n={pitch,start,duration:f.duration[i]};start+=f.IOI[i]??0;return n});if(!r.tunefamily||notes.length<12||notes.some((n,i)=>!Number.isFinite(n.pitch)||!Number.isFinite(n.duration)||n.duration<=0||(i&&n.start<=notes[i-1].start))){skipped++;continue}tunes.push({id:r.id,family:r.tunefamily,notes});}
const counts={};for(const t of tunes)counts[t.family]=(counts[t.family]||0)+1;
const queries=tunes.filter(t=>counts[t.family]>1).sort((a,b)=>a.id.localeCompare(b.id)).filter((_,i)=>i%12===0);
if(!queries.length)throw Error('No eligible queries');
let top1=0,top5=0,mrr=0;const details=[];
for(const q of queries){const offset=Math.floor((q.notes.length-12)/2);const fragment=q.notes.slice(offset,offset+12);const ranked=tunes.filter(t=>t.id!==q.id).map(t=>({id:t.id,family:t.family,d:bestLocalMatch(fragment,t.notes).distance})).filter(t=>Number.isFinite(t.d)).sort((a,b)=>a.d-b.d||a.id.localeCompare(b.id));const negative=ranked.find(t=>t.family!==q.family);const positive=ranked.find(t=>t.family===q.family);const rank=ranked.findIndex(t=>t.family===q.family)+1;top1+=rank===1;top5+=rank>0&&rank<=5;mrr+=rank?1/rank:0;details.push({query:q.id,rank,positiveDistance:positive?.d??null,negativeOnlyDistance:negative?.d??null,negativeOnlyTop:negative?.id??null,top:ranked.slice(0,5).map(t=>({id:t.id,d:t.d,related:t.family===q.family}))});}
console.log(JSON.stringify({rows:rows.length,keys:Object.keys(rows[0]),features:Object.keys(rows[0].features),eligible:tunes.length,skipped,families:Object.keys(counts).length,queries:queries.length,top1:top1/queries.length,top5:top5/queries.length,mrr:mrr/queries.length,unrelatedTop1:1-top1/queries.length,negativeOnlyQueries:details.filter(x=>x.negativeOnlyDistance!==null).length,positiveBeatsNegative:details.filter(x=>x.positiveDistance!==null&&x.negativeOnlyDistance!==null&&x.positiveDistance<x.negativeOnlyDistance).length,details},null,2));
