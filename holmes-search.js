(function(root){
'use strict';
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const has=(s,p)=>!!norm(p)&&(' '+norm(s)+' ').includes(' '+norm(p)+' ');
const clean=s=>String(s||'').replace(/<[^>]*>/g,'').replace(/&(?:quot|#34);/g,'"').replace(/&(?:apos|#39|#039);/g,"'").replace(/&amp;/g,'&').trim();
const pairKey=x=>norm(x.title)+'|'+norm(x.artist);
const cue=/\b(?:sounds? like|similar to|resembles?|borrow(?:s|ed)?|lift(?:s|ed)?|copied|stole|ripped off|influenced by|inspired by|same riff|same melody|sampled|interpolated)\b/i;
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
function candidatesFromQuotes(source,target){
 const corpus=source.title+'\n'+source.content;
 if(!has(corpus,target.title)||!has(corpus,target.artist)||!cue.test(corpus))return [];
 const names=[];
 for(const m of corpus.matchAll(/["“]([^"”\n]{2,90})["”]|‘([^’\n]{2,90})’/g)){
  const name=(m[1]||m[2]).trim(),n=norm(name);
  if(n&&n!==norm(target.title)&&n!==norm(target.artist)&&name.split(/\s+/).length<=10&&!names.some(x=>norm(x)===n))names.push(name);
 }
 return names;
}
async function extract(sources,target,lookup,validator,stillCurrent=()=>true){
 const found=new Map(), proposals=new Map();
 function accept(src,candidate,heading=false){
  if(!candidate?.title||!candidate?.artist||pairKey(candidate)===pairKey(target))return;
  const evidence=heading?{...src,content:src.title}:src;
  const passage=validator.confirmedExcerpt(evidence,target,candidate);
  if(!passage)return;
  const k=pairKey(candidate)+'|'+src.url;
  if(found.has(k))return;
  // A headline is an attributed comparison, not measured similarity.
  const kind='Comparison lead';
  found.set(k,{...candidate,source:{...src,content:passage.slice(0,500)},kind,heading});
 }
 for(const src of sources){
  const p=headingPair(src,target);
  if(p)accept(src,p,true);
  for(const name of candidatesFromQuotes(src,target)){
   const k=norm(name);
   if(!proposals.has(k))proposals.set(k,{name,sources:[]});
   proposals.get(k).sources.push(src);
  }
 }
 // Look up at most four proposed titles, never arbitrary phrases from unrelated pages.
 // Catalogue matches must also pass the existing strict documentary evidence check.
 let failures=0;
 for(const p of [...proposals.values()].slice(0,4)){
  if(!stillCurrent())break;
  try{
   const rows=await lookup(p.name,'');
   for(const row of (rows||[]).slice(0,30)){
    if(norm(row.title)!==norm(p.name))continue;
    for(const src of p.sources)accept(src,row);
   }
  }catch{failures++}
 }
 return {leads:[...found.values()],catalogueFailures:failures};
}
async function search(target,{fetcher=fetch,lookup,validator,stillCurrent=()=>true}={}){
 // No authorization header, account, credentials, retry, paid lane or scraping.
 const query='"'+target.title.replace(/["“”]/g,'')+'" '+target.artist+' sounds like comparison borrowed riff influence';
 let res;
 try{
  res=await fetcher('https://api.firecrawl.dev/v2/search',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,limit:10,lane:'instant'}),signal:AbortSignal.timeout(20000)});
 }catch{throw Error('Free web search unavailable (network or browser access)')}
 if(!res.ok){
  if(res.status===403||res.status===401)throw Error('Free anonymous web search refused access (HTTP '+res.status+')');
  if([402,429,432].includes(res.status))throw Error('Free search quota unavailable (HTTP '+res.status+')');
  throw Error('Free web search returned HTTP '+res.status);
 }
 const data=await res.json();
 if(data.success===false)throw Error('Free web search did not complete');
 const sources=normalizeResults(data);
 if(!stillCurrent())return {sources:[],leads:[],catalogueFailures:0};
 return {sources,...await extract(sources,target,lookup,validator,stillCurrent)};
}
const api={search,extract,normalizeResults,headingPair};
root.HowLiftSearch=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
