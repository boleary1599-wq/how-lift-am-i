const assert=require('node:assert/strict');
const {selectReportCandidates,confirmedExcerpt,documentaryFinding}=require('../candidate-report.js');
const target={title:'Conduit For Sale!',artist:'Pavement'};
const fall={title:'New Face in Hell',artist:'The Fall',explanation:'Directly copies structure and instrumental riff',feature:'riff',sources:[{url:'https://heckreckoners.com/review'},{url:'https://genius.com/Pavement-conduit-for-sale-lyrics'}],routes:['documentary']};
const source={url:'https://heckreckoners.com/review',title:"Pavement — Slanted and Enchanted",content:'The Fall is a major influence. In fairness, "Conduit for Sale" straight up rips the structure of The Fall’s "New Face in Hell".'};
const lyrics={url:'https://genius.com/Pavement-conduit-for-sale-lyrics',title:'Pavement – Conduit For Sale! Lyrics',content:'Pavement Conduit For Sale! and The Fall New Face in Hell are mentioned: similar structure.'};
const pixies={title:'Where Is My Mind?',artist:'Pixies',feature:'guitar',explanation:'Jangly tone and sparse rhythm',sources:[]};
const psych={title:'Psycho Killer',artist:'Talking Heads',feature:'harmony',explanation:'Tense cyclical progression',sources:[]};
const mr={title:'Mr. Ed',artist:'The Fall',feature:'vocal delivery',explanation:'Half spoken, with repetitive guitars',sources:[]};
const tw={title:'Totally Wired',artist:'The Fall',feature:'vocal pitch contour',explanation:'Descending pitch contour repeated',sources:[]};
const look=new Map([source,lyrics].map(x=>[x.url,x]));
assert.ok(confirmedExcerpt(source,target,fall));
assert.equal(confirmedExcerpt(lyrics,target,fall),null,'lyrics page is not corroboration');
assert.equal(confirmedExcerpt({...source,content:'Pavement Conduit For Sale! does not copy The Fall New Face in Hell.'},target,fall),null,'negation');
const result=selectReportCandidates({lifts:[fall,mr,pixies],lineage:[fall,tw,psych]},target,look);
assert.equal(result.lifts.length,1,'one strong lead, not weak filler');
assert.equal(result.lineage.length,0,'cross-section deduplication');
assert.equal(result.lifts[0].item.title,'New Face in Hell');
assert.equal(result.lifts[0].sources.length,1,'Genius is excluded');
assert.equal(new Set([...result.lifts,...result.lineage].map(x=>x.item.title.toLowerCase())).size,1);
const noProof=selectReportCandidates({lifts:[{...fall,sources:[]}],lineage:[psych]},target,look);
assert.equal(noProof.lifts.length,1,'recover independently matching retrieved excerpt despite missing model citation');
assert.equal(noProof.lifts[0].sources.length,1);
assert.equal(selectReportCandidates({lifts:[{...fall,sources:[]}],lineage:[]},target,new Map()).lifts.length,0,'no evidence still means no documentary lead');
const passage={title:'Example Track',artist:'Example Band',feature:'vocal melody',explanation:'Matching ascending minor third interval in each chorus',musicalDimension:'vocal-melody',targetPassage:'verse',candidatePassage:'chorus',sources:[]};
assert.equal(selectReportCandidates({lifts:[passage],lineage:[]},target,look).lifts.length,1,'passage-specific hypothesis survives');
const boomTarget={title:'Boom Clap',artist:'Charli xcx'};
const petShop={title:'Always On My Mind',artist:'Pet Shop Boys',feature:'major-key vocal melody',explanation:'Shares a driving electronic dance-pop pulse paired with a melancholic but uplifting major-key vocal melody line in the refrain.',musicalDimension:'vocal-melody',targetPassage:'chorus',candidatePassage:'chorus',sources:[]};
assert.equal(selectReportCandidates({lifts:[],lineage:[petShop]},boomTarget,new Map()).lineage.length,0,'generic Boom Clap/Pet Shop Boys resemblance is not an actionable musical hypothesis');
const delicious={title:'Delicious',artist:'Charli xcx',feature:'sample',explanation:'Delicious contains a short sample of Boom Clap',sources:[]};
const sampleSource={url:'https://xcx-world.fandom.com/wiki/Delicious_(song)',title:'Delicious — Charli xcx',content:'Charli XCX released Delicious, featuring Tommy Cash, in 2017. The track features a sample from Charli XCX hit single Boom Clap.'};
assert.ok(confirmedExcerpt(sampleSource,boomTarget,delicious),'documented later reuse of Boom Clap in Delicious qualifies as published evidence');
assert.equal(documentaryFinding([{item:delicious,sources:[sampleSource],documented:true}],[],boomTarget).label,'SAMPLING REPORTED','a sample is separately classified, not rated as a melodic lift');


