import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source=await readFile('ai-worker.js','utf8');
const worker=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const fetchHandler=worker.default.fetch;
const origin='https://boleary1599-wq.github.io';
const baseHeaders={
 'Access-Control-Allow-Origin':origin,
 'Access-Control-Allow-Methods':'POST, OPTIONS',
 'Access-Control-Allow-Headers':'Content-Type'
};
const preflight=await fetchHandler(new Request('https://worker.test/',{
 method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'content-type'}
}),{});
assert.equal(preflight.status,204,'preflight must terminate before requiring secrets');
for(const [key,value] of Object.entries(baseHeaders))assert.equal(preflight.headers.get(key),value, key+' preflight header');
const get=await fetchHandler(new Request('https://worker.test/',{method:'GET',headers:{Origin:origin}}),{});
assert.equal(get.status,405,'GET is rejected');
assert.equal(get.headers.get('Access-Control-Allow-Origin'),origin);
assert.match((await get.json()).error,/POST required/);
const noConfig=await fetchHandler(new Request('https://worker.test/',{
 method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({title:'Song',artist:'Artist'})
}),{});
assert.equal(noConfig.status,503,'missing production bindings fail clearly');
assert.match((await noConfig.json()).error,/Service not configured/);
let rateCalls=0;
const env={GEMINI_API_KEY:'test-only',GEMINI_MODEL:'test-model',TAVILY_API_KEY:'test-only',
 RATE_LIMITER:{limit:async()=>{rateCalls++;return {success:true}}}};
for(const body of [{title:'',artist:'Artist'},{title:'Song',artist:''},{title:'x'.repeat(201),artist:'Artist'}]){
 const response=await fetchHandler(new Request('https://worker.test/',{
  method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)
 }),env);
 assert.equal(response.status,400,'invalid song identity is rejected');
 assert.match((await response.json()).error,/Invalid song/);
}
assert.equal(rateCalls,0,'invalid input must not consume the research rate limit');
console.log('R3 Worker HTTP contract: OPTIONS/CORS, method rejection, configuration guard, input validation and quota protection passed');
