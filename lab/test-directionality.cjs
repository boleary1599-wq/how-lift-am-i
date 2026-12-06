const assert=require('node:assert/strict');
const {assess,chronological,directionalClaim,firstRelease}=require('../directionality.js');
const eighties={title:'Eighties',artist:'Killing Joke'};
const nirvana={title:'Come as You Are',artist:'Nirvana'};
const damned={title:'Life Goes On',artist:'The Damned'};
const dated=date=>({date});
assert.equal(chronological('1984','1991'),'later');
assert.equal(chronological('1991','1984'),'earlier');
assert.equal(chronological('1984','1982'),'earlier');
assert.equal(chronological('1984','1984'),'unknown');
assert.equal(chronological('', '1984'),'unknown');
assert.equal(chronological('1984-02-30','1991'),'unknown');
assert.equal(assess(eighties,nirvana,[],dated('1984'),dated('1991')).direction,'later');
assert.equal(assess(nirvana,eighties,[],dated('1991'),dated('1984')).direction,'earlier');
assert.equal(assess(eighties,damned,[],dated('1984'),dated('1982')).direction,'earlier');
assert.equal(assess(eighties,nirvana,[]).direction,'unknown');
assert.equal(directionalClaim(eighties,nirvana,[{content:'Come as You Are copied Eighties.'}]),'later');
assert.equal(directionalClaim(nirvana,eighties,[{content:'Come as You Are copied Eighties.'}]),'earlier');
assert.equal(directionalClaim(eighties,nirvana,[{content:'Eighties was copied by Come as You Are.'}]),'later');
assert.equal(directionalClaim(eighties,nirvana,[{content:'Eighties resembles Come as You Are.'}]),'unknown');
assert.equal(assess(eighties,nirvana,[{content:'Eighties copied Come as You Are.'}],dated('1984'),dated('1991')).direction,'unknown','conflict should not be silently assigned direction');
const mock=async()=>({ok:true,json:async()=>({recordings:[
 {title:'Eighties',id:'old',score:100,'artist-credit':[{artist:{name:'Killing Joke'}}],'first-release-date':'1984-01'},
 {title:'Eighties',id:'reissue',score:100,'artist-credit':[{artist:{name:'Killing Joke'}}],'first-release-date':'2004-04'},
 {title:'Eighties',id:'wrongartist',score:100,'artist-credit':[{artist:{name:'Other'}}],'first-release-date':'1980'}
]})});
(async()=>{
 const release=await firstRelease(eighties,mock);
 assert.equal(release.date,'1984-01','earliest eligible original release, not reissue');
 assert.equal(release.url,'https://musicbrainz.org/recording/old');
 const nothing=await firstRelease({title:'',artist:''},mock);
 assert.equal(nothing,null);
 console.log('R1: 17 directional, chronology and metadata controls passed');
})().catch(e=>{console.error(e);process.exitCode=1});
