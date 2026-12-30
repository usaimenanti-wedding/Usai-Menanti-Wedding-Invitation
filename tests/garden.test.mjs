import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync('src/builder/templates/html/garden.html','utf8');
const defaults=JSON.parse(readFileSync('src/builder/templates/html/garden.json','utf8'));
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function config(data={}) {
 const ctx={window:{KB_INVITATION:{data:{...defaults,...data},guestName:'Tamu Pengujian'}},URLSearchParams};
 vm.createContext(ctx);vm.runInContext(script.slice(0,script.indexOf('const RM='))+';globalThis.result=CFG;',ctx);return ctx.result;
}
test('saved content replaces names, portraits, story, events and gallery',()=>{
 const c=config({groom:'Farid',bride:'Intan',groomPhoto:'/uploaded/farid.jpg',stories:[{chapter:'2025',title:'Bertemu',text:'Di taman'}],akad:{time:'09.00 WIB',venue:'Taman Baru',address:'Jalan Baru'},gallery:['/uploaded/photo.jpg']});
 assert.equal(c.groom.n,'Farid');assert.equal(c.bride.n,'Intan');assert.equal(c.groom.photo,'/uploaded/farid.jpg');assert.equal(c.events[0].time,'09.00 WIB');assert.equal(c.venue.name,'Taman Baru');assert.equal(c.story[0].d,'Di taman');assert.equal(c.gallery[0].src,'/uploaded/photo.jpg');
});
test('editable text and media cannot create executable markup',()=>{
 const c=config({bride:'<img src=x onerror=alert(1)>',bridePhoto:'javascript:alert(1)',gallery:['/photo.jpg\") onload="bad']});
 assert.doesNotMatch(c.bride.n,/<img/);assert.equal(c.bride.photo,'');assert.doesNotMatch(c.gallery[0].src,/["'<>\s()]/);
});
test('Garden uses local assets including music and animation runtime',()=>{
 const paths=new Set([...html.matchAll(/\/template-media\/garden\/[\w./-]+/g)].map(m=>m[0]));
 function visit(v){if(typeof v==='string'&&v.startsWith('/template-media/'))paths.add(v);else if(v&&typeof v==='object')Object.values(v).forEach(visit)}visit(defaults);
 assert.ok(paths.size>=60);for(const p of paths)assert.ok(existsSync('public'+p),p);
 assert.ok(readFileSync('public'+defaults.musicSrc).length>10000);
 assert.doesNotMatch(html,/localStorage|wa\.me|SoundHelix|cdnjs\.cloudflare/);
 new vm.Script(script);
});
test('preview actions do not persist messages or send WhatsApp',()=>{
 const actions=script.slice(script.indexOf('const guestAction='),script.indexOf('function bind(s)'));
 const messages=[],toasts=[];const ctx={KB:{publicActions:false},parent:{postMessage:m=>messages.push(m)},toast:m=>toasts.push(m)};vm.createContext(ctx);vm.runInContext(actions+';guestAction();',ctx);assert.equal(messages.length,0);assert.equal(toasts.length,1);
 ctx.KB.publicActions=true;vm.runInContext('guestAction()',ctx);assert.equal(messages[0].type,'kb-html-rsvp');
});

test('long content scrolls before a gesture can advance the slide',()=>{
 const code=script.slice(script.indexOf('function canLeaveContent('),script.indexOf('let tx,ty;',script.indexOf('function canLeaveContent(')));
 const stage={},parent={parentElement:stage,scrollHeight:600,clientHeight:600,scrollTop:0,styleOverflow:'hidden'},content={parentElement:parent,scrollHeight:1000,clientHeight:500,scrollTop:200,styleOverflow:'auto'};
 const target={closest:s=>s==='input,textarea,select,#lb,#nav'?null:content};
 const ctx={stage,getComputedStyle:e=>({overflowY:e.styleOverflow}),target};vm.createContext(ctx);vm.runInContext(code,ctx);
 assert.equal(vm.runInContext('canLeaveContent(target,1)',ctx),false);assert.equal(vm.runInContext('canLeaveContent(target,-1)',ctx),false);
 content.scrollTop=500;assert.equal(vm.runInContext('canLeaveContent(target,1)',ctx),true);assert.equal(vm.runInContext('canLeaveContent(target,-1)',ctx),false);
 content.scrollTop=0;assert.equal(vm.runInContext('canLeaveContent(target,-1)',ctx),true);
});
test('gallery counter, complete image and restored controls follow next and close',()=>{
 const nodes=Object.fromEntries(['#lb','#lbx','#lbimage','#lb-count','#nav','#music'].map(k=>[k,{classList:{contains:()=>false,add(){},remove(){}},focus(){}}]));
 const ctx={CFG:{gallery:[{src:'/one.jpg'},{src:'/two.jpg'}]},P:{groom:'Raka',bride:'Alya'},stage:{inert:false},document:{activeElement:{focus(){}}},$:s=>nodes[s]};vm.createContext(ctx);
 const a=script.indexOf('let lastGalleryFocus;'),b=script.indexOf("$('#lbx').onclick",a);vm.runInContext(script.slice(a,b)+';lb(0);',ctx);
 assert.equal(nodes['#lbimage'].src,'/one.jpg');assert.equal(nodes['#lb-count'].textContent,'01 / 02');assert.equal(ctx.stage.inert,true);
 vm.runInContext('lb(2)',ctx);assert.equal(nodes['#lbimage'].src,'/one.jpg');vm.runInContext('lb(-1)',ctx);assert.equal(ctx.stage.inert,false);assert.equal(nodes['#nav'].inert,false);
});

test('trackpad momentum advances once until the gesture settles',()=>{
 const start=script.indexOf('let wheelSum=0,wheelConsumed=false,wheelEnd;');const code=script.slice(start,script.indexOf('/* ============ FEATURES',start));let handler,settle,next=0,previous=0;
 const ctx={cur:2,busy:false,lbOn:()=>false,canLeaveContent:()=>true,$:()=>({hidden:true}),clearTimeout(){},setTimeout(fn){settle=fn},addEventListener(type,fn){if(type==='wheel')handler=fn},nextSlide(){next++},previousSlide(){previous++}};vm.createContext(ctx);vm.runInContext(code,ctx);
 handler({deltaY:40,target:{}});assert.equal(next,0);handler({deltaY:40,target:{}});assert.equal(next,1);
 handler({deltaY:120,target:{}});handler({deltaY:70,target:{}});assert.equal(next,1);settle();handler({deltaY:100,target:{}});assert.equal(next,2);
 settle();handler({deltaY:-100,target:{}});assert.equal(previous,1);
 ctx.busy=true;settle();handler({deltaY:100,target:{}});assert.equal(next,2);
});
test('new botanical cutouts have higher native resolution and transparency',()=>{
 for(const name of ['floral-corner-v2.png','floral-bouquet-v2.png']){const b=readFileSync('public/template-media/garden/'+name);assert.equal(b.toString('ascii',1,4),'PNG');assert.ok(b.readUInt32BE(16)>1100);assert.ok(b.readUInt32BE(20)>1200);assert.ok([4,6].includes(b[25]));assert.ok(html.includes(name));}
});
