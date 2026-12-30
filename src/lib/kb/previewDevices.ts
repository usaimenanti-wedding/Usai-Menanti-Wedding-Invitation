import type { PageDoc } from '@/builder/types';
import type { PreviewView } from '@/components/public/PreviewView';
export const PREVIEW_DEVICES = {
  mobile:{label:'Mobile',width:390,height:844},
  tablet:{label:'Tablet',width:768,height:1024},
  desktop:{label:'Desktop',width:1440,height:900},
} as const;
export type PreviewDevice=keyof typeof PREVIEW_DEVICES;
export type EditorPreviewPayload={page:PageDoc;view:PreviewView;guest:string};
export function previewScale(width:number,height:number,device:PreviewDevice){
 const d=PREVIEW_DEVICES[device];return Math.max(0.05,Math.min(1,Math.max(1,width)/d.width,Math.max(1,height)/d.height));
}
export function validPreviewPayload(value:unknown):value is EditorPreviewPayload {
 const p=value as EditorPreviewPayload;
 return !!p && typeof p==='object' && !!p.page && Array.isArray(p.page.elements) && p.page.elements.length<=500 && (p.view==='cover'||p.view==='content') && typeof p.guest==='string' && p.guest.length<=500;
}
