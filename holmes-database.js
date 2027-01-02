(function(){
'use strict';
const $=id=>document.getElementById(id),W=window.LiftedWorkbench, leads=[];
let report=null, importState='idle', importRun=0, catalogueRun=0, researchRun=0, researchState='idle', retrievedSources=[];
const label=()=>{const title=$('q').value.trim(),artist=$('artist').value.trim();return title?title+(artist?' — '+artist:''):''};
const key=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
// Pair labels are user-supplied, never proof of recording identity.
const candidateField=$('merlin-candidate-name');
let boundTarget=key(label()),boundCandidate=key(candidateField.value);
const comparable=l=>l.kind!=='Personnel / cultural connection';
function clearPairFiles(side){
 for(const input of document.querySelectorAll('[data-merlin-audio],[data-merlin-midi]')){
  const id=input.dataset.merlinAudio||input.dataset.merlinMidi;
  if(id?.startsWith('merlin-'+side+'-')&&input.files.length){
   input.value='';
   input.dispatchEvent(new Event('change',{bubbles:true}));
  }
 }
}
function invalidateReport(){
 ++importRun; report=null; importState='idle'; $('db-import').value='';
}
function syncTarget(){
 const next=key(label());
 if(next===boundTarget)return;
 boundTarget=next; invalidateReport(); ++researchRun; researchState='idle'; retrievedSources=[];
 // Changing target invalidates both recordings, including old comparison files.
 clearPairFiles('target');
 clearPairFiles('candidate');
 candidateField.value='';
 candidateField.dispatchEvent(new Event('input',{bubbles:true}));
}
let merlinHandoffRun=0;
async function selectCandidate(lead){
 if(!comparable(lead)||key(lead.target)!==key(label()))return;
 const run=++merlinHandoffRun;
 if(key(candidateField.value)!==key(lead.candidate)){
  candidateField.value=lead.candidate;
  candidateField.dispatchEvent(new Event('input',{bubbles:true}));
 }
 const files=$('merlin-folder')?.files;
 if(!files?.length)return;
 const parts=lead.candidate.split(' — ');
 if(parts.length!==2||!parts.every(p=>p.trim()))return;
 const targetKey=key(label()),candidateKey=key(lead.candidate);
 try{
  const {runMerlin}=await import('./lab/merlin-integration.js');
  await runMerlin({title:parts[0].trim(),artist:parts[1].trim()},files,async audio=>{
   if(run!==merlinHandoffRun||key(label())!==targetKey||key(candidateField.value)!==candidateKey)return null;
   const input=$('audio-candidate');
   if(!input)throw Error('Audio input unavailable');
   const transfer=new DataTransfer();
   transfer.items.add(audio);
   input.files=transfer.files;
   input.dispatchEvent(new Event('change',{bubbles:true}));
   return audio;
  });
  if(location.origin==="http://127.0.0.1:8890"){
   const {processRecording}=await import('./lab/merlin-integration.js');
   const isCurrent=()=>run===merlinHandoffRun&&key(label())===targetKey&&key(candidateField.value)===candidateKey&&$('merlin-folder')?.files===files;
   if(isCurrent())await processRecording({title:parts[0].trim(),artist:parts[1].trim()},files,"candidate",isCurrent);
   if(isCurrent())await processRecording({title:$("q").value.trim(),artist:$("artist").value.trim()},files,"target",isCurrent);
  }
 }catch(error){console.warn('Merl1n local audio handoff:',error.message);}
}
const safeUrl=s=>{try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}};
function add(parent,tag,text){const x=document.createElement(tag);x.textContent=text;parent.append(x);return x}
function recordingCard(parent,name,description,cover,automatic=false){
 const card=add(parent,'article','');card.className='evidence-panel';
 add(card,'h4',name);if(cover){const img=document.createElement('img');img.src=cover;img.alt='User-supplied cover for '+name;img.width=96;img.height=96;img.style.objectFit='contain';card.append(img);}else add(card,'p','Cover unavailable.');
 add(card,'p',description||'Description unavailable.');add(card,'small',automatic?'Automatically proposed recording; identity not independently verified.':'User-supplied recording details; identity not independently verified.');
}
function localCover(id){const f=$(id).files[0];if(!f)return null;if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>2097152)throw Error('Cover must be PNG, JPEG or WebP, up to 2 MB.');return f;}
function update(){
 const box=$('db-holmes'),sp=$('db-spock'),target=label();box.replaceChildren();sp.replaceChildren();
 const active=leads.filter(r=>key(r.target)===key(target));
 $('db-overview').textContent=target?target+': '+active.length+' source lead(s) · '+(report?'Pattern report imported.':'No imported pattern report (live stem charts shown separately).' ):'Enter the target song first.';
 if(target){const details=active.find(l=>l.targetDescription||l.targetCover);recordingCard(box,target,details?.targetDescription,details?.targetCover);}
 const directionGroups=[['earlier','LIFTED FROM? — Earlier possible sources'],['later','LIFTED BY? — Later possible comparisons'],['unknown','COMPARISONS — Direction unknown']];
 for(const [direction,heading] of directionGroups){add(box,'h4',heading);const rows=active.filter(l=>window.HowLiftDirection.chronological(l.targetRelease,l.candidateRelease)===direction);if(!rows.length)add(box,'p','No submitted comparisons in this category.');for(const l of rows)add(box,'p',l.candidate+' — '+(direction==='unknown'?'Release chronology missing or overlapping.':'User-supplied release dates: '+l.candidateRelease+' / target '+l.targetRelease+'.')+' Not proof of borrowing.');}
 const findings=$('holmes-findings');if(findings)findings.replaceChildren();
 const shownCandidates=new Set();
 const groups=[['SUED',['Legal dispute / settlement / judgment']],['COPPED',['Documented influence claim','Borrowing claim']],['LIFTED',['Comparison lead','Fan theory / rumour']],['OTHER CONTEXT',['Personnel / cultural connection']]];
 for(const [heading,kinds] of groups){
  const rows=active.filter(l=>kinds.includes(l.kind));if(heading==='OTHER CONTEXT'&&!rows.length)continue;
  const panel=findings||box;
  add(panel,'h3',heading);
  if(!rows.length&&target)add(panel,'p',researchState==='running'?'Searching documentary sources…':researchState==='done'?'No supported findings in this category.':researchState==='partial'?'Partial research — no supported findings in this category; not a negative finding.':researchState==='failed'?'Research unavailable — not a negative finding.':'No findings yet — research not completed.');
  for(const l of rows){recordingCard(panel,l.candidate,l.candidateDescription,l.candidateCover,l.automatic);const p=add(panel,'p',l.candidate+' — '+l.kind+' (unverified)');const a=add(p,'a',' · Source');a.href=l.url;a.target='_blank';a.rel='noopener noreferrer';add(panel,'p',l.note);if(l.identityUrl){const p=add(panel,'p','Recording identity context: ');const a=add(p,'a','Album/artist source (unverified)');a.href=l.identityUrl;a.target='_blank';a.rel='noopener noreferrer';}
   const candidateKey=key(l.candidate);
   if(comparable(l)&&!shownCandidates.has(candidateKey)){
    shownCandidates.add(candidateKey);
    const selected=candidateKey===key(candidateField.value);
    const b=add(panel,'button',selected?'Selected in Merl1n':'Send to Merl1n');
    b.type='button';b.disabled=selected;
    b.addEventListener('click',()=>selectCandidate(l));
   }
  }
 }
 if(retrievedSources.length){const panel=findings||box;add(panel,'h3','Retrieved sources — not verified comparisons');for(const s of retrievedSources){const url=safeUrl(s.url);if(!url)continue;const p=add(panel,'p','');const a=add(p,'a',String(s.title||url)+(s.providers?.length?' ['+s.providers.join(' + ')+']':''));a.href=url;a.target='_blank';a.rel='noopener noreferrer';add(panel,'p',String(s.content||'').slice(0,160));}}
 if(report){add(sp,'p',report.target+' ↔ '+report.candidate);add(sp,'p',W.summary(report));add(sp,'p','Imported, unverified exploratory measurement.');}
 const selectedPair=report&&key(report.target)===key(target)&&key(report.candidate)===key(candidateField.value);
 const aligned=selectedPair&&active.some(l=>comparable(l)&&key(l.candidate)===key(report.candidate));
 const progress=$('department-progress');progress.replaceChildren();
 const states=[['H0lmes',!target?'Waiting for song':active.length?'Sources submitted (unverified)':researchState==='running'?'Searching sources…':researchState==='done'?'Research returned; no supported comparison leads':researchState==='partial'?'Partial documentary research — no supported leads':researchState==='failed'?'Research unavailable':'No documentary leads submitted — musical investigation can continue'],['Merl1n',candidateField.value.trim()?'Comparison selected — local workflow':'Enter comparison song in Merl1n; documentary lead not required'],['Sp0ck',importState==='reading'?'Importing report':importState==='failed'?'Report import failed':report?(key(report.target)===key(target)?'Exploratory report imported':'Report for another target'):'Awaiting separate report import'],['Datab%se',aligned?'Paired evidence displayed':target?'Separate import route — awaiting paired evidence':'Waiting for song']];
 for(const [name,state] of states)add(progress,'li',name+' — '+state);
 $('db-synthesis').textContent=aligned?'Matching song labels in both reports. Copying, direction, rarity and infringement remain unestablished; no calibrated lift rating.':report?'No matching source lead for the imported song pair. No combined finding or calibrated lift rating.':'Musical investigation can proceed without documentary leads. No legal conclusion or calibrated lift rating.';
}
function build(){
 syncTarget();
 const links=$('google-links');links.replaceChildren();const title=$('q').value.trim(),artist=$('artist').value.trim();if(!title){update();return}
 const query=[title,artist].filter(Boolean).join(' ');
 const searches=[['Broad Google search',query],['Comparisons',query+' sounds like comparison'],['Influence / borrowing',query+' influenced borrowed sample interpolation'],['Credits / personnel',query+' credits musicians influences']];
 for(const [name,q] of searches){const a=add(links,'a',name+' ↗');a.href='https://www.google.com/search?'+new URLSearchParams({q});a.target='_blank';a.rel='noopener noreferrer'}
 $('status').textContent='Research links ready. Enter a comparison song in Merl1n to continue even without documentary findings. Select the recording to run H0lmes research.';update()
}
function feedback(message,showResults=false){
 const status=$('status');status.textContent=message?'H0lmes build 2027.01.01a · '+message:'';
 if(showResults){
  const link=add(status,'a','View recordings');link.href='#catalogue-options';
  link.addEventListener('click',e=>{
   e.preventDefault();const box=$('catalogue-options');
   box.closest('details').open=true;
   box.querySelector('button')?.focus();box.scrollIntoView({block:'center'});
  });
 }
}
const clear=$('clear-search');
function syncClear(){document.getElementById('holmes-diagnostics')?.remove();if(clear)clear.disabled=!$('q').value&&!$('artist').value}
clear?.addEventListener('click',()=>{
 $('artist').value='';$('q').value='';
 $('q').dispatchEvent(new Event('input',{bubbles:true}));
 feedback('');$('q').focus();
});
syncClear();

