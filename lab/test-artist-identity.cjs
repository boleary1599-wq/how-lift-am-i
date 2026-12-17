const assert=require('node:assert/strict');
const id=require('../artist-identity.js');
const row=(artist,title='The Power of Love')=>({artist,title});
assert.equal(id.artistNear('Frankie goes ot hollowood','Frankie Goes to Hollywood'),true,'transposition + typo');
assert.equal(id.artistNear('Frankie Goes ot Hollywood','Frankie Goes to Hollywood'),true,'transposed word');
assert.equal(id.artistNear('Frankie Goes to Hollywood','Frankie Goes to Hollywood'),true,'exact');
assert.equal(id.artistNear('frankie goes to hollwood','Frankie Goes to Hollywood'),true,'missing letter');
assert.equal(id.artistNear('ABBA','ABBA-DJ'),false,'short aliases must abstain');
assert.equal(id.artistNear('Frankie Goes to Hollywood','Frankie Valli and the Four Seasons'),false,'unrelated artists');
assert.equal(id.artistNear('Frankie Goes to Hollywood','Frankie Goes to Hollywood Tribute Band'),false,'tribute act');
assert.equal(id.recover([row('Frankie Goes to Hollywood')],'The Power of Love','Frankie goes ot hollowood').length,1);
assert.equal(id.recover([row('Frankie Goes to Hollywood','Relax')],'The Power of Love','Frankie goes ot hollowood').length,0,'wrong song');
assert.equal(id.recover([row('Frankie Goes to Hollywood'),row('Frankie Goes to Hollywoof')],'The Power of Love','Frankie Goes to Hollywoo').length,0,'ambiguous near-names must abstain');
assert.equal(id.recover([row('Frankie Goes to Hollywood'),row('Huey Lewis and the News')],'The Power of Love','Frankie goes ot hollowood').length,1,'other title-sharing artists excluded');
assert.equal(id.recover([row('Huey Lewis and the News')],'The Power of Love','Frankie goes ot hollowood').length,0,'wrong recording rejected');
console.log('Artist identity: 12 conservative typo regression assertions passed');

const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const inlineScripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(match=>match[1]);
const finderScripts=inlineScripts.filter(script=>script.includes('async function findRecordings(title,artist){'));
assert.equal(finderScripts.length,1,'exactly one production recording finder script');
const inline=finderScripts[0];
assert.ok(inline.includes('src="artist-identity.js"')===false);
assert.ok(html.includes('<script src="artist-identity.js"></script>'),'browser loads identity helper');
new Function(inline);
const fn=inline.match(/async function findRecordings\(title,artist\)\{[\s\S]*?\n\}/);
assert.ok(fn,'actual finder function present');
const canonical=row('Frankie Goes to Hollywood');
const recordedCalls=[];
const browser={
 catalogueKey:id.key,catalogueArtistKey:id.artistKey,window:{HowLiftIdentity:id},
 findAppleRecordings:async(title,artist)=>{
  recordedCalls.push(artist);
  return artist===canonical.artist?[canonical]:artist===''?[canonical,row('Huey Lewis and the News')]:[];
 },
 findMusicBrainzRecordings:async()=>[]
};
vm.runInNewContext(fn[0]+'\nthis.runFinder=findRecordings;',browser);
(async()=>{
 const good=await browser.runFinder('The Power of Love','Frankie Goes to Hollywood');
 const typo=await browser.runFinder('The Power of Love','Frankie goes ot hollowood');
 assert.equal(good.length,1);
 assert.equal(typo.length,1,'typo resolves to one canonical artist');
 assert.equal(typo[0].artist,good[0].artist,'typo and correct artist resolve identically');
 assert.ok(recordedCalls.includes(''),'typo triggers title-only lookup');
 const wrong=await browser.runFinder('The Power of Love','Frankie Valli');
 assert.equal(wrong.length,0,'unrelated artist not rewritten');
 console.log('Finder integration: five real-function assertions passed');
})().catch(e=>{console.error(e);process.exitCode=1});

