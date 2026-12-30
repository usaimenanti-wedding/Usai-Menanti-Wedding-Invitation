import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validSiteOrigin, isPublicMarketingPath, robotsText, sitemapXml, serializeSchema, publicHead } from '../src/lib/seo.mjs';
test('SEO accepts HTTPS origins only, without credentials, paths or query strings', () => {
  assert.equal(validSiteOrigin('https://usaimenanti.example/'), 'https://usaimenanti.example');
  for (const bad of ['http://example.com', 'https://u:p@example.com', 'https://example.com/test', 'https://example.com/?x=1', 'https://localhost', 'javascript:alert(1)']) assert.equal(validSiteOrigin(bad), '');
});
test('only marketing routes are eligible, personal links and sample payments are excluded', () => {
  for (const path of ['/', '/templates', '/templates/taman-cerita']) assert.equal(isPublicMarketingPath(path), true);
  for (const path of ['/checkout', '/auth', '/admin', '/dashboard', '/u/couple', '/couple/guest', '/template-preview/taman-cerita', '/templates/mekar-cerita-gratis']) assert.equal(isPublicMarketingPath(path), false);
});
test('unconfigured builds do not advertise invented domains or permit indexing', () => {
  assert.match(robotsText('', false), /Disallow: \//);
  assert.doesNotMatch(sitemapXml('', false), /<url>/);
  assert.equal(publicHead({title:'Test', description:'Test', noindex:true}).meta.find(x=>x.name==='robots').content, 'noindex,follow');
});
test('enabled sitemap has absolute marketing URLs only and no fabricated dates', () => {
  const xml=sitemapXml('https://usaimenanti.example', true);
  assert.match(xml, /https:\/\/usaimenanti.example\/templates/);
  assert.doesNotMatch(xml, /checkout|guest|lastmod|priority/);
  assert.match(robotsText('https://usaimenanti.example', true), /Sitemap: https:\/\/usaimenanti.example\/sitemap.xml/);
});
test('structured JSON cannot break out of the script element', () => {
  assert.doesNotMatch(serializeSchema({name:'</script><script>alert(1)</script>'}), /</);
});
test('canonical and social metadata use the selected brand domain', () => {
  const h=publicHead({title:'Undangan',description:'Pernikahan',path:'/templates/taman-cerita'});
  assert.equal(h.links[0].href,'https://usaimenanti.com/templates/taman-cerita');
  assert.equal(h.meta.find(x=>x.property==='og:image').content,'https://usaimenanti.com/brand/usai-menanti-social.png');
});
