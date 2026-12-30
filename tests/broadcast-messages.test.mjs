import {test} from 'node:test';
import assert from 'node:assert/strict';
import {load} from './helpers/template-loader.mjs';
const {MESSAGE_TEMPLATES,buildCustomMessage,DEFAULT_CUSTOM_MESSAGE,whatsappHref}=load('src/lib/kb/messages.ts');
const ctx={guestName:'Nisa & keluarga',couple:'Faris & Rania',date:'20 Januari 2027',venue:'Bandung',link:'https://kisahberdua.id/faris-rania/nisa'};
test('Islamic message uses Arabic honorific and keeps personal invitation details',()=>{
 const message=MESSAGE_TEMPLATES.find(t=>t.id==='islami').build(ctx);
 assert.ok(message.includes('Allah ﷻ'));assert.ok(!/SWT/.test(message));
 for(const value of Object.values(ctx))assert.ok(message.includes(value));
 assert.ok(decodeURIComponent(whatsappHref('08123456789',message)).includes('Allah ﷻ'));
});
test('custom message preserves another language and line breaks while personalizing every guest',()=>{
 const text='Dear {nama_tamu},\n\nJoin {mempelai} on {tanggal} at {lokasi}.\n{tautan}';
 const message=buildCustomMessage(text,ctx);
 assert.equal(message,`Dear ${ctx.guestName},\n\nJoin ${ctx.couple} on ${ctx.date} at ${ctx.venue}.\n${ctx.link}`);
 const other=buildCustomMessage(text,{...ctx,guestName:'Budi',link:'https://kisahberdua.id/faris-rania/budi'});
 assert.ok(!other.includes('/nisa'));assert.ok(other.includes('Dear Budi,'));
});
test('omitted link token still includes the recipient link; empty draft stays empty',()=>{
 assert.equal(buildCustomMessage('Halo {nama_tamu}',ctx),`Halo ${ctx.guestName}\n\n${ctx.link}`);
 assert.equal(buildCustomMessage(' \n ',ctx),'');
 assert.equal(buildCustomMessage('{tautan}',ctx),ctx.link);
});
test('replacement is single pass and does not reinterpret guest-provided tokens',()=>{
 assert.equal(buildCustomMessage('Halo {nama_tamu}\n{tautan}',{...ctx,guestName:'{mempelai}'}),`Halo {mempelai}\n${ctx.link}`);
 assert.ok(buildCustomMessage('Hello {unknown}\n{tautan}',ctx).includes('{unknown}'));
});
test('default custom draft resolves all fields without leaking placeholders',()=>{
 const message=buildCustomMessage(DEFAULT_CUSTOM_MESSAGE,ctx);
 for(const value of Object.values(ctx))assert.ok(message.includes(value));
 assert.ok(!/\{\w+\}/.test(message));
});
