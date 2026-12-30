import {test} from 'node:test';import assert from 'node:assert/strict';
import React from 'react';import {renderToStaticMarkup} from 'react-dom/server';
import {QRCodeSVG} from 'qrcode.react';import jsQR from 'jsqr';
import {load} from './helpers/template-loader.mjs';
const {stopCameraStream,cameraErrorMessage}=load('src/lib/kb/qrCamera.ts');
const {parseGuestbookCode}=load('src/lib/kb/guestbook.ts');
function raster(value){
 const svg=renderToStaticMarkup(React.createElement(QRCodeSVG,{value,marginSize:4,level:'M'}));
 const size=Number(svg.match(/viewBox="0 0 (\d+)/)[1]),scale=5,width=size*scale;
 const pixels=new Uint8ClampedArray(width*width*4).fill(255);
 const path=svg.match(/fill="#000000" d="([^"]+)"/)[1];
 for(const match of path.matchAll(/M(\d+)[, ](\d+)\s*h(\d+)v1H\d+z/g)){
  const[,xs,ys,ws]=match,x=Number(xs)*scale,y=Number(ys)*scale,w=Number(ws)*scale;
  for(let row=y;row<y+scale;row++)for(let col=x;col<x+w;col++){
   const offset=(row*width+col)*4;pixels[offset]=pixels[offset+1]=pixels[offset+2]=0;
  }
 }
 return {pixels,width};
}
test('camera decoder reads the same QR format generated for guest tickets',()=>{
 const token='12345678-1234-4234-8234-123456789012',url='https://kisahberdua.id/check-in/'+token;
 const{pixels,width}=raster(url);const decoded=jsQR(pixels,width,width,{inversionAttempts:'attemptBoth'});
 assert.equal(decoded?.data,url);assert.equal(parseGuestbookCode(decoded.data),token);
 assert.equal(jsQR(new Uint8ClampedArray(100*100*4).fill(255),100,100),null);
 assert.throws(()=>parseGuestbookCode('https://example.com/some-other-page'));
});
test('stopping camera releases every media track and tolerates an absent stream',()=>{
 let stopped=0;stopCameraStream({getTracks:()=>[{stop:()=>stopped++},{stop:()=>stopped++}]});assert.equal(stopped,2);assert.doesNotThrow(()=>stopCameraStream(null));
});
test('camera failure messages provide actionable manual fallback',()=>{
 for(const name of ['NotAllowedError','NotFoundError','InsecureContext','UnsupportedCamera'])assert.match(cameraErrorMessage({name}),/Tempel kode/);
 assert.match(cameraErrorMessage({name:'NotReadableError'}),/aplikasi lain/);
 assert.match(cameraErrorMessage(new Error('unknown')),/buka kembali/);
});
