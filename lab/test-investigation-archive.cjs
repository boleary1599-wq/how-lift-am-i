const assert=require('node:assert/strict');
const archive=require('../investigation-archive.js');
const panel={
 querySelector:s=>({
 '#documentaryFinding':{textContent:'SAMPLING REPORTED'},
 '#documentaryExplanation':{textContent:'A published source reports the sample.'}
 })[s]||null,
 querySelectorAll:s=>s==='a[href]'?[{href:'https://www.example.org/artist',textContent:'Original article'}]:s==='section'?[{
  querySelector:q=>q==='h3,h2'?{textContent:'LIFTED BY? — LATER SONGS'}:null,
  querySelectorAll:q=>q==='article.candidate'?[{
   querySelector:x=>({
    h2:{textContent:'Delicious'},'.candidate-artist':{textContent:'Charli xcx feat. Tommy Cash'},'.source-tag':{textContent:'POSSIBLE LATER BORROWING'},'.candidate-detail':{textContent:'Reported later sample.'}
   })[x]||null,
   querySelectorAll:x=>x==='.evidence-links a[href]'?[{href:'https://www.example.org/evidence',textContent:'Report'}]:x==='.evidence-links .note'?[{textContent:'Editorial summary, not a quotation'}]:[]
  }]:[]
 }]:[]
};
const record=archive.serialize({title:'Boom Clap',artist:'Charli xcx'},panel,new Date('2026-12-06T12:00:00Z'));
assert.equal(record.documentaryFinding,'SAMPLING REPORTED');
assert.equal(record.savedAt,'2026-12-06T12:00:00.000Z');
assert.equal(record.song.title,'Boom Clap');
assert.equal(record.comparisons[0].comparisons[0].title,'Delicious');
const html=archive.asHtml(record);
assert.ok(html.includes('Delicious'));
assert.ok(html.includes('https://www.example.org/evidence'));
assert.ok(html.includes('SAMPLING REPORTED'));
assert.ok(!html.includes('<script'));
assert.ok(archive.asHtml({...record,song:{title:'<img src=x>',artist:'Charli'}}).includes('&lt;img src=x&gt;'));
assert.throws(()=>archive.serialize(null,panel));
console.log('R1 standalone investigation archive test passed');
