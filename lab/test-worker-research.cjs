const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const worker=fs.readFileSync('ai-worker.js','utf8');
const start=worker.indexOf('function explicitResemblanceAfterDispute(');
const end=worker.indexOf('\n}',worker.indexOf('function excerptEvidence('))+2;
assert.ok(start>=0&&end>start);
const definitions=worker.slice(start,end);
const scope=vm.createContext({URL});
vm.runInContext(worker.slice(worker.indexOf('const norm = value'),worker.indexOf('const directCue'))+'\n'+definitions,scope);
const target={title:'Elves',artist:'The Fall'},candidate={title:'I Wanna Be Your Dog',artist:'The Stooges'};
const stewart={url:'https://www.stewartlee.co.uk/written_for_money/a-primer-to-the-fall/',title:'A Primer To The Fall',content:'“Elves” stole its central riff from The Stooges’ “I Wanna Be Your Dog”.'};
assert.ok(scope.excerptEvidence(stewart,target,candidate),'article title establishes target artist; two song titles share the comparative sentence');
const guardian={url:'https://www.theguardian.com/music/2018/jan/25/time-travel-amphetamines-and-virgin-trains-the-story-of-the-fall-in-20-songs',title:'The story of the Fall in 20 songs',content:'Like 1983’s Elves, which borrowed the riff from the Stooges’ I Wanna Be Your Dog'};
assert.ok(scope.excerptEvidence(guardian,target,candidate),'Guardian source text must survive');
assert.equal(scope.excerptEvidence({...stewart,content:'The Fall Elves has a guitar riff. The Stooges I Wanna Be Your Dog is another song.'},target,candidate),null,'adjacent co-mentions are not musical evidence');
assert.equal(scope.excerptEvidence({...stewart,content:'The Fall Elves appears beside the Stooges I Wanna Be Your Dog in a discography.'},target,candidate),null,'co-mentions without musical relationship are excluded');
assert.equal(scope.excerptEvidence({...stewart,content:'The Fall Elves did not borrow the riff of The Stooges I Wanna Be Your Dog.'},target,candidate),null,'negated comparisons are excluded');
assert.equal(scope.excerptEvidence({...stewart,url:'javascript:alert(1)'},target,candidate),null,'unsafe protocol rejected');
const boom={title:'Boom Clap',artist:'Charli XCX'};
const delicious={title:'Delicious',artist:'Charli XCX'};
const titledSample={url:'https://xcx-world.fandom.com/wiki/Delicious_(song)',title:'Delicious (song) | Charli XCX Wiki',content:'Delicious is a song by Charli XCX featuring Tommy Cash. The track features a sample from Charli XCX hit single Boom Clap.'};
assert.ok(scope.excerptEvidence(titledSample,boom,delicious),'sample statement in candidate-titled article may refer to subject as the track');
assert.equal(scope.excerptEvidence({...titledSample,title:'Unrelated Song | Charli XCX Wiki'},boom,delicious),null,'unrelated article subject must not authorize pronoun sample');
console.log('6 worker documentary evidence checks passed');

const qscope=vm.createContext({});
vm.runInContext(worker.slice(worker.indexOf('const norm = value'),worker.indexOf('const directCue'))+worker.slice(worker.indexOf('const featureCue'),worker.indexOf('const weakDomain'))+worker.slice(worker.indexOf('function candidateQueries'),worker.indexOf('const base =')),qscope);
const t={title:'Target Song',artist:'Target Artist'};
const a={title:'Other Song',artist:'Other Artist',feature:'guitar riff'};
const b={title:'Third Song',artist:'Third Artist',feature:'vocal melody'};
const c={title:'Fourth Song',artist:'Fourth Artist',feature:'rhythm'};
const queries=qscope.candidateQueries(t,{lifts:[t,a,a,{title:'Mood',artist:'Band',feature:'vibe'},b,c]});
assert.equal(queries.length,2);
assert.ok(queries[0].includes('"Target Song"')&&queries[0].includes('"Other Song"'));
assert.ok(queries[1].includes('"Third Song"'));
assert.equal(qscope.candidateQueries(t,{lifts:[]}).length,0);
assert.equal(qscope.candidateQueries(t,{lifts:[{...a,title:''}]}).length,0);
console.log('5 candidate-guided query controls passed');

