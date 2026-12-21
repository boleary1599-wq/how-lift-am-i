'use strict';
const assert=require('node:assert/strict');
const norm=s=>String(s).normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
const required=s=>{if(typeof s!=='string'||!s.trim())throw Error('Required text');return s.trim()};
const fields=['claim','claimant','feature','response','outcome'];
function addClaim(db,target,candidate,claim){
 const pair=[target,candidate].map(x=>[required(x.title),required(x.artist)]);
 const id=JSON.stringify(pair.map(x=>x.map(norm)));
 if(db.records.some(x=>x.id===id))throw Error('Duplicate pair');
 const r={id,target:pair[0],candidate:pair[1],claim:required(claim),claimant:null,feature:null,response:null,outcome:null,sources:[]};db.records.push(r);return r;
}
function attachEvidence(r,field,url,passage){
 if(!fields.includes(field))throw Error('Unknown field');
 const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||/^(?:\d|localhost)|\.(?:local|internal)$/.test(u.hostname))throw Error('Invalid source');
 u.hash='';const p=required(passage);
 if(r.sources.some(s=>s.field===field&&s.url===u.href&&norm(s.passage)===norm(p)))throw Error('Duplicate evidence');
 r.sources.push({field,url:u.href,passage:p,status:'unverified'});
}
function updateOutcome(r,value){if(!r.sources.some(s=>s.field==='outcome'))throw Error('Outcome evidence required');r.outcome=required(value);}
module.exports={addClaim,attachEvidence,updateOutcome};
if(require.main===module){
 const db={version:1,records:[]};
 const fixture=require('./discovery-benchmark-v1.json');
 for(const c of fixture.cases)addClaim(db,{title:c.title,artist:c.artist},{title:c.expectedTitle,artist:c.expectedArtist},'Provisional comparison fixture');
 assert.equal(db.records.length,10);
 const r=db.records[0];assert.throws(()=>addClaim(db,{title:r.target[0],artist:r.target[1]},{title:r.candidate[0],artist:r.candidate[1]},'duplicate'));
 assert.throws(()=>updateOutcome(r,'settled'));
 assert.throws(()=>attachEvidence(r,'outcome','javascript:alert(1)','test'));
 attachEvidence(r,'claim','https://example.org/claim','Synthetic claim evidence');
 assert.throws(()=>attachEvidence(r,'claim','https://example.org/claim#x','Synthetic claim evidence'));
 assert.throws(()=>updateOutcome(r,'settled'));
 attachEvidence(r,'outcome','https://example.org/outcome','Synthetic outcome evidence');
 updateOutcome(r,'Synthetic outcome, unverified');
 assert.equal(r.sources.every(s=>s.status==='unverified'),true);
 assert.deepEqual(JSON.parse(JSON.stringify(db)),db);
 console.log('Register controls passed; synthetic fixtures only');
}
