'use strict';
const assert=require('node:assert/strict'),H=require('../holmes-search.js'),V=require('../candidate-report.js');
const target={title:'New Face in Hell',artist:'The Fall'};
const candidate={title:'Conduit For Sale!',artist:'Pavement',album:'Slanted & Enchanted: Luxe & Reduxe'};
const interview={url:'https://www.rollingstone.com/music/music-lists/stephen-malkmus-my-life-in-15-songs-629346/',title:'Stephen Malkmus: My Life in 15 Songs - Rolling Stone',content:'There’s another song on Slanted and Enchanted called "Conduit for Sale!" that’s very similar to "New Face in Hell" by the Fall.',providers:['SearXNG']};
const corroboration={url:'https://en.wikipedia.org/wiki/Slanted_and_Enchanted',title:'Slanted and Enchanted',content:'Slanted and Enchanted is a debut studio album by American indie rock band Pavement.',providers:['SearXNG']}; // synthetic corroborating snippet, not live evidence
const lookup=async t=>t.toLowerCase().replace(/[^a-z]/g,'')==='conduitforsale'?[candidate]:[];
(async()=>{
 const r=await H.extract([interview],target,lookup,V);assert.equal(r.leads.length,0);assert.equal(r.contextRequests['conduit for sale'].artist,'Pavement');
 const a=await H.extract([interview,corroboration],target,lookup,V);assert.equal(a.leads.length,1);assert.equal(a.leads[0].identityContext.url,corroboration.url);
 for(const bad of [
  {...corroboration,url:interview.url},
  {...corroboration,content:'Slanted and Enchanted is an album by a different band. Pavement was also mentioned.'},
  {...corroboration,content:'Slanted and Enchanted is not an album by Pavement.'},
  {...corroboration,content:'Slanted and Enchanted is discussed alongside an album by Pavement.'},
  {...corroboration,content:'Slanted and Enchanted is an album by Pavement and Another Band.'},
  {...corroboration,url:'https://genius.com/album',title:'Album lyrics'},
  {...corroboration,title:'Unrelated album',content:'Another album is an album by Pavement.'}
 ])assert.equal((await H.extract([interview,bad],target,lookup,V)).leads.length,0,'reject unsupported identity');
 const wrongAlbum={...interview,content:interview.content.replace('Slanted and Enchanted','Another Album')};
 assert.equal((await H.extract([wrongAlbum,corroboration],target,lookup,V)).leads.length,0);
 const split={...interview,content:'A song on Slanted and Enchanted called "Conduit for Sale!" appears here. "Conduit for Sale!" is similar to "New Face in Hell" by The Fall.'};
 assert.equal((await H.extract([split,corroboration],target,lookup,V)).leads.length,0);
 const neg={...interview,content:interview.content.replace('very similar','not similar')};
 assert.equal((await H.extract([neg,corroboration],target,lookup,V)).leads.length,0);
 const calls=[];const full=await H.search(target,{localSearch:true,lookup,validator:V,fetcher:async url=>{
  const u=new URL(url);if(u.hostname==='en.wikipedia.org')return {ok:true,json:async()=>({query:{search:[]}})};
  const q=u.searchParams.get('q');calls.push(q);return {ok:true,json:async()=>({results:[q.includes('"Pavement"')?corroboration:interview]})};
 }});
 assert.equal(calls.length,3);assert(calls[2].includes('"Slanted and Enchanted" "Pavement"'));assert.equal(full.leads.length,1);
 // Independent family of invented titles to establish the rule is generic.
 const t={title:'Northward Sky',artist:'Night Lantern'},c={title:'River Glass',artist:'Paper Harbours',album:'Blue Orchard'};
 const s={title:'A musician: My Life in Music',url:'https://example.com/interview',content:'A song on Blue Orchard called "River Glass" sounds like "Northward Sky" by Night Lantern.',providers:['SearXNG']};
 const proof={title:'Blue Orchard',url:'https://example.org/blue',content:'Blue Orchard is a studio album by Paper Harbours.',providers:['SearXNG']};
 assert.equal((await H.extract([s,proof],t,async()=>[c],V)).leads.length,1);
 console.log('PASS: observed comparison + independent album identity, bounded follow-up, unrelated synthetic pair, seven bad sources, wrong album and negation');
})().catch(e=>{console.error(e);process.exitCode=1});