const jam={title:'Start!',artist:'The Jam'};
const taxman={title:'Taxman',artist:'The Beatles',explanation:'Bass riff comparison',sources:[{url:'https://records.example/jam'}]};
const going={title:'Going Underground',artist:'The Jam',explanation:'Source claimed a similarity',sources:[{url:'https://records.example/jam'}]};
const dreams={title:'Dreams of Children',artist:'The Jam',explanation:'Source claimed a similarity',sources:[{url:'https://records.example/jam'}]};
const jamSource={url:'https://records.example/jam',title:'Jam singles',content:'The Jam Start! borrows the Beatles Taxman bass riff. The Jam Start! followed Going Underground as a single, while Dreams of Children was its B-side; both were discussed alongside the Taxman riff.'};
const jamLookup=new Map([[jamSource.url,jamSource]]);
const jamReport=selectReportCandidates({lifts:[taxman],lineage:[going,dreams]},jam,jamLookup);
assert.equal(jamReport.lifts.length,1,'Taxman is a direct documented lead');
assert.equal(jamReport.lifts[0].item.title,'Taxman');
assert.equal(jamReport.lineage.length,0,'same-artist chart history is not musical lineage');
assert.equal(confirmedExcerpt(jamSource,jam,going),null);
assert.equal(confirmedExcerpt(jamSource,jam,dreams),null);
const directSameArtist={...jamSource,content:'The Jam Start! shares the same bassline riff as The Jam Dreams of Children.'};
assert.ok(confirmedExcerpt(directSameArtist,jam,dreams),'genuine explicitly stated same-artist musical comparison remains eligible');

console.log('16 candidate evidence controls passed');

// R7: source-attributed use of identifiable material is not automatically a sample.
const alabamaTarget={title:'Sweet Home Alabama',artist:'Lynyrd Skynyrd'};
const kidRock={title:'All Summer Long',artist:'Kid Rock',explanation:'Published description of its reused riff and melody',musicalDimension:'instrumental-melody'};
const skynyrdArticle={url:'https://www.udiscovermusic.com/stories/lynyrd-skynyrd-sweet-home-alabama-song/',title:'Sweet Home Alabama — Lynyrd Skynyrd',content:'Lynyrd Skynyrd recorded Sweet Home Alabama, and Kid Rock later reached another audience by using its riff and melody on his hit All Summer Long.'};
assert.ok(confirmedExcerpt(skynyrdArticle,alabamaTarget,kidRock),'music publisher description is supported');
const skynyrdLook=new Map([[skynyrdArticle.url,skynyrdArticle]]);
const skynyrdReport=selectReportCandidates({lifts:[kidRock],lineage:[]},alabamaTarget,skynyrdLook);
assert.equal(skynyrdReport.lifts.length,1,'later reuse survives frontend evidence filter');
assert.equal(documentaryFinding(skynyrdReport.lifts,[],alabamaTarget).label,'PUBLISHED COMPARISON','do not falsely label material reuse sampling');
assert.equal(confirmedExcerpt({...skynyrdArticle,content:'Lynyrd Skynyrd recorded Sweet Home Alabama. Kid Rock later released All Summer Long.'},alabamaTarget,kidRock),null,'no musical connection is not evidence');
assert.equal(confirmedExcerpt({...skynyrdArticle,content:'Lynyrd Skynyrd recorded Sweet Home Alabama, but Kid Rock did not use its riff or melody in All Summer Long.'},alabamaTarget,kidRock),null,'denial must block reuse');
console.log('R7 frontend material-reuse evidence and classification controls passed');

