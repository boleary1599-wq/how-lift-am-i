// Mechanism and musical similarity are orthogonal; never infer a mechanism from a score.
export function classifyRelationship({evidence=[],measurement=null}={}){
 const allowed=new Set(['sample','interpolation','admitted-influence','documented-comparison']);
 const claims=evidence.filter(e=>e?.verified===true&&allowed.has(e.kind)&&typeof e.url==='string'&&/^https?:\/\//i.test(e.url)&&typeof e.excerpt==='string'&&e.excerpt.trim().length>0);
 const mechanisms=[...new Set(claims.filter(e=>['sample','interpolation'].includes(e.kind)).map(e=>e.kind))];
 const measured=measurement?.validated===true&&Number.isFinite(measurement.distance)&&measurement.distance>=0&&measurement.noteCount>=5;
 return {mechanisms,documentaryClaims:claims.map(e=>e.kind),musicalStatus:measured?'MEASURED_SIMILARITY':'UNMEASURED',distance:measured?measurement.distance:null,rating:'UNRATED',interpretation:'Similarity does not establish borrowing; mechanism claims require independently verified evidence.'};
}
