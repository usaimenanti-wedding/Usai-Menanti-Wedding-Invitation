import{test}from'node:test';import assert from'node:assert/strict';import{load}from'./helpers/template-loader.mjs';
const {readGuestReceipt,saveGuestReceipt,guestReceiptKey}=load('src/lib/kb/guestReceiptStorage.ts');
const storage=()=>{const values=new Map();return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),clear:()=>values.clear()};};
test('receipt survives closing the session; old session receipts migrate to durable storage',()=>{
 const prevLocal=globalThis.localStorage,prevSession=globalThis.sessionStorage;
 try{
  globalThis.localStorage=storage();globalThis.sessionStorage=storage();
  saveGuestReceipt('receipt','opaque-token');globalThis.sessionStorage.clear();assert.equal(readGuestReceipt('receipt'),'opaque-token');
  globalThis.sessionStorage.setItem('legacy','old-token');assert.equal(readGuestReceipt('legacy'),'old-token');globalThis.sessionStorage.clear();assert.equal(readGuestReceipt('legacy'),'old-token');
 }finally{globalThis.localStorage=prevLocal;globalThis.sessionStorage=prevSession;}
});
test('blocked storage does not prevent confirmation and guest keys remain isolated',()=>{
 const prevLocal=globalThis.localStorage,prevSession=globalThis.sessionStorage;
 const blocked={getItem:()=>{throw Error('blocked');},setItem:()=>{throw Error('blocked');}};
 try{
  globalThis.localStorage=blocked;globalThis.sessionStorage=storage();saveGuestReceipt('receipt','token');assert.equal(readGuestReceipt('receipt'),'token');
  globalThis.sessionStorage=blocked;assert.doesNotThrow(()=>saveGuestReceipt('receipt','token'));assert.equal(readGuestReceipt('receipt'),null);
  assert.notEqual(guestReceiptKey('wedding','guest-a'),guestReceiptKey('wedding','guest-b'));
  assert.notEqual(guestReceiptKey('one','guest-a'),guestReceiptKey('two','guest-a'));
  assert.equal(guestReceiptKey('one','guest-a',null),guestReceiptKey('one','guest-a','resolved-id'));
 }finally{globalThis.localStorage=prevLocal;globalThis.sessionStorage=prevSession;}
});
