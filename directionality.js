(function(root){
 "use strict";
 // Direction is a chronological possibility or an attributed claim, never a finding of plagiarism.
 const norm=x=>String(x||"").normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
 const same=(a,b)=>norm(a)===norm(b);
 const dateRange=x=>{
  if(typeof x!=="string"||!/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(x))return null;
  const [y,m,d]=x.split("-").map(Number);
  if(y<1800||y>2100||(m!==undefined&&(m<1||m>12)))return null;
  const last=new Date(Date.UTC(y,(m||12),0)).getUTCDate();
  if(d!==undefined&&(d<1||d>last))return null;
  const start=Date.UTC(y,(m||1)-1,d||1);
  const end=Date.UTC(y,(m||12)-1,d||new Date(Date.UTC(y,m||12,0)).getUTCDate());
  return [start,end];
 };
 const chronological=(targetDate,candidateDate)=>{
  const a=dateRange(targetDate),b=dateRange(candidateDate);
  if(!a||!b)return "unknown";
  if(b[1]<a[0])return "earlier";
  if(a[1]<b[0])return "later";
  return "unknown";
 };
 function directionalClaim(target,candidate,sources=[]){
  const t=norm(target.title),c=norm(candidate.title);
  if(!t||!c||t===c)return "unknown";
  const votes=new Set();
  for(const src of sources){
   for(const sentence of String(src.content||src.snippet||"").split(/(?<=[.!?])\s+|\n+/)){
    // Conservative abstention for disputed, negated or hypothetical claims.
    if(/[?]/.test(sentence)||/\b(?:not|never|no|denied|denies|deny|disputed|disputes|allegedly|rumou?r(?:ed)?|might|may|could|possibly|whether|if|unlikely|doubt(?:s|ed)?|without)\b/i.test(sentence))continue;
    const s=norm(sentence),a=s.indexOf(t),b=s.indexOf(c);
    if(a<0||b<0)continue;
    const first=a<b?{kind:"target",end:a+t.length}:{kind:"candidate",end:b+c.length};
    const second=a<b?{kind:"candidate",start:b}:{kind:"target",start:a};
    const between=s.slice(first.end,second.start).trim();
    if(between.length>145)continue;
    // Explicit grammatical borrowing claims only. Mere resemblance gives no direction.
    const active=/\b(copied|copies|stole|stolen|steals|borrowed|borrows|lifted|lifts|sampled|samples|interpolated|interpolates|ripped off|rips off|was based on|is based on|derived from)\b/i;
    const passive=/\b(was|were|is|been)\s+(copied|borrowed|lifted|sampled|interpolated|ripped off|stolen)\s+by\b/i;
    const explicitMaterial= /\b(?:rips?|copies|copied|borrows?|borrowed|lifts?|lifted)\s+(?:straight\s+up\s+)?(?:the|its|that|a)\s+(?:song\s+)?(?:structure|riff|melody|bassline|rhythm|beat|hook|chord\s+progression)\s+(?:of|from)\b/i;
    const direct=active.test(between)||explicitMaterial.test(between);
    if(!direct)continue;
    const borrower=passive.test(between)?second.kind:first.kind;
    votes.add(borrower==="target"?"earlier":"later");
   }
  }
  return votes.size===1?[...votes][0]:"unknown";
 }
 // A source-based fallback is allowed only when independent, unambiguous sentences
 // explicitly date each named artist's recording. Do not infer chronology from generic
 // years in an article or from a comparison headline.
 function sourceYear(item,other,sources=[]){
  const hits=new Set();
  for(const src of sources){
   const body=String(src.content||src.snippet||"");
   for(const sentence of body.split(/(?<=[.!?])\s+|\n+/)){
    if(!new RegExp("\\b(?:released|release|recorded|recording|debut|album|version|issued)\\b","i").test(sentence))continue;
    if(!norm(sentence).includes(norm(item.artist))||!norm(sentence).includes(norm(item.title)))continue;
    if(norm(sentence).includes(norm(other.artist)))continue;
    const years=[...sentence.matchAll(/\b(19\d{2}|20\d{2})\b/g)].map(m=>m[1]);
    if(years.length!==1)continue;
    hits.add(years[0]);
   }
  }
  return hits.size===1?[...hits][0]:null;
 }
 function sourceDates(target,candidate,sources=[]){
  const t=sourceYear(target,candidate,sources),c=sourceYear(candidate,target,sources);
  return t||c?{target:t,candidate:c}:null;
 }
 function assess(target,candidate,sources=[],targetRelease=null,candidateRelease=null){
  const tr=targetRelease?.editionOnly?null:targetRelease?.date||null,cr=candidateRelease?.editionOnly?null:candidateRelease?.date||null;
  const sourceBased=sourceDates(target,candidate,sources);
  const conflicts=(catalogue,published)=>catalogue&&published&&chronological(catalogue,published)!=="unknown";
  if(conflicts(tr,sourceBased?.target)||conflicts(cr,sourceBased?.candidate)){
   return {direction:"unknown",basis:"Catalogue and published release dates conflict; original chronology requires verification.",targetRelease:tr,candidateRelease:cr};
  }
  const chronology=chronological(tr||sourceBased?.target,cr||sourceBased?.candidate);
  const claim=directionalClaim(target,candidate,sources);
  if(chronology!=="unknown"&&claim!=="unknown"&&chronology!==claim){
   return {direction:"unknown",basis:"Conflicting documentary claim and release chronology; no direction asserted.",targetRelease:tr,candidateRelease:cr};
  }
  if(chronology!=="unknown"){
   const sourceOnly=!tr||!cr;
   return {direction:chronology,basis:(sourceOnly?"Dated recording descriptions in retrieved published source excerpts (not independent catalogue verification).":"MusicBrainz earliest listed releases.")+" Release order does not prove copying or composition order.",targetRelease:tr||sourceBased?.target||null,candidateRelease:cr||sourceBased?.candidate||null};
  }
  if(claim!=="unknown"){
   return {direction:claim,basis:"Direction attributed to a published excerpt; independent release chronology not established.",targetRelease:tr,candidateRelease:cr};
  }
  return {direction:"unknown",basis:"No reliable directional evidence established.",targetRelease:tr,candidateRelease:cr};
 }
 async function firstRelease(item,fetcher=fetch){
  if(!item||!norm(item.title)||!norm(item.artist)||norm(item.artist)==="artist unconfirmed")return null;
  const escapeTerm=s=>String(s).replace(/[\\"]/g,"\\$&");
  const query='recording:"'+escapeTerm(item.title)+'" AND artist:"'+escapeTerm(item.artist)+'"';
  const u='https://musicbrainz.org/ws/2/recording/?'+new URLSearchParams({query,fmt:"json",limit:"20"});
  const r=await fetcher(u,{signal:AbortSignal.timeout(5500),headers:{"Accept":"application/json"}});
  if(!r.ok)return null;
  const data=await r.json(),matches=[];
  for(const rec of Array.isArray(data.recordings)?data.recordings:[]){
   if(!same(rec.title,item.title))continue;
   const credited=(rec["artist-credit"]||[]).map(x=>typeof x==="string"?x:(x.artist?.name||x.name||"")).join("");
   if(!same(credited,item.artist))continue;
   const listed=(rec.releases||[]).filter(x=>x.status==="Official"&&dateRange(x.date)).map(x=>x.date).sort((a,b)=>dateRange(a)[0]-dateRange(b)[0]);
   const date=dateRange(rec["first-release-date"])?rec["first-release-date"]:(listed[0]||"");
   if(!dateRange(date))continue;
   matches.push({date,id:rec.id,score:Number(rec.score)||0,editionOnly:!dateRange(rec["first-release-date"])});
  }
  if(!matches.length)return null;
  matches.sort((a,b)=>Number(a.editionOnly)-Number(b.editionOnly)||dateRange(a.date)[0]-dateRange(b.date)[0]||b.score-a.score);
  return {date:matches[0].date,url:"https://musicbrainz.org/recording/"+encodeURIComponent(matches[0].id),editionOnly:matches[0].editionOnly,provenance:matches[0].editionOnly?"MusicBrainz official edition date; original release unconfirmed":"MusicBrainz recording search; earliest matching first-release-date"};
 }
 // Store dates establish that a recording was available by a date, not its original release.
 function appleReleaseEvidence(item,rows=[]){
  const matches=rows.filter(r=>same(r.title,item.title)&&same(r.artist,item.artist)&&dateRange(String(r.date||"").slice(0,10))).map(r=>({date:String(r.date).slice(0,10),url:r.url||"",provenance:"Apple catalogue edition date; original release unconfirmed",editionOnly:true}));
  matches.sort((a,b)=>dateRange(a.date)[0]-dateRange(b.date)[0]);
  return matches[0]||null;
 }
 async function releaseWithFallback(item,appleSearch,primary=firstRelease){
  try{const result=await primary(item);if(result)return result;}catch{}
  try{return appleReleaseEvidence(item,await appleSearch(item.title,item.artist));}catch{return null;}
 }
 const api={assess,firstRelease,chronological,directionalClaim,sourceDates,appleReleaseEvidence,releaseWithFallback};
 root.HowLiftDirection=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
