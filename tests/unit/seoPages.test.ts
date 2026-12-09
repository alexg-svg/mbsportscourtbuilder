import { describe, expect, it } from 'vitest';
import { COURT_LABELS } from '../../src/utils/courtData';
import { HUB_SLUG, SPORT_PAGES } from '../../src/seo/sportPages';
import { hubPageHtml, robotsTxt, sitemapXml, sportPageHtml } from '../../src/seo/pageHtml';

const SITE = 'https://design.example.com';

describe('sport landing pages', () => {
  it('cover every court type once, with unique slugs and titles', () => {
    expect(SPORT_PAGES.map((p) => p.type).sort()).toEqual(Object.keys(COURT_LABELS).sort());
    expect(new Set(SPORT_PAGES.map((p) => p.slug)).size).toBe(SPORT_PAGES.length);
    expect(new Set(SPORT_PAGES.map((p) => p.title)).size).toBe(SPORT_PAGES.length);
    for (const p of SPORT_PAGES) {
      expect(p.slug).toMatch(/^[a-z0-9-]+$/);
      expect(p.description.length).toBeLessThanOrEqual(160);
    }
  });

  it('render the canonical link, the builder link and valid structured data', () => {
    for (const p of SPORT_PAGES) {
      const html = sportPageHtml(p, SITE);
      expect(html).toContain(`<link rel="canonical" href="${SITE}/${p.slug}" />`);
      expect(html).toContain(`href="/?sport=${p.type}"`);
      expect(html.match(/<h1>/g)).toHaveLength(1);
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)];
      expect(blocks.length).toBe(3);
      for (const [, json] of blocks) expect(() => JSON.parse(json)).not.toThrow();
    }
  });

  it('escape text and leave out the canonical link without a site address', () => {
    const page = { ...SPORT_PAGES[0], h1: 'Courts <b>& more</b>' };
    const html = sportPageHtml(page, '');
    expect(html).toContain('Courts &lt;b&gt;&amp; more&lt;/b&gt;');
    expect(html).not.toContain('rel="canonical"');
  });

  it('hub page links to every sport page', () => {
    const html = hubPageHtml(SITE);
    for (const p of SPORT_PAGES) expect(html).toContain(`href="/${p.slug}"`);
  });

  it('sitemap lists the builder, hub and every sport page; robots points at it', () => {
    const xml = sitemapXml(SITE, '2026-01-01');
    expect(xml.match(/<url>/g)).toHaveLength(SPORT_PAGES.length + 2);
    expect(xml).toContain(`<loc>${SITE}/${HUB_SLUG}</loc>`);
    expect(robotsTxt(SITE)).toContain(`Sitemap: ${SITE}/sitemap.xml`);
    expect(robotsTxt('')).not.toContain('Sitemap');
  });
});
