export type WeddingZone={value:string;label:string;timeZone:string};
const featured:WeddingZone[]=[
 {value:'+07:00',label:'WIB · Jakarta, Indonesia',timeZone:'Asia/Jakarta'},
 {value:'+08:00',label:'WITA · Makassar, Indonesia',timeZone:'Asia/Makassar'},
 {value:'+09:00',label:'WIT · Jayapura, Indonesia',timeZone:'Asia/Jayapura'},
 ...[
 ['Asia/Kuala_Lumpur','Kuala Lumpur · Malaysia'],['Asia/Singapore','Singapura · Singapura'],['Asia/Brunei','Bandar Seri Begawan · Brunei'],['Asia/Bangkok','Bangkok · Thailand'],['Asia/Ho_Chi_Minh','Ho Chi Minh · Vietnam'],['Asia/Manila','Manila · Filipina'],['Asia/Tokyo','Tokyo · Jepang'],['Asia/Seoul','Seoul · Korea Selatan'],['Asia/Shanghai','Shanghai / Beijing · Tiongkok'],['Asia/Hong_Kong','Hong Kong'],['Asia/Taipei','Taipei · Taiwan'],['Asia/Kolkata','New Delhi / Mumbai · India'],['Asia/Kathmandu','Kathmandu · Nepal'],['Asia/Dhaka','Dhaka · Bangladesh'],['Asia/Karachi','Karachi · Pakistan'],['Asia/Dubai','Dubai · Uni Emirat Arab'],['Asia/Riyadh','Riyadh / Makkah · Arab Saudi'],['Asia/Qatar','Doha · Qatar'],['Europe/Istanbul','Istanbul · Turki'],['Europe/London','London · Inggris'],['Europe/Paris','Paris · Prancis'],['Europe/Berlin','Berlin · Jerman'],['Europe/Amsterdam','Amsterdam · Belanda'],['Europe/Rome','Roma · Italia'],['Europe/Madrid','Madrid · Spanyol'],['Europe/Lisbon','Lisbon · Portugal'],['Australia/Sydney','Sydney · Australia'],['Australia/Melbourne','Melbourne · Australia'],['Australia/Brisbane','Brisbane · Australia'],['Australia/Perth','Perth · Australia'],['Australia/Adelaide','Adelaide · Australia'],['Pacific/Auckland','Auckland · Selandia Baru'],['America/New_York','New York · Amerika Serikat'],['America/Los_Angeles','Los Angeles · Amerika Serikat'],['America/Chicago','Chicago · Amerika Serikat'],['America/Denver','Denver · Amerika Serikat'],['Pacific/Honolulu','Honolulu · Amerika Serikat'],['America/Toronto','Toronto · Kanada'],['America/Vancouver','Vancouver · Kanada'],['America/Sao_Paulo','São Paulo · Brasil'],['America/Argentina/Buenos_Aires','Buenos Aires · Argentina'],['Africa/Johannesburg','Johannesburg · Afrika Selatan'],['Africa/Cairo','Kairo · Mesir'],['UTC','UTC · Waktu universal'],
 ].map(([value,label])=>({value,label,timeZone:value})),
];
export function validTimeZone(value:unknown):value is string{
 if(typeof value!=='string'||value.length>100)return false;
 if(/^UTC[+-](?:0\d|1[0-4]):[0-5]\d$/.test(value))return true;
 try{new Intl.DateTimeFormat('en',{timeZone:value});return true;}catch{return false;}
}
let supported:string[]=[];
try{supported=Intl.supportedValuesOf('timeZone');}catch{/* Featured cities remain available in older browsers. */}
const seen=new Set(featured.map(z=>z.timeZone));
export const WEDDING_ZONES:WeddingZone[]=[...featured.filter(z=>validTimeZone(z.timeZone)),...supported.filter(z=>!seen.has(z)).map(value=>({value,label:value.split('/').slice(1).join(' / ').replaceAll('_',' ')+' · '+value.split('/')[0],timeZone:value})).sort((a,b)=>a.label.localeCompare(b.label,'id'))];
export function weddingZone(value:string):WeddingZone|undefined{
 return WEDDING_ZONES.find(z=>z.value===value)||WEDDING_ZONES.find(z=>z.timeZone===value)||(validTimeZone(value)?{value,label:value.replaceAll('_',' '),timeZone:value}:undefined);
}
export function zoneId(value:string){return weddingZone(value)?.timeZone;}
const formatters=new Map<string,Intl.DateTimeFormat>();
export function wallClock(instant:number,timeZone:string){
 if(timeZone.startsWith('UTC')&&timeZone!=='UTC'){
  const offset=offsetMinutes(timeZone.slice(3));const iso=new Date(instant+offset*60_000).toISOString();return {date:iso.slice(0,10),time:iso.slice(11,16)};
 }
 let f=formatters.get(timeZone);if(!f){f=new Intl.DateTimeFormat('en-GB',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});formatters.set(timeZone,f);}
 const p=Object.fromEntries(f.formatToParts(new Date(instant)).map(p=>[p.type,p.value]));return {date:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`};
}
export function offsetMinutes(offset:string){const sign=offset.startsWith('-')?-1:1;return sign*(Number(offset.slice(1,3))*60+Number(offset.slice(4,6)));}
export function formatOffset(minutes:number){return (minutes<0?'-':'+')+String(Math.floor(Math.abs(minutes)/60)).padStart(2,'0')+':'+String(Math.abs(minutes)%60).padStart(2,'0');}
function offsetAt(instant:number,zone:string){
 const wall=wallClock(instant,zone);return Math.round((Date.parse(`${wall.date}T${wall.time}:00Z`)-Math.floor(instant/60_000)*60_000)/60_000);
}
/** Round-trip candidate offsets to reject skipped DST hours and expose repeated hours explicitly. */
export function weddingOffsets(date:string,time:string,value:string):string[]{
 const zone=weddingZone(value);if(!zone)return [];
 if(value.startsWith('+'))return [value];
 if(zone.timeZone.startsWith('UTC')&&zone.timeZone!=='UTC')return [zone.timeZone.slice(3)];
 const wall=Date.parse(`${date}T${time}:00Z`);if(!Number.isFinite(wall))return [];
 const offsets=new Set([-36,-12,0,12,36].map(hours=>offsetAt(wall+hours*3600_000,zone.timeZone)));
 return [...offsets].filter(offset=>{const p=wallClock(wall-offset*60_000,zone.timeZone);return p.date===date&&p.time===time;}).sort((a,b)=>b-a).map(formatOffset);
}