assert.ok(worker.includes('initialSupported<2'),'sparse results trigger supplementary research');
assert.ok(worker.includes('x.sourceIds.includes(src.id)'),'count only cited evidence');
assert.ok(worker.indexOf('const next=await gemini(documentary,{title,artist,sources:combined})')<worker.indexOf('sources=combined;'),'commit source IDs only after extraction succeeds');
console.log('R2 three source integration guards passed');

assert.ok(worker.includes('if(!successful.length)throw Error'),'total retrieval failure rejects route');
assert.ok(worker.includes('failed:batches.length-successful.length'),'partial failure counts');
assert.ok(worker.includes('routeDiagnostics,researchDiagnostics,recoveryDiagnostics,audioStatus'),'response exposes search diagnostics');

const disputed={...stewart,content:'The Fall denied copying The Stooges, but Elves and I Wanna Be Your Dog share the same riff.'};
assert.ok(scope.excerptEvidence(disputed,target,candidate),'affirmative resemblance despite copying dispute');
assert.equal(scope.excerptEvidence({...disputed,content:'The Fall denied copying The Stooges, but Elves and I Wanna Be Your Dog do not share the same riff.'},target,candidate),null);

// R10 manual failure: shortened/parenthetical titles still reference the same recording.
const undone={title:'Undone',artist:'Weezer'},sanitarium={title:'Welcome Home (Sanitarium)',artist:'Metallica'};
const interview={url:'https://www.musictimes.com/articles/7041/20140624/rivers-cuomo-admits-undone-riff-rip-metallicas-sanitarium-welcome-home.htm',title:'Rivers Cuomo admits riff resemblance',content:"Rivers Cuomo of Weezer said the Undone (The Sweater Song) riff resembles Metallica's Sanitarium riff."};
assert.ok(scope.excerptEvidence(interview,undone,sanitarium),'source-attested Weezer title alias and Metallica parenthetical title must survive');
assert.equal(scope.excerptEvidence({...interview,content:'Weezer recorded Undone and Metallica recorded Sanitarium.'},undone,sanitarium),null,'co-mention must not become documentary proof');
const allTitleVariants=vm.runInContext('attestedTitleForms('+JSON.stringify(interview)+',"Undone")',scope);
assert.ok(Array.from(allTitleVariants).includes('the sweater song'),'subtitles must be recovered from cited source');
console.log('R10 worker source-attested alternate-title controls passed');

const secondaryArticle={url:'https://music.example/secondary',title:'Weezer and Metallica riffs',content:"Weezer's The Sweater Song guitar riff resembles Metallica's Sanitarium riff.",targetTitle:'Undone',targetTitleAliases:['the sweater song']};
assert.ok(scope.excerptEvidence(secondaryArticle,undone,sanitarium),'follow-up article may use independently attested subtitle');
assert.equal(scope.excerptEvidence({...secondaryArticle,targetTitle:'Different Track'},undone,sanitarium),null,'target-scoped subtitle cannot authorize other title');
console.log('R10 second-source alias bridge controls passed');

// R4: generic derivation wording, without a hard-coded recording pair.
for(const wording of ['based on','derived from','adapted from','taken from','modelled on','modeled on']){
 const source={url:'https://example.org/music',title:'Artist Alpha interview',content:'Artist Alpha’s “Silver Lantern” guitar riff was '+wording+' Artist Beta’s “Paper River”.'};
 assert.ok(scope.excerptEvidence(source,{title:'Silver Lantern',artist:'Artist Alpha'},{title:'Paper River',artist:'Artist Beta'}),wording);
 assert.equal(scope.excerptEvidence({...source,content:source.content.replace('was ','was not ')},{title:'Silver Lantern',artist:'Artist Alpha'},{title:'Paper River',artist:'Artist Beta'}),null);
}
console.log('R4 explicit derivation wording: six positive and six negation controls passed');

