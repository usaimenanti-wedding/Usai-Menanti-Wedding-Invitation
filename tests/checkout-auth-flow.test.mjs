import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load} from './helpers/template-loader.mjs';
const {orderAuthMode}=load('src/lib/commerce/authFlow.ts');
test('checkout selects registration only for a genuinely new account',()=>{
 assert.equal(orderAuthMode({claimed:false,requiresLogin:false}),'register');
 assert.equal(orderAuthMode({claimed:false,requiresLogin:true}),'login');
 assert.equal(orderAuthMode({claimed:true,requiresLogin:true}),'login');
 assert.equal(orderAuthMode({claimed:true}),'login');
});
test('registration conflict recovers to login and retains the order flow',()=>{
 const source=readFileSync('src/routes/auth.tsx','utf8');
 assert.match(source,/setMode\(orderAuthMode\(o\)\)/);
 assert.match(source,/status === 409/);
 assert.match(source,/requiresLogin:\s*true/);
 assert.match(source,/orderAuthMode\(paidOrder\) === "login"/);
 assert.match(source,/"\/orders\/" \+ search.order \+ "\/claim"/);
});
