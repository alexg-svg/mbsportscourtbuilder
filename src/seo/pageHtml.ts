import { ACCESSORIES, COURT_LABELS, COURT_PRESETS, FINISH_LABELS } from '../utils/courtData';
import { HUB_SLUG, MAIN_SITE_PAGES, SPORT_PAGES, ownSportPages, sportHref, type SportPage } from './sportPages';

// Builds the static landing pages, sitemap.xml and robots.txt at build time
// (see the seo plugin in vite.config.ts). Pages are self-contained HTML with
// inline styles so they load fast and read fully without JavaScript.

const GA_ID = 'G-99HV1XKGFR';
const MAIN_SITE = 'https://mbsportsbuilders.com';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** JSON for a <script> block: "<" escaped so text can't close the tag */
const ld = (o: unknown) => JSON.stringify(o).replace(/</g, '\\u003c');

const pageUrl = (site: string, slug: string) => `${site}/${slug}`;

const STYLE = `
:root{--bg:#f8fafc;--panel:#fff;--text:#111827;--muted:#4b5563;--border:#e5e7eb;--brand:#be185d;--brand-dark:#9d174d;--brand-text:#be185d}
@media (prefers-color-scheme:dark){:root{--bg:#0b1120;--panel:#111827;--text:#f3f4f6;--muted:#9ca3af;--border:#1f2937;--brand-text:#f9a8d4}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,Inter,sans-serif}
a{color:var(--brand-text)}
a:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.wrap{max-width:1040px;margin:0 auto;padding:0 16px}
header{background:var(--panel);border-bottom:1px solid var(--border)}
header .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:10px;padding-bottom:10px}
header img{height:40px;width:auto;display:block}
header nav{display:flex;gap:16px;font-size:14px}
header nav a{color:var(--muted);text-decoration:none;white-space:nowrap}
@media (max-width:540px){header nav .ext{display:none}}
header nav a:hover{color:var(--text)}
.crumbs{font-size:13px;color:var(--muted);margin:20px 0 0}
.crumbs a{color:var(--muted)}
h1{font-size:clamp(28px,5vw,42px);line-height:1.15;margin:12px 0 16px;letter-spacing:-.01em}
h2{font-size:22px;margin:40px 0 12px}
p{margin:0 0 14px}
.lead{font-size:18px;color:var(--muted)}
.hero{display:grid;gap:28px;align-items:center;margin-bottom:8px}
@media (min-width:860px){.hero{grid-template-columns:1fr 1.15fr}}
.hero img{width:100%;height:auto;border-radius:14px;border:1px solid var(--border);display:block;aspect-ratio:8/5;object-fit:cover;background:#1f2937}
.cta{display:inline-block;background:var(--brand);color:#fff;text-decoration:none;font-weight:700;padding:13px 22px;border-radius:10px;margin:6px 0 8px}
.cta:hover{background:var(--brand-dark)}
.note{font-size:13px;color:var(--muted)}
table{width:100%;border-collapse:collapse;background:var(--panel);border:1px solid var(--border);border-radius:12px;overflow:hidden;font-size:15px}
th,td{text-align:left;padding:10px 14px;border-bottom:1px solid var(--border)}
th{font-size:13px;color:var(--muted);font-weight:600}
tr:last-child td{border-bottom:0}
ul.tips{padding-left:20px;margin:0}
ul.tips li{margin-bottom:8px}
.chips{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0}
.chips li{background:var(--panel);border:1px solid var(--border);border-radius:999px;padding:5px 12px;font-size:14px}
details{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:12px 16px;margin-bottom:10px}
summary{font-weight:600;cursor:pointer}
details p{margin:10px 0 0;color:var(--muted)}
.grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));list-style:none;padding:0;margin:0}
.card{display:block;background:var(--panel);border:1px solid var(--border);border-radius:12px;overflow:hidden;text-decoration:none;color:var(--text)}
.card:hover{border-color:var(--brand)}
.card img{width:100%;height:auto;display:block;aspect-ratio:8/5;object-fit:cover;background:#1f2937}
.card span{display:block;padding:10px 14px;font-weight:600}
.band{background:var(--panel);border:1px solid var(--border);border-radius:14px;padding:24px;margin:44px 0 0;text-align:center}
footer{margin-top:56px;border-top:1px solid var(--border);padding:24px 0 40px;font-size:14px;color:var(--muted)}
`;