// R3: held-out real-world songwriter influence (not a curated song-pair patch).
const heyYa={title:'Hey Ya!',artist:'Outkast'};
const prayer={title:'I Say a Little Prayer',artist:'Aretha Franklin'};
const andreInterview={
 url:'https://www.nealhpogue.com/press/the-secret-history-of-outkasts-speakerboxxx-the-love-below-the-last-truly-great-double-album/',
 title:"The Secret History of Outkast’s Speakerboxxx/The Love Below",
 content:'Outkast’s André 3000 [via NPR, 2014]: I had to tell Aretha Franklin that “Say A Little Prayer” had a lot to do with the song “Hey Ya!” They’re similar [time signatures]. It’s hard to explain, but listening to that song, the way the loop comes back around, is kinda how I devised “Hey Ya.”'
};
assert.ok(scope.excerptEvidence(andreInterview,heyYa,prayer),'real published interview quotation should recover the songwriter-stated musical influence');
assert.ok(scope.excerptEvidence({...andreInterview,content:andreInterview.content.replace('time signatures','time signature')},heyYa,prayer),'singular time signature variant remains supported');
assert.equal(scope.excerptEvidence({...andreInterview,content:'Outkast’s André 3000 mentioned Aretha Franklin. Hey Ya! is a song. I Say a Little Prayer is another song.'},heyYa,prayer),null,'separate mentions without a relationship are not evidence');
assert.equal(scope.excerptEvidence({...andreInterview,content:'Outkast’s André 3000 said Hey Ya! was not influenced by Aretha Franklin’s I Say a Little Prayer. The time signature was unrelated.'},heyYa,prayer),null,'explicit denial must not be reported as influence');
assert.ok(scope.excerptEvidence({...andreInterview,content:andreInterview.content.replace('Say A Little Prayer','I Say A Little Prayer')},heyYa,prayer),'canonical title variant should also match');
console.log('R3 held-out real songwriter-influence source and negative controls passed');

// Real editorial report: later reuse described as "using its riff and melody".
const alabamaTarget={title:'Sweet Home Alabama',artist:'Lynyrd Skynyrd'};
const summerCandidate={title:'All Summer Long',artist:'Kid Rock'};
const reusedMaterial={url:'https://www.udiscovermusic.com/stories/lynyrd-skynyrd-sweet-home-alabama-song/',title:'Sweet Home Alabama — Lynyrd Skynyrd',content:'Lynyrd Skynyrd recorded Sweet Home Alabama. Kid Rock later reached another audience by using its riff and melody on his hit All Summer Long.'};
assert.equal(scope.excerptEvidence(reusedMaterial,alabamaTarget,summerCandidate),null,'anaphoric reference without target title in claim is intentionally not a documentary proof');
const namedReuse={...reusedMaterial,content:'Lynyrd Skynyrd recorded Sweet Home Alabama, and Kid Rock later reached another audience by using its riff and melody on his hit All Summer Long.'};
assert.ok(scope.excerptEvidence(namedReuse,alabamaTarget,summerCandidate),'documented later reuse of named musical material is supported');
assert.equal(scope.excerptEvidence({...namedReuse,content:'Lynyrd Skynyrd recorded Sweet Home Alabama, and Kid Rock later reached another audience with All Summer Long.'},alabamaTarget,summerCandidate),null,'historical association without a concrete musical link is insufficient');
assert.equal(scope.excerptEvidence({...namedReuse,content:'Lynyrd Skynyrd recorded Sweet Home Alabama, but Kid Rock did not use its riff or melody on All Summer Long.'},alabamaTarget,summerCandidate),null,'negated use is not accepted');
const generalChord={url:'https://music.example/chords',title:'Comparing two recordings',content:'Band Alpha’s Silver Lantern has the same chord progression as Band Beta’s Paper River.'};
assert.ok(scope.excerptEvidence(generalChord,{title:'Silver Lantern',artist:'Band Alpha'},{title:'Paper River',artist:'Band Beta'}),'shared chord progression is a documented comparison, not proof of theft');
console.log('R7 editorial reuse, harmony comparison and negative guards passed');



