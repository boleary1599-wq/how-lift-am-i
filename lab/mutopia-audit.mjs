// Real-score-only audit against the existing melodic comparison module.
import {readFileSync,writeFileSync} from 'node:fs';
import {compareMelodies} from './melodic-analysis.mjs';
const catalogue=JSON.parse(readFileSync('lab/mutopia-catalogue.json','utf8'));
if(catalogue.count!==20||catalogue.pieces.length!==20)throw Error('Incomplete catalogue');
const issues=[],scores=[];
for(const item of catalogue.pieces){
 const n=item.notes;
 if(n.length<8||item.intervals.length!==n.length-1||item.provenance.license!=='Public Domain'||item.provenance.blobSha.length!==40)issues.push(item.id+': invalid catalogue event or rights metadata');
 const shifted=n.map(x=>({...x,pitch:x.pitch+5,start:x.start*1.2,duration:x.duration*1.2}));
 const result=compareMelodies(n,shifted);
 if(result.distance>1e-8||result.intervalMatchRate!==1||Math.abs(result.durationRatio-1.2)>.001)issues.push(item.id+': interval/tempo inconsistency '+JSON.stringify(result));
}
for(let i=0;i<catalogue.count;i++)for(let j=i+1;j<catalogue.count;j++){
 const a=catalogue.pieces[i],b=catalogue.pieces[j];
 const ab=compareMelodies(a.notes,b.notes),ba=compareMelodies(b.notes,a.notes);
 scores.push({a:a.id,b:b.id,distance:ab.distance,reverseDistance:ba.distance});
}
const low=scores.filter(s=>s.distance<.05);
const report={pieces:catalogue.count,nonIdenticalPairs:scores.length,lowDistancePairsAtExploratoryPoint05:low,
 closest:scores.sort((a,b)=>a.distance-b.distance).slice(0,10),errors:issues,
 warning:'One collection: cross-piece scores are NOT a popular-music false-positive rate; exploratory threshold 0.05 is NOT calibrated.'};
writeFileSync('lab/mutopia-audit.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));if(issues.length)process.exit(1);
