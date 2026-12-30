import { TimeZonePicker } from "./TimeZonePicker";
import{useEffect,useId,useState}from'react';
import{CalendarDays,Clock3,Check,Info}from'lucide-react';
import{weddingZone,weddingOffsets,weddingDateParts,weddingDateValue,weddingDateLabel,dateKeyFromText}from'@/lib/kb/weddingDate';
export function WeddingDateField({value,displayValue,timeZone,onChange}:{value:string;displayValue?:string;timeZone?:string;onChange:(value:string,timeZone?:string)=>void}){
 const id=useId(),[parts,setParts]=useState(()=>weddingDateParts(value,timeZone));
 useEffect(()=>setParts(weddingDateParts(value,timeZone)),[value,timeZone]);
 let next='',error='';try{next=weddingDateValue(parts);}catch(e){if(parts.date&&parts.time)error=e instanceof Error?e.message:'Tanggal tidak valid.';}
 const currentParts=weddingDateParts(value,timeZone),dirty=!!next&&(next!==value || (weddingZone(parts.zone)?.timeZone!==weddingZone(currentParts.zone)?.timeZone));
 const mismatch=!!displayValue&&!!currentParts.date&&dateKeyFromText(displayValue)!==currentParts.date;
 const zone=weddingZone(parts.zone)?.label.split(' · ')[0]||'WIB';
 const offsets=parts.date&&parts.time?weddingOffsets(parts.date,parts.time,parts.zone):[];
 const labelStyle='block min-w-0 space-y-2 text-xs font-medium text-muted-foreground';
 const inputStyle='block min-h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/15';
 return <div className="space-y-4 sm:col-span-2">
  <div><p className="flex items-center gap-2 text-sm font-medium"><CalendarDays size={16}/>Tanggal utama undangan</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Pilih tanggal dan jam. Tulisan tanggal dan hitung mundur akan mengikuti pilihan ini.</p></div>
  <div className="grid gap-4" style={{gridTemplateColumns:'repeat(auto-fit, minmax(min(100%, 150px), 1fr))'}}>
   <label className={labelStyle} htmlFor={id+'-date'}>Tanggal pernikahan<input id={id+'-date'} type="date" lang="id" value={parts.date} onChange={e=>setParts(p=>({...p,date:e.target.value,offset:undefined}))} className={inputStyle}/></label>
   <label className={labelStyle} htmlFor={id+'-time'}>Jam hitung mundur<input id={id+'-time'} type="time" lang="id" step={60} value={parts.time} onChange={e=>setParts(p=>({...p,time:e.target.value,offset:undefined}))} className={inputStyle}/></label>
  </div>
  <div className={labelStyle}><label htmlFor={id+'-zone'}>Zona waktu / kota</label><TimeZonePicker id={id+'-zone'} value={parts.zone} onChange={zone=>setParts(p=>({...p,zone,offset:undefined}))}/></div>
  {error&&<p role="alert" className="text-xs text-destructive">{error}</p>}
  {offsets.length>1&&<label className={labelStyle}>Waktu berulang karena pergantian waktu musiman<select aria-label="Pilihan waktu musiman" value={parts.offset&&offsets.includes(parts.offset)?parts.offset:offsets[0]} onChange={e=>setParts(p=>({...p,offset:e.target.value}))} className={inputStyle}>{offsets.map((offset,i)=><option key={offset} value={offset}>{i===0?'Kemunculan pertama':'Kemunculan kedua'} · UTC{offset}</option>)}</select></label>}
  {mismatch&&<p role="status" className="flex items-start gap-2 rounded-xl border border-border bg-secondary/60 p-3 text-xs leading-relaxed"><Info size={15} className="mt-0.5 shrink-0"/>Tanggal tampilan sebelumnya berbeda dari jadwal. Pilih tanggal yang benar, lalu terapkan untuk menyamakannya.</p>}
  <div className="rounded-xl border border-border bg-secondary/40 p-4" aria-live="polite"><p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Tampilan di undangan</p><p className="mt-2 text-base font-semibold">{next?weddingDateLabel(next,true,parts.zone):'Pilih tanggal pernikahan'}</p>{next&&<p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Clock3 size={14}/>{parts.time.replace(':','.')} · {zone} <span className="text-xs">(UTC{next.slice(-6)})</span></p>}</div>
  <div className="flex flex-wrap items-center gap-3"><button type="button" disabled={!next||(!dirty&&!mismatch)} onClick={()=>{if(next)onChange(next,weddingZone(parts.zone)?.timeZone||parts.zone);}} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background disabled:cursor-default disabled:opacity-45"><Check size={15}/>Terapkan tanggal</button><span className="text-xs text-muted-foreground">{!next?'Lengkapi tanggal dan jam terlebih dahulu.':dirty||mismatch?'Setelah diterapkan, perubahan tersimpan otomatis.':'Tanggal sudah tersinkron.'}</span></div>
  <p className="text-xs leading-relaxed text-muted-foreground">Jam ini menjadi acuan hitung mundur. Jadwal lengkap akad dan resepsi dapat diatur di bagian acaranya.</p>
 </div>;
}