const unrelated={title:'Example Song',artist:'Example Artist'};
const misleading={url:'https://records.example/review',title:'The Jam and Example Artist',content:'The Jam Start! has a memorable riff, and Example Artist Example Song appeared on the chart.'};
assert.equal(confirmedExcerpt(misleading,jam,unrelated),null,'cross-artist co-mention is not a comparison');
const genuine={...misleading,content:'The Jam Start! shares the same riff as Example Artist Example Song.'};
assert.ok(confirmedExcerpt(genuine,jam,unrelated));

const shortTarget={title:'Go',artist:'Example Band'};
const shortCandidate={title:'Fire',artist:'Other Band'};
const substringSource={url:'https://records.example/short',title:'Example Band and Other Band',content:'Example Band Goodbye borrows the riff from Other Band Fireworks.'};
assert.equal(confirmedExcerpt(substringSource,shortTarget,shortCandidate),null,'partial title tokens are not song identity');
assert.ok(confirmedExcerpt({...substringSource,content:'Example Band Go borrows the riff from Other Band Fire.'},shortTarget,shortCandidate),'exact title tokens remain eligible');
console.log('20 candidate evidence controls passed');

const unsafeSource=(url)=>({...jamSource,url,content:'The Jam Start! borrows the riff from The Beatles Taxman.'});
for(const url of ['http://example.com/x','https://user:pass@example.com/x','https://localhost/x','https://127.0.0.1/x','https://192.168.1.2/x','https://music.local/x']){
 assert.equal(confirmedExcerpt(unsafeSource(url),jam,{title:'Taxman',artist:'The Beatles'}),null,'unsafe or non-HTTPS source rejected: '+url);
}
assert.ok(confirmedExcerpt(unsafeSource('https://music.example/x'),jam,{title:'Taxman',artist:'The Beatles'}),'public HTTPS source remains eligible');
console.log('27 candidate evidence controls passed');

const {sourceQuality}=require('../candidate-report.js');
assert.equal(sourceQuality({...jamSource,title:'Search results'}),'INSUFFICIENT_METADATA');
assert.equal(sourceQuality({...jamSource,title:'A substantive editorial article'}),'PUBLIC_SOURCE_UNVERIFIED');
const targetItem={...taxman,sources:[
 {url:'https://www.music.example/a'},
 {url:'https://music.example/b'},
 {url:'https://journal.example/c'},
 {url:'https://archive.example/d'}
]};
const domainLookup=new Map([
 ['https://www.music.example/a',{url:'https://www.music.example/a',title:'Music article one',content:'The Jam Start! borrows the riff from The Beatles Taxman.'}],
 ['https://music.example/b',{url:'https://music.example/b',title:'Music article two',content:'The Jam Start! borrows the riff from The Beatles Taxman.'}],
 ['https://journal.example/c',{url:'https://journal.example/c',title:'Journal article three',content:'The Jam Start! borrows the riff from The Beatles Taxman.'}],
 ['https://archive.example/d',{url:'https://archive.example/d',title:'Archive article four',content:'The Jam Start! borrows the riff from The Beatles Taxman.'}]
]);
const domainReport=selectReportCandidates({lifts:[targetItem],lineage:[]},jam,domainLookup);
assert.equal(domainReport.lifts[0].sources.length,3);
assert.equal(new Set(domainReport.lifts[0].sources.map(x=>new URL(x.url).hostname.replace(/^www\\./,''))).size,3);
console.log('31 source quality and independence controls passed');

assert.equal(selectReportCandidates({lifts:[{...passage,musicalDimension:'unknown'}],lineage:[]},target,look).lifts.length,0,'unknown musical dimension rejected');
assert.equal(selectReportCandidates({lifts:[{...passage,candidatePassage:'unknown'}],lineage:[]},target,look).lifts.length,0,'missing candidate passage rejected');
assert.equal(selectReportCandidates({lifts:[{...passage,feature:'genre',explanation:'Both songs have a similar mood'}],lineage:[]},target,look).lifts.length,0,'genre and mood similarity rejected');
assert.equal(selectReportCandidates({lifts:[{...passage,targetPassage:'the bit near the start'}],lineage:[]},target,look).lifts.length,0,'vague unstructured passage rejected');
console.log('35 candidate quality controls passed');


