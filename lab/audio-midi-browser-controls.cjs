'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {wave}=require('../controlled-fixture.js');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8768/')?route.continue():route.abort());
  await page.goto('http://127.0.0.1:8768/',{waitUntil:'domcontentloaded'});
  const chart=page.locator('#spock-stem-results .metric-plot').first();
  async function measured(){await chart.waitFor({state:'attached',timeout:30000});await page.waitForFunction(()=>document.querySelector('#data-visual-summary')?.textContent.includes('AUDIO → estimated MIDI'));return JSON.parse(await chart.getAttribute('data-evidence'));}
  await page.locator('#synthetic-pair').click();const positive=await measured();assert.equal(positive.intervalError,0);assert.equal(positive.contourAgreement,1);
  const downloadPromise=page.waitForEvent('download');await chart.getByRole('button',{name:'Target MIDI'}).click();const download=await downloadPromise;assert.equal(download.suggestedFilename(),'estimated-target-passage.mid');
  await page.locator('#synthetic-negative').click();const negative=await measured();assert.ok(negative.intervalError>positive.intervalError);assert.ok(negative.contourAgreement<positive.contourAgreement);
  await page.locator('#q').fill('Browser controlled handoff');await page.locator('#artist').fill('Fixture artist');
  await page.evaluate(()=>{window.HowLiftSearch.search=async()=>({catalogueFailures:0,searchFailures:0,providers:{wikipedia:{state:'ok',count:1},searxng:{state:'off',count:0}},sources:[],leads:[{title:'Controlled candidate',artist:'Fixture artist',source:{url:'https://example.invalid/controlled',content:'Mock test source, not documentary evidence.'},kind:'Comparison lead'}]})});
  await page.locator('#search button[type=submit]').click();await page.waitForFunction(()=>document.getElementById('merlin-candidate-name').value==='Controlled candidate — Fixture artist');
  assert.equal(await page.locator('#synthetic-status').textContent(),'');assert.equal(await page.locator('#spock-stem-results .metric-plot').count(),0);
  for(const [side,kind] of [['target','target'],['candidate','positive']])await page.locator('[data-merlin-audio="merlin-'+side+'-1"]').setInputFiles({name:'fixture-'+kind+'.wav',mimeType:'audio/wav',buffer:Buffer.from(wave(kind))});
  const handoff=await measured();assert.equal(handoff.intervalError,0);assert.equal(handoff.contourAgreement,1);assert.match(await page.locator('#data-visual-summary').textContent(),/Controlled candidate/);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({positive,negative,handoff,scope:'Real headless browser; H0lmes provider mocked; controlled original WAVs only'},null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
