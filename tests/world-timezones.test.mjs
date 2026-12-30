import{test}from'node:test';import assert from'node:assert/strict';import{load}from'./helpers/template-loader.mjs';
const dates=load('src/lib/kb/weddingDate.ts'),zones=load('src/lib/kb/timeZones.ts');
const{extractGroups,applyField}=load('src/lib/kb/contentFields.ts'),{buildTemplateElements}=load('src/lib/kb/catalog.ts');
test('catalog includes searchable Kuala Lumpur and worldwide IANA cities',()=>{
 assert.ok(zones.WEDDING_ZONES.find(z=>z.value==='Asia/Kuala_Lumpur'&&z.label.includes('Malaysia')));
 for(const value of ['Asia/Singapore','Asia/Tokyo','Asia/Dubai','Europe/London','Australia/Sydney','America/New_York','UTC'])assert.ok(zones.WEDDING_ZONES.find(z=>z.value===value),value);
 assert.ok(zones.WEDDING_ZONES.length>100);
});
for(const [zone,date,offset]of[
 ['Asia/Kuala_Lumpur','2027-01-20','+08:00'],['Asia/Kathmandu','2027-01-20','+05:45'],['Asia/Kolkata','2027-01-20','+05:30'],['Europe/London','2027-01-20','+00:00'],['Europe/London','2027-07-20','+01:00'],['America/New_York','2027-01-20','-05:00'],['America/New_York','2027-07-20','-04:00'],['Australia/Sydney','2027-01-20','+11:00'],['Australia/Sydney','2027-07-20','+10:00'],['UTC','2027-01-20','+00:00'],
])test(`${zone} ${date} uses offset ${offset} without changing the local wedding day`,()=>{
 const value=dates.weddingDateValue({date,time:'00:30',zone});assert.equal(value,`${date}T00:30:00${offset}`);
 const parts=dates.weddingDateParts(value,zone);assert.equal(parts.date,date);assert.equal(parts.time,'00:30');
 assert.match(dates.weddingDateLabel(value,false,zone),new RegExp(date.slice(8)+' '));
});
test('skipped DST hours are rejected and repeated hours expose two explicit choices',()=>{
 assert.throws(()=>dates.weddingDateValue({date:'2027-03-14',time:'02:30',zone:'America/New_York'}),/waktu musiman/);
 const parts={date:'2027-11-07',time:'01:30',zone:'America/New_York'};
 assert.deepEqual(zones.weddingOffsets(parts.date,parts.time,parts.zone),['-04:00','-05:00']);
 for(const offset of ['-04:00','-05:00']){const value=dates.weddingDateValue({...parts,offset});assert.ok(value.endsWith(offset));assert.equal(dates.weddingDateParts(value,parts.zone).offset,offset);}
});
for(const slug of ['sekar-pendopo','hening-antara','taman-cerita','pinvite-joglo','sela','satu-tim','pinvite-adrian-clara','pinvite-ultra-mewah','pinvite-botanical','pinvite-cinematic','heritage','islamic-luxury','pinvite-minimalis','pinvite-delia','ayu-dimas'])test(`${slug}: Kuala Lumpur identity survives saving independently of matching WITA offset`,()=>{
 const page={elements:buildTemplateElements(slug)},field=extractGroups(page).flatMap(g=>g.fields).find(f=>f.kind==='datetime');
 const next=applyField(page,field.elementId,field.path,'2027-01-20T08:30:00+08:00',{timeZone:'Asia/Kuala_Lumpur'});
 assert.equal(next.elements[0].props.data.timeZone,'Asia/Kuala_Lumpur');const saved=extractGroups(next).flatMap(g=>g.fields).find(f=>f.kind==='datetime');
 assert.equal(saved.timeZone,'Asia/Kuala_Lumpur');assert.equal(dates.weddingDateParts(saved.value,saved.timeZone).zone,'Asia/Kuala_Lumpur');
});
test('international calendar links retain selected IANA zone and exact instant',()=>{
 const patch=dates.weddingDatePatch('2027-07-20T08:30:00-04:00',{targetDate:'2027-01-20T08:30:00-05:00',timeZone:'America/New_York',dateLong:'20 Januari 2027',calendarUrl:'https://www.google.com/calendar/render?action=TEMPLATE&dates=20270120T083000/20270120T133000'},'America/New_York');
 assert.equal(patch.timeZone,'America/New_York');assert.equal(patch.dateLong,'20 Juli 2027');const url=new URL(patch.calendarUrl);assert.equal(url.searchParams.get('ctz'),'America/New_York');assert.equal(url.searchParams.get('dates'),'20270720T123000Z/20270720T173000Z');
});
import{validatePersonalization}from'../server/domain/personalization.mjs';
test('server permits valid time-zone metadata and rejects forged zones',()=>{
 const before={elements:buildTemplateElements('taman-cerita')},field=extractGroups(before).flatMap(g=>g.fields).find(f=>f.kind==='datetime');
 const after=applyField(before,field.elementId,field.path,'2027-07-20T08:30:00+08:00',{timeZone:'Asia/Kuala_Lumpur'});assert.doesNotThrow(()=>validatePersonalization(before,after));
 const bad=structuredClone(after);bad.elements[0].props.data.timeZone='Not/A_Real_Zone';assert.throws(()=>validatePersonalization(before,bad));
});