async function investigate(){
 const title=$('q').value.trim(),artist=$('artist').value.trim(),target=label();
 if(!title||!artist)return;
 document.getElementById('holmes-diagnostics')?.remove();
 const run=++researchRun;researchState='running';retrievedSources=[];update();feedback('H0lmes is searching documentary sources…');
 try{
 const current=()=>run===researchRun&&key(target)===key(label());
 const data=await window.HowLiftSearch.search({title,artist},{lookup:findRecordings,validator:window.HowLiftCandidates,stillCurrent:current,localSearch:location.origin==='http://127.0.0.1:8890'||new URLSearchParams(location.search).get('localSearch')==='1'});
 if(!current())return;
 retrievedSources=data.sources;
 const diagnosticPanel=document.createElement('details');diagnosticPanel.id='holmes-diagnostics';
 const summary=document.createElement('summary');summary.textContent='Search diagnostics (technical)';diagnosticPanel.append(summary);
 const pre=document.createElement('pre');pre.style.whiteSpace='pre-wrap';pre.style.overflowWrap='anywhere';pre.textContent=JSON.stringify({proposedTitles:data.proposedTitles||[],diagnostics:data.diagnostics||[],followupTitles:data.followupTitles||[]},null,2);diagnosticPanel.append(pre);
 for(const x of data.leads){
  const url=safeUrl(x.source.url),candidate=x.title+' — '+x.artist;
  if(!url||!x.source.content||leads.length>=100)continue;
  if(leads.some(l=>key(l.target)===key(target)&&key(l.candidate)===key(candidate)&&l.url===url))continue;
  leads.push({target,candidate,url,note:x.source.content,kind:x.kind,automatic:true,identityUrl:safeUrl(x.identityContext?.url||"")});
 }
 researchState=(data.providers.wikipedia.state==='failed'&&['failed','off'].includes(data.providers.searxng.state))?'failed':(data.catalogueFailures||data.searchFailures)?'partial':'done';update();
 $('status').after(diagnosticPanel);
 const active=leads.filter(l=>key(l.target)===key(target)&&comparable(l));
 if(!candidateField.value.trim()&&active.length)selectCandidate(active[0]);
 feedback(((data.catalogueFailures||data.searchFailures)?'Some source or candidate lookups failed. ':'')+'Wikipedia: '+data.providers.wikipedia.count+' ('+data.providers.wikipedia.state+'); SearXNG: '+data.providers.searxng.count+' ('+data.providers.searxng.state+(data.providers.searxng.upstreamFailures?.length?'; unavailable engines: '+data.providers.searxng.upstreamFailures.join(', '):'')+'); unique retrieved sources: '+retrievedSources.length+'; linked comparison leads: '+active.length+'.'+(!active.length?' No song-specific evidence passed the checks. Broad web search links are available; enter a candidate manually if needed.':''));
 }catch(err){if(run!==researchRun)return;researchState='failed';update();feedback('H0lmes research unavailable: '+err.message+'. The free manual research links remain available.');}
}

