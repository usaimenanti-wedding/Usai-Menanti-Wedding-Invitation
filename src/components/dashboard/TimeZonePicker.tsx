import{useState}from'react';
import{Check,ChevronsUpDown,Globe2}from'lucide-react';
import{Popover,PopoverContent,PopoverTrigger}from'@/components/ui/popover';
import{Command,CommandInput,CommandList,CommandEmpty,CommandItem}from'@/components/ui/command';
import{WEDDING_ZONES,weddingZone}from'@/lib/kb/timeZones';
export function TimeZonePicker({id,value,onChange}:{id:string;value:string;onChange:(value:string)=>void}){
 const [open,setOpen]=useState(false),selected=weddingZone(value);
 const options=selected&&!WEDDING_ZONES.some(z=>z.value===selected.value)?[selected,...WEDDING_ZONES]:WEDDING_ZONES;
 return <Popover open={open} onOpenChange={setOpen}><PopoverTrigger asChild><button id={id} type="button" role="combobox" aria-label="Zona waktu" aria-expanded={open} className="flex min-h-11 w-full min-w-0 items-center gap-2 rounded-xl border border-input bg-background px-3 py-2.5 text-left text-sm font-normal text-foreground outline-none focus:border-primary"><Globe2 size={15} className="shrink-0 text-muted-foreground"/><span className="min-w-0 flex-1 truncate">{selected?.label||'Pilih kota / negara'}</span><ChevronsUpDown size={14} className="shrink-0 text-muted-foreground"/></button></PopoverTrigger><PopoverContent align="start" className="w-[min(360px,calc(100vw-32px))] p-0"><Command><CommandInput placeholder="Cari kota, negara, atau zona…"/><CommandList className="max-h-72"><CommandEmpty>Zona waktu tidak ditemukan.</CommandEmpty>{options.map(z=><CommandItem key={z.value} value={z.label+' '+z.timeZone} onSelect={()=>{onChange(z.value);setOpen(false);}}><Check size={14} className={value===z.value?'opacity-100':'opacity-0'}/><span><span className="block">{z.label}</span><span className="text-[11px] text-muted-foreground">{z.timeZone}</span></span></CommandItem>)}</CommandList></Command></PopoverContent></Popover>;
}
