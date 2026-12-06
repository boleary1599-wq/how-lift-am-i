// Calibration gate: no numerical thresholds are asserted without held-out evidence.
export function assessCalibration(records){
 const valid=records.filter(r=>r&&typeof r.group==='string'&&['development','heldout'].includes(r.split)&&['G','1','2','3','4','5'].includes(r.label)&&Number.isFinite(r.distance)&&r.distance>=0&&r.distance<=1&&r.audioValidated===true&&r.independentLabel===true);
 const dev=new Set(valid.filter(r=>r.split==='development').map(r=>r.group));
 const held=valid.filter(r=>r.split==='heldout');
 const overlap=held.some(r=>dev.has(r.group));
 const counts=Object.fromEntries(['G','1','2','3','4','5'].map(k=>[k,new Set(held.filter(r=>r.label===k).map(r=>r.group)).size]));
 return {counts,overlap,eligibleForEvaluation:!overlap&&dev.size>=30&&Object.values(counts).every(n=>n>=10),rating:'UNRATED'};
}
