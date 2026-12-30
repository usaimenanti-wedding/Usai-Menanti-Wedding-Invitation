import {useEffect,useState} from 'react';
import {createFileRoute} from '@tanstack/react-router';
import {InvitationRenderer} from '@/components/public/InvitationRenderer';
import {PreviewViewContext,PreviewViewChangeContext,type PreviewView} from '@/components/public/PreviewView';
import {GuestNameContext} from '@/components/public/GuestName';
import {DeviceContext} from '@/builder/DeviceContext';
import {validPreviewPayload,type EditorPreviewPayload} from '@/lib/kb/previewDevices';
export const Route=createFileRoute('/editor-preview')({
 ssr:false,
 validateSearch:(search:Record<string,unknown>)=>({channel:typeof search.channel==='string'?search.channel.slice(0,100):''}),
 head:()=>({meta:[{title:'Pratinjau editor — Usai Menanti'},{name:'robots',content:'noindex,nofollow'}]}),
 component:EditorPreview,
});
function EditorPreview(){
 const {channel}=Route.useSearch();
 const [payload,setPayload]=useState<EditorPreviewPayload|null>(null);
 const [device,setDevice]=useState<'mobile'|'tablet'|'desktop'>('mobile');
 useEffect(()=>{
  const resize=()=>setDevice(window.innerWidth<768?'mobile':window.innerWidth<1024?'tablet':'desktop');
  resize();window.addEventListener('resize',resize);
  const receive=(event:MessageEvent)=>{
   if(event.origin!==window.location.origin || event.source!==window.parent || window.parent===window || event.data?.channel!==channel || event.data?.type!=='kb-editor-preview:update')return;
   if(validPreviewPayload(event.data.payload))setPayload(event.data.payload);
  };
  window.addEventListener('message',receive);
  if(channel && window.parent!==window)window.parent.postMessage({type:'kb-editor-preview:ready',channel},window.location.origin);
  return()=>{window.removeEventListener('message',receive);window.removeEventListener('resize',resize);};
 },[channel]);
 const changeView=(view:PreviewView)=>{
  setPayload(current=>current?{...current,view}:current);
  window.parent.postMessage({type:'kb-editor-preview:view',channel,view},window.location.origin);
 };
 if(!payload)return <div role="status" className="grid min-h-screen place-items-center text-sm text-muted-foreground">Menyiapkan pratinjau…</div>;
 return <DeviceContext.Provider value={device}><PreviewViewContext.Provider value={payload.view}><PreviewViewChangeContext.Provider value={changeView}><GuestNameContext.Provider value={payload.guest}><InvitationRenderer page={payload.page}/></GuestNameContext.Provider></PreviewViewChangeContext.Provider></PreviewViewContext.Provider></DeviceContext.Provider>;
}
