(function(){
'use strict';
const $=id=>document.getElementById(id), W=window.LiftedWorkbench;
let merlin=null,report=null;
function download(name,data,type){const u=URL.createObjectURL(new Blob([data],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000)}
for(const p of ['m','a','b']){let url;$ (p+'-audio').addEventListener('change',()=>{const player=$(p+'-player'),f=$(p+'-audio').files[0];player.pause();if(url)URL.revokeObjectURL(url);player.removeAttribute('src');player.hidden=!f;if(f){url=URL.createObjectURL(f);player.src=url}})}
async function estimate(file){
 if(!file||file.size>100*1024*1024)throw Error('Choose a local audio file no larger than 100 MB');
 const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)throw Error('Audio decoding unavailable in this browser');
 const ctx=new Ctx();
 try{const buf=await HowLiftAudio.decodeLocalAudio(file,ctx),{samples,mode}=HowLiftAudio.getAnalysisSamples(buf,W.MAX_SECONDS),hop=256*Math.max(1,Math.round(buf.sampleRate/8000))/buf.sampleRate,frames=HowLiftPitch.extractPitch(samples,buf.sampleRate),events=W.framesToEvents(frames,hop);if(!events.length)throw Error('No stable pitched notes estimated. Choose a clean pitched stem.');return {events,mode,seconds:Math.min(buf.duration,W.MAX_SECONDS)}}finally{await ctx.close()}
}
function clearM(){merlin=null;$('m-midi').disabled=$('m-json').disabled=true;$('m-results').textContent='No data yet.'}
function clearS(){report=null;$('s-export').disabled=true;$('s-results').textContent='No comparison yet.';$('s-summary').textContent=''}
let mRun=0,sRun=0;
for(const id of ['m-audio','m-stem'])$(id).addEventListener('change',()=>{mRun++;clearM();$('m-status').textContent='Input changed. Run again.';$('m-run').disabled=false});
for(const id of ['a-name','b-name','a-midi','b-midi','a-audio','b-audio','s-n'])$(id).addEventListener('input',()=>{sRun++;clearS();$('s-status').textContent='Input changed. Run again.';$('s-run').disabled=false});
$('m-run').addEventListener('click',async()=>{
 const run=++mRun;clearM();$('m-run').disabled=true;$('m-status').textContent='Decoding locally…';
 try{const r=await estimate($('m-audio').files[0]);if(run!==mRun)return;merlin={schema:'lifted-merlin-notes-v1',stem:$('m-stem').value,scope:'experimental dominant-pitch',...r};$('m-status').textContent=r.events.length+' inferred note event(s), '+r.seconds.toFixed(2)+' seconds examined. Audition before using.';$('m-results').textContent=JSON.stringify(merlin,null,2);$('m-midi').disabled=$('m-json').disabled=false}
 catch(e){if(run===mRun)$('m-status').textContent=e.message}
 finally{if(run===mRun)$('m-run').disabled=false}
});
$('m-midi').addEventListener('click',()=>{if(merlin)download('merlin-estimated.mid',W.encodeMidi(merlin.events),'audio/midi')});
$('m-json').addEventListener('click',()=>{if(merlin)download('merlin-note-events.json',JSON.stringify(merlin,null,2),'application/json')});
async function input(p){const f=$(p+'-midi').files[0];if(f){if(f.size>1024*1024)throw Error('MIDI exceeds 1 MB');return {kind:'midi',events:W.parseMidi(await f.arrayBuffer())}}return {kind:'audio',...(await estimate($(p+'-audio').files[0]))}}
$('s-run').addEventListener('click',async()=>{
 const run=++sRun;clearS();$('s-run').disabled=true;$('s-status').textContent='Examining local passages…';
 try{const target=$('a-name').value.trim(),candidate=$('b-name').value.trim();if(!target||!candidate)throw Error('Name both recordings first.');
 const a=await input('a'),b=await input('b');if(run!==sRun)return;
 const result=W.compare(a.events,b.events,Number($('s-n').value));
 report=W.validateReport({schema:'lifted-spock-pattern-v1',target,candidate,inputA:a.kind,inputB:b.kind,result});
 $('s-summary').textContent=W.summary(report);$('s-results').textContent=JSON.stringify(report,null,2);$('s-status').textContent='Exploratory strongest window found. Review the audio and report; no calibrated verdict.';$('s-export').disabled=false
 }catch(e){if(run===sRun)$('s-status').textContent=e.message}finally{if(run===sRun)$('s-run').disabled=false}
});
$('s-export').addEventListener('click',()=>{if(report)download('spock-pattern-report.json',JSON.stringify(report,null,2),'application/json')});
})();
