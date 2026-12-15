import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {detect} from './engine.mjs';
const [audio,reference]=process.argv.slice(2);
const pcm=execFileSync('ffmpeg',['-v','error','-i',audio,'-ar','16000','-ac','1','-f','s16le','-']);
const ref=readFileSync(reference,'utf8').trim().split(/\r?\n/).map(x=>x.split(',').map(Number)).filter(x=>x.length>=2&&Number.isFinite(x[0])&&Number.isFinite(x[1]));
const N=1920,hop=960,frames=[];
for(let start=0;start+N<=pcm.length/2;start+=hop){
 const samples=new Float64Array(N);
 for(let i=0;i<N;i++)samples[i]=pcm.readInt16LE((start+i)*2)/32768;
 const found=detect(samples),t=(start+N/2)/16000;
 let lo=0,hi=ref.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(ref[mid][0]<t)lo=mid+1;else hi=mid;}
 const candidates=[ref[Math.max(0,lo-1)],ref[lo]].filter(Boolean).sort((a,b)=>Math.abs(a[0]-t)-Math.abs(b[0]-t));
 const expected=candidates.length&&Math.abs(candidates[0][0]-t)<=.025?candidates[0][1]:0;
 const notes=found?.notes??[];
 const hit=expected>0&&notes.some(n=>Math.abs(1200*Math.log2((440*2**((n-69)/12))/expected))<=50);
 frames.push({t,expected,notes,hit});
}
const voiced=frames.filter(x=>x.expected>0),unvoiced=frames.filter(x=>x.expected===0);
const out={frames:frames.length,voicedFrames:voiced.length,unvoicedFrames:unvoiced.length,melodyHitRate:voiced.length?voiced.filter(x=>x.hit).length/voiced.length:null,unvoicedCandidateRate:unvoiced.length?unvoiced.filter(x=>x.notes.length>0).length/unvoiced.length:null,exampleMisses:voiced.filter(x=>!x.hit).slice(0,12)};
console.log(JSON.stringify(out));