const {find:findVerified}=require('../verified-comparisons.js');
const elves={title:'Elves',artist:'The Fall'};
const fallKnown=findVerified(elves);
assert.equal(fallKnown.lifts.length,1,'known Elves riff relationship must exist as editorial reference');
assert.equal(fallKnown.lifts[0].title,'I Wanna Be Your Dog');
assert.equal(fallKnown.lifts[0].artist,'The Stooges');
const fallLookup=new Map(fallKnown.sources.map(x=>[x.url,x]));
const fallResult=selectReportCandidates(fallKnown,elves,fallLookup);
assert.equal(fallResult.lifts.length,1,'Elves/Stooges must survive production source-quality and excerpt filters');
assert.equal(fallResult.lifts[0].sources.length,2,'two independently published comparisons must survive');
assert.ok(fallResult.lifts[0].sources.every(x=>confirmedExcerpt(x,elves,fallKnown.lifts[0])));
assert.equal(findVerified({title:'Elves',artist:'Different Artist'}).lifts.length,0,'artist identity must be exact');
assert.equal(findVerified({title:'Elf',artist:'The Fall'}).lifts.length,0,'partial song title cannot trigger curated comparison');
assert.equal(findVerified({title:'Start!',artist:'The Jam'}).lifts.length,0,'unrelated results cannot trigger curated comparison');
console.log('8 Elves/Stooges editorial evidence acceptance controls passed');

const {musicalPriority}=require('../candidate-report.js');
assert.ok(musicalPriority({musicalDimension:'vocal-melody'})<musicalPriority({musicalDimension:'instrumental-melody'}));
assert.ok(musicalPriority({musicalDimension:'production'})<musicalPriority({}));
const spec=(title,dimension)=>({title,artist:'Test Artist',feature:'melodic hook',explanation:'Matching ascending minor third interval in the chorus',targetPassage:'chorus',candidatePassage:'chorus',musicalDimension:dimension,sources:[]});
const ordered=selectReportCandidates({lifts:[spec('Production','production'),spec('Instrumental','instrumental-melody'),spec('Vocal','vocal-melody')]},target,new Map());
assert.deepEqual(ordered.lifts.map(x=>x.item.title),['Vocal','Instrumental']);
console.log('R6 musical priority controls passed');

const {evidenceSpecificity}=require('../candidate-report.js');
const r7target={title:'Target Track',artist:'Target Band'};
const r7a={title:'First Track',artist:'First Band',explanation:'Structural comparison',musicalDimension:'vocal-melody',sources:[{url:'https://example.org/a'},{url:'https://example.net/a'}]};
const r7b={title:'Second Track',artist:'Second Band',explanation:'Riff comparison',musicalDimension:'instrumental-melody',sources:[{url:'https://example.com/b'}]};
const r7sources=[{url:'https://example.org/a',title:'Music comparison article',content:'Target Band Target Track copied the structure of First Band First Track.'},{url:'https://example.net/a',title:'Another music article',content:'Target Band Target Track copied the structure of First Band First Track.'},{url:'https://example.com/b',title:'Detailed music article',content:'Target Band Target Track copied the riff of Second Band Second Track.'}];
const r7lookup=new Map(r7sources.map(x=>[x.url,x]));
assert.equal(evidenceSpecificity(r7sources.slice(0,2),r7target,r7a),1);
assert.equal(evidenceSpecificity(r7sources.slice(2),r7target,r7b),2);
assert.deepEqual(selectReportCandidates({lifts:[r7a,r7b]},r7target,r7lookup).lifts.map(x=>x.item.title),['Second Track','First Track']);
console.log('R7 excerpt specificity controls passed');

