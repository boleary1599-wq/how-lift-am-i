// Route selection must never infer instrumental evidence from failed vocal extraction.
export function prioritizeMelody({vocal, instrumental}={}){
 const usable=x=>x?.validated===true&&Number.isFinite(x.voicedSeconds)&&x.voicedSeconds>=2&&Number.isInteger(x.noteCount)&&x.noteCount>=5;
 if(usable(vocal))return {primary:'vocal',secondary:usable(instrumental)?'instrumental':null,status:'MEASURED_PASSAGE'};
 if(usable(instrumental))return {primary:'instrumental',secondary:null,status:'MEASURED_PASSAGE',vocalStatus:'UNAVAILABLE_OR_INSUFFICIENT'};
 return {primary:null,secondary:null,status:'UNMEASURED'};
}
