const assert=require('node:assert/strict');
const {notes,compare}=require('../local-compare.js');
const seq=[60,62,65,64,67,69].map((pitch,i)=>({pitch,start:i*.3}));
const shifted=seq.map(x=>({pitch:x.pitch+5,start:x.start*1.4+2}));
const r=compare(seq,shifted);
assert.ok(r.distance<1e-9);assert.equal(r.shift,5);
assert.ok(compare(seq,[60,65,61,70,62,73].map((pitch,i)=>({pitch,start:i*.3}))).distance>.2);
assert.equal(compare(seq.slice(0,4),shifted),null);
assert.equal(compare(seq.map(x=>({...x,pitch:60})),shifted),null);
assert.equal(notes(seq.flatMap(x=>[0,.03,.06].map(t=>({midi:x.pitch,time:x.start+t})))).length,6);
console.log('6 local comparison controls passed');

const long=[60,62,65,64,67,69,65,63,68,66,62,60].map((pitch,i)=>({pitch,start:i*.3}));
const extended=compare(long,long.map(x=>({pitch:x.pitch+4,start:x.start*1.2+1})));assert.equal(extended.notes,12);assert.ok(extended.distance<1e-9);assert.equal(extended.shift,4);
const fragment=compare(long,long.map((x,i)=>({...x,pitch:i<6?x.pitch:[72,55,73,54,74,53][i-6]})));assert.ok(fragment.notes<12);assert.ok(extended.rank<fragment.rank);
console.log('Extended phrase and short-fragment discrimination controls passed');
