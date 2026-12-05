// 029M: audit existing detector against independently annotated recording.
import {readFileSync} from 'node:fs';
import {detect} from './engine.mjs';
const [pcm,annotation]=process.argv.slice(2);
if(!pcm||!annotation)throw Error('Usage: node lab/score-audit.mjs recording.raw annotation.json');
const raw=readFileSync(pcm), ref=JSON.parse(readFileSync(annotation,'utf8'));
if(!ref.scoreSource||!ref.recordingSource||!Array.isArray(ref.notes))throw Error('Missing score/recording provenance or annotation array');
if(!ref.notes.length){console.log(JSON.stringify({scoreAudit029M:{status:'NO_VOICED_REFERENCE',scoreSource:ref.scoreSource,recordingSource:ref.recordingSource,testedWindows:0,anyPitchHits:null,upperPitchHits:null}}));process.exit(0)}
let end=0;
for(const n of ref.notes){if(!Number.isFinite(n.start)||!Number.isFinite(n.end)||n.start<end||n.end<=n.start||n.end>raw.length/32000||!Number.isInteger(n.pitch)||n.pitch<0||n.pitch>127)throw Error('Invalid or overlapping reference note');end=n.end}
const candidates=[];
for(let offset=0;offset+1920<=raw.length;offset+=4800){
 const start=offset/32000,stop=start+.12;
 const n=ref.notes.find(n=>n.start<=start&&n.end>=stop);
 if(n)candidates.push({offset,start,expected:n.pitch});
}
const limit=Math.max(1,Number(process.env.SCORE_AUDIT_MAX_WINDOWS||3));
const chosen=candidates.length<=limit?candidates:Array.from({length:limit},(_,i)=>candidates[Math.round(i*(candidates.length-1)/(limit-1||1))]);
const rows=[];
for(const c of chosen){
 const x=Float64Array.from({length:1920},(_,i)=>raw.readInt16LE(c.offset+2*i)/32768);
 const actual=detect(x)?.notes??[];
 rows.push({start:c.start,expected:c.expected,actual,hit:actual.includes(c.expected),upper:Math.max(...actual)===c.expected,outOfRange:c.expected<45||c.expected>88});
}
if(!rows.length)throw Error('No fully annotated analysis windows');
const count=k=>rows.filter(r=>r[k]).length;
console.log(JSON.stringify({scoreAudit029M:{scoreSource:ref.scoreSource,recordingSource:ref.recordingSource,availableAnnotatedWindows:candidates.length,testedWindows:rows.length,anyPitchHits:count('hit'),anyPitchHitRate:count('hit')/rows.length,upperPitchHits:count('upper'),upperPitchHitRate:count('upper')/rows.length,outOfRange:count('outOfRange'),rows}},null,2));
