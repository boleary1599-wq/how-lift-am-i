'use strict';
const assert=require('node:assert/strict');
const H=require('../holmes-search.js'),V=require('../candidate-report.js');
const fall={title:'New Face in Hell',artist:'The Fall'};
const jam={title:'Start!',artist:'The Jam'};
const oasis={title:'Whatever',artist:'Oasis'};
const candidates=[{title:'Conduit for Sale!',artist:'Pavement'},{title:'Taxman',artist:'The Beatles'},{title:'How Sweet to Be an Idiot',artist:'Neil Innes'}];
const lookup=async title=>candidates.filter(x=>x.title.toLowerCase().replace(/[!?]/g,'')===title.toLowerCase().replace(/[!?]/g,''));
const src=(title,content,url='https://example.org/source')=>({title,content,url,providers:['SearXNG']});
(async()=>{
 const ambiguous=src('Stephen Malkmus interview', 'Another song called "Conduit for Sale!" is very similar to "New Face in Hell" by the Fall.');
 const corroboration=src('Pavement recording interview', 'Pavement’s "Conduit for Sale!" is similar to The Fall’s "New Face in Hell".');
 assert.equal((await H.extract([ambiguous],fall,lookup,V)).leads.length,0,'do not assign artist absent from source');
 assert.deepEqual((await H.extract([ambiguous],fall,lookup,V)).unresolved,['Conduit for Sale!']);
 const queries=[];
 let r=await H.search(fall,{localSearch:true,lookup,validator:V,fetcher:async url=>{
  const u=new URL(url);
  if(u.hostname==='en.wikipedia.org')return {ok:true,json:async()=>({query:{search:[]}})};
  const q=u.searchParams.get('q');queries.push(q);
  const follow=q.includes('Conduit for Sale!');
  return {ok:true,json:async()=>({results:[follow?{...corroboration,url:'https://example.org/corroboration'}:ambiguous]})};
 }});
 assert.equal(queries.length,3,'bounded observed-title follow-up');
 assert.equal(r.leads.length,1);assert.equal(r.leads[0].artist,'Pavement');
 assert.equal(r.sources.length,2);
 const taxman=src('Taxman','Beatles’ song. The Jam adapted the riff and rhythm from "Taxman" in their 1980 hit single "Start!".','https://en.wikipedia.org/?curid=123456');
 r=await H.extract([taxman],jam,lookup,V);
 assert.ok(r.leads.some(l=>l.title==='Taxman'),'short wiki title, adaptation wording and artist article accepted');
 const whatever=src('Oasis song review', 'The opening refrain of Whatever bore a striking similarity to the melody of How Sweet To Be An Idiot, by Neil Innes.');
 r=await H.extract([whatever],oasis,lookup,V);
 assert.ok(r.leads.some(l=>l.artist==='Neil Innes'),'unquoted title after explicit musical comparison');
 for(const content of ['Oasis recorded Whatever before How Sweet To Be An Idiot by Neil Innes.','Whatever is not similar to How Sweet To Be An Idiot by Neil Innes.','Oasis Whatever appears in a playlist with How Sweet To Be An Idiot by Neil Innes.']){
  r=await H.extract([src('Oasis song review',content)],oasis,lookup,V);assert.equal(r.leads.length,0,'co-mention, negation and playlist cannot qualify');
 }
 console.log('PASS: observed-title follow-up, missing-artist guard, short encyclopedia title, adaptation, unquoted comparison, three negatives');
})().catch(e=>{console.error(e);process.exitCode=1});
