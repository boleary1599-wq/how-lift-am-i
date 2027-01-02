(function(root){
'use strict';
// Original diagnostic tone sequences, not existing songs or recordings.
const pitches=[61,65,62,69,64,71,68,63];
const unrelated=[72,66,69,65,70,64,67,73];
const starts=[.2,.8,1.45,2.0,2.85,3.5,4.2,4.85];
function wave(variant='target'){
 const sr=16000,factor=variant==='positive'?1.2:1,notes=(variant==='negative'?unrelated:pitches).map(p=>p+(variant==='positive'?5:0));
 const count=Math.ceil(6*factor*sr),bytes=new Uint8Array(44+count*2),d=new DataView(bytes.buffer);
 const tag=(offset,s)=>{for(let i=0;i<s.length;i++)bytes[offset+i]=s.charCodeAt(i)};
 tag(0,'RIFF');d.setUint32(4,36+count*2,true);tag(8,'WAVE');tag(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,sr,true);d.setUint32(28,sr*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);tag(36,'data');d.setUint32(40,count*2,true);
 for(let n=0;n<notes.length;n++){
  const start=Math.round(starts[n]*factor*sr),length=Math.round(.38*factor*sr),hz=440*2**((notes[n]-69)/12);
  for(let i=0;i<length;i++){const env=Math.min(1,i/160,(length-i)/160);d.setInt16(44+2*(start+i),Math.round(12000*env*Math.sin(2*Math.PI*hz*i/sr)),true)}
 }
 return bytes;
}
if(typeof module!=='undefined')module.exports={wave};
if(!root.document)return;
const $=id=>document.getElementById(id);
function load(variant){
 const target='Controlled fixture — target',candidate='Controlled fixture — '+(variant==='positive'?'transposed / slower':'unrelated control');
 // Reset identity and inputs first. Input handlers already invalidate stale charts/reports.
 $('q').value='';$('artist').value='';$('q').dispatchEvent(new Event('input',{bubbles:true}));
 $('q').value=target;$('q').dispatchEvent(new Event('input',{bubbles:true}));
 $('merlin-candidate-name').value=candidate;$('merlin-candidate-name').dispatchEvent(new Event('input',{bubbles:true}));
 $('stem-auto').checked=true;$('stem-start-target').value='0';$('stem-start-candidate').value='0';
 for(const [side,kind] of [['target','target'],['candidate',variant]]){
  const input=document.querySelector('[data-merlin-audio="merlin-'+side+'-1"]');
  const dt=new DataTransfer();dt.items.add(new File([wave(kind)],'fixture-'+kind+'.wav',{type:'audio/wav'}));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));
 }
 $('synthetic-status').textContent='Controlled original tone WAVs loaded. Merl1n estimates MIDI from audio; Sp0ck compares; Datab%se displays measurements. No live documentary search or separation.';
}
for(const input of document.querySelectorAll('#q,#artist,#merlin-candidate-name,[data-merlin-audio],[data-merlin-midi]')){input.addEventListener('input',()=>$('synthetic-status').textContent='');input.addEventListener('change',()=>$('synthetic-status').textContent='')}
$('synthetic-pair').addEventListener('click',()=>load('positive'));
$('synthetic-negative').addEventListener('click',()=>load('negative'));
})(typeof window!=='undefined'?window:globalThis);