function shell(o: { site: string; slug: string; title: string; description: string; image: string; body: string; jsonLd: unknown[] }) {
  const url = pageUrl(o.site, o.slug);
  const img = `${o.site}${o.image}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}" />
${o.site ? `<link rel="canonical" href="${url}" />` : ''}
<link rel="icon" type="image/svg+xml" href="/court-icon.svg" />
<meta name="theme-color" content="#be185d" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="MB Sports Builders" />
<meta property="og:title" content="${esc(o.title)}" />
<meta property="og:description" content="${esc(o.description)}" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${img}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="${img}" />
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>
${o.jsonLd.map((j) => `<script type="application/ld+json">${ld(j)}</script>`).join('\n')}
<style>${STYLE.trim()}</style>
</head>
<body>
<header><div class="wrap">
<a href="/"><img src="/mb-sports-builders-logo.webp" alt="MB Sports Builders" width="120" height="40" /></a>
<nav aria-label="Main"><a href="/${HUB_SLUG}">Court types</a><a href="/">Court Builder</a><a class="ext" href="${MAIN_SITE}" rel="noopener">mbsportsbuilders.com</a></nav>
</div></header>
<main class="wrap">
${o.body}
</main>
<footer><div class="wrap">
<p>MB Sports Builders designs and builds sports courts for homes, schools, clubs and communities. Design your court with the free 3D Court Builder and get a quote within 24–48 hours.</p>
<p><a href="/">Open the Court Builder</a> · <a href="/${HUB_SLUG}">All court types</a> · <a href="${MAIN_SITE}" rel="noopener">mbsportsbuilders.com</a></p>
</div></footer>
</body>
</html>
`;
}

const builderLink = (p: SportPage) => `/?sport=${p.type}`;
const heroImg = (p: SportPage) => `/sports/${p.type}.webp`;
const ogImg = (p: SportPage) => `/sports/${p.type}.jpg`;

const org = (site: string) => ({
  '@type': 'Organization', name: 'MB Sports Builders', url: MAIN_SITE,
  logo: site ? `${site}/mb-sports-builders-logo.webp` : undefined,
});

const breadcrumbs = (site: string, items: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, slug], i) => ({
    '@type': 'ListItem', position: i + 1, name, item: slug === '' ? `${site}/` : pageUrl(site, slug),
  })),
});

