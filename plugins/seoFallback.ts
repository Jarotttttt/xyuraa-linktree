import type { Plugin } from 'vite';
import { COPY, type Rich } from '../src/i18n/copy';
import { SKILLS_DATA } from '../src/data/skills';
import { SITE } from '../src/data/site';

const plain = (r: Rich) => r.map((p) => (typeof p === 'string' ? p : p.text)).join('');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * SEO untuk SPA tanpa framework SSR:
 *  1. Menyisipkan konten statis (nama, bio, skill) ke dalam #root. React mengganti isinya saat mount,
 *     jadi tidak ada hydration mismatch; crawler & preview tanpa JS tetap melihat konten asli.
 *  2. Menambahkan JSON-LD (Person) dan mengganti token __SITE_URL__ dengan env SITE_URL.
 */
export function seoFallback(siteUrl: string): Plugin {
  return {
    name: 'seo-fallback',
    transformIndexHtml(html) {
      const t = COPY.id.home;
      const base = siteUrl.replace(/\/$/, '');
      const body = `
<div id="seo-fallback" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap">
  <h1>${esc(SITE.name)} — Developer Portfolio</h1>
  <p>${esc(t.kicker)}</p>
  ${t.bio.map((b) => `<p>${esc(plain(b))}</p>`).join('\n  ')}
  <h2>Skills</h2>
  <ul>${SKILLS_DATA.map((s) => `<li>${esc(s.name)} — ${esc(s.ecosystem)}</li>`).join('')}</ul>
</div>`;
      const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: SITE.name,
        jobTitle: 'Software Developer',
        url: base || undefined,
        sameAs: [SITE.github.url, SITE.youtube.url, SITE.instagram.url, SITE.tiktok.url],
        knowsAbout: SKILLS_DATA.map((s) => s.name),
      };
      return html
        .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
        .replace('</head>', `    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n  </head>`)
        .replaceAll('__SITE_URL__', base);
    },
  };
}