// R4: exercise the actual generic recovery query construction with no model candidates.
const recoveryStart=worker.indexOf('const genericRecovery=');
const recoveryEnd=worker.indexOf('if(queries.length)',recoveryStart);
assert.ok(recoveryStart>=0&&recoveryEnd>recoveryStart);
const recoveryCode=worker.slice(recoveryStart,recoveryEnd);
function recoveryQueries(title,artist,recovery,m,initialInfluences=[{}]){
 return vm.runInNewContext(recoveryCode+'\nqueries;', {title,discoveryTitle:title,artist,recovery,m,initialInfluences,quote:v=>JSON.stringify(v),candidateQueries:()=>['candidate query']});
}
// R10: direct riff-borrowing retrieval outranks listener similarities when evidence is missing.
const emptyRecovery=recoveryQueries('Silver Lantern','Band Alpha',[],{status:'rejected'});
assert.equal(emptyRecovery.length,4);
assert.ok(emptyRecovery[0].includes('riff')&&emptyRecovery[0].includes('borrowed'));
assert.ok(emptyRecovery.every(q=>q.includes('Silver Lantern')&&q.includes('Band Alpha')));
assert.ok(emptyRecovery.some(q=>q.includes('melodic similarity')));
assert.ok(emptyRecovery.some(q=>q.includes('later songs')));
assert.equal(recoveryQueries('Silver Lantern','Band Alpha',['a','b','c','d'],{status:'fulfilled',value:{}}).length,5);
assert.equal(recoveryQueries('Silver Lantern','Band Alpha',['a','a'],{status:'rejected'}).length,5);
assert.equal(recoveryQueries('Silver Lantern','Band Alpha',['a','b','c','d'],{status:'fulfilled',value:{}})[1],'candidate query');
console.log('R5 eight recovery budget and priority controls passed');

 // R3 influence-only controls: fictional fixtures, not live discovery evidence.
 const influenceScope=vm.createContext({URL});
 vm.runInContext(worker.slice(worker.indexOf('const norm = value'),worker.indexOf('function assessSource'))+'\n'+worker.slice(worker.indexOf('function validateInfluences'),worker.indexOf('export default')),influenceScope);
 const influenceTarget={title:'Silver Lantern',artist:'Band Alpha'};
 const influenceItem={name:'Band Beta',kind:'artist',feature:'bass playing',sourceIds:[1]};
 const influenceSource={id:1,title:'Band Alpha interview',url:'https://music.example/interview',content:'Silver Lantern was influenced by Band Beta. This influence shaped the bass playing.'};
 const validate=(content,overrides={})=>influenceScope.validateInfluences([influenceItem],[{...influenceSource,content,...overrides}],influenceTarget);
 assert.equal(validate(influenceSource.content).length,1);
 assert.equal(validate('Silver Lantern was inspired by Band Beta’s bass playing.').length,1);
 assert.equal(validate('Silver Lantern was not influenced by Band Beta. This influence shaped the bass playing.').length,0);
 assert.equal(validate('Silver Lantern was influenced by Band Beta. Another song has a bass line.').length,0);
 assert.equal(validate('Silver Lantern and Band Beta share a genre.').length,0);
 assert.equal(validate(influenceSource.content,{url:'https://reddit.com/example'}).length,0);
 assert.equal(validate(influenceSource.content,{id:2}).length,0);
 assert.equal(validate(influenceSource.content)[0].classification,'influence-not-lift');
 console.log('R3 eight influence-only evidence controls passed');

const missingInfluence=recoveryQueries('Silver Lantern','Band Alpha',[],{status:'rejected'},[]);
assert.equal(missingInfluence.length,5);
assert.equal(new Set(missingInfluence).size,5);
assert.ok(missingInfluence[0].includes('riff')&&missingInfluence[0].includes('borrowed'));
assert.ok(missingInfluence.some(q=>q.includes('interview')&&q.includes('Silver Lantern')&&q.includes('Band Alpha')));
assert.equal(recoveryQueries('Silver Lantern','Band Alpha',['a','b','c','d'],{status:'fulfilled',value:{}},[]).length,5);
assert.ok(!emptyRecovery.some(q=>q.includes('interview')));
console.log('R7 influence recovery budget and targeting controls passed');

 // Recovery R2: execute the production retrieval predicate, not a duplicate implementation.
 const artistGateStart=worker.indexOf('const artistWords=norm(artist);');
 const artistGateEnd=worker.indexOf('const relevance=(exactTitle',artistGateStart);
 assert.ok(artistGateStart>=0&&artistGateEnd>artistGateStart);
 const artistGate=worker.slice(artistGateStart,artistGateEnd);
 function retrievalArtist(artist,raw){
  return vm.runInNewContext(worker.slice(worker.indexOf('const norm = value'),worker.indexOf('const directCue'))+'\nconst text=norm(raw);\n'+artistGate+'\nexactArtist;', {artist,raw});
 }
 assert.equal(retrievalArtist('The B52s',"Love Shack by The B-52's"),true);
 assert.equal(retrievalArtist("The B-52's",'The B52s recorded Love Shack'),true);
 assert.equal(retrievalArtist('The B52s','The B-53s recorded Love Shack'),false);
 assert.equal(retrievalArtist('The B52s','The B52stuff recorded Love Shack'),false);
 assert.equal(retrievalArtist('The Fall','The Fall recorded Elves'),true);
 assert.equal(retrievalArtist('The Fall','The Fallen recorded Elves'),false);
 console.log('Recovery R2 six production artist retrieval controls passed');

