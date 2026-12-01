// Builds index.html, sitemap.xml and robots.txt from template.html + assets/projects.js.
// Run: node build.mjs
import fs from 'node:fs';

// ====== Change this when you connect your own domain (no trailing slash) ======
const SITE = 'https://odd-studio-alpha.vercel.app';
// Google Search Console HTML-tag verification code (content="..."), or leave empty.
const GSC = '';
// ==============================================================================

const dir = new URL('.', import.meta.url);
const raw = fs.readFileSync(new URL('assets/projects.js', dir), 'utf8');
const data = JSON.parse(raw.replace(/^window\.ODD_PROJECTS = /, '').replace(/;\s*$/, ''));

const jsonld = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'ODD Studio',
  alternateName: ['ODD', 'This is ODD'],
  slogan: 'Odd thinking... on point things',
  description: 'Exhibition booth, event and car display design studio in Egypt. ستوديو تصميم بوثات معارض وفعاليات في مصر.',
  url: SITE + '/',
  logo: SITE + '/assets/odd-logo.png',
  image: SITE + '/assets/og.jpg',
  areaServed: 'EG',
  address: { '@type': 'PostalAddress', addressCountry: 'EG' },
  sameAs: ['https://www.behance.net/ODD_STUDIO_'],
  knowsAbout: ['Exhibition booth design', 'Event design', 'Car display design', '3D visualization'],
  hasOfferCatalog: {
    '@type': 'OfferCatalog', name: 'Projects',
    itemListElement: data.slice(0, 20).map(p => ({ '@type': 'CreativeWork', name: p.title, image: SITE + '/assets/thumbs/' + p.slug + '.webp', url: p.behance })),
  },
};

const html = fs.readFileSync(new URL('template.html', dir), 'utf8')
  .replace('/*__DATA__*/', JSON.stringify(data))
  .replaceAll('__SITE__', SITE)
  .replace('__JSONLD__', JSON.stringify(jsonld).replace(/</g, '\u003c'))
  .replace('<!--__GSC__-->', GSC ? `<meta name="google-site-verification" content="${GSC}">` : '');
fs.writeFileSync(new URL('index.html', dir), html);

const today = new Date().toISOString().slice(0, 10);
const imgs = data.flatMap(p => p.media.slice(0, 3).map(m => `    <image:image><image:loc>${SITE}/assets/work/${m.src}</image:loc><image:title>${p.title.replace(/&/g, '&amp;')} — ODD Studio</image:title></image:image>`));
fs.writeFileSync(new URL('sitemap.xml', dir), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
${imgs.join('\n')}
  </url>
</urlset>
`);
fs.writeFileSync(new URL('robots.txt', dir), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log('built:', data.length, 'projects,', data.reduce((n, p) => n + p.media.length, 0), 'images · site', SITE);
