// Conservative excerpt gate: retrieval is not verification.
export function excerptEvidence(source,target,candidate){
 let u;try{u=new URL(source.url)}catch{return null}
 if(!['http:','https:'].includes(u.protocol))return null;
 const norm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const has=(s,v)=>!!norm(v)&&(' '+norm(s)+' ').includes(' '+norm(v)+' ');
 const raw=String(source.content||source.snippet||'');
 const sentences=raw.split(/(?<=[.!?])\s+|\n+/);
 for(const excerpt of sentences){
 if(![target.title,target.artist,candidate.title,candidate.artist].every(v=>has(excerpt,v)))continue;
 if(/\b(not|never|denied|denies|no evidence|unrelated|coincidence|alleged|allegedly|rumou?r|whether|might|could|may)\b/i.test(excerpt)||excerpt.includes('?'))continue;
 if(!/\b(melody|melodic|riff|hook|rhythm|sample|sampled|interpolation|interpolated|harmony|chord|bassline)\b/i.test(excerpt))continue;
 if(!/\b(sampled|interpolated|borrowed|resembles|similar|influenced|inspired|compared|same)\b/i.test(excerpt))continue;
 return {excerpt,url:u.href,status:'EXCERPT_SUPPORT_ONLY',host:u.hostname};
 }
 return null;
}