for(const phrase of ['copied the cover art of','borrowed the song title of','copied the music video of','copied the track list of']){
 assert.equal(confirmedExcerpt({url:'https://example.com/review',title:'Music comparison article',content:'Target Band Target Track '+phrase+' First Band First Track.'},r7target,r7a),null);
}
assert.ok(confirmedExcerpt({url:'https://example.com/review',title:'Music comparison article',content:'Target Band Target Track copied the riff of First Band First Track.'},r7target,r7a));
console.log('R8 metadata false-positive controls passed');

const disputeR5={...source,content:'Pavement denied copying The Fall, but Conduit For Sale and New Face in Hell share the same riff.'};
assert.ok(confirmedExcerpt(disputeR5,target,fall));
assert.equal(confirmedExcerpt({...disputeR5,content:'Pavement denied copying The Fall, but Conduit For Sale and New Face in Hell do not share the same riff.'},target,fall),null);

const sameTitleTarget={title:'Dazed and Confused',artist:'Led Zeppelin'};
const sameTitleCandidate={title:'Dazed and Confused',artist:'Jake Holmes'};
const unsafeSameTitle={url:'https://example.org/feature',title:'Dazed and Confused comparison essay',content:'Led Zeppelin stole the riff of Dazed and Confused. Jake Holmes also recorded the title.'};
const properSameTitle={url:'https://example.org/feature',title:'Dazed and Confused comparison essay',content:'Led Zeppelin borrowed the main riff in Dazed and Confused from Jake Holmes.'};
assert.equal(confirmedExcerpt(unsafeSameTitle,sameTitleTarget,sameTitleCandidate),null,'same titles require both artists in comparative sentence');
assert.ok(confirmedExcerpt(properSameTitle,sameTitleTarget,sameTitleCandidate),'both artists and track in one comparative sentence accepted');
console.log('Same-title source evidence ambiguity controls passed');

const specificitySources=[1,2,3,4].map(i=>({url:'https://source'+i+'.example.org/article',title:'Pavement and The Fall comparison',content:'Pavement Conduit For Sale! copied The Fall New Face in Hell '+(i===4?'vocal melody':'structure')+'.'}));
// Distinct registrable domains, not merely subdomains.
specificitySources.forEach((s,i)=>s.url='https://source'+(i+1)+'.org/article');
const specificityResult=selectReportCandidates({lifts:[{...fall,sources:specificitySources}],lineage:[]},target,new Map(specificitySources.map(s=>[s.url,s])));
assert.equal(specificityResult.lifts[0].sources.length,3);
assert.equal(specificityResult.lifts[0].sources[0].url,specificitySources[3].url,'later melodic evidence outranks earlier structural evidence');

const beatlesTarget={title:'I Saw Her Standing There',artist:'The Beatles'};
const berryCandidate={title:"I'm Talking About You",artist:'Chuck Berry',explanation:'Bass line comparison'};
const berrySource={url:'https://music-research.example.org/beatles-berry',title:'Influence of Chuck Berry on the Beatles',content:"The Beatles I Saw Her Standing There borrowed the bass line from Chuck Berry I'm Talking About You."};
const berryCompare={...berrySource,content:"The Beatles I Saw Her Standing There shares the same bassline riff as Chuck Berry I'm Talking About You."};
const claimed={item:berryCandidate,sources:[berrySource],documented:true};
assert.ok(confirmedExcerpt(berrySource,beatlesTarget,berryCandidate),'explicit bass borrowing excerpt eligible');
assert.equal(documentaryFinding([claimed],[],beatlesTarget).label,'BORROWING REPORTED','source-reported borrowing is a documentary outcome');
assert.equal(documentaryFinding([{...claimed,sources:[berryCompare]}],[],beatlesTarget).label,'PUBLISHED COMPARISON','generic similarity is not promoted to borrowing');
assert.equal(documentaryFinding([{...claimed,documented:false,sources:[]}],[],beatlesTarget).label,'LISTENING HYPOTHESIS','unverified lead stays speculative');
assert.equal(documentaryFinding([],[],beatlesTarget).label,'INCONCLUSIVE — NO QUALIFIED COMPARISON','missing evidence must not produce a borrowing verdict');
assert.equal(documentaryFinding([{...claimed,sources:[{...berrySource,content:"The Beatles I Saw Her Standing There does not borrow from Chuck Berry I'm Talking About You."}]}],[],beatlesTarget).label,'INCONCLUSIVE — NO QUALIFIED COMPARISON','negated borrowing is not positive evidence');
console.log('6 documentary finding and unmeasured-rating separation controls passed');


