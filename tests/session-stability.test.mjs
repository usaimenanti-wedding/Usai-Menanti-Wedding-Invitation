import {test} from 'node:test';
import assert from 'node:assert/strict';
import {load} from './helpers/template-loader.mjs';
import {createRateLimiter} from '../server/rate-limit.mjs';
const {createSessionRecovery}=load('src/lib/data/sessionRecovery.ts');
const {dashboardQueryDefaults}=load('src/lib/data/requestPolicy.ts');
const user={id:'owner',role:'user'};
function fixture(verify,current=user){let clock=1000,value=current;const commits=[];const recovery=createSessionRecovery({read:()=>value,verify,commit:v=>{value=v;commits.push(v);},now:()=>clock});return {recovery,commits,advance:n=>clock+=n,get value(){return value;},set value(v){value=v;}};}
test('30 simultaneous session checks share one request; navigation reuses a short verified cache',async()=>{
 let calls=0;const f=fixture(async()=>{calls++;await Promise.resolve();return user;});
 const values=await Promise.all(Array.from({length:30},()=>f.recovery.get()));
 assert.equal(calls,1);assert.ok(values.every(v=>v.id==='owner'));
 await f.recovery.get();assert.equal(calls,1);f.advance(31000);await f.recovery.get();assert.equal(calls,2);
});
for(const kind of ['rate limit','network','server'])test(`${kind} preserves a current session and backs off`,async()=>{
 let calls=0;const error=kind==='rate limit'?{status:429,retryAfter:60}:kind==='server'?{status:503}:new TypeError('offline');
 const f=fixture(async()=>{calls++;throw error;});
 assert.equal(await f.recovery.get(),user);assert.equal(await f.recovery.get(),user);assert.equal(calls,1);assert.deepEqual(f.commits,[]);
 f.advance(kind==='rate limit'?61000:6000);await f.recovery.get();assert.equal(calls,2);
});
test('unknown session during outage surfaces an error rather than claiming signed-out state',async()=>{
 const f=fixture(async()=>{throw Object.assign(Error('temporary'),{status:429,retryAfter:30});},null);
 await assert.rejects(()=>f.recovery.get(),/temporary/);await assert.rejects(()=>f.recovery.get(),/temporary/);assert.deepEqual(f.commits,[]);
});
for(const result of ['null','401'])test(`confirmed invalid session (${result}) clears identity`,async()=>{
 const f=fixture(async()=>{if(result==='401')throw {status:401};return null;});
 assert.equal(await f.recovery.get(),null);assert.equal(f.value,null);
});
test('an old session request cannot restore a user after explicit logout',async()=>{
 let resolve;const f=fixture(()=>new Promise(r=>resolve=r));const pending=f.recovery.get();
 f.value=null;f.recovery.reset();resolve(user);assert.equal(await pending,null);assert.deepEqual(f.commits,[]);
});
test('a late response from a previous account cannot replace a newly signed-in account',async()=>{
 let resolve;const f=fixture(()=>new Promise(r=>resolve=r));const pending=f.recovery.get();
 const next={id:'new-user'};f.value=next;f.recovery.accept();resolve(user);assert.equal(await pending,next);assert.deepEqual(f.commits,[]);
});
test('session reads do not spend credential attempts; genuine login attempts stay limited',()=>{
 const limiter=createRateLimiter();const input={ip:'127.0.0.1'};
 for(let i=0;i<50;i++)limiter.consume({...input,path:'/auth/me',method:'GET',userId:'owner'});
 for(let i=0;i<15;i++)limiter.consume({...input,path:'/auth/login',method:'POST'});
 assert.throws(()=>limiter.consume({...input,path:'/auth/register',method:'POST'}),e=>e.status===429&&e.retryAfter>0);
 assert.doesNotThrow(()=>limiter.consume({...input,path:'/auth/me',method:'GET',userId:'owner'}));
});
test('dashboard capacity is isolated by user and rate-limit window expires',()=>{
 let clock=0;const limiter=createRateLimiter({now:()=>clock});
 for(let i=0;i<240;i++)limiter.consume({ip:'same-proxy',userId:'one',path:'/app/private/invitations',method:'GET'});
 assert.throws(()=>limiter.consume({ip:'same-proxy',userId:'one',path:'/app/private/invitations',method:'GET'}),{status:429});
 assert.doesNotThrow(()=>limiter.consume({ip:'same-proxy',userId:'two',path:'/app/private/invitations',method:'GET'}));
 clock=60001;assert.doesNotThrow(()=>limiter.consume({ip:'same-proxy',userId:'one',path:'/app/private/invitations',method:'GET'}));
});
test('authentication and rate-limit errors do not trigger automatic query retries',()=>{
 for(const status of [400,401,403,404,409,429])assert.equal(dashboardQueryDefaults.retry(0,{status}),false);
 assert.equal(dashboardQueryDefaults.retry(0,{status:503}),true);assert.equal(dashboardQueryDefaults.retry(2,{status:503}),false);
});
const {commerce}=load('src/lib/commerce/client.ts');
test('concurrent identical GETs share transport; writes are never silently retried',async()=>{
 const original=globalThis.fetch;let calls=0;
 try{
  globalThis.fetch=async()=>{calls++;await Promise.resolve();return new Response(JSON.stringify({ok:true}),{headers:{'content-type':'application/json'}});};
  await Promise.all(Array.from({length:20},()=>commerce('/test/shared-read')));assert.equal(calls,1);
  await commerce('/test/shared-read');assert.equal(calls,2);
  globalThis.fetch=async()=>{calls++;throw new TypeError('offline');};
  await assert.rejects(()=>commerce('/test/write-once',{value:1}));assert.equal(calls,3);
 }finally{globalThis.fetch=original;}
});
test('transport honours Retry-After without repeatedly hitting the blocked endpoint',async()=>{
 const original=globalThis.fetch;let calls=0;
 try{
  globalThis.fetch=async()=>{calls++;return new Response(JSON.stringify({error:'temporary rate limit'}),{status:429,headers:{'content-type':'application/json','retry-after':'60'}});};
  await assert.rejects(()=>commerce('/test/limited'),e=>e.status===429&&e.retryAfter===60);
  await assert.rejects(()=>commerce('/test/limited'),{status:429});assert.equal(calls,1);
 }finally{globalThis.fetch=original;}
});
