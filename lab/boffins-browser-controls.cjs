'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path'),fs=require('node:fs'),http=require('node:http');
const root=process.env.LIFTED_ROOT||path.resolve(__dirname,'..');
// Fresh original test signals, not recordings or transcriptions of existing songs.
const motif=[62,66,63,70,65,72,69,64];
const unrelated=[60,61,64,67,69,70,74,79];
const gaps=[0,360,240,480,240,360,480,240];
function midi(pitches,scale=1){
 const vlq=n=>{let out=[n&127];while(n>>=7)out.unshift((n&127)|128);return out;};
 const bytes=[0,255,81,3,7,161,32];let previousEnd=0,onset=0;
 for(let i=0;i<pitches.length;i++){
  onset+=gaps[i]*scale;const length=120*scale;
  bytes.push(...vlq(onset-previousEnd),144,pitches[i],90,...vlq(length),128,pitches[i],0);previousEnd=onset+length;
 }
 bytes.push(0,255,47,0);const head=Buffer.alloc(22);
 head.write('MThd');head.writeUInt32BE(6,4);head.writeUInt16BE(0,8);head.writeUInt16BE(1,10);head.writeUInt16BE(480,12);head.write('MTrk',14);head.writeUInt32BE(bytes.length,18);return Buffer.concat([head,Buffer.from(bytes)]);
}
function wav(pitches){
 const sr=22050,period=.6,dur=.42,count=Math.round(sr*(pitches.length*period+.3)),b=Buffer.alloc(44+2*count);
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(count*2,40);
 for(let i=0;i<count;i++){const t=i/sr,n=Math.floor(t/period),u=t-n*period;if(n>=pitches.length||u>=dur)continue;const hz=440*2**((pitches[n]-69)/12),env=Math.min(1,u/.015,(dur-u)/.025);b.writeInt16LE(Math.round(10000*env*Math.sin(2*Math.PI*hz*u)),44+i*2);}
 return b;
}
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;const fp=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 if(!fp.startsWith(root+path.sep)||!fs.existsSync(fp)||!fs.statSync(fp).isFile()){res.writeHead(404);res.end();return;}
 const ext=path.extname(fp);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png'})[ext]||'application/octet-stream');fs.createReadStream(fp).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await page.goto(origin+'/');await page.waitForFunction(()=>window.LiftedWorkbench&&window.HowLiftSearch);
 const fill=async(id,v)=>page.locator('#'+id).evaluate((el,value)=>{el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));},v);
 const lead=async candidate=>page.evaluate(candidate=>{for(const [id,v] of Object.entries({'lead-candidate':candidate,'lead-url':'https://example.org/original-fixture','lead-note':'Constructed documentary fixture; not real evidence.','lead-kind':'Comparison lead'}))document.getElementById(id).value=v;document.getElementById('holmes-intake').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));},candidate);
 const upload=async(side,kind,name,buffer)=>page.locator('[data-merlin-'+kind+'="merlin-'+side+'-1"]').setInputFiles({name,mimeType:kind==='midi'?'audio/midi':'audio/wav',buffer});
 const metrics=async kind=>{
  await page.waitForFunction(kind=>[...document.querySelectorAll('#spock-stem-results .metric-plot')].some(x=>JSON.parse(x.dataset.evidence||'null')?.kind===kind),kind,{timeout:20000});
  const m=await page.locator('#spock-stem-results .metric-plot').evaluateAll((nodes,kind)=>nodes.map(x=>JSON.parse(x.dataset.evidence)).find(x=>x.kind===kind),kind);
  await page.waitForFunction(kind=>document.getElementById('data-visual-summary').textContent.includes('Vocals / '+kind.toUpperCase()),kind);
  assert.ok(Number.isFinite(m.intervalError)&&Number.isFinite(m.contourAgreement)&&Number.isFinite(m.rhythmDistance)&&m.windowsCompared>0);
  return m;
 };
 const clear=async()=>{await page.waitForFunction(()=>!document.querySelector('#spock-stem-results .metric-plot'));await page.waitForFunction(()=>document.getElementById('data-visual-summary').textContent.includes('No measured musical evidence available.'));};
 await fill('q','Original fixture A');await fill('artist','Synthetic laboratory');await lead('Original fixture B — Synthetic laboratory');
 assert.equal(await page.locator('#merlin-candidate-name').inputValue(),'Original fixture B — Synthetic laboratory');
 await upload('target','midi','original-a.mid',midi(motif));await upload('candidate','midi','original-b.mid',midi(motif.map(p=>p+3),2));
 const positive=await metrics('midi');assert.equal(positive.intervalError,0);assert.equal(positive.contourAgreement,1);assert.ok(positive.rhythmDistance<1e-9);assert.equal(positive.windowsCompared,1);
 console.log('POSITIVE_MIDI '+JSON.stringify(positive));
 await fill('merlin-candidate-name','Unrelated fixture — Synthetic laboratory');await clear();
 assert.equal(await page.locator('[data-merlin-midi="merlin-candidate-1"]').evaluate(el=>el.files.length),0);
 assert.equal(await page.locator('[data-merlin-midi="merlin-target-1"]').evaluate(el=>el.files.length),1);
 await upload('candidate','midi','unrelated.mid',midi(unrelated));
 const negative=await metrics('midi');assert.ok(negative.intervalError>positive.intervalError);assert.ok(negative.contourAgreement<positive.contourAgreement);console.log('NEGATIVE_MIDI '+JSON.stringify(negative));
 await fill('merlin-candidate-name','Original fixture C — Synthetic laboratory');await clear();
 // WAV input tests the actual browser decoding and pitch/event path on clean original signals; no stem separation claim.
 await page.locator('[data-merlin-midi="merlin-target-1"]').setInputFiles([]);
 await upload('target','audio','original-a.wav',wav(motif));await upload('candidate','audio','original-c.wav',wav(motif.map(p=>p+3)));
 const audio=await metrics('audio');console.log('POSITIVE_CLEAN_WAV '+JSON.stringify(audio));
 await fill('q','Replacement target');await clear();
 assert.equal(await page.locator('[data-merlin-audio="merlin-target-1"]').evaluate(el=>el.files.length),0);
 assert.equal(await page.locator('[data-merlin-audio="merlin-candidate-1"]').evaluate(el=>el.files.length),0);
 assert.equal(await page.locator('#merlin-candidate-name').inputValue(),'');
 assert.match(await page.locator('#data-visual-summary').textContent(),/No calibrated lift verdict or legal conclusion/);
 assert.deepEqual(errors,[]);console.log('BOFFINS_BROWSER_PASS: original MIDI positive/negative, clean WAV measurement, direct charts/Datab%se, labels and reset; documentary fixture only.');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
