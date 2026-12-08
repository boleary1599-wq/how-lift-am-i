// Conservative artist-name typo recovery. Never infer a musical lift from catalogue similarity.
(function(root){
 'use strict';
 const key=v=>String(v||'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/['’‘ʼ]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 function editDistance(a,b,limit=2){
  if(Math.abs(a.length-b.length)>limit)return limit+1;
  let prevprev=null,prev=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
   const curr=[i];
   for(let j=1;j<=b.length;j++){
    let d=Math.min(prev[j]+1,curr[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d=Math.min(d,prevprev[j-2]+1);
    curr[j]=d;
   }
   prevprev=prev;prev=curr;
  }
  return prev[b.length];
 }
 function artistNear(input,recorded){
  const a=key(input),b=key(recorded);
  if(!a||!b)return false;
  if(a===b)return true;
  const length=Math.min(a.length,b.length);
  if(length<6)return false;
  const limit=length<12?1:2;
  return editDistance(a,b,limit)<=limit;
 }
 function recover(rows,title,enteredArtist){
  const candidates=(Array.isArray(rows)?rows:[]).filter(r=>r&&key(r.title)===key(title)&&artistNear(enteredArtist,r.artist));
  const artists=new Set(candidates.map(r=>key(r.artist)));
  return artists.size===1?candidates:[];
 }
 const api={key,editDistance,artistNear,recover};
 root.HowLiftIdentity=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
