// Conservative artist-name typo recovery. Never infer a musical lift from catalogue similarity.
(function(root){
 'use strict';
 const key=v=>String(v||'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/['’‘ʼ]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const artistKey=v=>{const name=key(v).replace(/\b([a-z])\s+(\d)/g,'$1$2');return name==='the the'?name:name.replace(/^the (?=\S)/,'');};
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
  const a=artistKey(input),b=artistKey(recorded);
  if(!a||!b)return false;
  if(a===b)return true;
  const length=Math.min(a.length,b.length);
  if(length<6)return false;
  const limit=length<12?1:2;
  return editDistance(a,b,limit)<=limit;
 }
 function recover(rows,title,enteredArtist){
  const candidates=(Array.isArray(rows)?rows:[]).filter(r=>r&&(key(r.title)===key(title)||(Math.min(key(r.title).length,key(title).length)>=6&&editDistance(key(r.title),key(title),1)<=1))&&artistNear(enteredArtist,r.artist));
  const artists=new Set(candidates.map(r=>artistKey(r.artist)));
  return artists.size===1?candidates:[];
 }
 function titleAnchors(title){
  const omitted=new Set(['the','and','with','from','this','that','your','have','love','song','part','version','remix','live','feat','featuring']);
  return [...new Set(key(title).split(' ').filter(t=>t.length>=4&&!omitted.has(t)))].sort((a,b)=>b.length-a.length).slice(0,2);
 }
 function titleSuggestion(input,catalogueTitle){
  const anchors=titleAnchors(input);
  const words=new Set(key(catalogueTitle).split(' '));
  return anchors.length>0&&anchors.some(word=>words.has(word))&&key(input)!==key(catalogueTitle);
 }
 // Alternative artist choices are suggestions, never automatic recording corrections.
 // Compact matching permits Freebird / Free Bird without accepting other songs.
 function titleOnlyAlternatives(rows,title,enteredArtist){
  const wanted=key(title).replace(/\s+/g,'');
  if(wanted.length<5||!enteredArtist)return [];
  const seen=new Set(),matches=[];
  for(const row of Array.isArray(rows)?rows:[]){
   if(!row||!row.title||!row.artist||key(row.title).replace(/\s+/g,'')!==wanted)continue;
   if(artistNear(enteredArtist,row.artist))continue;
   if(/\b(karaoke|tribute|cover version|workout|fitness|sped up|slowed down)\b/i.test([row.title,row.artist,row.album||''].join(' ')))continue;
   const artist=artistKey(row.artist);
   if(seen.has(artist))continue;
   seen.add(artist);matches.push(row);
   if(matches.length===8)break;
  }
  return matches;
 }
 const api={key,artistKey,editDistance,artistNear,recover,titleAnchors,titleSuggestion,titleOnlyAlternatives};
 root.HowLiftIdentity=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
