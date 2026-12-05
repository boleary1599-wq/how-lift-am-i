import {bestLocalMatch,sequenceDistance} from './sequence-match.mjs';
function make(pitches,shift=0,tempo=1,start=0){
 let t=start;
 return pitches.map((pitch,i)=>{const d=(.22+(i%3)*.035)*tempo;const gap=(.31+(i%2)*.07)*tempo;const n={pitch:pitch+shift,start:t,duration:d};t+=gap;return n;});
}
const query=make([60,62,65,64,67,69,67,65]);
const positive=[...make([55,58,61,59],0,1,0),...make([60,62,65,64,67,69,67,65],5,1.2,2),...make([72,69,71,68],0,1,6)];
const negatives=[
 make([60,60,67,67,69,69,67,65],5,1.2),
 make([72,70,68,71,69,67,65,63],5,1.2),
 make([60,64,67,62,65,69,64,60],5,1.2)
];
const match=bestLocalMatch(query,positive);
const neg=negatives.map(n=>sequenceDistance(query,n));
const pass=match.distance<.08&&match.start>=3&&match.end<=12&&neg.every(x=>x>match.distance+.12);
console.log(JSON.stringify({queryNotes:query.length,positiveMatch:match,negativeDistances:neg,pass},null,2));
if(!pass)process.exit(1);
