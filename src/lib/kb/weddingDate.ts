import {WEDDING_ZONES,weddingZone,zoneId,wallClock,weddingOffsets} from './timeZones';
export {WEDDING_ZONES,weddingZone,weddingOffsets} from './timeZones';
export type WeddingDateParts={date:string;time:string;zone:string;offset?:string};
export function weddingDateValue(parts:WeddingDateParts){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(parts.date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(parts.time)||!weddingZone(parts.zone))throw Error('Pilih tanggal, jam, dan zona waktu yang valid.');
 const date=new Date(parts.date+'T00:00:00Z');if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==parts.date)throw Error('Tanggal tidak valid.');
 const offsets=weddingOffsets(parts.date,parts.time,parts.zone);
 if(!offsets.length)throw Error('Jam ini tidak tersedia karena pergantian waktu musiman. Pilih jam lain.');
 const offset=parts.offset&&offsets.includes(parts.offset)?parts.offset:offsets[0];
 return `${parts.date}T${parts.time}:00${offset}`;
}
export function weddingDateParts(value:string,timeZone?:string):WeddingDateParts{
 const empty={date:'',time:'08:00',zone:'+07:00'};
 const match=value.match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/);
 if(!match)return empty;
 const preferred=timeZone?weddingZone(timeZone):undefined;
 let result:WeddingDateParts={date:match[1],time:match[2]||'08:00',zone:match[3]||'+07:00'};
 if(preferred){
  if(match[3]){
   const instant=Date.parse(value);if(!Number.isFinite(instant))return empty;
   const wall=wallClock(instant,preferred.timeZone);result={...wall,zone:preferred.value,...(!preferred.value.startsWith('+')?{offset:match[3]==='Z'?'+00:00':match[3]}:{})};
  }else result.zone=preferred.value;
 }else if(match[3]==='Z'){
  const instant=Date.parse(value);if(!Number.isFinite(instant))return empty;
  result={...wallClock(instant,'Asia/Jakarta'),zone:'+07:00'};
 }else if(!WEDDING_ZONES.some(z=>z.value===result.zone))result.zone='UTC'+result.zone;
 try{weddingDateValue(result);return result;}catch{return empty;}
}
export function weddingDateLabel(value:string,weekday=false,timeZone?:string){
 const parts=weddingDateParts(value,timeZone);if(!parts.date)return '';
 return new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric',...(weekday?{weekday:'long' as const}:{}),timeZone:'UTC'}).format(new Date(parts.date+'T12:00:00Z'));
}
const months=['januari|january','februari|february','maret|march','april','mei|may','juni|june','juli|july','agustus|august','september','oktober|october','november','desember|december'];
export function dateKeyFromText(text:unknown):string{
 if(typeof text!=='string')return '';
 if(/^\d{4}-\d{2}-\d{2}/.test(text))return text.slice(0,10);
 const match=text.toLowerCase().match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/);if(!match)return '';
 const month=months.findIndex(names=>names.split('|').includes(match[2]));
 return month<0?'':`${match[3]}-${String(month+1).padStart(2,'0')}-${match[1].padStart(2,'0')}`;
}
/** Updates display aliases and event dates that follow the main date; separate event days stay intact. */
export function weddingDatePatch(value:string,previous:Record<string,any>,timeZone?:string):Record<string,any>{
 const selectedZone=timeZone||previous.timeZone;
 const parts=weddingDateParts(value,selectedZone);const targetDate=weddingDateValue(parts);
 const patch:Record<string,any>={targetDate,dateLong:weddingDateLabel(targetDate,/^(senin|selasa|rabu|kamis|jumat|sabtu|minggu|monday|tuesday|wednesday|thursday|friday|saturday|sunday)[,\s]/i.test(previous.dateLong||''),selectedZone)};
 if(selectedZone)patch.timeZone=zoneId(selectedZone)||selectedZone;
 const [year,month,day]=parts.date.split('-');
 if('dateShort' in previous){const old=String(previous.dateShort||''),sep=old.includes('/')?'/':old.includes('-')?'-':'.';patch.dateShort=`${day}${sep}${month}${/\d{4}/.test(old)?sep+year:''}`;}
 if('year' in previous)patch.year=year;
 const oldDate=weddingDateParts(String(previous.targetDate||''),previous.timeZone).date,oldDisplay=dateKeyFromText(previous.dateLong);
 for(const event of ['akad','resepsi']){
  const current=previous[event];if(!current||typeof current.date!=='string')continue;
  const eventDate=dateKeyFromText(current.date);
  if((eventDate&&(eventDate===oldDate||eventDate===oldDisplay))||current.date===previous.dateLong)patch[event]={...current,date:weddingDateLabel(targetDate,/,/.test(current.date),selectedZone)};
 }
 try{
  const calendar=new URL(previous.calendarUrl||'');
  const values=calendar.searchParams.get('dates')?.split('/');
  if(['www.google.com','google.com','calendar.google.com'].includes(calendar.hostname)&&calendar.pathname.includes('calendar')&&values?.length===2){
   const start=values[0].slice(0,8),oldKey=oldDate.replaceAll('-',''),oldDisplayKey=oldDisplay.replaceAll('-','');
   if(start===oldKey||start===oldDisplayKey){
    const parse=(v:string)=>{const m=v.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/);return m?new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}${m[7]||weddingDateValue({...weddingDateParts(String(previous.targetDate||''),previous.timeZone),date:`${m[1]}-${m[2]}-${m[3]}`,time:`${m[4]}:${m[5]}`}).slice(-6)}`).getTime():NaN;};
    const duration=parse(values[1])-parse(values[0]);
    if(Number.isFinite(duration)&&duration>0){
     const format=(v:number)=>new Date(v).toISOString().replaceAll('-','').replaceAll(':','').replace(/\.\d{3}Z$/,'Z');
     const begin=new Date(targetDate).getTime();calendar.searchParams.set('dates',`${format(begin)}/${format(begin+duration)}`);calendar.searchParams.set('ctz',zoneId(parts.zone) || 'UTC');patch.calendarUrl=calendar.href;
    }
   }
  }
 }catch{/* Leave custom or absent calendar links unchanged. */}
 return patch;
}
