/*
 * HOW LIFT AM I? — locally generated, self-contained investigation record.
 * No OAuth keys, browser storage, external upload or paid service.
 */
(function(root){
 "use strict";
 const clean=x=>String(x||"").replace(/[\u0000-\u001f\u007f]/g," ").trim();
 const collectLinks=panel=>[...panel.querySelectorAll("a[href]")].filter(a=>/^https?:$/.test(new URL(a.href).protocol)).map(a=>({label:clean(a.textContent),url:a.href}));
 const serialize=(recording,panel,when=new Date())=>{
  if(!recording||!panel)throw Error("No investigation available");
  const get=id=>clean(panel.querySelector("#"+id)?.textContent);
  const sections=[...panel.querySelectorAll("section")].map(node=>({
   heading:clean(node.querySelector("h3,h2")?.textContent),
   comparisons:[...node.querySelectorAll("article.candidate")].map(card=>({
    title:clean(card.querySelector("h2")?.textContent),
    artist:clean(card.querySelector(".candidate-artist")?.textContent),
    classification:clean(card.querySelector(".source-tag")?.textContent),
    explanation:clean(card.querySelector(".candidate-detail")?.textContent),
    evidence:[...card.querySelectorAll(".evidence-links a[href]")].map(a=>({title:clean(a.textContent),url:a.href})),
    excerptSummaries:[...card.querySelectorAll(".evidence-links .note")].map(x=>clean(x.textContent))
   }))
  })).filter(s=>s.heading||s.comparisons.length);
  return {schema:"how-lift-am-i.investigation.v1",savedAt:when.toISOString(),song:{title:clean(recording.title),artist:clean(recording.artist)},documentaryFinding:get("documentaryFinding"),documentaryExplanation:get("documentaryExplanation"),musicalRating:"UNRATED — no calibrated recording-to-recording measurement",comparisons:sections,links:collectLinks(panel),note:"Documentary assertions are attributed claims, not independent audio proof. Sampling and interpolation are separate from G–5."};
 };
 const escapeHtml=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
 const asHtml=record=>{
  const p=record,link=x=>'<a href="'+escapeHtml(x.url)+'">'+escapeHtml(x.label||x.title||x.url)+'</a>';
  const entry=e=>'<article><h3>'+escapeHtml(e.title)+' — '+escapeHtml(e.artist)+'</h3><p><strong>'+escapeHtml(e.classification)+'</strong></p><p>'+escapeHtml(e.explanation)+'</p>'+ (e.evidence.length?'<ul>'+e.evidence.map(x=>'<li>'+link(x)+'</li>').join('')+'</ul>':'')+(e.excerptSummaries.length?e.excerptSummaries.map(x=>'<blockquote>'+escapeHtml(x)+'</blockquote>').join(''):'')+'</article>';
  const body='<h1>'+escapeHtml(p.song.title)+' — '+escapeHtml(p.song.artist)+'</h1><p>Saved: '+escapeHtml(p.savedAt)+'</p><h2>'+escapeHtml(p.documentaryFinding)+'</h2><p>'+escapeHtml(p.documentaryExplanation)+'</p><p>G–5: '+escapeHtml(p.musicalRating)+'</p>'+p.comparisons.map(s=>'<h2>'+escapeHtml(s.heading)+'</h2>'+s.comparisons.map(entry).join('')).join('')+'<h2>Source and listening links</h2><ul>'+p.links.map(x=>'<li>'+link(x)+'</li>').join('')+'</ul><p>'+escapeHtml(p.note)+'</p>';
  return '<!doctype html><html lang="en"><meta charset="utf-8"><title>'+escapeHtml(p.song.title)+' — HOW LIFT AM I?</title><style>body{max-width:850px;margin:40px auto;padding:0 24px;font:17px/1.5 Georgia,serif;color:#242034}h1,h2,h3{line-height:1.2}article{padding:14px 0;border-bottom:1px solid #aaa}a{overflow-wrap:anywhere}blockquote{border-left:3px solid #aaa;padding-left:14px}</style>'+body+'</html>';
 };
 const safeName=s=>clean(s).replace(/[^\p{L}\p{N} ._-]/gu,"").replace(/\s+/g,"-").slice(0,75)||"untitled";
 const download=(recording,panel)=>{
  const record=serialize(recording,panel);
  const html=asHtml(record);
  const url=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="HOW-LIFT-"+safeName(record.song.artist)+"-"+safeName(record.song.title)+"-"+record.savedAt.slice(0,10)+".html";a.hidden=true;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  return record;
 };
 const api={serialize,asHtml,download};
 root.HowLiftArchive=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
