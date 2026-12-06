export function dateRange(s){
 if(typeof s!=='string'||!/^\d{4}(-\d{2}(-\d{2})?)?$/.test(s))return null;
 const [y,m,d]=s.split('-').map(Number);if(y<1000||m===0||m>12||d===0)return null;
 const last=(month)=>new Date(Date.UTC(y,month,0)).getUTCDate();
 if(d&&d>last(m))return null;
 return [Date.UTC(y,(m||1)-1,d||1),Date.UTC(y,(m||12)-1,d||last(m||12))];
}
export function chronology(target,candidate){
 const t=dateRange(target),c=dateRange(candidate);
 if(!t||!c)return 'UNKNOWN';
 if(c[1]<t[0])return 'EARLIER_RELEASE';
 if(c[0]>t[1])return 'LATER_RELEASE';
 return 'OVERLAPPING_DATES';
}
