(function(root){
 "use strict";
 // Editorially checked, source-backed examples. Not produced by audio analysis.
 // Adding an entry requires checking the published wording and exact song identities.
 const records=[
  // Manually checked against published interviews: a documentary safety net, not audio proof.
  {
   target:{title:"Undone",artist:"Weezer"},
   aliases:["Undone – The Sweater Song","Undone (The Sweater Song)","The Sweater Song","Sweater Song"],
   lifts:[{
    title:"Welcome Home (Sanitarium)",artist:"Metallica",
    feature:"opening cleanly picked guitar riff; Weezer's version uses a major key",
    explanation:"Rivers Cuomo retrospectively recognised that the opening riff of Weezer's Undone closely resembles Metallica's Welcome Home (Sanitarium). He described the resemblance as unconscious, not a deliberate quotation.",
    targetPassage:"intro",candidatePassage:"intro",
    musicalDimension:"instrumental-melody",comparisonBasis:"published-description",
    sources:[
     {url:"https://www.musictimes.com/articles/7041/20140624/rivers-cuomo-admits-undone-riff-rip-metallicas-sanitarium-welcome-home.htm"},
     {url:"https://www.revolvermag.com/music/rivers-cuomo-reveals-metallica-riff-inspired-weezers-sweater-song"}
    ]
   }],
   sources:[
    {
     url:"https://www.musictimes.com/articles/7041/20140624/rivers-cuomo-admits-undone-riff-rip-metallicas-sanitarium-welcome-home.htm",
     title:"Rivers Cuomo on Undone and Metallica — Music Times (2014)",
     content:"Rivers Cuomo of Weezer later said he had unconsciously ripped off the opening guitar riff of Metallica's Welcome Home (Sanitarium) when writing Undone.",
     provenance:"editorially-verified-paraphrase"
    },
    {
     url:"https://www.revolvermag.com/music/rivers-cuomo-reveals-metallica-riff-inspired-weezers-sweater-song",
     title:"Rivers Cuomo on Weezer's riff and Metallica — Revolver (2022)",
     content:"Rivers Cuomo of Weezer said the guitar riff in Undone (The Sweater Song) closely resembles Metallica's Sanitarium riff, with Weezer's version in a major key.",
     provenance:"editorially-verified-paraphrase"
    }
   ]
  },
  {
   target:{title:"Elves",artist:"The Fall"},
   lifts:[{
    title:"I Wanna Be Your Dog",artist:"The Stooges",
    feature:"central repeating guitar riff",
    explanation:"Published comparisons identify Elves' central riff as borrowed from The Stooges' I Wanna Be Your Dog. These are editorial accounts, not an audio measurement.",
    targetPassage:"opening",candidatePassage:"intro",
    musicalDimension:"instrumental-melody",comparisonBasis:"published-description",
    sources:[
     {url:"https://www.stewartlee.co.uk/written_for_money/a-primer-to-the-fall/"},
     {url:"https://www.theguardian.com/music/2018/jan/25/time-travel-amphetamines-and-virgin-trains-the-story-of-the-fall-in-20-songs"}
    ]
   }],
   sources:[
    {
     url:"https://www.stewartlee.co.uk/written_for_money/a-primer-to-the-fall/",
     title:"A Primer To The Fall — Stewart Lee",
     content:"“Elves” stole its central riff from The Stooges’ “I Wanna Be Your Dog”.",
     provenance:"editorially-checked-excerpt"
    },
    {
     url:"https://www.theguardian.com/music/2018/jan/25/time-travel-amphetamines-and-virgin-trains-the-story-of-the-fall-in-20-songs",
     title:"The story of the Fall in 20 songs — The Guardian",
     content:"Like 1983’s Elves, which borrowed the riff from the Stooges’ I Wanna Be Your Dog",
     provenance:"editorially-checked-excerpt"
    }
   ]
  }
 ];
 const norm=s=>String(s||"").normalize("NFKD").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
 function find(recording){
  const matched=records.find(x=>norm(x.target.artist)===norm(recording?.artist)&&[x.target.title,...(x.aliases||[])].some(title=>norm(title)===norm(recording?.title)));
  if(!matched)return {lifts:[],lineage:[],sources:[]};
  // Copies prevent results being modified by caller.
  return {lifts:matched.lifts.map(x=>({...x,sources:x.sources.map(s=>({...s}))})),lineage:[],sources:matched.sources.map(x=>({...x}))};
 }
 const api={find};
 root.HowLiftVerified=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
