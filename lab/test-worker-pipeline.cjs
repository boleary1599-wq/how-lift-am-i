const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync('ai-worker.js')).toString('base64'));
 const env={GEMINI_API_KEY:'mock',GEMINI_MODEL:'mock',TAVILY_API_KEY:'mock',RATE_LIMITER:{limit:async()=>({success:true})}};
 const target={title:'Eighties',artist:'Killing Joke'};
 const candidate={title:'Come as You Are',artist:'Nirvana',feature:'same riff',explanation:'Same guitar riff',musicalDimension:'instrumental-melody',targetPassage:'intro',candidatePassage:'intro'};
 const source={title:'Killing Joke and Nirvana musical comparison',url:'https://example.org/music',content:'Nirvana copied the riff from Killing Joke Eighties for Come as You Are.',score:1};
 const run=async(mode)=>{
 let searches=0,docs=0;
 global.fetch=async(url,opts)=>{
 const body=JSON.parse(opts.body);
 if(url.includes('tavily')){
 searches++;
 if(mode==='allfail'||(mode==='partial'&&searches===1))return new Response('{}',{status:503});
 return Response.json({results:[source]});
 }
 const input=JSON.parse(body.contents[0].parts[0].text);
 if(input.sources){
 docs++;
 if(mode==='retryfail'&&docs>1)return new Response('{}',{status:503});
 return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({lifts:[{...candidate,sourceIds:[input.sources[0].id]}],lineage:[]})}]}}]});
 }
 return Response.json({candidates:[{content:{parts:[{text:JSON.stringify({lifts:[candidate],lineage:[]})}]}}]});
 };
 const response=await worker.fetch(new Request('https://example.org',{method:'POST',body:JSON.stringify(target)}),env);
 assert.equal(response.status,200);
 return {data:await response.json(),searches,docs};
 };
 const good=await run('good');
 assert.equal(good.data.routeStatus.documentary,'fulfilled');
 assert.ok(good.data.sources.length);
 assert.ok(good.data.lifts.some(x=>x.sources.length));
 assert.ok(good.searches>6);
 const partial=await run('partial');
 assert.equal(partial.data.researchDiagnostics[0].failed,1);
 assert.equal(partial.data.routeStatus.documentary,'fulfilled');
 const failed=await run('allfail');
 assert.equal(failed.data.routeStatus.documentary,'rejected');
 assert.equal(failed.data.routeStatus.musical,'fulfilled');
 const retry=await run('retryfail');
 assert.ok(retry.docs>1);
 assert.ok(retry.data.lifts.some(x=>x.sources.some(s=>s.url===source.url)));
 console.log('R7 mocked Worker pipeline: 10 assertions passed');
})().catch(e=>{console.error(e);process.exitCode=1});
