(function(){
'use strict';
const $=id=>document.getElementById(id),W=window.LiftedWorkbench, leads=[];
let report=null, importState='idle';
const label=()=>$('q').value.trim()+($('artist').value.trim()?' — '+$('artist').value.trim():'');
const key=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const safeUrl=s=>{try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null}catch{return null}};
function add(parent,tag,text){const x=document.createElement(tag);x.textContent=text;parent.append(x);return x}
function update(){
 const box=$('db-holmes'),sp=$('db-spock'),target=label();box.replaceChildren();sp.replaceChildren();
 const active=leads.filter(r=>key(r.target)===key(target));
 $('db-overview').textContent=target?target+': '+active.length+' source lead(s) · '+(report?'Pattern report imported.':'Musical comparison pending.'):'Enter the target song first.';
 const groups=[['SUED',['Legal dispute / settlement / judgment']],['COPPED',['Documented influence claim','Borrowing claim']],['RUMOURS',['Comparison lead','Fan theory / rumour']],['OTHER CONTEXT',['Personnel / cultural connection']]];
 for(const [heading,kinds] of groups){
  const rows=active.filter(l=>kinds.includes(l.kind));if(heading==='OTHER CONTEXT'&&!rows.length)continue;
  add(box,'h4',heading);
  if(!rows.length)add(box,'p','No submitted evidence in this category.');
  for(const l of rows){const p=add(box,'p',l.candidate+' — '+l.kind+' (user supplied; unverified)');const a=add(p,'a',' · Source');a.href=l.url;a.target='_blank';a.rel='noopener noreferrer';add(box,'p',l.note);}
 }
 if(report){add(sp,'p',report.target+' ↔ '+report.candidate);add(sp,'p',W.summary(report));add(sp,'p','Imported, unverified exploratory measurement.');}
 const aligned=report&&key(report.target)===key(target)&&active.some(l=>key(l.candidate)===key(report.candidate));
 const progress=$('department-progress');progress.replaceChildren();
 const states=[['HOLMES',!target?'Waiting for song':active.length?'Sources submitted (unverified)':'Manual research pending'],['MERLIN','Separate workbench — status not connected'],['SPOCK',importState==='reading'?'Importing report':importState==='failed'?'Report import failed':report?(key(report.target)===key(target)?'Exploratory report imported':'Report for another target'):'Awaiting report'],['DATA',aligned?'Paired evidence displayed':target?'Partial report — awaiting paired evidence':'Waiting for song']];
 for(const [name,state] of states)add(progress,'li',name+' — '+state);
 $('db-synthesis').textContent=aligned?'Matching song labels in both reports. Copying, direction, rarity and infringement remain unestablished; no calibrated lift rating.':report?'No matching source lead for the imported song pair. No combined finding or calibrated lift rating.':'Awaiting paired evidence. No legal conclusion or calibrated lift rating.';
}
function build(){
 const links=$('google-links');links.replaceChildren();const title=$('q').value.trim(),artist=$('artist').value.trim();if(!title){update();return}
 const query=[title,artist].filter(Boolean).join(' ');
 const searches=[['Broad Google search',query],['Comparisons',query+' sounds like comparison'],['Influence / borrowing',query+' influenced borrowed sample interpolation'],['Credits / personnel',query+' credits musicians influences']];
 for(const [name,q] of searches){const a=add(links,'a',name+' ↗');a.href='https://www.google.com/search?'+new URLSearchParams({q});a.target='_blank';a.rel='noopener noreferrer'}
 $('status').textContent='Open the broad search first. Add relevant evidence in Holmes below; no results are automatically retrieved.';update()
}
$('search').addEventListener('submit',e=>{e.preventDefault();build()});
for(const id of ['q','artist'])$(id).addEventListener('input',()=>{if(!$('q').value.trim())$('status').textContent='Enter a song title. Artist is optional.';build()});
$('holmes-intake').addEventListener('submit',e=>{
 e.preventDefault();const url=safeUrl($('lead-url').value),target=label();
 if(!$('q').value.trim()||!url||!$('lead-candidate').value.trim()||!$('lead-note').value.trim()){ $('lead-status').textContent='Enter a target, candidate, valid public HTTP(S) URL and relevant passage.';return }
 if(leads.length>=100){$('lead-status').textContent='Session lead limit reached.';return}
 leads.push({target,candidate:$('lead-candidate').value.trim(),url,note:$('lead-note').value.trim(),kind:$('lead-kind').value});$('lead-status').textContent='Added to Database for this browser session only.';e.currentTarget.reset();update()
});
$('db-import').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return;
 importState='reading';report=null;update();
 try{if(f.size>65536)throw Error('Report exceeds 64 KB');report=W.validateReport(JSON.parse(await f.text()));importState='idle';update()}
 catch(err){report=null;importState='failed';update();$('db-spock').textContent=err.message}
});
update()
})();
