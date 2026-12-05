// 029M: audit existing detector against independently annotated recording.
import {readFileSync} from 'node:fs';
import {detect} from './engine.mjs';
const [pcm,annotation]=process.argv.slice(2);
if(!pcm||!annotation)throw Error('Usage: node lab/score-audit.mjs recording.raw annotation.json');
const raw=readFileSync(pcm), ref=JSON.parse(readFileSync(annotation,'utf8'));
if(!ref.scoreSource||!ref.recordingSource||!Array.isArray(ref.notes)||!ref.notes.length)throw Error('Missing score/recording provenance or annotations');
let end=0;
for(const n of ref.notes){if(!Number.isFinite(n.start)||!Number.isFinite(n.end)||n.start<end||n.end<=n.start||n.end>raw.length/32000||!Number.isInteger(n.pitch)||n.pitch<0||n.pitch>127)throw Error('Invalid or overlapping reference note');end=n.end}
const rows=[];
for(let offset=0;offset+1920<=raw.length/2;offset+=4800){
 const start=offset/16000,stop=start+.12;
 const n=ref.notes.find(n=>n.start<=start&&n.end>=stop);
 if(!n)continue;
 const x=Float64Array.from({length:1920},(_,i)=>raw.readInt16LE(2*(offset+i))/32768);
 const actual=detect(x)?.notes??[];
 rows.push({start,expected:n.pitch,actual,hit:actual.includes(n.pitch),upper:Math.max(...actual)===n.pitch,outOfRange:n.pitch<45||n.pitch>88});
}
if(!rows.length)throw Error('No fully annotated analysis windows');
const count=k=>rows.filter(r=>r[k]).length;
console.log(JSON.stringify({scoreAudit029M:{scoreSource:ref.scoreSource,recordingSource:ref.recordingSource,frames:rows.length,anyPitchHits:count('hit'),upperPitchHits:count('upper'),outOfRange:count('outOfRange'),rows}},null,2));