const {sourceMusicalDimension}=require('../candidate-report.js');
assert.equal(sourceMusicalDimension('The Beatles I Saw Her Standing There borrowed the bass line from Chuck Berry I\'m Talking About You.'),'instrumental-melody','bass-line extraction is instrumental, not vocal melody');
assert.equal(sourceMusicalDimension('The Beatles I Saw Her Standing There shares the vocal melody with Chuck Berry I\'m Talking About You.'),'vocal-melody');
assert.equal(sourceMusicalDimension('The Beatles I Saw Her Standing There shares the chord progression with Chuck Berry I\'m Talking About You.'),'harmony');
assert.equal(sourceMusicalDimension('The Beatles I Saw Her Standing There has similar production to Chuck Berry I\'m Talking About You.'),'production');
const bassClaim={...berryCandidate,musicalDimension:'instrumental-melody'};
const vocalClaim={...berryCandidate,musicalDimension:'vocal-melody'};
assert.equal(evidenceSpecificity([berrySource],beatlesTarget,bassClaim),2,'source-specific bass-line claim credited');
assert.equal(evidenceSpecificity([berrySource],beatlesTarget,vocalClaim),0,'bass line excerpt MUST NOT verify an alleged vocal melody');
assert.equal(evidenceSpecificity([berrySource],beatlesTarget,berryCandidate),2,'undimensioned legacy documentary source retained');
console.log('R1 source-supported musical dimension controls passed');


const distinctTarget={title:'Example Original',artist:'Example Singer'};
const falseVocal={title:'Bass Candidate',artist:'Bass Artist',musicalDimension:'vocal-melody',explanation:'AI mistakenly called this a vocal melody',sources:[{url:'https://bass.example.org/feature'}]};
const realVocal={title:'Vocal Candidate',artist:'Vocal Artist',musicalDimension:'vocal-melody',explanation:'Published vocal melodic match',sources:[{url:'https://voice.example.org/feature'}]};
const bassEvidence={url:'https://bass.example.org/feature',title:'Research on two distinct song comparisons',content:'Example Singer Example Original borrowed the bass line from Bass Artist Bass Candidate.'};
const vocalEvidence={url:'https://voice.example.org/feature',title:'Research on two distinct song comparisons',content:'Example Singer Example Original borrowed the vocal melody from Vocal Artist Vocal Candidate.'};
const featureRank=selectReportCandidates({lifts:[falseVocal,realVocal],lineage:[]},distinctTarget,new Map([[bassEvidence.url,bassEvidence],[vocalEvidence.url,vocalEvidence]]));
assert.deepEqual(featureRank.lifts.map(x=>x.item.title),['Vocal Candidate','Bass Candidate'],'published vocal melody outranks bass even when AI mislabels bass');
assert.equal(sourceMusicalDimension(confirmedExcerpt(bassEvidence,distinctTarget,falseVocal)),'instrumental-melody');
console.log('R1 evidence-driven melody-first candidate ordering passed');

