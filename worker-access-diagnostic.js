(function(root){
 "use strict";
 function classifyHttp(status,body,cfRay){
  const text=String(body||"");
  if(status===403&&/error\s*1010|access denied.*cloudflare|cloudflare.*automated/i.test(text))
   return {kind:"edge-block",message:"Cloudflare edge denied this request (Error 1010) before a research result was returned. This is an access/deployment-path failure, not evidence that no musical comparison exists.",cfRay:String(cfRay||"")};
  if(status===403)
   return {kind:"forbidden",message:"The research endpoint returned HTTP 403. No musical investigation result was received.",cfRay:String(cfRay||"")};
  if(status===429)return {kind:"quota",message:"The research service rate limit was reached. No musical verdict was produced.",cfRay:String(cfRay||"")};
  return {kind:"http",message:"The research service returned HTTP "+status+". No musical verdict was produced.",cfRay:String(cfRay||"")};
 }
 function classifyClientError(error){
  const message=String(error&&error.message||error||"");
  if(/failed to fetch|networkerror|load failed/i.test(message))
   return {kind:"network-or-cors",message:"The browser could not read the research endpoint response. This may be a network or CORS failure; it is not a negative musical finding."};
  return {kind:"client",message:"Research request failed: "+message};
 }
 const api={classifyHttp,classifyClientError};
 root.HowLiftAccess=api;
 if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
