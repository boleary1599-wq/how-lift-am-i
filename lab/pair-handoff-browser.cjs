'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const W=require('../lifted-workbench.js');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const name=path.resolve(root,'.'+pathname);
 if(!name.startsWith(root+path.sep)||!fs.existsSync(name)||!fs.statSync(name).isFile()){res.writeHead(404);res.end();return;}
 res.setHeader('Content-Type',name.endsWith('.js')?'application/javascript':name.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');
 res.end(fs.readFileSync(name));
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const page=await browser.newPage(),errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{if(r.request().url().startsWith(origin+'/'))return r.continue();external.push(r.request().url());return r.abort();});
 await page.goto(origin+'/index.html');
 const input=async(id,val)=>page.locator('#'+id).evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},val);
 const lead=async(candidate,kind='Comparison lead')=>page.evaluate(({candidate,kind})=>{
  for(const [id,value] of Object.entries({'lead-candidate':candidate,'lead-url':'https://example.org/fixture','lead-note':'Synthetic test fixture; no source assertion.','lead-kind':kind})) document.getElementById(id).value=value;
  document.getElementById('holmes-intake').requestSubmit();
 },{candidate,kind});
 const label=()=>page.locator('#merlin-candidate-song-name').textContent();
 const fileCount=side=>page.locator('[data-merlin-midi^="merlin-'+side+'-"],[data-merlin-audio^="merlin-'+side+'-"]').evaluateAll(es=>es.reduce((n,e)=>n+e.files.length,0));
 const setMidi=async(side,shift)=>{
  const motif=[61,65,62,69,64,71,68,63].map((p,i)=>({pitch:p+shift,start:i*.3,duration:.2}));
  await page.locator('[data-merlin-midi="merlin-'+side+'-3"]').setInputFiles({name:side+'.mid',mimeType:'audio/midi',buffer:Buffer.from(W.encodeMidi(motif))});
 };
 const charts=()=>page.locator('#spock-stem-results .metric-plot').count();
 await input('q','Original fixture');await input('artist','Test artist');
 await lead('Personnel fixture — Test artist','Personnel / cultural connection');
 assert.equal(await label(),'','Personnel must not select a musical candidate');
 assert.equal(await page.locator('#holmes-findings button').count(),0);
 await lead('Candidate one — Test artist');
 assert.equal(await label(),'Candidate one — Test artist');
 assert.equal(await page.locator('#merlin-target-song-name').textContent(),'Original fixture — Test artist');
 await setMidi('target',0);await setMidi('candidate',3);
 await page.waitForSelector('#spock-stem-results .metric-plot');
 assert.equal(await charts(),1);
 assert.match(await page.locator('#spock-stem-results .metric-plot').innerText(),/100%/);
 assert.match(await page.locator('#data-visual-summary').innerText(),/100%/);
 await lead('Candidate two — Test artist');
 assert.equal(await label(),'Candidate one — Test artist','Adding a second lead must not relabel loaded files');
 assert.equal(await fileCount('candidate'),1);assert.equal(await charts(),1);
 await page.locator('#holmes-findings').getByRole('button',{name:'Send to Merl1n',exact:true}).click();
 assert.equal(await label(),'Candidate two — Test artist');
 assert.equal(await fileCount('target'),1);assert.equal(await fileCount('candidate'),0);assert.equal(await charts(),0);
 assert.doesNotMatch(await page.locator('#data-visual-summary').innerText(),/100%/);
 await setMidi('candidate',5);await page.waitForSelector('#spock-stem-results .metric-plot');
 await input('q','Different target');assert.equal(await label(),'');assert.equal(await fileCount('target'),0);assert.equal(await fileCount('candidate'),0);assert.equal(await charts(),0);
 // Verify typed/manual candidate changes invalidate only the candidate side.
 await input('merlin-candidate-name','Manual one');await setMidi('target',0);await setMidi('candidate',2);
 await page.waitForSelector('#spock-stem-results .metric-plot');
 await input('merlin-candidate-name','Manual two');assert.equal(await fileCount('target'),1);assert.equal(await fileCount('candidate'),0);assert.equal(await charts(),0);
 // Catalogue selection must invalidate both sides even when the catalogue handler
 // changes title/artist programmatically instead of issuing an input event.
 await setMidi('candidate',2);await page.waitForSelector('#spock-stem-results .metric-plot');
 await page.evaluate(()=>{window.findRecordings=async()=>[{title:'Catalogue fixture',artist:'Corrected artist',album:'Synthetic album'}];document.getElementById('search').requestSubmit();});
 await page.waitForSelector('#catalogue-options button',{state:'attached'});
 await page.locator('#catalogue-options button').evaluate(e=>e.click());
 assert.equal(await label(),'');assert.equal(await fileCount('target'),0);assert.equal(await fileCount('candidate'),0);assert.equal(await charts(),0);
 assert.equal(await page.locator('#merlin-target-song-name').textContent(),'Catalogue fixture — Corrected artist');
 assert.equal(errors.length,0,errors.join('; '));
 assert.equal(external.length,0,'External requests must not be generated by fixture workflow');
 console.log('PASS: actual Chromium; personnel exclusion, first-lead handoff, original synthetic MIDI -> Sp0ck -> Datab%se, multiple leads, stale-file and chart invalidation, manual change, catalogue selection; no page errors or external requests.');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
