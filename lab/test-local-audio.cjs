const assert=require('node:assert/strict');
const {decodeLocalAudio}=require('../local-audio.js');
(async()=>{
 const ctx={decodeAudioData:async()=>({duration:30,sampleRate:44100,numberOfChannels:2})};
 const file={size:100,arrayBuffer:async()=>new ArrayBuffer(100)};
 assert.equal((await decodeLocalAudio(file,ctx)).duration,30);
 await assert.rejects(()=>decodeLocalAudio(null,ctx));
 await assert.rejects(()=>decodeLocalAudio({...file,size:101*1024*1024},ctx));
 await assert.rejects(()=>decodeLocalAudio(file,{decodeAudioData:async()=>({duration:901})}));
 console.log('4 local audio intake controls passed');
})().catch(e=>{console.error(e);process.exitCode=1});
