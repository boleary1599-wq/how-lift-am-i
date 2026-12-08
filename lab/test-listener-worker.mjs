import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const code=await readFile(new URL('../ai-worker.js',import.meta.url),'utf8');
const worker=(await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'))).default;
const good='Artist A New Tune verse melody reminds me of Artist B Old Tune.';
const bad='Artist A New Tune verse melody does not resemble Artist C Other Tune.';
const queries=[];
globalThis.fetch=async(url,opts)=>{
 const input=JSON.parse(opts.body);
 if(String(url).includes('tavily')){
 queries.push(input.query);
 return Response.json({results:[{title:'Artist A New Tune discussion',url:'https://example.org/a',content:good,score:.9},{title:'Artist A New Tune discussion',url:'https://example.net/b',content:bad,score:.8}]});
 }
 const data=JSON.parse(input.contents[0].parts[0].text);
 const result={lifts:[],lineage:[],influences:[],listenerHypotheses:[]};
 if(data.sources)result.listenerHypotheses=[{title:'Old Tune',artist:'Artist B',sourceIds:data.sources.filter(s=>s.content===good).map(s=>s.id)},{title:'Other Tune',artist:'Artist C',sourceIds:data.sources.filter(s=>s.content===bad).map(s=>s.id)},{title:'Invented Tune',artist:'Artist D',sourceIds:[999]}];
 return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]});
};
const res=await worker.fetch(new Request('https://worker.example/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:'New Tune',artist:'Artist A'})}),{GEMINI_API_KEY:'mock',GEMINI_MODEL:'mock',TAVILY_API_KEY:'mock',RATE_LIMITER:{limit:async()=>({success:true})}});
const data=await res.json();
assert.equal(res.status,200,JSON.stringify(data));
assert.equal(data.listenerHypotheses.length,1);
assert.equal(data.listenerHypotheses[0].title,'Old Tune');
assert.equal(data.listenerHypotheses[0].audioMeasured,false);
assert.equal(data.lifts.length,0);
assert.equal(data.lineage.length,0);
assert.equal(data.audioStatus,'not measured');
assert.ok(queries.some(q=>q.includes('reminds me of')));
console.log('R9 eight mocked Worker integration assertions passed');
