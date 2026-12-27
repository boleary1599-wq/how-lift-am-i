'use strict';
const assert=require('node:assert/strict');
const H=require('../holmes-search.js');
const V=require('../candidate-report.js');
const target={title:'New Face in Hell',artist:'The Fall'};
const candidate={title:'Joe',artist:'Inspiral Carpets'};
const source={
 url:'https://en.wikipedia.org/?curid=38770317',
 title:'Joe (Inspiral Carpets song)',
 content:'According to Clint, the riff is inspired by "New Face In Hell" by "The Fall".'
};
const extract=async(src,t=target)=>H.extract([src],t,async()=>[],V);
(async()=>{
 assert.ok(V.confirmedExcerpt(source,target,candidate),'explicit subject-song riff claim recognised');
 const discovered=await extract(source);
 assert.equal(discovered.leads.length,1,'one article subject discovered');
 assert.deepEqual([discovered.leads[0].title,discovered.leads[0].artist],['Joe','Inspiral Carpets']);
 assert.equal(discovered.leads[0].kind,'Comparison lead');
 assert.equal(discovered.leads[0].source.url,source.url);
 assert.equal((await extract({...source,content:'The Fall recorded New Face in Hell on Grotesque.'})).leads.length,0,'discography-only article rejected');
 assert.equal((await extract({...source,content:'According to Clint, the riff was not inspired by "New Face In Hell" by "The Fall".'})).leads.length,0,'negation rejected');
 assert.equal((await extract({...source,content:'According to Clint, the riff is inspired by a different song.'})).leads.length,0,'target not named rejected');
 assert.equal((await extract({...source,title:'Joe (1989 album)'})).leads.length,0,'non-song article rejected');
 assert.equal((await extract(source,{title:'New Face in Hell',artist:'Different Band'})).leads.length,0,'target artist mismatch rejected');
 const liveSnippet='- Inspiral Carpets | AllMusic, retrieved 2026-05-26 According to Clint, the riff is inspired by "New Face In Hell" by "The Fall" Joe at Discogs v t e';
 const liveSource={...source,content:liveSnippet};
 assert.ok(V.confirmedExcerpt(liveSource,target,candidate),'actual owner-visible Wikipedia snippet recognised');
 assert.equal((await extract(liveSource)).leads.length,1,'actual owner-visible source produces Joe lead');
 const ids=[2368343,5036865,2913028,1949728,4906414,38770317];
 const names=['Grotesque (After the Gramme)','Live in London 1980','50,000 Fall Fans Can\\'t Be Wrong','Totale\\'s Turns','The Complete Peel Sessions 1978–2004','Joe (Inspiral Carpets song)'];
 const fakeApi=async url=>{
  const u=new URL(url),action=u.searchParams.get('list')||u.searchParams.get('prop');
  if(action==='search')return {ok:true,json:async()=>({query:{search:ids.map((pageid,i)=>({pageid,title:names[i],snippet:i===5?liveSnippet:'A record by The Fall includes New Face in Hell.'}))}})};
  if(action==='extracts')return {ok:true,json:async()=>({query:{pages:[{pageid:Number(u.searchParams.get('pageids')),extract:'The Fall recorded New Face in Hell.'}]}})};
  throw Error('Unexpected request '+url);
 };
 const endToEnd=await H.search(target,{fetcher:fakeApi,lookup:async()=>[],validator:V});
 assert.equal(endToEnd.sources.length,6,'owner-visible six encyclopedia results reproduced');
 assert.equal(endToEnd.leads.length,1,'six-result complete search must recover Joe');
 assert.equal(endToEnd.leads[0].title,'Joe');
 console.log('PASS: owner-visible six-source full search returns Joe; unrelated sources rejected.');

 console.log('PASS: encyclopedia article-subject documentary lead, six false-positive controls.');
})().catch(e=>{console.error(e);process.exitCode=1});
