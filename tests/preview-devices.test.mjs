import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load} from './helpers/template-loader.mjs';
const {PREVIEW_DEVICES,previewScale,validPreviewPayload}=load('src/lib/kb/previewDevices.ts');
test('mobile/tablet/desktop have real viewport dimensions matching template breakpoints',()=>{
 assert.deepEqual(Object.keys(PREVIEW_DEVICES),['mobile','tablet','desktop']);
 assert.equal(PREVIEW_DEVICES.mobile.width,390);assert.equal(PREVIEW_DEVICES.tablet.width,768);assert.equal(PREVIEW_DEVICES.desktop.width,1440);
});
test('each device fits a narrow sidebar without changing its viewport or causing horizontal overflow',()=>{
 for(const device of Object.keys(PREVIEW_DEVICES)){
  const scale=previewScale(320,620,device),d=PREVIEW_DEVICES[device];
  assert.ok(d.width*scale<=320.001);assert.ok(d.height*scale<=620.001);assert.ok(scale>0&&scale<=1);
 }
 assert.equal(previewScale(1600,1200,'desktop'),1);
});
test('preview accepts only a bounded document, explicit cover/content view, and guest text',()=>{
 const good={page:{elements:[]},view:'cover',guest:'Tamu'};
 assert.equal(validPreviewPayload(good),true);assert.equal(validPreviewPayload({...good,view:'content'}),true);
 for(const value of [null,{}, {...good,view:'edit'}, {...good,guest:{}},{...good,page:{elements:Array(501).fill({})}}])assert.equal(validPreviewPayload(value),false);
});
test('editor preview isolates viewport in iframe and verifies parent/source/origin/channel on both sides',()=>{
 const frame=readFileSync('src/components/dashboard/ResponsiveInvitationPreview.tsx','utf8');
 const route=readFileSync('src/routes/editor-preview.tsx','utf8');
 assert.match(frame,/useState<PreviewDevice>\('mobile'\)/);assert.match(frame,/width:d.width,minWidth:d.width,maxWidth:"none",height:d.height/);
 assert.match(frame,/event.source!==frame.current\?\.contentWindow/);assert.match(frame,/event.origin!==window.location.origin/);assert.match(frame,/event.data\?\.channel!==channel/);
 assert.match(route,/event.source!==window.parent/);assert.match(route,/event.origin!==window.location.origin/);assert.match(route,/event.data\?\.channel!==channel/);
 assert.match(route,/validPreviewPayload\(event.data.payload\)/);assert.match(route,/window.innerWidth<768/);
});
test('editing uses responsive preview, keeps cover/content and guest selection, and exposes enlarged preview',()=>{
 const editor=readFileSync('src/routes/_authenticated/dashboard.edit.$id.tsx','utf8');
 assert.match(editor,/<ResponsiveInvitationPreview page=\{page\}/);
 assert.match(editor,/Lihat Preview/);assert.doesNotMatch(editor,/<InvitationRenderer page=\{page\}/);
 const preview=readFileSync('src/components/dashboard/ResponsiveInvitationPreview.tsx','utf8');
 assert.match(preview,/DialogContent/);assert.match(preview,/aria-label="Nama tamu pratinjau"/);assert.match(preview,/\['cover','content'\]/);
});
