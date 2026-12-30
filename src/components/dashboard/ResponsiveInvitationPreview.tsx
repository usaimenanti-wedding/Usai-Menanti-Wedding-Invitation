import {useEffect,useRef,useState} from 'react';
import {Maximize2,Smartphone,Tablet,Monitor} from 'lucide-react';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
import {PREVIEW_DEVICES,previewScale,type PreviewDevice,type EditorPreviewPayload} from '@/lib/kb/previewDevices';
import type {PreviewView} from '@/components/public/PreviewView';

type Props=EditorPreviewPayload & {onViewChange:(view:PreviewView)=>void;expanded:boolean;onExpandedChange:(open:boolean)=>void;guests:{id:string;name:string}[];guestId:string;onGuestChange:(id:string)=>void};
export function ResponsiveInvitationPreview(props:Props){
 const [device,setDevice]=useState<PreviewDevice>('mobile');
 const d=PREVIEW_DEVICES[device];
 const controls=<>
  <div className="flex flex-wrap items-center gap-2 border-b border-border p-3 text-xs">
   <span className="mr-auto font-medium">Pratinjau</span>
   {(['cover','content'] as const).map(view=><button key={view} onClick={()=>props.onViewChange(view)} aria-pressed={props.view===view} className={`rounded-full px-3 py-1.5 ${props.view===view?'bg-foreground text-background':'hover:bg-secondary'}`}>{view==='cover'?'Cover':'Isi'}</button>)}
   {!props.expanded && <button onClick={()=>props.onExpandedChange(true)} aria-label="Perbesar pratinjau" className="rounded-full p-2 hover:bg-secondary"><Maximize2 size={14}/></button>}
  </div>
  <div className="space-y-3 border-b border-border p-3">
   <div role="group" aria-label="Ukuran perangkat pratinjau" className="grid grid-cols-3 gap-1 rounded-xl bg-secondary p-1">
    {(Object.keys(PREVIEW_DEVICES) as PreviewDevice[]).map(key=>{const Icon=key==='mobile'?Smartphone:key==='tablet'?Tablet:Monitor;return <button key={key} type="button" onClick={()=>setDevice(key)} aria-label={`Lihat preview ${PREVIEW_DEVICES[key].label}`} aria-pressed={device===key} className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs ${device===key?'bg-background font-semibold shadow-sm':'text-muted-foreground hover:text-foreground'}`}><Icon size={14}/>{PREVIEW_DEVICES[key].label}</button>;})}
   </div>
   <label className="block text-xs text-muted-foreground">Nama tamu
    <select aria-label="Nama tamu pratinjau" value={props.guestId} onChange={e=>props.onGuestChange(e.target.value)} className="mt-1.5 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground"><option value="">Tamu Undangan</option>{props.guests.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select>
   </label>
   <p className="text-center text-[11px] text-muted-foreground">{d.label} · {d.width} × {d.height} px</p>
  </div>
 </>;
 const frame=<PreviewFrame device={device} payload={props} onViewChange={props.onViewChange} expanded={props.expanded}/>;
 return <>
  <section aria-label="Pratinjau undangan" className="sticky top-6 min-w-0 overflow-hidden rounded-3xl border border-border bg-muted">{!props.expanded && <>{controls}{frame}</>}</section>
  <Dialog open={props.expanded} onOpenChange={props.onExpandedChange}>
   <DialogContent className="flex h-[94dvh] w-[96vw] max-w-[1600px] flex-col gap-0 overflow-hidden p-0">
    <div className="px-4 pb-2 pt-4 pr-12"><DialogTitle>Preview undangan</DialogTitle><DialogDescription>Pilih perangkat untuk memeriksa tampilan undanganmu.</DialogDescription></div>
    {controls}{props.expanded && frame}
   </DialogContent>
  </Dialog>
 </>;
}
function PreviewFrame({device,payload,onViewChange,expanded}:{device:PreviewDevice;payload:EditorPreviewPayload;onViewChange:(v:PreviewView)=>void;expanded:boolean}){
 const frame=useRef<HTMLIFrameElement>(null),host=useRef<HTMLDivElement>(null);
 const latest=useRef(payload);latest.current=payload;
 const [channel]=useState(()=>crypto.randomUUID());
 const [bounds,setBounds]=useState({width:360,height:620});
 const d=PREVIEW_DEVICES[device],scale=previewScale(bounds.width,bounds.height,device);
 const send=()=>frame.current?.contentWindow?.postMessage({type:'kb-editor-preview:update',channel,payload:{page:latest.current.page,view:latest.current.view,guest:latest.current.guest}},window.location.origin);
 useEffect(()=>{
  const receive=(event:MessageEvent)=>{
   if(event.source!==frame.current?.contentWindow || event.origin!==window.location.origin || event.data?.channel!==channel)return;
   if(event.data.type==='kb-editor-preview:ready')send();
   if(event.data.type==='kb-editor-preview:view' && ['cover','content'].includes(event.data.view))onViewChange(event.data.view);
  };
  window.addEventListener('message',receive);return()=>window.removeEventListener('message',receive);
 },[channel,onViewChange]);
 useEffect(()=>{send();},[payload.page,payload.view,payload.guest]);
 useEffect(()=>{
  const measure=()=>{
   if(host.current)setBounds({width:Math.max(1,host.current.clientWidth-24),height:Math.max(1,expanded?host.current.clientHeight-24:Math.min(700,Math.max(240,window.innerHeight-300)))});
  };
  measure();const observer=new ResizeObserver(measure);if(host.current)observer.observe(host.current);window.addEventListener('resize',measure);
  return()=>{observer.disconnect();window.removeEventListener('resize',measure);};
 },[expanded]);
 return <div ref={host} className={expanded?'flex min-h-0 flex-1 justify-center overflow-hidden p-3':'flex justify-center overflow-hidden p-3'}>
  <div style={{width:d.width*scale,height:d.height*scale,flexShrink:0}} className="relative overflow-hidden rounded-xl bg-background shadow-md">
   <iframe ref={frame} onLoad={send} title={`Preview ${d.label}`} src={`/editor-preview?channel=${channel}`} style={{width:d.width,minWidth:d.width,maxWidth:"none",height:d.height,maxHeight:"none",transform:`scale(${scale})`,transformOrigin:'top left',display:'block',border:0}}/>
  </div>
 </div>;
}
