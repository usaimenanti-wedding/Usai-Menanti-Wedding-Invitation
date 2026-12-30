import {test} from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {load} from './helpers/template-loader.mjs';
const dates=load('src/lib/kb/weddingDate.ts');
const {WeddingDateField}=load('src/components/dashboard/WeddingDateField.tsx');
const {extractGroups,applyField}=load('src/lib/kb/contentFields.ts'),{buildTemplateElements}=load('src/lib/kb/catalog.ts');
test('date/time inputs produce explicit Indonesian offsets independently of browser timezone',()=>{
 for(const zone of ['+07:00','+08:00','+09:00']){const parts={date:'2027-01-20',time:'08:30',zone};const iso=dates.weddingDateValue(parts);assert.equal(iso,'2027-01-20T08:30:00'+zone);assert.deepEqual(dates.weddingDateParts(iso),parts);assert.equal(dates.weddingDateLabel(iso,true),'Rabu, 20 Januari 2027');}
 assert.deepEqual(dates.weddingDateParts('2027-01-20T01:30:00Z'),{date:'2027-01-20',time:'08:30',zone:'+07:00'});
});
test('incomplete dates and impossible calendar values never become saved timestamps',()=>{
 for(const date of ['','2027-02-29','2027-04-31','not-a-date'])assert.throws(()=>dates.weddingDateValue({date,time:'08:00',zone:'+07:00'}));
 assert.throws(()=>dates.weddingDateValue({date:'2027-01-20',time:'25:00',zone:'+07:00'}));
 assert.throws(()=>dates.weddingDateValue({date:'2027-01-20',time:'08:00',zone:'Invalid/Time_Zone'}));
 assert.equal(dates.weddingDateValue({date:'2028-02-29',time:'00:00',zone:'+07:00'}),'2028-02-29T00:00:00+07:00');
});
for(const slug of ['sekar-pendopo','hening-antara','taman-cerita','pinvite-joglo','sela','satu-tim','pinvite-adrian-clara','pinvite-ultra-mewah','pinvite-botanical','pinvite-cinematic','heritage','islamic-luxury','pinvite-minimalis','pinvite-delia','ayu-dimas'])test(`${slug}: one date picker updates visible date and countdown atomically`,()=>{
 const page={elements:buildTemplateElements(slug)},groups=extractGroups(page),group=groups.find(g=>g.title==='Tanggal');
 assert.equal(group.fields.length,1);assert.equal(group.fields[0].kind,'datetime');const f=group.fields[0];
 const next=applyField(page,f.elementId,f.path,'2027-01-20T08:30:00+08:00');const data=next.elements[0].props.data;
 assert.equal(data.targetDate,'2027-01-20T08:30:00+08:00');assert.match(data.dateLong,/20 Januari 2027/);
 if(data.dateShort)assert.match(data.dateShort,/20[./-]01/);if(data.year)assert.equal(data.year,'2027');
 assert.deepEqual(next.elements[0].style,page.elements[0].style);
});
test('matching event dates follow main date; a separately scheduled reception is preserved',()=>{
 const patch=dates.weddingDatePatch('2028-02-29T09:00:00+07:00',{targetDate:'2027-09-19T08:00:00+07:00',dateLong:'19 September 2027',dateShort:'19/09',year:'2027',akad:{date:'Minggu, 19 September 2027',time:'08.00–10.00 WIB'},resepsi:{date:'Senin, 20 September 2027',time:'11.00'}});
 assert.equal(patch.akad.date,'Selasa, 29 Februari 2028');assert.equal(patch.akad.time,'08.00–10.00 WIB');assert.equal(patch.resepsi,undefined);assert.equal(patch.dateShort,'29/02');
});
test('matching Google Calendar link moves to new date/time and preserves event duration',()=>{
 const patch=dates.weddingDatePatch('2028-01-20T09:00:00+08:00',{targetDate:'2027-09-19T08:00:00+07:00',dateLong:'19 September 2027',calendarUrl:'https://www.google.com/calendar/render?action=TEMPLATE&dates=20270919T080000/20270919T130000'});
 const url=new URL(patch.calendarUrl);assert.equal(url.searchParams.get('dates'),'20280120T010000Z/20280120T060000Z');assert.equal(url.searchParams.get('ctz'),'Asia/Makassar');
});
test('date UI exposes calendar, time, timezone and readable example rather than an ISO text field',()=>{
 const html=renderToStaticMarkup(React.createElement(WeddingDateField,{value:'2027-09-19T08:00:00+07:00',displayValue:'20 Januari 2027',onChange:()=>{}}));
 assert.match(html,/type="date"/);assert.match(html,/type="time"/);assert.match(html,/Zona waktu/);assert.match(html,/Terapkan tanggal/);assert.match(html,/Tanggal tampilan sebelumnya berbeda/);assert.doesNotMatch(html,/value="2027-09-19T08:00:00/);
});
test('partial event data from onboarding retains date fields and customer venue during date edits',()=>{
 for(const slug of ['sekar-pendopo','hening-antara','taman-cerita','pinvite-joglo','sela','satu-tim','pinvite-adrian-clara','pinvite-ultra-mewah','pinvite-botanical','pinvite-cinematic','heritage','islamic-luxury','pinvite-minimalis','pinvite-delia','ayu-dimas']){
  const page={elements:buildTemplateElements(slug)};page.elements[0].props.data={...page.elements[0].props.data,akad:{venue:'Tempat Pelanggan'}};
  const fields=extractGroups(page).flatMap(g=>g.fields);assert.ok(fields.find(f=>f.path.join('.')==='data.akad.date'),slug);
  const f=fields.find(f=>f.kind==='datetime');const next=applyField(page,f.elementId,f.path,'2028-01-20T09:00:00+07:00');
  assert.equal(next.elements[0].props.data.akad?.venue,'Tempat Pelanggan');
 }
});