assert.equal(retrievalArtist('The B52s',"Love Shack by B-52's"),true);
assert.equal(retrievalArtist('B52s',"Love Shack by The B-52's"),true);
assert.equal(retrievalArtist('The B52s',"Love Shack by B-53's"),false);
assert.equal(retrievalArtist('The Fall',"Fall is a season"),false);
console.log('Recovery R3 four optional article controls passed');

 // Recovery R5: execute production counter construction and aggregation.
 const counterStart=worker.indexOf('const accepted=ranked.filter');
 const counterEnd=worker.indexOf('\n    }));',counterStart);
 assert.ok(counterStart>=0&&counterEnd>counterStart);
 const counterCode=worker.slice(counterStart,counterEnd);
 const ranked=[{exactTitle:true,exactArtist:true},{exactTitle:true,exactArtist:false},{exactTitle:false,exactArtist:true},{exactTitle:false,exactArtist:false}];
 const counted=vm.runInNewContext('(function(){'+counterCode+'})()', {ranked,raw:[...ranked,{}]});
 assert.equal(counted.accepted.length,1);
 for(const key of ['invalidUrl','titleOnly','artistOnly','neither','accepted'])assert.equal(counted.counts[key],1);
 assert.equal(counted.counts.returned,5);
 const aggregateStart=worker.indexOf('const counts=Object.fromEntries');
 const aggregateEnd=worker.indexOf('if(!successful.length)',aggregateStart);
 assert.ok(aggregateStart>=0&&aggregateEnd>aggregateStart);
 const researchDiagnostics=[];
 vm.runInNewContext(worker.slice(aggregateStart,aggregateEnd),{successful:[{value:counted},{value:counted}],batches:[1,2,3],researchDiagnostics});
 const diag=researchDiagnostics[0];
 assert.equal(diag.returned,10);
 assert.equal(diag.accepted,2);
 assert.equal(diag.failed,1);
 assert.equal(diag.returned,diag.invalidUrl+diag.titleOnly+diag.artistOnly+diag.neither+diag.accepted);
 assert.equal(diag.retained,0);
 console.log('Recovery R5 production diagnostic accounting controls passed');

 const sparseQueries=vm.runInNewContext(recoveryCode+'\nqueries;', {title:'Silver Lantern',artist:'Band Alpha',recovery:[],m:{status:'rejected'},initialInfluences:[{}],sources:[{}],discoveryTitle:'Silver Lantern',quote:v=>JSON.stringify(v),candidateQueries:()=>[]});
 assert.equal(sparseQueries.length,5);
 assert.ok(sparseQueries[1].includes('recording history'));
 assert.ok(sparseQueries[0].includes('borrowed'));
 assert.ok(!emptyRecovery.some(q=>q.includes('recording history')));
 console.log('Recovery R6 sparse history query controls passed');

 // New Kerosene battery R1: run the production composition-query normalizer.
 const discoveryStart=worker.indexOf('const discoveryTitle=String(title)');
 const discoveryEnd=worker.indexOf(';',discoveryStart)+1;
 assert.ok(discoveryStart>=0&&discoveryEnd>discoveryStart,'production title normalizer found');
 const normalizeDiscoveryTitle=title=>vm.runInNewContext(discoveryStart<0?'':worker.slice(discoveryStart,discoveryEnd)+'\ndiscoveryTitle',{title});
 assert.equal(normalizeDiscoveryTitle('Kerosene (live)'),'Kerosene');
 assert.equal(normalizeDiscoveryTitle('Kerosene (Live at CBGB)'),'Kerosene');
 assert.equal(normalizeDiscoveryTitle('Kerosene (Live Version)'),'Kerosene');
 assert.equal(normalizeDiscoveryTitle('Kerosene (Remix)'),'Kerosene (Remix)');
 assert.equal(normalizeDiscoveryTitle('The Live Ones'),'The Live Ones');
 const initialQueryStart=worker.indexOf('const queries=extraQueries||[');
 const initialQueryEnd=worker.indexOf('];',initialQueryStart)+2;
 assert.ok(initialQueryStart>=0&&initialQueryEnd>initialQueryStart);
 const initialQueries=vm.runInNewContext(worker.slice(initialQueryStart,initialQueryEnd)+'\nqueries',{extraQueries:null,artist:'Big Black',discoveryTitle:normalizeDiscoveryTitle('Kerosene (live)')});
 assert.equal(initialQueries.length,6);
 assert.ok(initialQueries.every(q=>q.includes('"Kerosene"')&&!q.includes('Kerosene (live)')));
 const extractedRecovery=worker.slice(worker.indexOf('const genericRecovery='),worker.indexOf('if(queries.length)',worker.indexOf('const genericRecovery=')));
 assert.ok(extractedRecovery.includes('quote(discoveryTitle)'));
 console.log('Kerosene R1 live-title discovery search controls passed');

