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
// Infer the subject recording only from a source's explicit encyclopaedia
// article heading, e.g. "Song Title (Band song)". This merely proposes a
// candidate; confirmedExcerpt must independently qualify an actual sentence.
function articleSubject(source){
 const match=String(source.title||'').match(/^(.{2,110}?)\\s+\\((.{2,100}?) song\\)$/i);
 if(!match)return null;
 const title=match[1].trim(),artist=match[2].replace(/^the song by\\s+/i,'').trim();
 if(!title||!artist||/^(?:song|single|album|film|television)$/i.test(artist))return null;
 return {title,artist};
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
  const article=articleSubject(src);
  if(article)accept(src,article);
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
  if(!stillCurrent())return {sources:[],leads:[],catalogueFailures:0,searchFailures};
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
 if(!stillCurrent())return {sources:[],leads:[],catalogueFailures:0,searchFailures};
 const rows=[...sources.values()];
 return {sources:rows,...await extract(rows,target,lookup,validator,stillCurrent),searchFailures};
}
const api={search,extract,normalizeResults,headingPair};
root.HowLiftSearch=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
