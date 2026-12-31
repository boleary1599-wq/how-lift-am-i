'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const W=require('../lifted-workbench.js');
const root=path.resolve(__dirname,'..');
const code=fs.readFileSync(path.join(root,'holmes-database.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
class Element{
 constructor(tag='div',id=''){this.tagName=tag.toUpperCase();this.id=id;this.children=[];this.handlers={};this._value='';this.files=[];this.dataset={};this.disabled=false;this.changeCount=0;this.style={};}
 get value(){return this._value;}set value(v){this._value=String(v);if(v===''&&this.tagName==='INPUT')this.files=[];}
 get textContent(){return (this._text||'')+this.children.map(x=>x.textContent).join('');}
 set textContent(t){this._text=String(t);this.children=[];}
 append(...x){this.children.push(...x);} replaceChildren(){this.children=[];this._text='';}
 addEventListener(t,f){(this.handlers[t]??=[]).push(f);}
 dispatchEvent(e){e.target=this;e.currentTarget=this;for(const f of this.handlers[e.type]||[])f(e);return true;}
 after(){} remove(){} focus(){} reset(){for(const id of ['lead-candidate','lead-url','lead-note','target-release','candidate-release','target-description','candidate-description','target-cover','candidate-cover'])els[id].value='';els['lead-kind'].value='Comparison lead';}
 querySelector(){return null;}
}
class E{constructor(type,opts){this.type=type;this.bubbles=opts?.bubbles;}preventDefault(){}}
const els={};
for(const m of html.matchAll(/<([a-zA-Z0-9]+)[^>]*\bid="([^"]+)"/g))els[m[2]]=new Element(m[1],m[2]);
const files=[...html.matchAll(/<input\b[^>]*data-merlin-(audio|midi)="([^"]+)"[^>]*>/g)].map(m=>{const e=new Element('input');e.dataset[m[1]==='audio'?'merlinAudio':'merlinMidi']=m[2];e.addEventListener('change',()=>{e.changeCount++});return e;});
const document={getElementById:id=>els[id],createElement:tag=>new Element(tag),querySelectorAll:s=>{assert.equal(s,'[data-merlin-audio],[data-merlin-midi]');return files}};
const window={LiftedWorkbench:W,HowLiftDirection:{chronological:()=> 'unknown'},HowLiftSearch:{search:async(t)=>({catalogueFailures:0,searchFailures:0,providers:{wikipedia:{state:'ok',count:1},searxng:{state:'off',count:0}},sources:[{title:'Synthetic source',url:'https://example.org/fixture',content:'Fixture comparison'}],leads:t.title==='Automatic fixture'?[{title:'Found fixture',artist:'Another artist',source:{url:'https://example.org/fixture',content:'Fixture comparison'},kind:'Comparison lead'}]:[]})}};
const context={document,window,Event:E,URL,URLSearchParams,location:{origin:'https://example.org',search:''},findRecordings:async()=>[{title:'Catalogue fixture',artist:'Corrected artist',album:'Synthetic album'}]};
vm.runInNewContext(code,context);
let n=0;const check=(name,fn)=>{fn();n++;console.log('PASS '+name)};
const input=(id,value)=>{els[id].value=value;els[id].dispatchEvent(new E('input',{bubbles:true}));};
const lead=(candidate,kind='Comparison lead')=>{Object.assign(els['lead-candidate'],{value:candidate});els['lead-kind'].value=kind;els['lead-url'].value='https://example.org/fixture';els['lead-note'].value='Synthetic, unverified fixture';els['holmes-intake'].dispatchEvent(new E('submit'));};
const label=()=>els['merlin-candidate-name'].value;
const buttons=()=>els['holmes-findings'].children.filter(x=>x.tagName==='BUTTON');
const fill=side=>{for(const f of files.filter(f=>Object.values(f.dataset)[0].startsWith('merlin-'+side+'-'))){f._value='mock selection';f.files=[{name:'synthetic-fixture'}];}};
const count=side=>files.filter(f=>Object.values(f.dataset)[0].startsWith('merlin-'+side+'-')).reduce((n,f)=>n+f.files.length,0);
const changed=side=>files.filter(f=>Object.values(f.dataset)[0].startsWith('merlin-'+side+'-')).reduce((n,f)=>n+f.changeCount,0);
(async()=>{
 input('q','Original fixture');input('artist','Test artist');
 check('personnel-only lead never selected',()=>{lead('Personnel fixture — Test artist','Personnel / cultural connection');assert.equal(label(),'');assert.equal(buttons().length,0)});
 check('first eligible lead transfers candidate automatically',()=>{lead('Candidate one — Test artist');assert.equal(label(),'Candidate one — Test artist');assert.equal(buttons()[0].textContent,'Selected in Merl1n');assert.equal(buttons()[0].disabled,true)});
 fill('target');fill('candidate');let a=count('target'),b=count('candidate');
 check('further lead preserves selected pair and files',()=>{lead('Candidate two — Test artist');assert.equal(label(),'Candidate one — Test artist');assert.equal(count('target'),a);assert.equal(count('candidate'),b)});
 const stale=buttons().find(x=>x.textContent==='Send to Merl1n');
 check('explicit second lead invalidates candidate only',()=>{stale.dispatchEvent(new E('click'));assert.equal(label(),'Candidate two — Test artist');assert.equal(count('candidate'),0);assert.equal(count('target'),a);assert.equal(changed('candidate'),b);assert.equal(changed('target'),0)});
 fill('candidate');
 check('same normalized candidate preserves files',()=>{input('merlin-candidate-name','  CANDIDATE two — test artist  ');assert.equal(count('candidate'),b);assert.equal(changed('candidate'),b)});
 check('manual candidate edit invalidates candidate only',()=>{input('merlin-candidate-name','Manual fixture');assert.equal(count('candidate'),0);assert.equal(count('target'),a);assert.equal(changed('candidate'),2*b)});
 fill('candidate');
 check('target edit invalidates both sides and candidate label',()=>{input('q','Different target');assert.equal(label(),'');assert.equal(count('target'),0);assert.equal(count('candidate'),0);assert.equal(changed('target'),a);assert.equal(changed('candidate'),3*b)});
 check('old target lead closure cannot overwrite new target',()=>{stale.dispatchEvent(new E('click'));assert.equal(label(),'')});
 check('artist without title cannot become target',()=>{input('q','');assert.match(els['db-overview'].textContent,/Enter the target song first/);});
 input('artist','');input('q','Catalogue test');input('merlin-candidate-name','Manual fixture');fill('target');fill('candidate');
 els.search.dispatchEvent(new E('submit'));await new Promise(r=>setImmediate(r));
 const catalogue=els['catalogue-options'].children.find(e=>e.tagName==='BUTTON');assert.ok(catalogue);
 check('catalogue programmatic selection invalidates both sides',()=>{catalogue.dispatchEvent(new E('click'));assert.equal(label(),'');assert.equal(count('target'),0);assert.equal(count('candidate'),0);assert.equal(els.q.value,'Catalogue fixture');assert.equal(els.artist.value,'Corrected artist')});
 input('merlin-candidate-name','Manual fixture');fill('target');fill('candidate');
 check('clear-search invalidates both sides',()=>{els['clear-search'].dispatchEvent(new E('click'));assert.equal(label(),'');assert.equal(count('target'),0);assert.equal(count('candidate'),0);assert.equal(els.q.value,'');assert.equal(els.artist.value,'')});
 input('q','Automatic fixture');input('artist','Test artist');els.search.dispatchEvent(new E('submit'));await new Promise(r=>setImmediate(r));
 check('automatic source lead selects Merl1n comparison',()=>{assert.equal(label(),'Found fixture — Another artist');assert.match(els.status.textContent,/linked comparison leads: 1/);assert.match(els['holmes-findings'].textContent,/Retrieved sources/);});
 input('merlin-candidate-name','Different comparison');
 check('retrieved sources survive candidate rerender',()=>{assert.match(els['holmes-findings'].textContent,/Synthetic source/);});
 input('q','New target');
 check('new target does not display old retrieved sources',()=>{assert.doesNotMatch(els['holmes-findings'].textContent,/Synthetic source/);});
 check('existing comparison code listens for all invalidation events',()=>{assert.match(html,/querySelectorAll\('\[data-merlin-audio\],\[data-merlin-midi\]'\)\)i\.addEventListener\('change',schedule\)/);assert.match(html,/querySelectorAll\('#q,#artist,#merlin-candidate-name'\).*?reset\(\)/)});
 check('original synthetic MIDI transposition remains measurable by unchanged engine',()=>{const motif=[61,65,62,69,64,71,68,63];const mk=shift=>W.parseMidi(W.encodeMidi(motif.map((pitch,i)=>({pitch:pitch+shift,start:i*.3,duration:.2}))));const result=W.compare(mk(0),mk(5),8);assert.equal(result.contourAgreement,1);assert.equal(result.intervalError,0);assert.equal(result.transpose,5)});

 input('artist','Test artist');input('q','Report target');lead('Report candidate — Test artist');
 const notes=[62,66,63,70,65,72,69,64].map((pitch,i)=>({pitch,start:i*.32,duration:.12}));
 const result=W.compare(notes,notes.map(e=>({...e,pitch:e.pitch+3})),8);
 const makeReport=(target='Report target — Test artist',candidate='Report candidate — Test artist')=>JSON.stringify({schema:'lifted-spock-pattern-v1',target,candidate,inputA:'midi',inputB:'midi',result});
 const tick=()=>new Promise(r=>setImmediate(r));
 const importReport=text=>{els['db-import'].files=[{size:1000,text:typeof text==='function'?text:async()=>text}];els['db-import'].dispatchEvent(new E('change'));};
 importReport(makeReport());await tick();
 check('selected pair imports actual synthetic comparator report',()=>{assert.match(els['db-synthesis'].textContent,/Matching song labels/);assert.match(els['db-spock'].textContent,/100%/);});
 input('merlin-candidate-name','Different candidate');
 check('candidate change invalidates old report and paired synthesis',()=>{assert.doesNotMatch(els['db-spock'].textContent,/100%/);assert.doesNotMatch(els['db-synthesis'].textContent,/Matching song labels/);});
 importReport(makeReport());await tick();
 check('wrong candidate file rejected even for same target',()=>{assert.match(els['db-spock'].textContent,/do not match/);assert.doesNotMatch(els['db-synthesis'].textContent,/Matching song labels/);});
 input('merlin-candidate-name','Report candidate — Test artist');
 let resolveOld;importReport(()=>new Promise(r=>{resolveOld=r;}));
 input('q','Another target');resolveOld(makeReport());await tick();
 check('delayed import cannot repopulate after changing target',()=>{assert.doesNotMatch(els['db-spock'].textContent,/100%/);assert.doesNotMatch(els['db-synthesis'].textContent,/Matching song labels/);});
 input('q','Report target');input('merlin-candidate-name','Report candidate — Test artist');
 let resolveFirst;importReport(()=>new Promise(r=>{resolveFirst=r;}));importReport(makeReport());await tick();
 resolveFirst(makeReport('Wrong target'));await tick();
 check('older import cannot overwrite newer valid import',()=>{assert.match(els['db-spock'].textContent,/100%/);assert.match(els['db-synthesis'].textContent,/Matching song labels/);});
 input('merlin-candidate-name','  REPORT candidate — Test artist  ');
 check('normalized equivalent label preserves correct imported report',()=>{assert.match(els['db-spock'].textContent,/100%/);});
 input('q','Different target');
 check('target change clears accepted report',()=>{assert.doesNotMatch(els['db-spock'].textContent,/100%/);assert.doesNotMatch(els['db-synthesis'].textContent,/Matching song labels/);});
 input('q','Context target');lead('Context candidate — Test artist','Personnel / cultural connection');
 input('merlin-candidate-name','Context candidate — Test artist');
 importReport(makeReport('Context target — Test artist','Context candidate — Test artist'));await tick();
 check('manual pair can show a measurement without promoting personnel context',()=>{assert.match(els['db-spock'].textContent,/100%/);assert.doesNotMatch(els['db-synthesis'].textContent,/Matching song labels/);});
 importReport(makeReport('Another target','Context candidate — Test artist'));await tick();
 check('wrong target report rejected even for same candidate',()=>{assert.match(els['db-spock'].textContent,/do not match/);});
 console.log(n+' controls passed (simulated DOM and actual comparator; not browser or commercial-song analysis).');
})().catch(e=>{console.error(e);process.exitCode=1});
