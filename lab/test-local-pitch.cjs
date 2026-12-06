const assert=require('node:assert/strict');
const {extractPitch}=require('../local-pitch.js');
assert.equal(extractPitch.capabilities.output,'single-pitch-frame-track');\nassert.equal(extractPitch.capabilities.polyphonicMelodyValidated,false);\nconst sr=48000;
for(const hz of [220,440,660]){
 const x=Float32Array.from({length:sr},(_,i)=>0.4*Math.sin(2*Math.PI*hz*i/sr));
 const p=extractPitch(x,sr);
 assert.ok(p.length>20);
 assert.ok(p.every(f=>Math.abs(f.midi-(69+12*Math.log2(hz/440)))<0.6));
}
assert.equal(extractPitch(new Float32Array(sr),sr).length,0);
console.log('7 monophonic pitch controls passed');
