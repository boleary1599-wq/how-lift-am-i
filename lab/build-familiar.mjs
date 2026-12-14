import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const file=name=>new URL(name,import.meta.url);
const abc=readFileSync(file('familiar.abc'),'utf8');
const pieces=abc.trim().split(/\n\n/).map(block=>{
  const [x,t,c,s,m,l,k,body,...extra]=block.split('\n');
  assert(/^X:[1-9]\d*$/.test(x)&&/^T:.+/.test(t)&&/^C:.+/.test(c));
  assert(s.startsWith('S:https://trillian.mit.edu/~jc/music/book/EverydaySongBook/'+x.slice(2).padStart(3,'0')));
  assert(!extra.length&&m==='M:none'&&['L:1/8','L:1/16'].includes(l)&&k==='K:C'&&body.endsWith('|]'));
  const notes=[];
  let start=0;
  for(const token of body.slice(0,-2).split(/[ |]+/)){
    const [,symbol,n]=/^([A-G],?|[a-g]|z)([1-9]\d*)?$/.exec(token)??[];
    assert(symbol,'Unsupported ABC token '+token);
    const duration=Number(n||1)*(l==='L:1/16'?0.5:1);
    if(symbol!=='z'){
      const pitch=60+'C D EF G A B'.indexOf(symbol[0].toUpperCase())+
        (symbol.endsWith(',')?-12:symbol===symbol.toLowerCase()?12:0);
      assert(pitch>=48&&pitch<=83);
      notes.push({pitch,start,duration});
    }
    start+=duration;
  }
  assert(notes.length>=12);
  return {id:'song-'+x.slice(2),title:t.slice(2),composerCredit:c.slice(2),indexEntry:s.slice(2),notes};
});
assert.equal(pieces.length,20);
for(const key of ['id','title','indexEntry','notes'])
  assert.equal(new Set(pieces.map(p=>JSON.stringify(p[key]))).size,20);
const json=JSON.stringify({type:'familiar-excerpts',count:pieces.length,pieces})+'\n';
if(process.argv.includes('--check'))assert.equal(readFileSync(file('familiar.json'),'utf8'),json);
else writeFileSync(file('familiar.json'),json);
console.log(pieces.length,pieces.flatMap(p=>p.notes).length);
