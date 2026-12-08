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
const inline=html.slice(html.lastIndexOf('<script>')+8,html.lastIndexOf('</script>'));
assert.ok(inline.includes('src="artist-identity.js"')===false);
assert.ok(html.includes('<script src="artist-identity.js"></script>'),'browser loads identity helper');
new Function(inline);
const fn=inline.match(/async function findRecordings\(title,artist\)\{[\s\S]*?\n\}/);
assert.ok(fn,'actual finder function present');
const canonical=row('Frankie Goes to Hollywood');
const recordedCalls=[];
const browser={
 catalogueKey:id.key,window:{HowLiftIdentity:id},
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
const selectionScope={catalogueKey:id.key};
vm.runInNewContext(selectionCode+'\nthis.select=recordingSelection;',selectionScope);
function requiresConfirmation(matches,title,enteredArtist){
 const selection=selectionScope.select(matches,enteredArtist);
 return vm.runInNewContext(condition[0].slice(0,condition[0].indexOf('if('))+'\n'+condition[1],{matches,title,enteredArtist,selection,catalogueKey:id.key});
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
assert.ok(inline.includes("mode==='suggestion'?rows.filter"),'Apple must use catalogue title token for suggestions');
assert.ok(inline.includes("mode==='suggestion'?catalogueKey(r.title)"),'MusicBrainz must use catalogue title token for suggestions');
assert.ok(inline.includes('Research starts only after you choose one.'),'never auto-research suggested title');
const suggestionContext={
 window:{HowLiftIdentity:id},catalogueKey:id.key,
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
 const scope={window:{HowLiftIdentity:id},catalogueKey:id.key,findAppleRecordings:failed,findMusicBrainzRecordings:failed};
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
 const scope={window:{HowLiftIdentity:id},catalogueKey:id.key,findAppleRecordings:async()=>rows,findMusicBrainzRecordings:async()=>[]};
 vm.runInNewContext(suggestionFn[0]+'\nthis.suggest=findSuggestedRecordings;',scope);
 const ordinary=await scope.suggest('golden bollocks','Beck');
 assert.equal(ordinary.length,2);
 assert.ok(ordinary.some(x=>x.title==='Diamond Bollocks'));
 assert.ok(ordinary.some(x=>x.title.includes('Live')));
 assert.ok(!ordinary.some(x=>/karaoke|tribute/i.test(x.title+' '+x.album)));
 assert.ok((await scope.suggest('bollocks karaoke','Beck')).some(x=>x.title.includes('Karaoke')));
 console.log('Discovery R8 five derivative suggestion controls passed');
})().catch(e=>{console.error(e);process.exitCode=1});

// Field-test regression: absence of a named comparison is inconclusive, not a borrowing verdict.
assert.ok(inline.includes("INCONCLUSIVE — NO NAMED SONG COMPARISON FOUND"));
assert.ok(inline.includes("The research did not identify a specific song to compare."));
assert.ok(inline.includes("Research inconclusive: no named-song comparison identified."));
assert.ok(inline.includes("zero candidates are proposed, the search is inconclusive"));
assert.ok(inline.includes("if(zeroProposals&&!displayedListeners)"));
assert.ok(inline.includes("showFinding(lifts,lineageItems);"));
console.log('Flying field-test six zero-candidate presentation guards passed');
