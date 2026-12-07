const assert=require('node:assert/strict');
const fs=require('node:fs');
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
const sharedTitleTarget={title:'Dazed and Confused',artist:'Led Zeppelin'};
const sharedTitleEarlier={title:'Dazed and Confused',artist:'Jake Holmes'};
const datedSources=[
 {content:'Jake Holmes released Dazed and Confused on his album in 1967.'},
 {content:'Led Zeppelin released Dazed and Confused on its debut album in 1969.'}
];
assert.equal(assess(sharedTitleTarget,sharedTitleEarlier,datedSources).direction,'earlier','identical titles, two source-attributed release years');
assert.equal(assess(sharedTitleEarlier,sharedTitleTarget,datedSources).direction,'later','reverse chronological relation');
assert.equal(assess(sharedTitleTarget,sharedTitleEarlier,[{content:'Jake Holmes and Led Zeppelin discussed Dazed and Confused in 1967 and 1969.'}]).direction,'unknown','mixed-artist sentence excluded');
assert.equal(assess(sharedTitleTarget,sharedTitleEarlier,[{content:'Jake Holmes released Dazed and Confused in 1967.'}]).direction,'unknown','only one dated version excluded');
assert.equal(assess(sharedTitleTarget,sharedTitleEarlier,[{content:'Jake Holmes released Dazed and Confused in 1967 or 1968.'},{content:'Led Zeppelin released Dazed and Confused in 1969.'}]).direction,'unknown','ambiguous date excluded');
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

const worker=fs.readFileSync('ai-worker.js','utf8');
const html=fs.readFileSync('index.html','utf8');
assert.ok(worker.includes('may be either earlier or later than the target'),'Worker may search both time directions');
assert.ok(!worker.includes('earlier than the target where chronology is available'),'old forward-only instruction removed');
assert.ok(worker.includes('sampled OR interpolated')&&worker.includes('used its riff'),'later-song sampling, interpolation and musical reuse retrieval query exists');
assert.ok(html.includes('LIFTED FROM? — EARLIER POSSIBLE SOURCES'),'earlier bucket visible');
assert.ok(html.includes('LIFTED BY? — LATER SONGS WITH SIMILARITIES'),'later bucket visible');
assert.ok(html.includes('COMPARISONS — DIRECTION UNKNOWN'),'unknown bucket visible');
assert.ok(html.includes('details.open=true'),'read sources visibly expanded');
assert.ok(html.includes('src.title||') && html.includes('src.url'),'source link metadata retained');
console.log('R1: eight UI and discovery integration checks passed');

assert.equal(assess(sharedTitleTarget,sharedTitleEarlier,[{content:'Jake Holmes released Dazed and Confused in 1967.'}],{date:'1969'},null).direction,'earlier','catalogue target plus sourced candidate');
assert.equal(assess(sharedTitleTarget,sharedTitleEarlier,[{content:'Led Zeppelin released Dazed and Confused in 1969.'}],null,{date:'1967'}).direction,'earlier','sourced target plus catalogue candidate');
