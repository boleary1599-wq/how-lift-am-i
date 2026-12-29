(function(root){
 "use strict";
 const norm=value=>String(value||"").normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
 const containsPhrase=(haystack,phrase)=>Boolean(norm(phrase))&&(" "+norm(haystack)+" ").includes(" "+norm(phrase)+" ");

 // 030A: Handle source-attested subtitles and parenthetical alternate titles.
 // Do not infer an alias merely from genre, artist or a different nearby song.
 const titleForms=title=>{
  const raw=String(title||"").trim(),forms=[raw];
  const base=raw.replace(/\s*\([^)]{3,65}\)/g,"").trim();
  if(base&&base!==raw)forms.push(base);
  for(const m of raw.matchAll(/\(([^)]{3,65})\)/g))forms.push(m[1].trim());
  // Published sources sometimes omit a title's initial article or pronoun.
  // Accept only when the remaining title is at least three words.
  if(/^(?:i|the|a|an)\s+/i.test(raw)&&raw.trim().split(/\s+/).length>=4)forms.push(raw.replace(/^(?:i|the|a|an)\s+/i,""));
  const parts=raw.split(/\s+[–—-]\s+/).map(x=>x.trim());
  if(parts.length===2)forms.push(...parts);
  return [...new Set(forms.map(norm).filter(x=>x.length>=4||x===norm(raw)))];
 };
 const sourceTitleForms=(src,title)=>{
  const out=new Set(titleForms(title)),raw=String(title||"").trim();
  if(norm(title)===norm(src?.targetTitle)&&Array.isArray(src?.targetTitleAliases))for(const alias of src.targetTitleAliases){const n=norm(alias);if(n.length>=4)out.add(n);}
  if(raw.length<4)return [...out];
  const corpus=String(src?.title||"")+" "+String(src?.content||src?.snippet||"");
  const escaped=Array.from(raw,ch=>"\\^$.*+?()[]{}|".includes(ch)?"\\"+ch:ch).join("");
  const bracket=new RegExp("(?:^|[^\\p{L}\\p{N}])"+escaped+"\\s*\\(([^()]{4,65})\\)","giu");
  const dash=new RegExp("(?:^|[^\\p{L}\\p{N}])"+escaped+"\\s+[–—-]\\s+([^\\n.;:,()]{4,65})","giu");
  for(const re of [bracket,dash])for(const m of corpus.matchAll(re)){
   const phrase=String(m[1]).split(/\s+(?:by|from|feat\.?|featuring|was|is)\s+/i)[0].replace(/['"“”‘’].*$/,"").trim();
   if(phrase.split(/\s+/).length<=6&&phrase.length>=4&&!/\b(?:remaster|live at|acoustic version|radio edit|music video|official|lyric video|edition)\b/i.test(phrase))for(const form of titleForms(phrase))out.add(form);
  }
  return [...out];
 };
 const artistMention=(text,artist)=>containsPhrase(text,artist)||(/^the\s+/i.test(artist)&&norm(artist.replace(/^the\s+/i,'')).length>=4&&containsPhrase(text,artist.replace(/^the\s+/i,'')));
 const titleMention=(text,title,source)=>{
  const context=" "+norm(text)+" ";
  return sourceTitleForms(source,title).some(form=>context.includes(" "+form+" "));
 };

 const musicalPriority=x=>{const order=['vocal-melody','instrumental-melody','vocal-delivery','harmony','instrumentation','rhythm','production'];const i=order.indexOf(x.musicalDimension);return i<0?order.length:i;};
 const key=x=>norm(x.title)+"|"+norm(x.artist);
 const genericPageTitle=/^(home|homepage|search|search results|lyrics|song lyrics|untitled|page not found|404)$/i;
 function sourceQuality(src){
  if(!src||typeof src.title!=="string"||genericPageTitle.test(src.title.trim()))return "INSUFFICIENT_METADATA";
  let u;try{u=new URL(src.url)}catch{return "INVALID_URL"}
  if(u.protocol!=="https:"||u.username||u.password)return "UNSAFE_URL";
  // A short encyclopedia song title (e.g. a one-word article) is legitimate
  // when the result has a specific article locator and substantial text.
  if(src.title.trim().length<8&&!(src.title.trim().length>=3&&u.hostname==="en.wikipedia.org"&&(u.searchParams.has("curid")||u.pathname.startsWith("/wiki/"))&&String(src.content||src.snippet||"").length>=45))return "INSUFFICIENT_METADATA";
  return "PUBLIC_SOURCE_UNVERIFIED";
 }
 const hostKey=url=>{const h=new URL(url).hostname.toLowerCase().replace(/^www\\./,"");const parts=h.split(".");const twoLevel=new Set(["co.uk","org.uk","ac.uk","gov.uk","com.au","net.au","org.au","co.jp","co.nz","com.br","com.cn","com.sg"]);const suffix=parts.slice(-2).join(".");return parts.length>2&&twoLevel.has(suffix)?parts.slice(-3).join("."):parts.length>2?parts.slice(-2).join("."):h;};
 const contextualDomains=/(^|\.)(genius\.com|azlyrics\.com|musixmatch\.com|lyrics\.com|songlyrics\.com|reddit\.com|quora\.com)$/i;
 const relation=/\b(sounds? like|rip(?:s|ped)?(?: off)?|stole|stolen|steals|cop(?:y|ied|ies)|borrow(?:ed|s)?|lift(?:ed|s)?|resembl(?:es|ance)?|similar(?:ity)?|compar(?:e|es|ed|ison)|influenc(?:e|ed|es)?|inspir(?:e|ed|es)?|structur(?:e|al)|riff|interpolat(?:ed|ion)|sampl(?:e|ed|es|ing)|had a lot to do with|had much to do with|owes? (?:a lot|much|something) to|shaped by|informed by)\b/i;
 const comparativeLink=/\b(?:sounds? like|similar to|similarity to|adapt(?:ed|s)? (?:the |its )?(?:riff|melody|rhythm|bassline)(?: and (?:riff|melody|rhythm|bassline))? from|resembl(?:es|ed)?|copies|copied|borrow(?:s|ed)? from|lift(?:s|ed)? from|based on|influenc(?:ed|es)? by|inspir(?:ed|es)? by|shares? (?:the |a )?(?:same )?(?:riff|melody|bassline|structure|chord|rhythm)|same (?:riff|melody|bassline|structure|chord|rhythm)|identical (?:riff|melody|bassline|structure|chord|rhythm)|had a lot to do with|had much to do with|owes? (?:a lot|much|something) to|shaped by|informed by)\b/i;
 const contextualMention=/\b(?:b-side|a-side|double a-side|follow(?:ed|ing)? single|previous single|next single|released before|released after|track listing|on the album|featured alongside|recorded alongside)\b/i;
 const negation=/\b(not|never|denied|no evidence|unrelated|coincidence|alleged|allegedly|rumou?r|might|could|may)\b/i;
function explicitResemblanceAfterDispute(s){
 const parts=String(s).split(/\b(?:but|however|yet|although)\b/i);
 if(parts.length!==2)return false;
 const [dispute,affirmation]=parts;
 return /\b(?:denied|denies|disputed|disputes)\b/i.test(dispute)&&/\b(?:copying|borrowing|plagiarism|theft)\b/i.test(dispute)&&!/\b(?:not|never|no|denied|denies|might|could|may|alleged|unrelated|coincidence)\b/i.test(affirmation)&&/\b(?:same|identical|similar)\s+(?:guitar\s+)?(?:riff|melody|bassline|rhythm|chord progression)\b/i.test(affirmation);
}
 // An interview may identify a particular recording by explicitly naming
 // its album and song, while omitting the recording artist from the excerpt.
 // Accept context only when an independent public source explicitly identifies
 // that exact album as an album by the catalogue artist.
 const albumNorm=s=>norm(String(s||"").replace(/&/g," and "));
 function albumAnchor(src,candidate){
  const album=String(candidate?.album||"").trim();
  const base=album.split(/:\s*(?=[^:]*\b(?:deluxe|expanded|remaster(?:ed)?|anniversary|edition|redux|reduxe|luxe)\b)/i)[0].trim();
  if(!base||albumNorm(base).length<4)return null;
  const body=String(src?.content||src?.snippet||"");
  for(const m of body.matchAll(/\b(?:song|track)\s+(?:on|from)\s+(?:the album\s+)?([^"'“”‘’\n.;:]{2,100}?)\s+(?:called|titled)\s+["“‘']([^"”’'\n]{2,100})["”’']/gi)){
   if(albumNorm(m[1])===albumNorm(base)&&norm(m[2])===norm(candidate.title))return m[1].trim();
  }
  return null;
 }
 function contextSourceAllowed(src){
  if(sourceQuality(src)!=="PUBLIC_SOURCE_UNVERIFIED")return false;
  try{const h=new URL(src.url).hostname.toLowerCase();
   return !contextualDomains.test(h)&&!/(^|\.)(tvtropes\.org|facebook\.com|x\.com|twitter\.com|youtube\.com|everything2\.com)$/i.test(h)&&!/(?:^|\.)(?:localhost|local|internal)$/.test(h)&&!/[0-9]:|^\d{1,3}(?:\.\d{1,3}){3}$|^\[/.test(h)&&!/\b(?:lyrics|forum|fan wiki|discussion board)\b/i.test(src.title);
  }catch{return false}
 }
 function recordingContext(src,candidate,otherSources){
  if(!contextSourceAllowed(src))return null;
  const album=albumAnchor(src,candidate);if(!album)return null;
  const al=albumNorm(album),art=albumNorm(candidate.artist);
  if(!art)return null;
  for(const s of otherSources||[]){
   if(!contextSourceAllowed(s)||hostKey(src.url)===hostKey(s.url))continue;
   const body=String(s.content||s.snippet||"");
   for(const sentence of body.split(/\n+|\.\s+/)){
    if(negation.test(sentence))continue;
    const n=albumNorm(sentence);
    const esc=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,"\\$&");
    // Require the named album itself to be the grammatical subject, not a
    // nearby title in a list, review, comparison or another artist's credit.
    const re=new RegExp("^"+esc(al)+" (?:is|was) (?:a |an |the )?(?:(?:studio|debut|live|first|second|third|fourth|fifth|sixth|full length|original) ){0,5}album by (?:the )?(?:(?:american|english|british|canadian|australian|irish|scottish|indie|alternative|rock|pop|punk|music|musical|band|group|artist|singer|songwriter) ){0,8}"+esc(art)+"(?: |$)","i");
    const match=re.exec(n);
    if(match&&!/^(?:and|with|featuring|or|versus|vs)\b/.test(n.slice(match[0].length).trim()))
     return {album,artist:candidate.artist,url:s.url,title:s.title};
   }
  }
  return null;
 }
 function confirmedExcerpt(src,target,candidate,diagnostic,contextSources=[]){
  const reject=reason=>{if(typeof diagnostic==='function')diagnostic(reason);return null;};
  if(sourceQuality(src)!=="PUBLIC_SOURCE_UNVERIFIED")return reject(sourceQuality(src));
  let url;try{url=new URL(src.url)}catch{return null}
  const host=url.hostname.toLowerCase().replace(/^\[|\]$/g,"");
  const privateHost=host==="localhost"||host.endsWith(".localhost")||host.endsWith(".local")||host.endsWith(".internal")||host==="::1"||host.includes(":")||/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host);
  if(url.protocol!=="https:"||url.username||url.password||privateHost||contextualDomains.test(host))return reject("SOURCE_EXCLUDED");
  const all=[src.title,src.content,src.snippet].filter(Boolean).join(" ");
  const missing=[];
  if(!artistMention(all,target.artist))missing.push("TARGET_ARTIST_MISSING");
  const requiresContext=!artistMention(all,candidate.artist);
  if(requiresContext&&!recordingContext(src,candidate,contextSources))missing.push("CANDIDATE_ARTIST_MISSING");
  if(!titleMention(all,target.title,src))missing.push("TARGET_TITLE_MISSING");
  if(!titleMention(all,candidate.title,src))missing.push("CANDIDATE_TITLE_MISSING");
  if(missing.length)return reject(missing.join(","));
  const body=String(src.content||src.snippet||"");
  // A named song article may refer to its subject as "the track" in a sample statement.
  const candidateArticle=norm(src.title).startsWith(norm(candidate.title)+" ")&&containsPhrase(src.title,candidate.artist);
  const sentences=body.split(/\.\s+|\n+/);
  for(let i=0;i<sentences.length;i++){
   const sentence=sentences[i],nearby=sentence+" "+(sentences[i+1]||"");
   const n=norm(sentence);
   if(requiresContext&&!albumAnchor({...src,content:sentence},candidate))continue;
   const articlePronoun=candidateArticle&&/^(?:the|this|that) (?:track|song|recording)\b/i.test(sentence.trim())&&/\bsampl(?:e|ed|es|ing)\b/i.test(sentence);
   // An explicitly named musical feature in a song-specific article can refer to
   // that article's subject without repeating its title in the sentence.
   // This is only source-attributed context, never a measured match.
   const articleFeature=candidateArticle&&titleMention(sentence,target.title,src)&&containsPhrase(sentence,target.artist)&&/\b(?:the|its|this song'?s)\s+(?:opening\s+|main\s+)?(?:riff|melody|bassline|rhythm|chord progression)\b/i.test(sentence)&&/\b(?:inspired by|borrowed from|based on|similar to|sounds like|resembles)\b/i.test(sentence);

   if(!titleMention(n,target.title,src)||!(titleMention(n,candidate.title,src)||articlePronoun||articleFeature)||!relation.test(sentence)||(negation.test(sentence)&&!explicitResemblanceAfterDispute(sentence)))continue;
   // The two recordings may share a title. Require BOTH artist names in
   // the comparative sentence, not merely somewhere on the same page.
   if(norm(target.title)===norm(candidate.title)&&(!containsPhrase(n,target.artist)||!containsPhrase(n,candidate.artist)))continue;
   // A discography or B-side sentence is not a musical comparison simply
   // because it also happens to mention a third song's riff.
   if(contextualMention.test(sentence))continue;
   if(/\b(?:playlist|tracklist|track list|chart position|chart positions|cover art|album cover|music video|song title|same title|release date|record label)\b/i.test(sentence))continue;
   const directBorrowing=/\b(?:rip(?:s|ped)?(?: off)?|borrow(?:s|ed)?|stole|stolen|steals|cop(?:ies|ied)|lift(?:s|ed)?|sampl(?:e|es|ed|ing)|interpolat(?:es|ed))\b/i;
   // A source that explicitly says a later recording USED ITS named musical material
   // counts as a reported reuse, without being labelled a sample or a measured lift.
   const materialReuse=/\b(?:us(?:e|ed|es|ing)|reus(?:e|ed|es|ing)|built around|draws? on)\b.{0,65}\b(?:its|the|their|original)\b.{0,30}\b(?:riffs?|melod(?:y|ies)|basslines?|chord progression|musical hook)\b/i;
   if(!comparativeLink.test(sentence)&&!directBorrowing.test(sentence)&&!materialReuse.test(sentence))continue;
   const influence=/\b(?:had a lot to do with|had much to do with|owes? (?:a lot|much|something) to|shaped by|informed by)\b/i.test(sentence);
   // Broad influence statements count as musical evidence only when the source
   // identifies a concrete musical feature in the same or adjoining sentence.
   if(influence&&!/\b(?:time signatures?|metres?|meters?|rhythm|rhythmic|chords?|melody|melodic|riff|bassline|harmon(?:y|ic)|structure|syncopation)\b/i.test(nearby))continue;
   return influence?nearby:sentence;
  }
  return reject("NO_QUALIFYING_COMPARISON_SENTENCE");
 }
 // Source-supported specificity is not the same as the model's claimed feature.
 // A bass-line article cannot be evidence of a vocal-melody match.
 function sourceMusicalDimension(excerpt){
  const text=String(excerpt||"");
  if(/\b(?:vocal|sung|singing|sung hook)\s+(?:line|melody|melodic|hook|phrase)|\bmelody of the vocals\b/i.test(text))return "vocal-melody";
  if(/\b(?:bass\s?line|bass riff|bass figure|guitar riff|guitar figure|instrumental melody|instrumental riff|keyboard riff|piano riff|melodic riff|opening riff|main riff|same riff|riff)\b/i.test(text))return "instrumental-melody";
  if(/\b(?:vocal delivery|vocal phrasing|singing style|spoken vocal|sung phrasing)\b/i.test(text))return "vocal-delivery";
  if(/\b(?:chord progression|chords|harmony|harmonic progression)\b/i.test(text))return "harmony";
  if(/\b(?:rhythm|rhythmic pattern|drum beat|drum pattern|groove|beat|time signatures?|metres?|meters?|syncopation)\b/i.test(text))return "rhythm";
  if(/\b(?:instrumentation|arrangement|orchestration|synth texture)\b/i.test(text))return "instrumentation";
  if(/\b(?:production|mixing|reverb|compression)\b/i.test(text))return "production";
  if(/\b(?:song structure|musical structure|same structure|structural borrowing|structure of|structural similarity)\b/i.test(text))return "structure";
  if(/\b(?:melody|melodic phrase|melodic contour)\b/i.test(text))return "melody-unspecified";
  return "unknown";
 }
 function evidenceSpecificity(sources,target,item){
  return Math.max(0,...sources.map(src=>{
   const excerpt=confirmedExcerpt(src,target,item)||"";
   if(!excerpt)return 0;
   const stated=sourceMusicalDimension(excerpt),claimed=String(item.musicalDimension||"");
   // An unsupported or contradictory dimension must not receive a melody-first boost.
   if(stated==="structure"||stated==="melody-unspecified")return 1;
   if(claimed&&claimed!=="unknown"&&stated!=="unknown"&&claimed!==stated)return 0;
   return stated==="unknown"?(/\b(?:structure|structural|melody|melodic)\b/i.test(excerpt)?1:0):2;
  }));
 }
 function supportedMusicalPriority(entry,target){
  if(!entry.documented)return musicalPriority(entry.item);
  const supported=entry.sources.map(src=>sourceMusicalDimension(confirmedExcerpt(src,target,entry.item)||"")).filter(x=>x!=="unknown");
  if(supported.length)return Math.min(...supported.map(x=>musicalPriority({musicalDimension:x})));
  // Do not give a source-backed candidate melody priority merely because the model said melody.
  return musicalPriority({});
 }
 function excerptQuality(src,target,item){
  const excerpt=confirmedExcerpt(src,target,item)||"";
  if(!excerpt)return -1;
  let score=0;
  if(/\[\.\.\.\]|\[…\]|\[inaudible\]|\[music\]|(?:^|\s)#\s/.test(excerpt))score-=2;
  if(/\b(?:riff|melody|bassline|chord progression|structure|rhythm)\b/i.test(excerpt))score++;
  if(src.provenance==="editorially-verified-paraphrase"||src.provenance==="editorially-checked-excerpt")score++;
  return score;
 }
 function hypothesisRejectionReasons(item){
    const feature=String(item.feature||"")+" "+item.explanation;
    const specific=/\b(?:ascending|descending|rising|falling)\s+(?:(?:major|minor|perfect|chromatic|stepwise|semitone|whole[- ]tone)\s+)?(?:third|fourth|fifth|sixth|seventh|octave|interval|contour)|\b(?:repeated|matching|identical|same)\s+(?:four[- ]note|five[- ]note|six[- ]note|melodic|pitch|interval|bassline|riff)\s+(?:pattern|figure|sequence|contour|phrase)|\b(?:syncopated|dotted|triplet)\s+(?:vocal|riff|bassline|rhythm|figure)|\b(?:shared|same|identical)\s+(?:melodic\s+)?(?:sequence\s+of\s+notes|note\s+sequence)\b/i.test(feature);
    const dimensions=new Set(["vocal-melody","instrumental-melody","vocal-delivery","harmony","instrumentation","rhythm","production"]);
    const passage=/^(intro|verse|chorus|bridge|outro|opening|refrain|instrumental break|bar\s+\d+(?:\s*[-–]\s*\d+)?|\d{1,2}:\d{2}(?:-\d{1,2}:\d{2})?)$/i;
    const targetPassage=String(item.targetPassage||"").trim(),candidatePassage=String(item.candidatePassage||"").trim();
    const reasons=[];
    if(!specific)reasons.push("Insufficiently specific musical pattern");
    if(!dimensions.has(item.musicalDimension))reasons.push("Musical dimension missing or unsupported");
    if(!passage.test(targetPassage))reasons.push("Target passage missing or unsupported");
    if(!passage.test(candidatePassage))reasons.push("Candidate passage missing or unsupported");
    return reasons;
 }
 function selectReportCandidates(data,target,lookup){
  const sourceFor=item=>{
   const seen=new Set(),hosts=new Set(),found=[];
   const attached=Array.isArray(item.sources)?item.sources:[];
   // Independently check retrieved excerpts for the named pair, even when the model omitted a citation.
   const entries=[...attached,...lookup.values()];
   for(const entry of entries){
    const src=lookup.get(entry.url);
    if(!src||seen.has(src.url)||!confirmedExcerpt(src,target,item))continue;
    seen.add(src.url);found.push(src);
   }
   found.sort((a,b)=>evidenceSpecificity([b],target,item)-evidenceSpecificity([a],target,item)||excerptQuality(b,target,item)-excerptQuality(a,target,item));
   return found.filter(src=>{const host=hostKey(src.url);if(hosts.has(host))return false;hosts.add(host);return true;}).slice(0,3);
  };
  const items=new Map();
  for(const [section,group] of [["lifts",data.lifts],["lineage",data.lineage]]){
   for(const item of Array.isArray(group)?group:[]){
    if(!item||typeof item.title!=="string"||typeof item.artist!=="string"||typeof item.explanation!=="string"||!norm(item.title)||!norm(item.artist))continue;
    if(key(item)===key(target))continue;
    const sources=sourceFor(item),documented=sources.length>0;
    const old=items.get(key(item));
    if(old){
     old.sections.add(section);
     if(documented&&(!old.documented||sources.length>old.sources.length)){old.sources=sources;old.documented=true;old.item=item;}
    }else items.set(key(item),{item,sources,documented,sections:new Set([section])});
   }
  }
  const ranked=[...items.values()].sort((a,b)=>Number(b.documented)-Number(a.documented)||evidenceSpecificity(b.sources,target,b.item)-evidenceSpecificity(a.sources,target,a.item)||supportedMusicalPriority(a,target)-supportedMusicalPriority(b,target)||b.sources.length-a.sources.length);
  const lifts=[],lineage=[];
  let speculativeLifts=0,speculativeLineage=0;
  const hasDocumentedLift=ranked.some(x=>x.documented&&x.sections.has("lifts"));
  for(const x of ranked){
   if(x.documented){
    const claims=x.sources.map(src=>confirmedExcerpt(src,target,x.item)||"");
    const influenceOnly=claims.length>0&&claims.every(c=>/\b(?:influenced by|inspired by|shaped by|informed by|owes? (?:a lot|much|something) to)\b/i.test(c)&&!/\b(?:copied|borrowed|lifted|sampled|interpolated|ripped off|same riff|same melody|identical|sounds? like|resembles)\b/i.test(c));
    if(influenceOnly){x.sections=new Set(["lineage"]);lineage.push(x);}
    else if(x.sections.has("lifts"))lifts.push(x);
    else lineage.push(x);
   }else{
    // Only one explicitly labelled unmeasured hypothesis when a documented lift exists.
    // Generic mood, genre, instrumentation and broad chord claims are not enough.
    if(hypothesisRejectionReasons(x.item).length)continue;
    if(x.sections.has("lifts")&&speculativeLifts<(hasDocumentedLift?1:2)){lifts.push(x);speculativeLifts++;}
    else if(x.sections.has("lineage")&&!hasDocumentedLift&&speculativeLineage<1){lineage.push(x);speculativeLineage++;}
   }
  }
  return {lifts:lifts.filter((x,i)=>x.documented||i<3),lineage:lineage.filter((x,i)=>x.documented||i<2)};
 }
 // Borrowing headlines require the borrowing verb to link the named tracks,
 // not a different borrowing claim elsewhere in the same comparison sentence.
 function pairwiseBorrowing(excerpt,target,item){
  const n=norm(excerpt),t=norm(target?.title),c=norm(item?.title);
  if(!t||!c||t===c)return false;
  const a=n.indexOf(t),b=n.indexOf(c);
  if(a<0||b<0)return false;
  const between=(a<b?n.slice(a+t.length,b):n.slice(b+c.length,a)).trim();
  if(between.length>180)return false;
  const verb=/\b(?:borrow(?:s|ed|ing)?|lift(?:s|ed|ing)?|cop(?:y|ied|ies|ying)|rips?|ripped|stole|steals|stolen)\b/i;
  if(verb.test(between))return true;
  // Writers sometimes name the borrower and borrowed work first, then identify
  // the resulting song at the end ("ripped off X when writing Y").
  // Require both artists and a writing-context link; adjacency alone is unsafe.
  if(b<a&&n.includes(norm(target.artist))&&n.includes(norm(item.artist))){
   const beforeCandidate=n.slice(0,b),tail=n.slice(b+c.length);
   const contextual=/\b(?:when writing|while writing|in writing|to write|for the song|for his song|for her song|for their song)\s+/i;
   const cue=tail.search(contextual);
   if(cue>=0&&tail.slice(cue).includes(t)&&verb.test(beforeCandidate))return true;
  }
  return false;
 }
 function documentaryFinding(lifts=[],lineage=[],target){
  const entries=[...lifts,...lineage];
  let published=0,borrowing=false,sampling=false,interpolation=false;
  for(const entry of entries){
   if(!entry.documented||!Array.isArray(entry.sources)||!entry.sources.length)continue;
   let matched=false;
   for(const src of entry.sources){
    const claim=confirmedExcerpt(src,target,entry.item);
    if(!claim)continue;
    matched=true;
    if(/\b(?:sampled|samples|sampling|(?:features|contains|uses|incorporates)\s+(?:a\s+)?(?:\w+\s+){0,2}sample\s+(?:from|of))\b/i.test(claim)&&!/\b(?:review|article|website|preview|audio player)\s+(?:includes|contains|provides|offers|features)\b/i.test(claim))sampling=true;
    else if(/\b(?:interpolated|interpolates|interpolating|interpolation of)\b/i.test(claim))interpolation=true;
    else if(pairwiseBorrowing(claim,target,entry.item))borrowing=true;
   }
   if(matched)published++;
  }
  if(borrowing)return {label:"BORROWING REPORTED",explanation:"A published source explicitly alleges or describes borrowing. This is source attribution, not independently measured musical identity or a legal finding."};
  if(sampling)return {label:"SAMPLING REPORTED",explanation:"A published source reports a sample. Sampling is separate from the G–5 lift scale."};
  if(interpolation)return {label:"INTERPOLATION REPORTED",explanation:"A published source reports interpolation. Interpolation is separate from the G–5 lift scale."};
  if(published){
   const onlyLineage=entries.every(x=>!x.documented||x.sections?.has("lineage")&&!x.sections?.has("lifts"));
   if(onlyLineage)return {label:"DOCUMENTED MUSICAL INFLUENCE",explanation:"A published source describes a specific musical influence. This is not a measured melodic match or evidence of plagiarism."};
   return {label:"PUBLISHED COMPARISON",explanation:"A published source describes a similarity, without verified audio analysis or a confirmed borrowing claim."};
  }
  if(entries.some(x=>!x.documented))return {label:"LISTENING HYPOTHESIS",explanation:"An AI-generated comparison to investigate; neither published evidence nor audio measurements establish a match."};
  return {label:"INCONCLUSIVE — NO QUALIFIED COMPARISON",explanation:"No proposed song-to-song comparison passed the source or musical-specificity checks. This does not establish originality; no recording-to-recording audio comparison was performed."};
 }
 const api={hypothesisRejectionReasons,excerptQuality,selectReportCandidates,confirmedExcerpt,sourceQuality,musicalPriority,evidenceSpecificity,sourceMusicalDimension,supportedMusicalPriority,documentaryFinding,albumAnchor,recordingContext};
 root.HowLiftCandidates=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
