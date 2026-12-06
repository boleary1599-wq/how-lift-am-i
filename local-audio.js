(function(root){
 async function decodeLocalAudio(file,context){
  if(!file||typeof file.arrayBuffer!=="function")throw Error("Choose an audio file");
  if(file.size>100*1024*1024)throw Error("Audio exceeds 100 MB limit");
  const buffer=await context.decodeAudioData(await file.arrayBuffer());
  if(!Number.isFinite(buffer.duration)||buffer.duration<=0||buffer.duration>900)throw Error("Audio must be between 0 and 15 minutes");
  return buffer;
 }
 root.HowLiftAudio={decodeLocalAudio};
 if(typeof module!=="undefined")module.exports={decodeLocalAudio};
})(typeof window!=="undefined"?window:globalThis);
