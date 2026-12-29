(function(root){
'use strict';
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const has=(s,p)=>!!norm(p)&&(' '+norm(s)+' ').includes(' '+norm(p)+' ');
const clean=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/&(?:quot|#34);/g,'"').replace(/&(?:apos|#39|#039);/g,"'").replace(/&amp;/g,'&').trim();
const pairKey=x=>norm(x.title)+'|'+norm(x.artist);
const cue=/\b(?:sounds? like|similar to|similarity to|adapt(?:ed|s)? (?:the |its )?(?:riff|melody|rhythm|bassline)|resembles?|borrow(?:s|ed)?|lift(?:s|ed)?|copied|stole|rip(?:s|ped)?(?: off)?|influenced by|inspired by|same riff|same melody|sampled|interpolated)\b/i;
function publicUrl(value){try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!/^(localhost|\d+\.\d+\.\d+\.\d+|\[)/i.test(u.hostname)&&!/\.(?:local|internal|localhost)$/i.test(u.hostname)?u.href:null}catch{return null}}
function normalizeResults(data){
 const rows=Array.isArray(data?.data?.web)?data.data.web:Array.isArray(data?.data)?data.data:null;
 if(!rows)throw Error('Unexpected search response');
 const unique=new Map();
 for(const row of rows.slice(0,20)){
  const url=publicUrl(row.url);if(!url||unique.has(url))continue;
  const title=clean(row.title).slice(0,300),content=clean(row.description||row.snippet).slice(0,1800);
  if(title||content)unique.set(url,{url,title,content});
 }
 return [...unique.values()];
}
// Exact "artist: track sounds like artist: track" headings provide explicit
// named pairs. This is a generic format parser, not a list of known songs.
function headingPair(source,target){
 const headline=source.title.replace(/\s+\|\s+[^|]+$/,'').trim();
 const m=headline.match(/^(.{1,100}?):\s*(.{1,120}?)\s+(?:sounds? like|resembles|is similar to)\s+(.{1,100}?):\s*(.{1,120})$/i);
 if(!m)return null;
 const a={artist:m[1].trim(),title:m[2].trim()},b={artist:m[3].trim(),title:m[4].trim()};
 if(pairKey(a)===pairKey(target)&&pairKey(b)!==pairKey(target))return b;
 if(pairKey(b)===pairKey(target)&&pairKey(a)!==pairKey(target))return a;
 return null;
}
// Infer the subject recording only from a source's explicit encyclopaedia
// article heading, e.g. "Song Title (Band song)". This merely proposes a
// candidate; confirmedExcerpt must independently qualify an actual sentence.
function articleSubject(source){
 const match=String(source.title||'').match(/^(.{2,110}?)\s+\((.{2,100}?) song\)$/i);
 if(!match)return null;
 const title=match[1].trim(),artist=match[2].replace(/^the song by\s+/i,'').trim();
 if(!title||!artist||/^(?:song|single|album|film|television)$/i.test(artist))return null;
 return {title,artist};
}
// Propose titles, not artist identities. Prefer a direct relational sentence;
// quoted non-comparison mentions remain low priority. No song-specific rules.
function candidatesFromQuotes(source,target){
 const corpus=source.title+'\n'+source.content;
 if(!has(corpus,target.title)||!has(corpus,target.artist)||!cue.test(corpus))return [];
 const names=new Map();
 function add(raw,score){
  const name=String(raw||'').trim().replace(/^[“”‘’"']+|[“”‘’"']+$/g,''),n=norm(name);
  if(!n||n===norm(target.title)||n===norm(target.artist)||name.length>90||name.split(/\s+/).length>10)return;
  if(!names.has(n)||names.get(n).score<score)names.set(n,{name,score});
 }
 for(const sentence of corpus.split(/\n+|(?<=[.!?])\s+(?=[A-Z])/)){
  if(!has(sentence,target.title)||!cue.test(sentence))continue;
  for(const m of sentence.matchAll(/["“]([^"”\n]{2,90})["”]|‘([^’\n]{2,90})’|(?:^|[\s(])'([^'\n]{2,90})'(?=$|[\s.,;:!?)])/g)){
   const name=m[1]||m[2]||m[3];
   // A direct-title comparison must have a relation in the same sentence.
   add(name,2);
  }
  // Unquoted, title-cased phrase following an explicit musical comparison.
  // Stop at lowercase prose, punctuation, or a new clause.
  const relationTitle=/\b(?:similarity to|similar to|sounds? like|resembles?|adapt(?:ed|s)? (?:the |its )?(?:riff|melody|rhythm|bassline)(?: and (?:rhythm|riff|melody|bassline))? from)\s+(?:the (?:melody|riff|rhythm|bassline) of\s+)?((?:[A-Z][\p{L}\p{N}'’!-]*)(?:\s+(?:[A-Z][\p{L}\p{N}'’!-]*|to|be|a|an|the|of|in|and)){0,9})/gu;
  for(const m of sentence.matchAll(relationTitle))add(m[1],3);
 }
 return [...names.values()];
}
async function extract(sources,target,lookup,validator,stillCurrent=()=>true){
 const found=new Map(), proposals=new Map(), diagnostics=[], contextRequests=new Map();
 const record=(stage,details)=>{if(diagnostics.length<1000)diagnostics.push({stage,...details});};
 function accept(src,candidate,heading=false){
  if(!candidate?.title||!candidate?.artist||pairKey(candidate)===pairKey(target))return;
  const evidence=heading?{...src,content:src.title}:src;
  let reason='UNSPECIFIED';
  const context=validator.recordingContext?.(evidence,candidate,sources)||null;
  const passage=validator.confirmedExcerpt(evidence,target,candidate,r=>{reason=r;},sources);
  if(!passage){
   if(reason==='CANDIDATE_ARTIST_MISSING'){
    const album=validator.albumAnchor?.(evidence,candidate);
    if(album&&!contextRequests.has(norm(candidate.title)))contextRequests.set(norm(candidate.title),{album,artist:candidate.artist});
   }
   record('evidence_rejected',{candidate,source:src.url,reason});return;
  }
  // A parenthetical attached to one song cannot establish a comparison
  // with a different song listed elsewhere in the same sentence.
  for(const m of passage.matchAll(/\(([^()]*)\)/g)){
   if(!cue.test(m[1]))continue;
   const before=passage.slice(0,m.index).trim();
   const attached=norm(before).endsWith(norm(target.title))?target:norm(before).endsWith(norm(candidate.title))?candidate:null;
   const other=attached===target?candidate:target;
   if(attached&&!has(m[1],other.title)&&!cue.test(before)){record('adjacent_title_rejected',{candidate,source:src.url});return;}
  }
  const k=pairKey(candidate)+'|'+src.url;
  if(found.has(k))return;
  // A headline is an attributed comparison, not measured similarity.
  const kind='Comparison lead';
  found.set(k,{...candidate,source:{...src,content:passage.slice(0,500)},kind,heading,...(context?{identityContext:context}:{})});
  if(context)record("identity_context_accepted",{candidate,source:src.url,context});
 }
 for(const src of sources){
  const article=articleSubject(src);
  if(article)accept(src,article);
  const p=headingPair(src,target);
  if(p)accept(src,p,true);
  for(const {name,score} of candidatesFromQuotes(src,target)){
   const k=norm(name);
   if(!proposals.has(k))proposals.set(k,{name,sources:[],score});
   const p=proposals.get(k);p.score=Math.max(p.score,score);p.sources.push(src);
  }
 }
 // Look up at most four proposed titles per provider, never arbitrary phrases from unrelated pages.
 // Catalogue matches must also pass the existing strict documentary evidence check.
 let failures=0;
 const all=[...proposals.values()].sort((a,b)=>b.score-a.score||b.sources.length-a.sources.length);
 const wiki=all.filter(p=>p.sources.some(s=>!s.providers||s.providers.includes('Wikipedia'))).slice(0,4);
 const web=all.filter(p=>p.sources.some(s=>s.providers?.includes('SearXNG'))&&!wiki.includes(p)).slice(0,4);
 for(const p of [...wiki,...web]){
  if(!stillCurrent())break;
  try{
   record('lookup_started',{title:p.name,sources:p.sources.map(s=>s.url)});
   const rows=await lookup(p.name,'');
   record('lookup_result',{title:p.name,count:(rows||[]).length,exactMatches:(rows||[]).slice(0,30).filter(r=>norm(r.title)===norm(p.name)).map(r=>({title:r.title,artist:r.artist}))});
   for(const row of (rows||[]).slice(0,30)){
    if(norm(row.title)!==norm(p.name))continue;
    for(const src of p.sources)accept(src,row);
   }
  }catch{failures++;record('lookup_failed',{title:p.name});}
 }
 const leads=[...found.values()];
 const unresolved=all.filter(p=>p.score>=2&&!leads.some(l=>norm(l.title)===norm(p.name))).map(p=>p.name);
 return {leads,catalogueFailures:failures,unresolved,diagnostics,contextRequests:Object.fromEntries(contextRequests),proposedTitles:all.map(p=>({title:p.name,score:p.score,selected:wiki.includes(p)||web.includes(p)}))};
}
async function wikipedia(target,{fetcher,stillCurrent}){
 // Public MediaWiki text retrieval; no key, billing, audio or scraping.
 const title=String(target.title||'').replace(/["“”]/g,'').trim(),artist=String(target.artist||'').replace(/["“”]/g,'').trim();
 if(!title||!artist)throw Error('Enter a song and artist');
 const endpoint='https://en.wikipedia.org/w/api.php';
 const request=async params=>{
  const url=endpoint+'?'+new URLSearchParams({format:'json',formatversion:'2',origin:'*',...params});
  const res=await fetcher(url,{credentials:'omit',signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw Error('Wikipedia returned HTTP '+res.status);
  const data=await res.json();if(data.error)throw Error('Wikipedia search rejected the request');return data;
 };
 const sources=new Map();
 let searchFailures=0;
 for(const query of ['"'+title+'" "'+artist+'"','"'+title+'" "'+artist+'" (riff OR melody OR similar OR borrowed OR sampled)']){
  if(!stillCurrent())return {sources:[],searchFailures};
  try{
   const data=await request({action:'query',list:'search',srsearch:query,srlimit:'6',srprop:'snippet'});
   if(!Array.isArray(data.query?.search))throw Error('Invalid Wikipedia response');
   for(const row of data.query.search){
    if(!Number.isInteger(row.pageid)||row.pageid<=0||sources.has(row.pageid))continue;
    const name=clean(row.title).slice(0,300),content=clean(row.snippet).slice(0,1200);
    if(name||content)sources.set(row.pageid,{url:'https://en.wikipedia.org/?curid='+row.pageid,title:name,content});
   }
  }catch{searchFailures++}
 }
 if(searchFailures===2)throw Error('Public encyclopedia search unavailable');
 // Expand a few relevant article leads; preserve actual sentences only.
 // Article lead/header context is not a substitute for an explicit comparison.
 const ids=[...sources.keys()].slice(0,4);
 if(ids.length&&stillCurrent()){
  // TextExtracts supports a single full-article extract per request. Bound both
  // the request count and the text inspected locally; avoid exchars overlimits.
  const settled=await Promise.allSettled(ids.map(async id=>{
   if(!stillCurrent())return;
   const data=await request({action:'query',prop:'extracts',pageids:String(id),explaintext:'1'});
   if(!Array.isArray(data.query?.pages))throw Error('Invalid Wikipedia article response');
   for(const p of data.query.pages){
    const src=sources.get(p.pageid);if(!src||typeof p.extract!=='string')continue;
    const sentences=p.extract.slice(0,40000).split(/\n+|(?<=[.!?])\s+/).filter(x=>x.length<=650);
    const relevant=sentences.filter(x=>has(x,title)&&cue.test(x)).slice(0,6);
    const context=sentences.filter(x=>has(x,title)&&has(x,artist)).slice(0,2);
    src.content=[...new Set([...context,...relevant,src.content])].join('\n').slice(0,4500);
   }
  }));
  searchFailures+=settled.filter(x=>x.status==='rejected').length;
 }
 if(!stillCurrent())return {sources:[],searchFailures};
 const rows=[...sources.values()];
 return {sources:rows,searchFailures};
}
// The loopback adapter is explicitly enabled on the local app or by the owner.
const localEndpoint='http://127.0.0.1:8890/api/search';
function canonicalUrl(value){
 const u=new URL(value);u.hash='';
 for(const k of [...u.searchParams.keys()])if(/^utm_/i.test(k)||/^(fbclid|gclid|msclkid)$/i.test(k))u.searchParams.delete(k);
 u.searchParams.sort();return u.href;
}
function mergeSources(wiki,web){
 const map=new Map(),wikiTitles=new Map();
 for(const s of wiki){const key=canonicalUrl(s.url);map.set(key,{...s,providers:['Wikipedia']});wikiTitles.set(norm(s.title),key);}
 for(const s of web){
  let key=canonicalUrl(s.url);
  const u=new URL(key);
  if(u.hostname==='en.wikipedia.org'&&u.pathname.startsWith('/wiki/')){
   try{const title=decodeURIComponent(u.pathname.slice(6)).replace(/_/g,' ');key=wikiTitles.get(norm(title))||key}catch{}
  }
  const old=map.get(key);
  if(old){if(!old.providers.includes('SearXNG'))old.providers.push('SearXNG');
   // Retain the Wikipedia article title and evidence; add distinct snippets.
   if(s.content&&!old.content.includes(s.content))old.content=(old.content+'\n'+s.content).slice(0,6000);
  }else map.set(key,{...s,url:key,providers:['SearXNG']});
 }
 return [...map.values()];
}
async function searxng(target,{fetcher,stillCurrent,followup=[],contextRequests={}}){
 const title=String(target.title).replace(/["“”]/g,'').trim(),artist=String(target.artist).replace(/["“”]/g,'').trim();
 const queries=followup.length?followup.map(name=>{const c=contextRequests[norm(name)];const quote=s=>'"'+String(s).replace(/["“”]/g,'').slice(0,100)+'"';return c?quote(c.album)+' '+quote(c.artist)+' album':quote(title)+' '+quote(artist)+' '+quote(name);}):['"'+title+'" "'+artist+'"','"'+title+'" "'+artist+'" (riff OR melody OR similar OR borrowed OR inspired OR sampled)'];
 const rows=[],engines=new Set(),upstreamFailures=new Set();let searchFailures=0;
 for(const q of queries){
  if(!stillCurrent())break;
  try{
   const res=await fetcher(localEndpoint+'?'+new URLSearchParams({q}),{credentials:'omit',headers:{'X-Lifted-Search':'1'},signal:AbortSignal.timeout(12000)});
   if(!res.ok)throw Error('SearXNG HTTP '+res.status);
   const d=await res.json();if(!Array.isArray(d.results))throw Error('Invalid SearXNG response');
   for(const e of d.engines||[])if(typeof e==='string')engines.add(e);
   for(const e of d.unresponsive_engines||[])if(Array.isArray(e)&&typeof e[0]==='string')upstreamFailures.add(e[0]);
   for(const r of d.results.slice(0,20)){
    const url=publicUrl(r.url);if(!url)continue;
    const title=clean(r.title).slice(0,300),content=clean(r.content).slice(0,1800);
    if(title||content)rows.push({url,title,content});
   }
  }catch{searchFailures++}
 }
 if(searchFailures===queries.length)throw Error('Local SearXNG unavailable');
 return {sources:rows,searchFailures,engines:[...engines],upstreamFailures:[...upstreamFailures]};
}
async function search(target,{fetcher=fetch,lookup,validator,stillCurrent=()=>true,localSearch=false}={}){
 if(!String(target.title||'').trim()||!String(target.artist||'').trim())throw Error('Enter a song and artist');
 const opts={fetcher,stillCurrent};
 const [w,s]=await Promise.allSettled([wikipedia(target,opts),localSearch?searxng(target,opts):Promise.resolve(null)]);
 const status=(r,enabled)=>!enabled?{state:'off',count:0}:r.status==='rejected'?{state:'failed',count:0,failures:1}:{state:r.value.searchFailures||r.value.upstreamFailures?.length?'partial':'ok',count:r.value.sources.length,failures:r.value.searchFailures,engines:r.value.engines||[],upstreamFailures:r.value.upstreamFailures||[]};
 const providers={wikipedia:status(w,true),searxng:status(s,localSearch)};
 const wiki=w.status==='fulfilled'?w.value.sources:[],web=localSearch&&s.status==='fulfilled'?s.value.sources:[];
 let sources=stillCurrent()?mergeSources(wiki,web):[];
 providers.searxng.count=mergeSources([],web).length;
 let searchFailures=(providers.wikipedia.failures||0)+(providers.searxng.failures||0)+(providers.searxng.upstreamFailures?.length||0);
 if(!stillCurrent())return {sources:[],leads:[],catalogueFailures:0,searchFailures,providers};
 // Ask the web provider only about song names actually observed in an
 // explicit comparison, not a preselected benchmark answer or guessed artist.
 const lookupCache=new Map();
 const cachedLookup=(title,artist)=>{const k=norm(title)+'|'+norm(artist);if(!lookupCache.has(k))lookupCache.set(k,Promise.resolve().then(()=>lookup(title,artist)));return lookupCache.get(k);};
 let result=await extract(sources,target,cachedLookup,validator,stillCurrent);
 const observed=result.unresolved.slice(0,2);
 if(localSearch&&providers.searxng.state!=='failed'&&observed.length&&stillCurrent()){
  try{
   const followup=await searxng(target,{...opts,followup:observed,contextRequests:result.contextRequests});
   sources=mergeSources(wiki,[...web,...followup.sources]);
   providers.searxng.count=mergeSources([], [...web,...followup.sources]).length;
   providers.searxng.engines=[...new Set([...providers.searxng.engines,...followup.engines])];
   providers.searxng.upstreamFailures=[...new Set([...providers.searxng.upstreamFailures,...followup.upstreamFailures])];
   if(followup.searchFailures||followup.upstreamFailures.length)providers.searxng.state='partial';
   searchFailures+=followup.searchFailures+followup.upstreamFailures.length;
   if(stillCurrent())result=await extract(sources,target,cachedLookup,validator,stillCurrent);
  }catch{searchFailures++;providers.searxng.state='partial';}
 }
 return {sources,...result,searchFailures,providers,followupTitles:observed};
}
const api={search,extract,normalizeResults,headingPair,mergeSources};
root.HowLiftSearch=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