// R10 manual failure: independently sourced Cuomo/Metallica comparison must appear
// even when the user supplies the short title rather than its full subtitle.
const weezerShort={title:'Undone',artist:'Weezer'};
const sweater= findVerified(weezerShort);
assert.equal(sweater.lifts.length,1,'Weezer/Metallica editorial finding exists');
assert.equal(sweater.lifts[0].title,'Welcome Home (Sanitarium)');
assert.equal(sweater.lifts[0].artist,'Metallica');
const sweaterLookup=new Map(sweater.sources.map(src=>[src.url,src]));
const sweaterResult=selectReportCandidates(sweater,weezerShort,sweaterLookup);
assert.equal(sweaterResult.lifts.length,1,'two published articles pass independent excerpt validation');
assert.equal(sweaterResult.lifts[0].sources.length,2,'two separately published comparisons retained');
assert.ok(sweaterResult.lifts[0].sources.every(src=>confirmedExcerpt(src,weezerShort,sweater.lifts[0])));
assert.equal(documentaryFinding(sweaterResult.lifts,[],weezerShort).label,'BORROWING REPORTED');
for(const alias of ['Undone – The Sweater Song','Undone (The Sweater Song)','The Sweater Song']){
 const recording={title:alias,artist:'Weezer'},data=findVerified(recording);
 assert.equal(data.lifts.length,1,'attested target title accepted: '+alias);
 const report=selectReportCandidates(data,recording,new Map(data.sources.map(src=>[src.url,src])));
 assert.equal(report.lifts.length,1,'documentary proof survives alias: '+alias);
}
assert.equal(findVerified({title:'Undone',artist:'The Guess Who'}).lifts.length,0,'wrong artist must never inherit Weezer claim');
assert.equal(findVerified({title:'Undone Again',artist:'Weezer'}).lifts.length,0,'unrelated title must never inherit claim');
const misleadingUndone={...sweater.sources[0],content:'Weezer released Undone, and Metallica released Sanitarium.'};
assert.equal(confirmedExcerpt(misleadingUndone,weezerShort,sweater.lifts[0]),null,'co-mentions without a riff comparison remain excluded');
console.log('R10 Weezer documentary discovery and alias controls passed');

const secondaryArticle={url:'https://music.example/secondary',title:'Weezer and Metallica riffs',content:"Weezer's The Sweater Song guitar riff resembles Metallica's Sanitarium riff.",targetTitle:'Undone',targetTitleAliases:['the sweater song']};
assert.ok(confirmedExcerpt(secondaryArticle,weezerShort,sweater.lifts[0]),'follow-up research using validated alias is accepted');
assert.equal(confirmedExcerpt({...secondaryArticle,targetTitle:'Different Track'},weezerShort,sweater.lifts[0]),null,'aliases must be scoped to the correct target');
console.log('R10 cross-article subtitle recovery controls passed');

// Fall field report: weak named proposals are neither evidence nor an originality verdict.
const fallFieldTarget={title:"How I Wrote 'Elastic Man'",artist:'The Fall'};
const unqualifiedField={
 lifts:[{title:'Proposed Recording One',artist:'Artist One',explanation:'same mood',musicalDimension:'instrumentation'},{title:'Proposed Recording Two',artist:'Artist Two',explanation:'similar genre',musicalDimension:'rhythm'}],
 lineage:[],sources:[]
};
const fallReport=selectReportCandidates(unqualifiedField,fallFieldTarget,new Map());
assert.equal(fallReport.lifts.length+fallReport.lineage.length,0,'weak speculative proposals are not elevated to comparisons');
assert.equal(documentaryFinding(fallReport.lifts,fallReport.lineage,fallFieldTarget).label,'INCONCLUSIVE — NO QUALIFIED COMPARISON','two unqualified proposals do not justify a lift verdict');
console.log('Fall field-test inconclusive evidence gate passed');

 // R7: shared diagnostics must agree with actual hypothesis selection.
 const rejectionReasonsR7=require('../candidate-report.js').hypothesisRejectionReasons;
 const targetR7={title:'Original Recording',artist:'Original Artist'};
 const goodR7={title:'Other Recording',artist:'Other Artist',feature:'descending minor third',explanation:'Proposed pattern',musicalDimension:'instrumental-melody',targetPassage:'intro',candidatePassage:'verse'};
 for(const [item,count] of [[goodR7,0],[{...goodR7,feature:'same mood'},1],[{...goodR7,musicalDimension:'unknown'},1],[{...goodR7,targetPassage:''},1],[{...goodR7,candidatePassage:''},1]]){
  assert.equal(rejectionReasonsR7(item).length,count);
  const report=selectReportCandidates({lifts:[item],lineage:[]},targetR7,new Map());
  assert.equal(report.lifts.length,count===0?1:0);
  if(report.lifts.length)assert.equal(report.lifts[0].documented,false);
 }
 console.log('R7 diagnostic and selection parity passed');
