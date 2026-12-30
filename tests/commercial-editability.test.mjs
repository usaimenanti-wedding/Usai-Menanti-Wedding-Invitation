import {test} from 'node:test';
import assert from 'node:assert/strict';
import {load} from './helpers/template-loader.mjs';
const {extractGroups,applyField}=load('src/lib/kb/contentFields.ts');
const {buildTemplateElements}=load('src/lib/kb/catalog.ts');
const slugs=['sekar-pendopo','hening-antara','taman-cerita','pinvite-joglo','sela','satu-tim','pinvite-adrian-clara','pinvite-ultra-mewah','pinvite-botanical','pinvite-cinematic','heritage','islamic-luxury','pinvite-minimalis','pinvite-delia','ayu-dimas'];
for(const slug of slugs)test(`${slug}: actual dashboard fields edit names/photos and protect layout`,()=>{
 let page={id:'test',templateId:slug,elements:buildTemplateElements(slug),updatedAt:0};
 const groups=extractGroups(page),fields=groups.flatMap(g=>g.fields);
 for(const key of ['groom','bride','coverImage']){
  const f=fields.find(f=>f.path.at(-1)===key);assert.ok(f,`${key} exposed`);
  const before=structuredClone(page.elements[0]);page=applyField(page,f.elementId,f.path,key==='coverImage'?'/uploads/customer.jpg':'Nama Pelanggan');
  assert.equal(page.elements[0].props.data[key],key==='coverImage'?'/uploads/customer.jpg':'Nama Pelanggan');
  assert.deepEqual(page.elements[0].style,before.style);
 }
 assert.ok(fields.filter(f=>f.kind==='image').length>=3,'at least cover, bride, groom photos');
 const palette=fields.find(f=>f.kind==='select');
 if(['sela','pinvite-minimalis','satu-tim'].includes(slug))assert.equal(palette,undefined);
 else {assert.ok(palette);page=applyField(page,palette.elementId,palette.path,'rose');assert.equal(page.elements[0].props.data.palette,'rose');}
 assert.throws(()=>applyField(page,page.elements[0].id,['style','width'],'999'));
});
test('cinematic desktop replacement also updates uncustomized mobile portraits',()=>{
 let page={elements:buildTemplateElements('pinvite-cinematic')};const el=page.elements[0];
 page=applyField(page,el.id,['data','coverImage'],'/mobile.jpg');assert.equal(page.elements[0].props.data.coverPortraitImage,'/mobile.jpg');
 page=applyField(page,el.id,['data','coverPortraitImage'],'/custom-portrait.jpg');
 page=applyField(page,el.id,['data','coverImage'],'/second.jpg');assert.equal(page.elements[0].props.data.coverPortraitImage,'/custom-portrait.jpg');
});
import {Commerce} from '../server/commerce.mjs';
import {Application} from '../server/domain/application.mjs';
import {JsonRepository} from '../server/data/repository.mjs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomBytes} from 'node:crypto';
for(const slug of slugs)test(`${slug}: paid claim → dashboard save → published roundtrip, owner and layout protected`,async()=>{
 const dir=await mkdtemp(join(tmpdir(),'kb-commercial-'));
 try{
  const commerce=new Commerce(),token=randomBytes(32).toString('hex');
  const order=await commerce.create({templateSlug:slug,plan:'template',email:'buyer@example.test',name:'Buyer',token});
  commerce.simulate(order.id,token);
  const auth=commerce.register({orderId:order.id,token,name:'Buyer',email:'buyer@example.test',password:'test-only-password-123'});
  const user=commerce.user(auth.token),ent=commerce.claim(order.id,token,user);
  const app=new Application(new JsonRepository(join(dir,'store.json')),commerce);
  let page={id:ent.invitationId,templateId:slug,elements:buildTemplateElements(slug),updatedAt:0};
  await app.provision(user,ent.invitationId,page);
  const fields=extractGroups(page).flatMap(g=>g.fields);
  for(const key of ['groom','bride','coverImage']){const f=fields.find(f=>f.path.at(-1)===key);page=applyField(page,f.elementId,f.path,key==='coverImage'?'/uploads/customer.jpg':'Pelanggan '+key);}
  const palette=fields.find(f=>f.kind==='select');if(palette)page=applyField(page,palette.elementId,palette.path,'navy');
  const saved=await app.update(user,ent.invitationId,{content:page});assert.deepEqual(saved.content,page);assert.equal(saved.groom_name,"Pelanggan groom");assert.equal(saved.cover_image,"/uploads/customer.jpg");
  await app.publish(user,ent.invitationId);const result=await app.public(saved.slug);assert.deepEqual(result.document.content,page);
  await assert.rejects(()=>app.update({id:'stranger'},ent.invitationId,{content:page}));
  const broken=structuredClone(page);broken.elements[0].style={width:999};await assert.rejects(()=>app.update(user,ent.invitationId,{content:broken}));
  const inject=structuredClone(page);inject.elements[0].props.data.palette='red;display:none';await assert.rejects(()=>app.update(user,ent.invitationId,{content:inject}));
  if(!palette){inject.elements[0].props.data.palette='rose';await assert.rejects(()=>app.update(user,ent.invitationId,{content:inject}));}
 }finally{await rm(dir,{recursive:true,force:true});}
});
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const {RenderElement}=load('src/builder/RenderElement.tsx');
const {PreviewViewContext}=load('src/components/public/PreviewView.tsx');
for(const slug of slugs.filter(s=>s!=='pinvite-adrian-clara'))test(`${slug}: public renderer consumes saved customer names and cover media`,()=>{
 let page={elements:buildTemplateElements(slug)};
 for(const key of ['groom','bride','coverImage']){const f=extractGroups(page).flatMap(g=>g.fields).find(f=>f.path.at(-1)===key);page=applyField(page,f.elementId,f.path,key==='coverImage'?'/uploads/real-customer.jpg':'Kustomer');}
 const markup=renderToStaticMarkup(React.createElement(PreviewViewContext.Provider,{value:'cover'},React.createElement(RenderElement,{node:page.elements[0]})));
 assert.match(markup,/Kustomer/);assert.match(markup,/real-customer.jpg/);
});
test('Delia per-section photo override is an array and preserves other chapter overrides',()=>{
 let page={elements:buildTemplateElements('pinvite-delia')};let id=page.elements[0].id;
 page=applyField(page,id,['data','backgroundPhotos','event',0],'/event.jpg');
 page=applyField(page,id,['data','backgroundPhotos','closing',0],'/closing.jpg');
 assert.deepEqual(page.elements[0].props.data.backgroundPhotos.event,['/event.jpg']);
 assert.deepEqual(page.elements[0].props.data.backgroundPhotos.closing,['/closing.jpg']);
});
const palettes=load('src/lib/kb/templatePersonalization.ts');
test('safe palettes are scoped; fixed themes and forged values cannot alter colours',()=>{
 for(const slug of slugs){const type=buildTemplateElements(slug)[0].type;
 assert.equal(palettes.templatePaletteCss(type,'original'),'');
 assert.equal(palettes.templatePaletteCss(type,'navy;display:none'),'');
 if(['sela','pinvite-minimalis','satu-tim'].includes(slug))assert.equal(palettes.templatePaletteCss(type,'navy'),'');
 else assert.match(palettes.templatePaletteCss(type,'navy'),/data-kb-palette/);
 }
});
test('Rona Ivory uses customer config in its actual iframe document and escapes script boundaries',()=>{
 const {buildWeddingDocument}=load('src/builder/templates/WeddingInvitation.tsx');
 const html=buildWeddingDocument({couple:'Rizki & Mentari',data:{coverImage:'/uploads/customer.jpg',groom:'Rizki',bride:'Mentari',quote:'</script><script>bad()</script>'}},'navy');
 assert.match(html,/const config=\{"couple":"Rizki & Mentari"/);
 assert.match(html,/customer.jpg/);assert.match(html,/--forest:#293f59/);
 assert.doesNotMatch(html,/<script>bad\(\)/);
 assert.match(html,/\\u003c\/script>/);
});
test('repeat short-name edits keep automatically linked full names synchronized',()=>{
 let page={elements:buildTemplateElements('heritage')};const id=page.elements[0].id;
 page=applyField(page,id,['data','groom'],'Rizki');page=applyField(page,id,['data','groom'],'Rizki Baru');
 assert.equal(page.elements[0].props.data.groomFull,'Rizki Baru');
 page=applyField(page,id,['data','groomFull'],'Rizki Pratama');page=applyField(page,id,['data','groom'],'Riz');
 assert.equal(page.elements[0].props.data.groomFull,'Rizki Pratama');
});
test('free duplicate builds the floral design and remains content-editable under its own purchase ID',()=>{
 const elements=buildTemplateElements('mekar-cerita-gratis');assert.equal(elements.length,1);assert.equal(elements[0].type,'template-taman-cerita');
 const fields=extractGroups({elements}).flatMap(group=>group.fields);
 assert.ok(fields.some(field=>field.path.at(-1)==='groom'));assert.ok(fields.some(field=>field.path.at(-1)==='bride'));
});
