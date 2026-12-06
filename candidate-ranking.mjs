import {assessChronology} from './lab/chronology-plausibility.mjs';

// Conservative excerpt gate: retrieval is not verification.
function excerptEvidence(source,target,candidate){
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

// Evidence-aware ranking for documentary musical candidate discovery.
// A source is not support unless it names both recordings and both artists.
export const norm = value => String(value || '').normalize('NFKD').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();

const directCue = /\b(sampled|interpolat\w*|borrow\w*|lifted|ripped off|copied|same riff|same melody|melodic similarity|similar melody|compared(?: with| to)?|resembles|resemblance|sounds like)\b/i;
const lineageCue = /\b(influenc\w*|inspir\w*|influenced by|inspired by|in debt to|in the style of|reminiscent of|precursor|forerunner)\b/i;
const featureCue = /\b(vocal melody|melodic|melody|riff|bassline|bass line|chord progression|harmony|rhythmic|rhythm|drum pattern|guitar figure|hook|sample|interpolation)\b/i;
const weakDomain = /(^|\.)(reddit\.com|quora\.com|facebook\.com|x\.com|twitter\.com|tiktok\.com|pinterest\.com)$/i;
const strongDomain = /(^|\.)(rollingstone\.com|theguardian\.com|bbc\.com|npr\.org|pitchfork\.com|thequietus\.com|uncut\.co\.uk|mojo4music\.com|soundonsound\.com|songfacts\.com|whosampled\.com|revolvermag\.com|faroutmagazine\.co\.uk)$/i;

export function assessSource(source,target,candidate){
  let host='';
  try{const u=new URL(source.url);if(!['https:','http:'].includes(u.protocol))return null;host=u.hostname.toLowerCase()}catch{return null}
  if(weakDomain.test(host))return null;
  const passage=excerptEvidence(source,target,candidate);if(!passage)return null;
  const text=norm([source.title,source.content,source.snippet].join(' '));
  const required=[target.title,target.artist,candidate.title,candidate.artist].map(norm);
  if(required.some(x=>!x||!text.includes(x)))return null;
  const raw=passage.excerpt;
  const direct=directCue.test(raw),lineage=lineageCue.test(raw),musical=featureCue.test(raw);
  if(!musical||(!direct&&!lineage))return null;
  const authority=strongDomain.test(host)?3:2;
  const sourceScore=Number(source.score)||0;
  const score=100+(direct?35:0)+(lineage?12:0)+(musical?15:0)+authority*5+Math.min(5,sourceScore*5);
  return {score,evidenceType:direct?'direct-comparison':lineage?'influence-lineage':'musical-context',host};
}

export function rankCandidateSources(sources,target,candidate){
  return (sources||[]).map(source=>({source,assessment:assessSource(source,target,candidate)}))
    .filter(x=>x.assessment)
    .sort((a,b)=>b.assessment.score-a.assessment.score)
    .slice(0,2);
}

export function rankCandidatePool(items,sources,target){
  const seen=new Map(),out=[];
  for(const item of items||[]){
    if(!item||typeof item.title!=='string'||typeof item.artist!=='string'||!norm(item.title)||!norm(item.artist))continue;
    if(norm(item.title)===norm(target.title)&&norm(item.artist)===norm(target.artist))continue;
    const evidence=rankCandidateSources(sources,target,item);
    const key=norm(item.title)+'|'+norm(item.artist);
    if(!seen.has(key)){const clean={...item,evidenceType:evidence[0]?.assessment.evidenceType||'unverified',evidenceScore:evidence[0]?.assessment.score||0,sourceUrls:evidence.map(x=>x.source.url),chronology:assessChronology(target,item)};seen.set(key,clean);out.push(clean)}
  }
  return out.sort((a,b)=>b.evidenceScore-a.evidenceScore);
}
