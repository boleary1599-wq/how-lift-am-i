// Server-side Cloudflare Worker prototype. Set GEMINI_API_KEY and GEMINI_MODEL as secrets/config; never expose credentials.
const instruction="You are a musical similarity investigator. Given a song title and artist, propose up to three earlier named song comparisons and three distinct lineage examples. Prioritize vocal melody, instrumental melody, harmony, rhythm, structure, arrangement, production. Explain specific audible similarities and differences, distinguishing recollection from measured analysis. Never invent citations, timestamps, notes, admissions or measurements. Mark all unverified comparisons as hypotheses; sampling and interpolation are separate from lift scores. Return JSON with lifts and lineage arrays, each containing title, artist, explanation, confidence, and feature. Leave unsupported entries absent. Do not treat similarity as proof of copying.";
export default {async fetch(request,env){
const origin="https://boleary1599-wq.github.io";
const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Methods":"POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Content-Type":"application/json"};
const reply=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
if(request.method==="OPTIONS")return new Response(null,{status:204,headers});
if(request.method!=="POST")return reply({error:"POST required"},405);
if(!env.GEMINI_API_KEY||!env.GEMINI_MODEL||!env.RATE_LIMITER)return reply({error:"Service not configured"},503);
const limit=await env.RATE_LIMITER.limit({key:"global"});
if(!limit.success)return reply({error:"Research quota reached"},429);
try{const body=await request.json();const title=String(body.title||"").trim(),artist=String(body.artist||"").trim();if(!title||title.length>200||artist.length>200)return reply({error:"Invalid song"},400);
const r=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(env.GEMINI_MODEL)+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},body:JSON.stringify({systemInstruction:{parts:[{text:instruction}]},contents:[{parts:[{text:JSON.stringify({title,artist})}]}],generationConfig:{responseMimeType:"application/json",maxOutputTokens:4096}})});
if(!r.ok)return reply({error:"Model unavailable or quota reached"},r.status===429?429:502);
const d=await r.json();const result=JSON.parse(d.candidates[0].content.parts.map(p=>p.text||"").join(""));return reply({lifts:Array.isArray(result.lifts)?result.lifts.slice(0,3):[],lineage:Array.isArray(result.lineage)?result.lineage.slice(0,3):[]});
}catch(e){return reply({error:"Investigation failed"},502)}
}};
