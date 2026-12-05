import {compareMelodies,bestLocalMatch,sequenceDistance} from './melodic-analysis.mjs';
import assert from 'node:assert/strict';
function make(pitches,{shift=0,tempo=1,start=0,scale=1}={}){
 let t=start;
 return pitches.map((pitch,i)=>{
  const duration=(.22+(i%3)*.035)*tempo;
  const gap=(.31+(i%2)*.07)*tempo;
  const n={pitch:pitch*scale+shift,start:t,duration};
  t+=gap;return n;
 });
}
const motif=[60,62,65,64,67,69,67,65];
const original=make(motif);
const transposed=make(motif,{shift:7});
const octave=make(motif,{shift:-12});
const tempo=make(motif,{shift:4,tempo:.72});
const wrongContour=make([60,64,62,65,63,66,64,61],{shift:7,tempo:.72});
const unrelated=make([72,70,68,71,69,67,65,63],{shift:5,tempo:1.2});
const a=compareMelodies(original,transposed);
assert.equal(a.distance,0,'transposition should not change interval/contour/rhythm signature');
assert.equal(a.transpositionSemitones,7);
assert.equal(a.intervalMatchRate,1);
assert.equal(a.contourAgreement,1);
assert.ok(compareMelodies(original,octave).distance<.001,'octave displacement should preserve intervals');
assert.ok(compareMelodies(original,tempo).distance<.001,'global tempo scaling should preserve relative rhythm');
assert.ok(compareMelodies(original,wrongContour).distance>.15,'different contour should score worse');
assert.ok(sequenceDistance(original,unrelated)>.2,'unrelated melody should score poorly');
const positive=[...make([55,58,61,59]),...make(motif,{shift:5,tempo:1.2,start:2}),...make([72,69,71,68],{start:6})].sort((x,y)=>x.start-y.start);
const match=bestLocalMatch(original,positive);
assert.ok(match.distance<.08,'local transposed/tempo-shifted motif should be found');
assert.ok(match.start>=3&&match.end<=12,'local match should identify embedded passage');
assert.equal(match.comparison.transpositionSemitones,5);
assert.throws(()=>compareMelodies([{pitch:60,start:0,duration:0}],transposed),/At least three/);
assert.throws(()=>compareMelodies([{pitch:60,start:0,duration:.2},{pitch:62,start:0,duration:.2},{pitch:65,start:1,duration:.2}],transposed),/strictly increasing/);
console.log(JSON.stringify({suite:'interpretable melodic comparison',tests:10,status:'PASS',transposition:a.transpositionSemitones,contourAgreement:a.contourAgreement,tempoDistance:compareMelodies(original,tempo).distance,wrongContourDistance:compareMelodies(original,wrongContour).distance,embeddedMatch:match},null,2));