// Kerosene R2: source language must be recognized without inventing a song pair.
const lineageExpression=worker.match(/const lineageCue = ([^\n]+);/);
assert.ok(lineageExpression);
const lineagePattern=vm.runInNewContext(lineageExpression[1]);
assert.ok(lineagePattern.test('powerful rhythm ripped straight from Gang of Four'));
assert.ok(lineagePattern.test('rhythmic debt to another band'));
assert.ok(!lineagePattern.test('appeared on the same playlist'));
console.log('Kerosene R2 three lineage cue controls passed');

// Kerosene R4: exercise actual production feature-context filter.
const featureFilter=worker.match(/sources:sources\.filter\((src=>featureCue\.test\(src\.content\)\|\|[^\n]+?)\)\.slice\(0,6\)/);
assert.ok(featureFilter,'production feature filter found');
const featurePattern=worker.match(/const featureCue = ([^\n]+);/);
const filterFeature=vm.runInNewContext('const featureCue='+featurePattern[1]+';('+featureFilter[1]+')');
for(const content of ['cross rhythms','metric ambiguity','division of the beat','guitar pattern','drum machine','bassline'])assert.ok(filterFeature({content}),content);
for(const content of ['same playlist','released in 1986','album artwork'])assert.ok(!filterFeature({content}),content);
console.log('Kerosene R4 nine production feature-context controls passed');

// Kerosene R5: feature-guided candidate must survive the five-query cap.
const featurePriority=vm.runInNewContext(recoveryCode+'\nqueries;', {title:'Silver Lantern',discoveryTitle:'Silver Lantern',artist:'Band Alpha',recovery:[],m:{status:'fulfilled',value:{}},initialInfluences:[],sources:[{}],featureGuided:['feature-specific candidate'],quote:v=>JSON.stringify(v),candidateQueries:()=>['independent candidate']});
assert.equal(featurePriority.length,5);
assert.ok(featurePriority[0].includes('borrowed'));
assert.equal(featurePriority[1],'independent candidate');
assert.equal(featurePriority[2],'feature-specific candidate');
assert.ok(featurePriority[3].includes('recording history'));
console.log('Kerosene R5 five feature priority controls passed');

// Kerosene R6: documented influence is a retrieval lead, not a lift.
function influenceQueries(initialInfluences){return vm.runInNewContext(recoveryCode+'\nqueries;', {title:'Silver Lantern',discoveryTitle:'Silver Lantern',artist:'Band Alpha',recovery:[],m:{status:'rejected'},initialInfluences,sources:[{}, {}, {}],quote:v=>JSON.stringify(v),candidateQueries:()=>[]});}
const namedInfluenceQueries=influenceQueries([{kind:'artist',name:'Band Beta'}]);
assert.equal(namedInfluenceQueries.length,5);
assert.ok(namedInfluenceQueries[1].includes('"Band Beta"'));
assert.ok(namedInfluenceQueries[1].includes('"Silver Lantern"'));
assert.ok(!influenceQueries([{kind:'style',name:'Generic Style'}]).some(q=>q.includes('Generic Style')));
console.log('Kerosene R6 four influence retrieval controls passed');

// Kerosene R8: execute production diagnostic accounting statement.
const recoveryDiagnosticStatement=worker.split('\n').find(line=>line.includes('recoveryDiagnostics.push('));
assert.ok(recoveryDiagnosticStatement);
const diagnosticContext={recoveryDiagnostics:[],queries:['riff search','candidate search'],featureGuided:['candidate search'],initialInfluences:[{}]};
vm.runInNewContext(recoveryDiagnosticStatement,diagnosticContext);
assert.equal(JSON.stringify(diagnosticContext.recoveryDiagnostics),JSON.stringify([{queries:['riff search','candidate search'],featureGuided:1,validatedInfluences:1}]));
diagnosticContext.queries.push('later mutation');
assert.equal(diagnosticContext.recoveryDiagnostics[0].queries.length,2);
assert.ok(worker.includes('routeDiagnostics,researchDiagnostics,recoveryDiagnostics,audioStatus'));
console.log('Kerosene R8 recovery diagnostics controls passed');
