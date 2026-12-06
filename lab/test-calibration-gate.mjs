import assert from 'node:assert/strict';
import {assessCalibration as assess} from './calibration-gate.mjs';
const rows=['G','1','2','3','4','5'].flatMap(label=>Array.from({length:15},(_,i)=>({group:label+i,split:i<5?'development':'heldout',label,distance:.3,audioValidated:true,independentLabel:true})));
assert.equal(assess([]).eligibleForEvaluation,false);
assert.equal(assess(rows).eligibleForEvaluation,true);
assert.equal(assess([...rows,{...rows[0],split:'heldout'}]).eligibleForEvaluation,false);
assert.equal(assess(rows.map(r=>({...r,audioValidated:false}))).eligibleForEvaluation,false);
assert.equal(assess(rows).rating,'UNRATED');
console.log('5 calibration gate controls passed');
