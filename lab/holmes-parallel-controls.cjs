'use strict';
const assert=require('node:assert/strict');
const H=require('../holmes-search.js'), V=require('../candidate-report.js');
const target={title:'New Face in Hell',artist:'The Fall'};
const joe={pageid:38770317,title:'Joe (Inspiral Carpets song)',snippet:'According to Clint, the riff is inspired by "New Face In Hell" by "The Fall".'};
const web={url:'https://example.org/review?utm_source=search',title:'Pavement — Slanted and Enchanted',content:'The Fall is a major influence. In fairness, "Conduit for Sale" straight up rips the structure of The Fall’s "New Face in Hell".'};
const fake=({wikiFail=false,webFail=false,partial=false}={})=>{
 let wikiStarted=false,webStarted=false;
 return async url=>{
  const u=new URL(url);
  if(u.hostname==='en.wikipedia.org'){
   wikiStarted=true;
   if(wikiFail)throw Error('offline');
   const data=u.searchParams.get('list')?{query:{search:[joe]}}:{query:{pages:[]}};
   return {ok:true,json:async()=>data};
  }
  assert.equal(u.origin,'http://127.0.0.1:8890');
  webStarted=true;assert.ok(wikiStarted,'Wikipedia started before web');
  assert.match(u.searchParams.get('q'),/New Face in Hell/);
  assert.doesNotMatch(u.searchParams.get('q'),/Joe|Pavement|Conduit/);
  if(webFail)throw Error('offline');
  return {ok:true,json:async()=>({results:[web,{...web,url:'https://example.org/review#fragment'},{url:'https://en.wikipedia.org/wiki/Joe_(Inspiral_Carpets_song)',title:joe.title,content:joe.snippet},{url:'http://localhost/private',title:'invalid'}],engines:['bing'],unresponsive_engines:partial?[['duckduckgo','timeout']]:[]})};
 };
};
const options={lookup:async t=>[{title:t,artist:'Pavement'}],validator:V,localSearch:true};
(async()=>{
 let r=await H.search(target,{...options,fetcher:fake()});
 assert.equal(r.sources.length,2);assert.deepEqual(r.sources[0].providers,['Wikipedia','SearXNG']);
 assert.equal(r.providers.wikipedia.count,1);assert.equal(r.providers.searxng.count,2);
 assert.ok(r.leads.some(l=>l.title==='Joe'));assert.ok(r.leads.some(l=>l.artist==='Pavement'));
 assert.equal(r.leads.filter(l=>l.title==='Joe').length,1);
 r=await H.search(target,{...options,fetcher:fake({webFail:true})});
 assert.equal(r.providers.searxng.state,'failed');assert.equal(r.leads[0].title,'Joe');
 r=await H.search(target,{...options,fetcher:fake({wikiFail:true})});
 assert.equal(r.providers.wikipedia.state,'failed');assert.ok(r.leads.some(l=>l.artist==='Pavement'));
 r=await H.search(target,{...options,fetcher:fake({wikiFail:true,webFail:true})});
 assert.equal(r.sources.length,0);assert.equal(r.providers.searxng.state,'failed');assert.equal(r.providers.wikipedia.state,'failed');
 r=await H.search(target,{...options,fetcher:fake({partial:true})});
 assert.equal(r.providers.searxng.state,'partial');assert.deepEqual(r.providers.searxng.upstreamFailures,['duckduckgo']);
 r=await H.search(target,{...options,localSearch:false,fetcher:fake({webFail:true})});
 assert.equal(r.providers.searxng.state,'off');assert.equal(r.leads[0].title,'Joe');
 let resolveWiki;const waitWiki=new Promise(resolve=>resolveWiki=resolve);
 let started=false;
 r=await H.search(target,{...options,fetcher:async url=>{
   if(url.includes('en.wikipedia.org')){await waitWiki;return {ok:true,json:async()=>({query:{search:[]}})}}
   started=true;resolveWiki();return {ok:true,json:async()=>({results:[]})};
 }});
 assert.ok(started);assert.equal(r.sources.length,0);
 // Actual live false-positive shape: adjacent song in a list, not a named comparison.
 const listing={url:'https://example.org/review',title:'The Fall album guide',content:'The guitar riffs of opener "Pay Your Rates," the urgent dissonance of "New Face In Hell" (whose riff was borrowed a decade later by Pavement), or the closing song.'};
 assert.ok(V.confirmedExcerpt(listing,target,{title:'Pay Your Rates',artist:'The Fall'}),'fixture reproduces earlier permissive validator');
 const falsePair=await H.extract([listing],target,async t=>[{title:'Pay Your Rates',artist:'The Fall'}],V);
 assert.equal(falsePair.leads.length,0,'unrelated adjacent song rejected');
 console.log('PASS: observed adjacent-song false-positive regression');
 console.log('PASS: parallel start, merge/tracking dedup, provenance, both documentary fixture leads, independent provider failures, upstream partial, opt-out.');
})().catch(e=>{console.error(e);process.exitCode=1});
