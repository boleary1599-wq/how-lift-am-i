// Experimental provenance gate; never evidence of borrowing.
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const has=(s,t)=>!!norm(t)&&(' '+norm(s)+' ').includes(' '+norm(t)+' ');
export function listenerHypothesis(source,target,candidate){
 let url;try{url=new URL(source.url)}catch{return null}
 if(!['https:','http:'].includes(url.protocol))return null;
 const body=String(source.content||'');
 for(const excerpt of body.split(/(?<=[.!?])\s+|\n+/)){
 if(![target.title,target.artist,candidate.title,candidate.artist].every(t=>has(excerpt,t)))continue;
 if(/\b(?:does not|doesn't|not similar|unlike|no resemblance)\b/i.test(excerpt))continue;
 if(!/\b(?:sounds like|reminds me of|resembles|similar to|resemblance)\b/i.test(excerpt))continue;
 if(!/\b(?:melody|melodic|riff|bassline|vocal hook|chord progression)\b/i.test(excerpt))continue;
 if(!/\b(?:verse|chorus|intro|bridge|refrain|outro)\b/i.test(excerpt))continue;
 return {classification:'unverified-listener-hypothesis',excerpt,url:url.href,audioMeasured:false};
 }return null;
}
