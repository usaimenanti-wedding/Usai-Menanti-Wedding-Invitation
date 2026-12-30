import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const slugs=['ivory-botanical','premium-romance'];
for(const slug of slugs){
 const html=readFileSync(`src/builder/templates/html/${slug}.html`,'utf8');const defaults=JSON.parse(readFileSync(`src/builder/templates/html/${slug}.json`));const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 test(`${slug}: scripts parse and all packaged media exist`,()=>{new vm.Script(script);const paths=new Set([...html.matchAll(/\/template-media\/[\w./-]+/g)].map(m=>m[0]));function visit(v){if(typeof v==='string'&&v.startsWith('/template-media/'))paths.add(v);else if(v&&typeof v==='object')Object.values(v).forEach(visit)}visit(defaults);assert.ok(paths.size>20);for(const p of paths)assert.ok(existsSync('public'+p),p);assert.doesNotMatch(html,/localStorage|fetch\(endpoint|rsvpEndpoint,\{|cdnjs\.cloudflare|cdn\.jsdelivr/)});
 test(`${slug}: saved couple and event data replace original source defaults`,()=>{
 const data={...defaults,groom:'Farid',bride:'Intan',groomPhoto:'javascript:alert(1)',akad:{...defaults.akad,time:'09.30 WIB',venue:'Taman Baru'},gallery:['/uploaded/new.jpg']};const ctx={window:{KB_INVITATION:{data,guestName:'Rina'}},URLSearchParams};vm.createContext(ctx);let code=script.slice(script.indexOf('const KB='));if(slug==='ivory-botanical')code=code.slice(0,code.indexOf('/* ═══ helper'))+';globalThis.result=C;';else code=code.slice(0,code.indexOf('\n(() =>'))+';globalThis.result=window.CONFIG;';vm.runInContext(code,ctx);const c=ctx.result;assert.equal(c.groom||c.groomNick,'Farid');assert.equal(c.bride||c.brideNick,'Intan');assert.equal(c.akad?.time||c.akadTime,'09.30 WIB');assert.equal(c.groomPhoto??c.images.groom,'');assert.equal(c.gallery[0],'/uploaded/new.jpg');
 });
 test(`${slug}: preview cannot submit guest data`,()=>{const code=script.match(/const guestAction=el=>\{[^\n]+/)[0];const posted=[],status={textContent:''};const ctx={KB:{publicActions:false},parent:{postMessage:m=>posted.push(m)}};vm.createContext(ctx);vm.runInContext(code+';guestAction(status)',Object.assign(ctx,{status}));assert.equal(posted.length,0);assert.match(status.textContent,/Pratinjau/);ctx.KB.publicActions=true;vm.runInContext('guestAction(status)',ctx);assert.equal(posted[0].type,'kb-html-rsvp')});
}
test('both templates count as standalone invitations without duplicate guest covers',()=>{const s=readFileSync('src/builder/types.ts','utf8');const fn=s.match(/export function isPinviteTemplate\([^]*?\n\}/)[0].replace('export ','');const ctx={};vm.createContext(ctx);vm.runInContext(ts.transpileModule(fn,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText+';globalThis.matches='+JSON.stringify(slugs)+'.map(x=>isPinviteTemplate("template-"+x));',ctx);assert.deepEqual(Array.from(ctx.matches),[true,true]);});
