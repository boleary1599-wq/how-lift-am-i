(function(root){
 async function decodeLocalAudio(file,context){
  if(!file||typeof file.arrayBuffer!=="function")throw Error("Choose an audio file");
  if(file.size>100*1024*1024)throw Error("Audio exceeds 100 MB limit");
  const buffer=await context.decodeAudioData(await file.arrayBuffer());
  if(!Number.isFinite(buffer.duration)||buffer.duration<=0||buffer.duration>900)throw Error("Audio must be between 0 and 15 minutes");
  return buffer;
 }
 function getAnalysisSamples(buffer,maxSeconds=15,startSeconds=0){
  if(!buffer||!Number.isInteger(buffer.numberOfChannels)||buffer.numberOfChannels<1||!Number.isFinite(buffer.sampleRate)||!Number.isInteger(buffer.length))throw Error("Invalid decoded audio buffer");
  if(!Number.isFinite(maxSeconds)||maxSeconds<=0)throw Error("Analysis duration must be positive");
  if(!Number.isFinite(startSeconds)||startSeconds<0)throw Error('Invalid passage start');
  const start=Math.floor(startSeconds*buffer.sampleRate);
  const length=Math.min(buffer.length-start,Math.floor(maxSeconds*buffer.sampleRate));
  if(length<1)throw Error("No audio samples available");
  const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i).subarray(start,start+length));
  const rms=x=>Math.sqrt(x.reduce((sum,v)=>sum+v*v,0)/x.length);
  const channelRms=channels.map(rms);
  const mixed=new Float32Array(length);
  for(const channel of channels)for(let i=0;i<length;i++)mixed[i]+=channel[i]/channels.length;
  const mixedRms=rms(mixed),strongest=Math.max(...channelRms);
  if(strongest>0&&mixedRms<strongest*.25){
   const index=channelRms.indexOf(strongest);
   return {samples:Float32Array.from(channels[index]),mode:'strongest-channel-fallback',channels:buffer.numberOfChannels,channelRms,mixedRms};
  }
  return {samples:mixed,mode:buffer.numberOfChannels===1?'mono':'stereo-average',channels:buffer.numberOfChannels,channelRms,mixedRms};
 }
 root.HowLiftAudio={decodeLocalAudio,getAnalysisSamples};
 if(typeof module!=="undefined")module.exports={decodeLocalAudio,getAnalysisSamples};
})(typeof window!=="undefined"?window:globalThis);
