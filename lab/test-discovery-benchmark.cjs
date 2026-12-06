const assert=require('node:assert/strict');
const fs=require('node:fs');
const b=require('./discovery-benchmark-v1.json');
assert.equal(b.cases.length,10);
assert.equal(new Set(b.cases.map(x=>x.id)).size,10);
assert.equal(b.cases.filter(x=>x.split==='evaluation').length,4);
assert.equal(b.negativePairs.length,2);
for(const p of ['index.html','ai-worker.js','candidate-report.js','verified-comparisons.js'])assert.ok(!fs.readFileSync(p,'utf8').includes('discovery-benchmark-v1'),'benchmark must not be imported into production');
console.log('Benchmark structure and production separation passed; discovery NOT tested');