async function lookup(){
 const run=++catalogueRun,title=$('q').value.trim(),artist=$('artist').value.trim(),box=$('catalogue-options'),status=$('catalogue-status');box.replaceChildren();if(!title){status.textContent='';return}
 status.textContent='Checking free recording catalogues…';feedback(status.textContent);
 try{const rows=await findRecordings(title,artist);if(run!==catalogueRun)return;
 status.textContent=rows.length?'Choose the intended recording. Catalogue matches are not evidence of borrowing.':'No matching recording found. Check the spelling or try a shorter title.';
 feedback(rows.length?'':artist?'No match found. Try the song title without the artist.':status.textContent,rows.length>0);
 if(rows.length&&key(rows[0].title.replace(/[^\p{L}\p{N}]/gu,''))===key(title.replace(/[^\p{L}\p{N}]/gu,''))){
 const row=rows[0];$('q').value=row.title;$('artist').value=row.artist;status.textContent='Automatically selected: '+row.title+' — '+row.artist+' (first exact-title catalogue match; verify artist).';build();syncClear();investigate();
 }
 for(const row of rows.slice(0,8)){const button=add(box,'button',row.title+' — '+row.artist+(row.album?' · '+row.album:''));button.type='button';button.addEventListener('click',()=>{if(run!==catalogueRun)return;$('q').value=row.title;$('artist').value=row.artist;box.replaceChildren();status.textContent='Selected: '+row.title+' — '+row.artist+' (catalogue match; edition may differ).';build();syncClear();if(researchState==='idle'||researchState==='failed')investigate()});}
 }catch(err){if(run===catalogueRun){status.textContent='Recording search is unavailable. Try again later.';feedback(status.textContent)}}
}
$('search').addEventListener('submit',e=>{e.preventDefault();if(!$('q').value.trim()){feedback('Enter a song title. Artist is optional.');$('q').focus();return}build();if($('artist').value.trim()){++catalogueRun;investigate()}else lookup()});
candidateField.addEventListener('input',()=>{
 const next=key(candidateField.value);
 if(next!==boundCandidate){boundCandidate=next;invalidateReport();clearPairFiles('candidate');}
 update();
});
for(const id of ['q','artist'])$(id).addEventListener('input',()=>{syncClear();++catalogueRun;$('catalogue-options').replaceChildren();$('catalogue-status').textContent='';if(!$('q').value.trim())$('status').textContent='Enter a song title. Artist is optional.';build()});
$('holmes-intake').addEventListener('submit',e=>{
 e.preventDefault();const url=safeUrl($('lead-url').value),target=label();
 if(!$('q').value.trim()||!url||!$('lead-candidate').value.trim()||!$('lead-note').value.trim()){ $('lead-status').textContent='Enter a target, candidate, valid public HTTP(S) URL and relevant passage.';return }
 if(leads.length>=100){$('lead-status').textContent='Session lead limit reached.';return}
 let tc,cc;try{tc=localCover('target-cover');cc=localCover('candidate-cover')}catch(err){$('lead-status').textContent=err.message;return}
 const lead={target,targetRelease:$('target-release').value.trim(),candidateRelease:$('candidate-release').value.trim(),targetDescription:$('target-description').value.trim(),candidateDescription:$('candidate-description').value.trim(),targetCover:tc?URL.createObjectURL(tc):null,candidateCover:cc?URL.createObjectURL(cc):null,candidate:$('lead-candidate').value.trim(),url,note:$('lead-note').value.trim(),kind:$('lead-kind').value};
 leads.push(lead);
 // A first eligible lead fills an empty comparison label; later leads never
 // silently replace the selected recording or its files.
 if(!candidateField.value.trim()&&comparable(lead))selectCandidate(lead);
 $('lead-status').textContent='Added to Database for this browser session only.';e.currentTarget.reset();update()
});
$('db-import').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;
 const run=++importRun; importState='reading';report=null;update();
 try{
  if(f.size>65536)throw Error('Report exceeds 64 KB');
  const incoming=W.validateReport(JSON.parse(await f.text()));
  if(run!==importRun)return;
  if(key(incoming.target)!==key(label())||key(incoming.candidate)!==key(candidateField.value))throw Error('Report labels do not match the currently selected target and comparison.');
  report=incoming;importState='idle';update();
 }catch(err){if(run!==importRun)return;report=null;importState='failed';update();$('db-spock').textContent=err.message;}
 finally{if(run===importRun)e.target.value='';}
});
update()
})();
