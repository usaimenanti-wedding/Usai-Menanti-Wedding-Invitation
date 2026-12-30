/** Public SEO configuration is injected at build time; no credentials belong here. */
export function validSiteOrigin(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.username || u.password || u.pathname !== '/' || u.search || u.hash || u.hostname === 'localhost' || /^127\./.test(u.hostname)) return '';
    return u.origin;
  } catch { return ''; }
}
export const SITE_URL = validSiteOrigin(import.meta.env?.VITE_SEO_SITE_URL || 'https://usaimenanti.com');
export const INDEXABLE = !!SITE_URL && import.meta.env?.VITE_SEO_INDEXABLE !== 'false';
export const BRAND = 'Usai Menanti';
export const HOME_TITLE = 'Undangan Digital Pernikahan Elegan | Usai Menanti';
export const HOME_DESCRIPTION = 'Buat undangan digital pernikahan dengan template elegan, galeri foto, RSVP, ucapan tamu, dan tautan personal. Wedding digital invitation dari Usai Menanti.';
export function absoluteUrl(path = '/') { return SITE_URL ? new URL(path, SITE_URL).href : ''; }
export function publicHead({ title, description, path = '/', noindex = false }) {
  const url = absoluteUrl(path);
  const image = absoluteUrl('/brand/usai-menanti-social.png');
  return {
    meta: [
      { title }, { name: 'description', content: description },
      { name: 'robots', content: INDEXABLE && !noindex ? 'index,follow,max-image-preview:large' : 'noindex,follow' },
      { property: 'og:site_name', content: BRAND }, { property: 'og:locale', content: 'id_ID' },
      { property: 'og:type', content: 'website' }, { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { name: 'twitter:card', content: 'summary_large_image' }, { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      ...(url ? [{ property: 'og:url', content: url }] : []),
      ...(image ? [{ property: 'og:image', content: image }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: 'Usai Menanti — Undangan Digital Pernikahan' }, { name: 'twitter:image', content: image }] : []),
    ],
    links: url ? [{ rel: 'canonical', href: url }] : [],
  };
}
export function homepageSchema() {
  if (!SITE_URL) return null;
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': absoluteUrl('/#organization'), name: BRAND, url: absoluteUrl('/'), logo: absoluteUrl('/brand/usai-menanti-social.png') },
    { '@type': 'WebSite', '@id': absoluteUrl('/#website'), name: BRAND, url: absoluteUrl('/'), inLanguage: 'id-ID', publisher: { '@id': absoluteUrl('/#organization') } },
    { '@type': 'Service', '@id': absoluteUrl('/#service'), name: 'Undangan Digital Pernikahan', alternateName: 'Wedding Digital Invitation', serviceType: 'Pembuatan undangan pernikahan digital', provider: { '@id': absoluteUrl('/#organization') }, url: absoluteUrl('/') },
  ] };
}
export function serializeSchema(value) { return JSON.stringify(value).replace(/</g, '\\u003c'); }
export function isPublicMarketingPath(path) { return path === '/' || /^\/templates\/?$/.test(path) || /^\/templates\/[a-z0-9-]+\/?$/.test(path) && !path.includes('mekar-cerita-gratis'); }
export function robotsText(origin = SITE_URL, enabled = INDEXABLE) {
  if (!origin || !enabled) return 'User-agent: *\nDisallow: /\n';
  // Private pages remain crawlable so Google can see their noindex response header.
  return `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /v1.0/\nSitemap: ${origin}/sitemap.xml\n`;
}
export function sitemapXml(origin = SITE_URL, enabled = INDEXABLE) {
  const entries = origin && enabled ? ['/', '/templates'].map(path => `<url><loc>${new URL(path, origin).href.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</loc></url>`).join('') : '';
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</urlset>`;
}
