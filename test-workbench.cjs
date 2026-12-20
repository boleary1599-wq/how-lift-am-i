const assert=require('node:assert/strict'),W=require('./lifted-workbench'),P=require('./local-pitch');
const seq=[60,62,65,64,67,69,65,62],events=seq.map((pitch,i)=>({pitch,start:i*.25,duration:.2}));
const midi=W.encodeMidi(events),back=W.parseMidi(midi);
assert.equal(Buffer.from(midi.slice(0,4)).toString(),'MThd');
assert.deepEqual(back.map(n=>n.pitch),seq);
for(let i=0;i<seq.length;i++){assert.ok(Math.abs(back[i].start-events[i].start)<.002);assert.ok(Math.abs(back[i].duration-events[i].duration)<.002)}
let match=W.compare(events,events.map(e=>({...e,pitch:e.pitch+5,start:e.start*2,duration:e.duration*2})),8);
assert.equal(match.intervalError,0);assert.equal(match.contourAgreement,1);assert.equal(match.rhythmDistance,0);assert.equal(match.transpose,5);assert.equal(match.tempoRatio,2);
assert.throws(()=>W.compare(events.map(e=>({...e,pitch:60})),events,8),/three distinct/);
assert.throws(()=>W.compare(events.slice(0,5),events,8),/at least/);
assert.throws(()=>W.parseMidi(midi.slice(0,20)),/MIDI|Truncated/);
assert.throws(()=>W.encodeMidi([{pitch:60,start:0,duration:1},{pitch:62,start:.5,duration:1}]),/overlapping/);
assert.deepEqual(W.framesToEvents([]),[]);
const silence=new Float32Array(8000);assert.equal(P.extractPitch(silence,8000).length,0);
const sr=8000,samples=Float32Array.from({length:sr*4},(_,i)=>.3*Math.sin(2*Math.PI*440*i/sr));const f=P.extractPitch(samples,sr);const notes=W.framesToEvents(f,256/sr);assert.equal(notes.length,1);assert.equal(notes[0].pitch,69);
assert.throws(()=>W.validateReport({schema:'lifted-spock-pattern-v1'}),/recognized/);
const report={schema:'lifted-spock-pattern-v1',target:'A',candidate:'B',inputA:'midi',inputB:'midi',result:match};assert.ok(W.summary(report).includes('100%'));
console.log('PASS MIDI roundtrip; transposition/tempo; flat/short rejection; malformed/overlap; silence/tone; report schema');
