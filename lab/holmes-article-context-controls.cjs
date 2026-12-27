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
 console.log('PASS: encyclopedia article-subject documentary lead, six false-positive controls.');
})().catch(e=>{console.error(e);process.exitCode=1});
