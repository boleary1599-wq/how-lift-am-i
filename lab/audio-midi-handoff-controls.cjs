'use strict';
const assert=require('node:assert/strict');
require('../local-pitch.js');
const W=require('../lifted-workbench.js'),{wave}=require('../controlled-fixture.js');
function extract(kind){
 const bytes=wave(kind),d=new DataView(bytes.buffer);
 assert.equal(Buffer.from(bytes.slice(0,4)).toString(),'RIFF');
 assert.equal(d.getUint16(22,true),1);assert.equal(d.getUint16(34,true),16);
 const samples=Float32Array.from({length:(bytes.length-44)/2},(_,i)=>d.getInt16(44+i*2,true)/32768);
 return W.transcribeMidi(samples,d.getUint32(24,true));
}
const a=extract('target'),b=extract('positive'),c=extract('negative');
assert.deepEqual(a.events.map(e=>e.pitch),[61,65,62,69,64,71,68,63]);
assert.deepEqual(b.events.map(e=>e.pitch),[66,70,67,74,69,76,73,68]);
assert.deepEqual(c.events.map(e=>e.pitch),[72,66,69,65,70,64,67,73]);
for(const x of [a,b,c]){assert.equal(Buffer.from(x.midi.slice(0,4)).toString(),'MThd');assert.deepEqual(W.parseMidi(x.midi),x.events);}
const positive=W.compare(a.events,b.events),negative=W.compare(a.events,c.events);
assert.equal(positive.intervalError,0);assert.equal(positive.contourAgreement,1);assert.equal(positive.transpose,5);assert.ok(Math.abs(positive.tempoRatio-1.2)<.05);
assert.ok(negative.intervalError>positive.intervalError);assert.ok(negative.contourAgreement<positive.contourAgreement);
const passage=W.comparePassages([c.events,a.events],[b.events]);assert.equal(passage.passageIndexA,1);assert.equal(passage.passageIndexB,0);assert.equal(passage.intervalError,0);
assert.deepEqual(W.transcribeMidi(new Float32Array(16000),16000).events,[]);
console.log(JSON.stringify({scope:'controlled PCM WAV -> estimated MIDI -> unchanged comparator; not validation',positive,negative},null,2));