export function sportPageHtml(p: SportPage, site: string): string {
  const presets = COURT_PRESETS.filter((c) => c.type === p.type);
  const options = ACCESSORIES.filter((a) => a.compatibleCourts.includes(p.type));
  const others = SPORT_PAGES.filter((o) => o.type !== p.type);
  const sport = COURT_LABELS[p.type];

  const body = `
<p class="crumbs"><a href="/${HUB_SLUG}">Court types</a> › ${esc(sport)}</p>
<section class="hero">
  <div>
    <h1>${esc(p.h1)}</h1>
    ${p.intro.map((t, i) => `<p${i === 0 ? ' class="lead"' : ''}>${esc(t)}</p>`).join('\n    ')}
    <a class="cta" href="${builderLink(p)}">Start designing your ${esc(p.noun)}</a>
    <p class="note">Free to use · No sign-up · Quote within 24–48 hours</p>
  </div>
  <img src="${heroImg(p)}" width="1200" height="750" alt="3D design of a ${esc(p.noun)} made with the MB Sports Court Builder" fetchpriority="high" />
</section>

<h2>Standard ${esc(p.noun)} sizes</h2>
<table>
  <thead><tr><th scope="col">Size</th><th scope="col">Dimensions</th><th scope="col">Best for</th></tr></thead>
  <tbody>
    ${presets.map((c) => `<tr><td>${esc(c.name)}</td><td>${c.dimensions.length} × ${c.dimensions.width} ft</td><td>${esc(c.description)}</td></tr>`).join('\n    ')}
  </tbody>
</table>
<p class="note">Not sure it will fit? Enter the size of your space in the builder and it shows which sizes fit. You can also enter a custom size.</p>

<h2>Planning your ${esc(p.noun)}</h2>
<ul class="tips">
  ${p.tips.map((t) => `<li>${esc(t)}</li>`).join('\n  ')}
</ul>

<h2>What you can customize</h2>
<p>Surface and line colors, border color, the surface finish (${Object.values(FINISH_LABELS).map((f) => esc(f.toLowerCase())).join(', ')}) and these options:</p>
<ul class="chips">
  ${options.map((a) => `<li>${esc(a.name)}</li>`).join('\n  ')}
</ul>
<p>See your design in 2D and 3D, at day, sunset or night, or in a photo of your own yard. Save it, share a link, or download a PDF.</p>

<h2>Questions</h2>
${p.faqs.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n')}

<section class="band">
  <h2 style="margin-top:0">Ready to see your ${esc(p.noun)}?</h2>
  <p>Design it in a few minutes and get a free quote from MB Sports Builders.</p>
  <a class="cta" href="${builderLink(p)}">Design your ${esc(p.noun)}</a>
</section>

<h2>Other courts you can design</h2>
<ul class="grid">
  ${others.map((o) => `<li><a class="card" href="${sportHref(o)}"><img src="${heroImg(o)}" width="1200" height="750" alt="" loading="lazy" /><span>${esc(COURT_LABELS[o.type])}</span></a></li>`).join('\n  ')}
</ul>`;

  const jsonLd: unknown[] = [
    {
      '@context': 'https://schema.org', '@type': 'WebPage',
      name: p.title, description: p.description, url: pageUrl(site, p.slug),
      primaryImageOfPage: `${site}${heroImg(p)}`,
      publisher: org(site),
    },
    breadcrumbs(site, [['Court types', HUB_SLUG], [sport, p.slug]]),
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: p.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ];
  return shell({ site, slug: p.slug, title: p.title, description: p.description, image: ogImg(p), body, jsonLd });
}

export function hubPageHtml(site: string): string {
  const title = 'Sports Court Designs – Design Any Court in 3D | MB Sports Builders';
  const description = 'Design a basketball, pickleball, tennis, multi-sport, volleyball, futsal, bocce or other court in 3D, see it in your yard, and get a free quote.';
  const body = `
<h1 style="margin-top:28px">Design your sports court in 3D</h1>
<p class="lead">Pick a court type to see standard sizes, planning tips and options, or go straight to the builder. Every design can be viewed in 3D, placed in a photo of your yard, and sent for a free quote.</p>
<a class="cta" href="/">Open the Court Builder</a>
<h2>Court types</h2>
<ul class="grid">
  ${SPORT_PAGES.map((o) => `<li><a class="card" href="${sportHref(o)}"><img src="${heroImg(o)}" width="1200" height="750" alt="" loading="lazy" /><span>${esc(COURT_LABELS[o.type])}</span></a></li>`).join('\n  ')}
</ul>`;
  const jsonLd: unknown[] = [
    {
      '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description, url: pageUrl(site, HUB_SLUG),
      hasPart: SPORT_PAGES.map((o) => ({ '@type': 'WebPage', name: o.h1, url: MAIN_SITE_PAGES[o.type] ?? pageUrl(site, o.slug) })),
      publisher: org(site),
    },
    breadcrumbs(site, [['Court types', HUB_SLUG]]),
  ];
  return shell({ site, slug: HUB_SLUG, title, description, image: '/og-image.jpg', body, jsonLd });
}

/** Structured data for the builder itself (injected into index.html) */
export function builderJsonLd(site: string): string {
  return ld({
    '@context': 'https://schema.org', '@type': 'WebApplication',
    name: 'MB Sports Court Builder', url: `${site}/`,
    applicationCategory: 'DesignApplication', operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript and WebGL',
    description: 'Design a sports court in 3D: 12 court types, your colors and equipment, and see it in your own yard. Free quote from MB Sports Builders.',
    image: `${site}/og-image.jpg`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: org(site),
  });
}

export function sitemapXml(site: string, lastmod: string): string {
  const urls = [`${site}/`, pageUrl(site, HUB_SLUG), ...ownSportPages().map((p) => pageUrl(site, p.slug))];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u)}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
}

export function robotsTxt(site: string): string {
  return `User-agent: *\nAllow: /\nDisallow: /api/\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`;
}
