// Conservative chronology assessment. Release dates are not composition dates.
function dateRange(value){
 if(typeof value!=='string'||!/^\\d{4}(-\\d{2}(-\\d{2})?)?$/.test(value))return null;
 const [y,m,d]=value.split('-').map(Number);
 if(y<1000||(m!==undefined&&(m<1||m>12))||(d!==undefined&&d<1))return null;
 const startMonth=m||1,endMonth=m||12;
 const last=new Date(Date.UTC(y,endMonth,0)).getUTCDate();
 if(d!==undefined&&d>last)return null;
 return [Date.UTC(y,startMonth-1,d||1),Date.UTC(y,endMonth-1,d||last)];
}
const pick=(x,...keys)=>{for(const k of keys){const v=x?.[k];if(typeof v==='string'&&dateRange(v))return v;}return null;};
export function assessChronology(target={},candidate={}){
 const tc=pick(target,'compositionDate','composition_date');
 const cc=pick(candidate,'compositionDate','composition_date');
 if(tc&&cc){
  const t=dateRange(tc),c=dateRange(cc);
  if(c[0]>t[1])return {status:'CHRONOLOGICALLY_IMPLAUSIBLE',basis:'COMPOSITION_DATE',explanation:'The candidate composition is dated after the target composition.'};
  if(c[1]<t[0])return {status:'CHRONOLOGICALLY_PLAUSIBLE',basis:'COMPOSITION_DATE',explanation:'The candidate composition predates the target composition.'};
  return {status:'DATES_OVERLAP',basis:'COMPOSITION_DATE',explanation:'Composition-date precision does not establish which came first.'};
 }
 const tr=pick(target,'releaseDate','release_date','date');
 const cr=pick(candidate,'releaseDate','release_date','date');
 if(!tr||!cr)return {status:'CHRONOLOGY_UNKNOWN',basis:'NONE',explanation:'Reliable comparable dates are unavailable.'};
 const t=dateRange(tr),c=dateRange(cr);
 if(c[1]<t[0])return {status:'EARLIER_RELEASE',basis:'RELEASE_DATE',explanation:'The candidate recording was released earlier; this supports chronological possibility, not influence.'};
 if(c[0]>t[1])return {status:'LATER_RELEASE_NOT_DISPOSITIVE',basis:'RELEASE_DATE',explanation:'The candidate recording was released later; its composition or an earlier demo may predate the target.'};
 return {status:'RELEASE_DATES_OVERLAP',basis:'RELEASE_DATE',explanation:'Release-date precision does not establish which recording came first.'};
}