assert.ok(!inline.includes('renderResearch(guess)'), 'unverified recording must never start research');
assert.ok(inline.includes('Recording identity unconfirmed.'));
assert.ok(inline.includes('Recording catalogue unavailable. Retry before investigating.'));
console.log('R3 three fail-closed source guards passed');

assert.equal(id.artistNear('Pavemnet','Pavement'),true);
assert.equal(id.artistNear('Pavemnt','Pavement'),true);
assert.equal(id.artistNear('Pavemxxt','Pavement'),false);
assert.equal(id.artistNear('Blru','Blur'),false);
assert.equal(id.recover([row('Pavement'),row('Pavemint')],'The Power of Love','Pavemnt').length,0);
console.log('R4 five length-sensitive controls passed');

assert.ok(inline.includes('if(correctedArtist||'));
assert.ok(inline.includes('Confirm the recording before research.'));
assert.ok(inline.includes('ARTIST SPELLING CHECK'));
console.log('R6 three confirmation source guards passed');

const selectionCode=inline.slice(inline.indexOf('function recordingSelection('),inline.indexOf('function beginSelectedRecording('));
const condition=inline.match(/const correctedArtist=[^;]+;\s*if\(([^\n]+)\)\{/);
assert.ok(condition,'actual confirmation condition present');
const selectionScope={catalogueKey:id.key,catalogueArtistKey:id.artistKey};
vm.runInNewContext(selectionCode+'\nthis.select=recordingSelection;',selectionScope);
function requiresConfirmation(matches,title,enteredArtist){
 const selection=selectionScope.select(matches,enteredArtist);
 return vm.runInNewContext(condition[0].slice(0,condition[0].indexOf('if('))+'\n'+condition[1],{matches,title,enteredArtist,selection,catalogueKey:id.key,catalogueArtistKey:id.artistKey});
}
const fg=row('Frankie Goes to Hollywood'),hl=row('Huey Lewis and the News');
assert.equal(requiresConfirmation([fg],fg.title,fg.artist),false);
assert.equal(requiresConfirmation([fg],fg.title,'Frankie Goes ot Hollowood'),true);
assert.equal(requiresConfirmation([fg,hl],fg.title,''),true);
assert.equal(requiresConfirmation([fg],fg.title,''),false);
assert.equal(requiresConfirmation([fg],'The Power of Lvoe',fg.artist),true);
console.log('R8 five actual confirmation decision controls passed');

const payloadExpr=inline.match(/body:JSON\.stringify\((\{title:recording\.title,artist:recording\.artist\})\)/);
assert.ok(payloadExpr,'actual Worker request payload present');
const payload=recording=>vm.runInNewContext('JSON.stringify('+payloadExpr[1]+')',{recording});
(async()=>{
 const correct=await browser.runFinder('The Power of Love','Frankie Goes to Hollywood');
 const mistyped=await browser.runFinder('The Power of Love','Frankie goes ot hollowood');
 assert.equal(payload(correct[0]),payload(mistyped[0]));
 assert.equal(payload(mistyped[0]),JSON.stringify({title:'The Power of Love',artist:'Frankie Goes to Hollywood'}));
 assert.notEqual(payload(correct[0]),payload(hl));
 console.log('R9 three canonical Worker payload equivalence controls passed');
})().catch(e=>{console.error(e);process.exitCode=1});

assert.equal(id.titleAnchors('golden bollocks')[0],'bollocks','distinctive token first');
assert.equal(id.titleSuggestion('golden bollocks','Diamond Bollocks'),true);
assert.equal(id.titleSuggestion('golden bollocks','Golden Bollocks'),false,'exact title not suggestion');
assert.equal(id.titleSuggestion('golden bollocks','The Golden Age'),true,'loose candidates may be offered, never auto-confirmed');
assert.equal(id.titleSuggestion('golden bollocks','Loser'),false);
const suggestionFn=inline.match(/async function findSuggestedRecordings\(title,artist\)\{[\s\S]*?\n\}/);
assert.ok(suggestionFn,'actual catalogue-backed suggestion finder present');
assert.ok(inline.includes("mode==='suggestion'?scoped.filter"),'Apple must use artist-scoped catalogue title token for suggestions');
assert.ok(inline.includes("mode==='suggestion'?catalogueKey(r.title)"),'MusicBrainz must use catalogue title token for suggestions');
assert.ok(inline.includes('Research starts only after you choose one.'),'never auto-research suggested title');
const suggestionContext={
 window:{HowLiftIdentity:id},catalogueKey:id.key,catalogueArtistKey:id.artistKey,
 findAppleRecordings:async(anchor,artist,mode)=>{
  assert.equal(mode,'suggestion');
  return anchor==='bollocks'?[{title:'Diamond Bollocks',artist:'Beck',id:'apple-1'},{title:'The Golden Age',artist:'Beck',id:'apple-2'},{title:'Diamond Bollocks',artist:'Not Beck',id:'fake'}]:[{title:'The Golden Age',artist:'Beck',id:'apple-2'}];
 },
 findMusicBrainzRecordings:async(anchor,artist,mode)=>{
  assert.equal(mode,'suggestion');
  return anchor==='bollocks'?[{title:'Diamond Bollocks',artist:'Beck',id:'mb-1'}]:[];
 }
};
vm.runInNewContext(suggestionFn[0]+'\nthis.suggest=findSuggestedRecordings;',suggestionContext);
(async()=>{
 const suggestions=await suggestionContext.suggest('golden bollocks','Beck');
 assert.equal(suggestions.length,2,'deduped catalogue suggestions for confirmed artist');
 assert.equal(suggestions[0].title,'Diamond Bollocks','longer distinctive token wins');
 assert.equal(suggestions[0].artist,'Beck');
 assert.equal(suggestions.some(x=>x.artist==='Not Beck'),false);
 assert.equal((await suggestionContext.suggest('golden bollocks','')).length,0,'artist required');
 console.log('Observed Beck title failure: five source-backed suggestion integration controls passed');
})().catch(e=>{console.error(e);process.exitCode=1});

const appleDedup=inline.match(/plausible\.filter\(\(r,i,a\)=>a\.findIndex\([\s\S]*?===i\)/);
assert.ok(appleDedup);
const appleRows=[{_artist:'beck',_title:'diamond bollocks'},{_artist:'beck',_title:'diamond bollocks'},{_artist:'beck',_title:'another bollocks title'},{_artist:'other',_title:'diamond bollocks'}];
const dedup=mode=>vm.runInNewContext(appleDedup[0],{plausible:appleRows,mode});
assert.equal(dedup('suggestion').length,3);
assert.equal(dedup('exact').length,2);
assert.equal(dedup('suggestion')[1]._title,'another bollocks title');
console.log('Discovery R2 three actual Apple dedup controls passed');

assert.equal(id.titleSuggestion('blue','Blue Monday'),true);
assert.equal(id.titleSuggestion('blue','Bluebird'),false);
assert.equal(id.titleSuggestion('the','The Golden Age'),false);
assert.equal(id.titleSuggestion('love','Love Will Tear Us Apart'),false);
assert.equal(id.titleSuggestion('golden age','The Golden Age'),true);
console.log('Discovery R3 five partial title anchor controls passed');

const nearFn=inline.match(/function catalogueNear\(a,b\)\{[\s\S]*?\n\}/);
assert.ok(nearFn);
const nearScope={catalogueKey:id.key,window:{HowLiftIdentity:id}};
vm.runInNewContext(nearFn[0]+'\nthis.near=catalogueNear;',nearScope);
assert.equal(nearScope.near('Diamond Bollokcs','Diamond Bollocks'),true);
assert.equal(nearScope.near('The Power of Lvoe','The Power of Love'),true);
assert.equal(nearScope.near('Diamond Bollock','Diamond Bollocks'),true);
assert.equal(nearScope.near('Golden Bollocks','Diamond Bollocks'),false);
assert.equal(nearScope.near('Lvoe','Love'),false);
assert.equal(requiresConfirmation([fg],'The Power of Lvoe',fg.artist),true);
console.log('Discovery R4 six actual title typo and confirmation controls passed');

(async()=>{
 const failed=async()=>{throw Error('offline')};
 const scope={window:{HowLiftIdentity:id},catalogueKey:id.key,catalogueArtistKey:id.artistKey,findAppleRecordings:failed,findMusicBrainzRecordings:failed};
 vm.runInNewContext(suggestionFn[0]+'\nthis.suggest=findSuggestedRecordings;',scope);
 await assert.rejects(scope.suggest('golden bollocks','Beck'),/catalogues unavailable/);
 scope.findAppleRecordings=async()=>[];
 assert.equal((await scope.suggest('golden bollocks','Beck')).length,0);
 scope.findAppleRecordings=async()=>[{title:'Diamond Bollocks',artist:'Beck'}];
 assert.equal((await scope.suggest('golden bollocks','Beck'))[0].title,'Diamond Bollocks');
 console.log('Discovery R6 three provider failure controls passed');
})().catch(e=>{console.error(e);process.exitCode=1});

assert.equal(id.recover([fg],'The Power of Lvoe','Frankie Goes ot Hollowood').length,1);
assert.equal(id.recover([fg,hl],'The Power of Lvoe','Frankie Goes ot Hollowood').length,1);
assert.equal(id.recover([fg],'The Power of Hate','Frankie Goes ot Hollowood').length,0);
assert.equal(id.recover([fg,row('Frankie Goes to Hollywoof')],'The Power of Lvoe','Frankie Goes to Hollywoo').length,0);
assert.equal(requiresConfirmation([fg],'The Power of Lvoe','Frankie Goes ot Hollowood'),true);
console.log('Discovery R7 five combined typo controls passed');

(async()=>{
 const rows=[{title:'Diamond Bollocks',artist:'Beck'},{title:'Diamond Bollocks (Karaoke)',artist:'Beck'},{title:'Golden Age',artist:'Beck',album:'Tribute to Beck'},{title:'Diamond Bollocks (Live)',artist:'Beck'}];
 const scope={window:{HowLiftIdentity:id},catalogueKey:id.key,catalogueArtistKey:id.artistKey,findAppleRecordings:async()=>rows,findMusicBrainzRecordings:async()=>[]};
 vm.runInNewContext(suggestionFn[0]+'\nthis.suggest=findSuggestedRecordings;',scope);
 const ordinary=await scope.suggest('golden bollocks','Beck');
 assert.equal(ordinary.length,2);
 assert.ok(ordinary.some(x=>x.title==='Diamond Bollocks'));
 assert.ok(ordinary.some(x=>x.title.includes('Live')));
 assert.ok(!ordinary.some(x=>/karaoke|tribute/i.test(x.title+' '+x.album)));
 assert.ok((await scope.suggest('bollocks karaoke','Beck')).some(x=>x.title.includes('Karaoke')));
 console.log('Discovery R8 five derivative suggestion controls passed');
})().catch(e=>{console.error(e);process.exitCode=1});


 // Love Shack live field test: B52s is the same band identity as B-52's, not a new act.
 assert.equal(id.artistKey('b52s'),id.artistKey("The B-52's"));
 assert.equal(id.artistKey('the b52s'),id.artistKey('B52’s'));
 assert.equal(id.artistNear('b52s',"The B-52's"),true);
 assert.equal(id.artistNear('b52s','B52 Tribute Band'),false);
 assert.equal(id.recover([{title:'Love Shack',artist:"The B-52's"}],'Love Shack','b52s').length,1);
 assert.equal(id.recover([{title:'Love Shack',artist:'B52 Tribute Band'}],'Love Shack','b52s').length,0);
 const bandRows=[{title:'Love Shack',artist:"The B-52's"},{title:'Love Shack',artist:'Unrelated Act'}];
 const bandScope={catalogueKey:id.key,catalogueArtistKey:id.artistKey,window:{HowLiftIdentity:id},findAppleRecordings:async(_title,artist)=>artist?(artist==='Unrelated Act'?[bandRows[1]]:[bandRows[0]]):bandRows,findMusicBrainzRecordings:async()=>[]};
 vm.runInNewContext(fn[0]+'\nthis.runFinder=findRecordings;',bandScope);
 (async()=>{
  const found=await bandScope.runFinder('Love Shack','b52s');
  assert.equal(found.length,1);
  assert.equal(found[0].artist,"The B-52's");
  const wrong=await bandScope.runFinder('Love Shack','Unrelated Act');
  assert.equal(wrong[0]?.artist,'Unrelated Act');
  console.log('Love Shack identity normalization and catalogue recovery controls passed');
 })().catch(e=>{console.error(e);process.exitCode=1});

// Fall field-test regression: proposed recordings must be visible but never elevated into evidence.
assert.ok(inline.includes("UNVERIFIED PROPOSALS — NOT MUSICAL FINDINGS"));
assert.ok(inline.includes("PROPOSED ONLY · EVIDENCE CHECK NOT PASSED"));
assert.ok(inline.includes("Research inconclusive: "));
assert.ok(inline.includes("zero passed the documentary and musical-specificity gates"));
assert.ok(inline.includes("if(!lifts.length&&!lineageItems.length)"));
assert.ok(inline.includes("showFinding(lifts,lineageItems);"));
console.log('Fall field-test six transparent unqualified-proposal presentation guards passed');


 // Kerosene field battery: original song from a selected live recording.
 const compositionFunction=inline.match(/function compositionTitle\(title\)\{[^\n]*\}/);
 assert.ok(compositionFunction,'original-song helper exists in page code');
 const compositionScope={};
 vm.runInNewContext(compositionFunction[0]+'\nthis.compose=compositionTitle;',compositionScope);
 assert.equal(compositionScope.compose('Kerosene (live)'),'Kerosene');
 assert.equal(compositionScope.compose('Kerosene (Live at CBGB)'),'Kerosene');
 assert.equal(compositionScope.compose('Kerosene (Live Version)'),'Kerosene');
 assert.equal(compositionScope.compose('Kerosene'),'Kerosene');
 assert.equal(compositionScope.compose('Kerosene (Remix)'),'Kerosene (Remix)');
 assert.ok(inline.includes("originalButton.textContent='SEARCH ORIGINAL SONG: '+originalTitle"),'original switch visible only in live report');
 assert.ok(inline.includes("document.querySelector('#search').requestSubmit()"),'switch re-enters catalogue confirmation');
 assert.ok(inline.includes('Songwriting comparisons usually concern the original song'),'composition and performance evidence distinguished');
 console.log('Kerosene original-song UI eight controls passed');


// Lighthouse Family field report: optional article and credited version must not
// be excluded by a different artist's exact-title recording.
assert.equal(id.artistKey('the lighthouse family'),id.artistKey('Lighthouse Family'));
assert.equal(id.artistNear('the lighthouse family','Lighthouse Family'),true);
assert.equal(id.artistNear('the lighthouse family','Lighthouse Tribute Family'),false);
assert.notEqual(id.artistKey('The The'),id.artistKey('The'));
assert.equal(id.recover([{title:'Lifted',artist:'Lighthouse Family'}],'lifted','the lighthouse family').length,1);
const appleFn=inline.match(/function findAppleRecordings\(title,artist,mode='exact'\)\{[\s\S]*?\n\}/);
assert.ok(appleFn,'production Apple catalogue function present');
const scripts=[],pending={};
const appleScope={
  catalogueKey:id.key,catalogueArtistKey:id.artistKey,catalogueNear:(a,b)=>id.key(a)===id.key(b),
  window:pending,Date,Math,URLSearchParams,
  document:{createElement(){return {remove(){}}},head:{append(node){scripts.push(node)}}},
  setTimeout:()=>1,clearTimeout:()=>{}
};
vm.runInNewContext(appleFn[0]+'\nthis.appleLookup=findAppleRecordings;',appleScope);
(async()=>{
 const promise=appleScope.appleLookup('lifted','the lighthouse family');
 assert.equal(scripts.length,1);
 const callback=new URL(scripts[0].src).searchParams.get('callback');
 pending[callback]({results:[
  {trackId:1,trackName:'Lifted',artistName:'Unrelated Band'},
  {trackId:2,trackName:'Lifted (7" Version)',artistName:'Lighthouse Family',collectionName:'Ocean Drive',trackViewUrl:'https://music.apple.com/us/song/1442886342'},
  {trackId:3,trackName:'Lifted (Karaoke)',artistName:'Lighthouse Tribute Family'}
 ]});
 const rows=await promise;
 assert.equal(rows.length,1,'other artist and tribute must not displace the genuine recording');
 assert.equal(rows[0].artist,'Lighthouse Family');
 assert.equal(rows[0].title,'Lifted (7" Version)');
 console.log('Lifted / Lighthouse Family article and version recovery controls passed');
})().catch(e=>{console.error(e);process.exitCode=1});

(async()=>{
 const canonical={title:'Lifted',artist:'Lighthouse Family'};
 const fail=async()=>{throw Error('offline')},empty=async()=>[],hit=async()=>[canonical];
 const scope={catalogueKey:id.key,catalogueArtistKey:id.artistKey,window:{HowLiftIdentity:id}};
 vm.runInNewContext(fn[0]+'\nthis.lookup=findRecordings;',scope);
 for(const [apple,mb] of [[hit,fail],[fail,hit],[hit,empty],[empty,hit]]){
  scope.findAppleRecordings=apple;scope.findMusicBrainzRecordings=mb;
  assert.equal((await scope.lookup('Lifted','Lighthouse Family'))[0].artist,canonical.artist);
 }
 scope.findAppleRecordings=empty;scope.findMusicBrainzRecordings=empty;
 assert.equal((await scope.lookup('Lifted','Lighthouse Family')).length,0);
 scope.findAppleRecordings=fail;scope.findMusicBrainzRecordings=fail;
 await assert.rejects(scope.lookup('Lifted','Lighthouse Family'),/catalogues unavailable/);
 scope.findAppleRecordings=async(t,a)=>{if(a)return [];throw Error('offline')};
 await assert.rejects(scope.lookup('Lifted','Lighthouse Family'),/recovery unavailable/);
 console.log('R3 seven provider-outage matrix controls passed');
})().catch(e=>{console.error(e);process.exitCode=1});


const freeBirdRecords=[
 {title:'Free Bird',artist:'Lynyrd Skynyrd',album:'Pronounced'},
 {title:'Freebird',artist:'Other Band',album:'Other Album'},
 {title:'Free Bird',artist:'Lynyrd Skynyrd',album:'Another edition'},
 {title:'Free Bird (Karaoke)',artist:'Tribute Band',album:'Karaoke'},
 {title:'Baby I Love Your Way',artist:'Peter Frampton',album:'Frampton Comes Alive'}
];
const alternativeMatches=id.titleOnlyAlternatives(freeBirdRecords,'freebird','preter frampton');
assert.deepEqual(alternativeMatches.map(r=>r.artist),['Lynyrd Skynyrd','Other Band'],'other-artist title matches shown but not auto-selected');
assert.deepEqual(id.titleOnlyAlternatives(freeBirdRecords,'freebird','Lynyrd Skynyrd').map(r=>r.artist),['Other Band'],'actual entered artist excluded from mismatch choices');
assert.equal(id.titleOnlyAlternatives(freeBirdRecords,'Baby I Love Your Way','preter frampton').length,0,'recoverable Frampton spelling is not treated as artist mismatch');
assert.equal(id.titleOnlyAlternatives(freeBirdRecords,'free','preter frampton').length,0,'short ambiguous titles are not suggested');
assert.equal(id.titleOnlyAlternatives([{title:'Free Bird',artist:'Karaoke Crew',album:'Karaoke'}],'Freebird','preter frampton').length,0,'karaoke metadata excluded');
assert.ok(inline.includes('titleOnlyAlternatives(await findRecordings(title,\'\'),title,artist)'),'production UI offers title-only alternative artists');
assert.ok(inline.includes('ARTIST MISMATCH'),'production UI labels the mismatch');
assert.ok(!inline.includes('renderResearch(guess)'),'no unconfirmed research is triggered');
console.log('Freebird / preter frampton: seven alternative-artist and fail-closed regressions passed');
