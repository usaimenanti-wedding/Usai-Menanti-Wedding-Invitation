import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createRequire } from 'node:module';
import ts from 'typescript';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const require = createRequire(import.meta.url), cache = new Map();
// Server-render the actual template and contexts without browser-only motion or CSS.
const motion = new Proxy({}, { get: (_, tag) => ({children, initial, animate, whileInView, viewport, transition, ...props}) => React.createElement(tag, props, children) });
function load(file) {
  file = resolve(file);
  if (cache.has(file)) return cache.get(file).exports;
  const mod = { exports: {} }; cache.set(file, mod);
  const output = ts.transpileModule(readFileSync(file, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText;
  const local = id => {
    if (id.endsWith('.css')) return {};
    if (id === 'framer-motion') return { motion, useReducedMotion: () => false };
    if (id === 'lucide-react') return new Proxy({}, {get:()=>props=>React.createElement('svg', props)});
    if (id.startsWith('@/') || id.startsWith('.')) {
      const target = id.startsWith('@/') ? resolve('src', id.slice(2)) : resolve(dirname(file), id);
      return load(existsSync(target + '.tsx') ? target + '.tsx' : target + '.ts');
    }
    return require(id);
  };
  new Function('require','module','exports',output)(local,mod,mod.exports); return mod.exports;
}
const { SatuTim } = load('src/builder/templates/SatuTim.tsx');
const { PublicGuestActionsContext, PublicActionsContext } = load('src/components/public/PreviewView.tsx');
function render(value=null, live=false) {
  return renderToStaticMarkup(React.createElement(PublicActionsContext.Provider,{value:live},React.createElement(PublicGuestActionsContext.Provider,{value},React.createElement(SatuTim,{editing:true}))));
}
test('preview exposes wishes inputs but cannot submit or pretend to save',()=>{
  const html=render();
  assert.match(html,/Pratinjau formulir ucapan/);
  assert.match(html,/textarea[^>]+name="wish-message"/);
  assert.match(html,/<button[^>]+disabled=""[^>]*>[\s\S]*?Kirim Ucapan/);
  assert.match(html,/Pengiriman dinonaktifkan pada preview/);
  assert.match(html,/4 contoh ucapan/);
  assert.match(html,/Naufal &amp; Annisa/);
  assert.match(html,/Keluarga Wicaksana/);
});
test('public guest form is placed exactly once inside the invitation wishes section',()=>{
  const html=render({content:React.createElement('form',{'data-live-guest-form':'true'},'Server-backed guest actions'),rsvpEnabled:true,wishesEnabled:true},true);
  assert.equal((html.match(/data-live-guest-form=/g)||[]).length,1);
  assert.match(html,/id="ucapan"[\s\S]*data-live-guest-form/);
  assert.doesNotMatch(html,/Pratinjau formulir ucapan/);
  assert.doesNotMatch(html,/Contoh ucapan tamu/);
});
test('invitation settings can hide both wishes section and its navigation button',()=>{
  const html=render({content:null,rsvpEnabled:false,wishesEnabled:false},true);
  assert.doesNotMatch(html,/id="ucapan"/);
  assert.doesNotMatch(html,/<span>Ucapan<\/span>/);
});
