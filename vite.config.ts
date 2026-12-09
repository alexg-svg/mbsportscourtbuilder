import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { builderJsonLd, hubPageHtml, robotsTxt, sitemapXml, sportPageHtml } from './src/seo/pageHtml'
import { HUB_SLUG, SPORT_PAGES } from './src/seo/sportPages'

// Link-preview tags need absolute URLs. Use SITE_URL if set, otherwise the
// production domain Vercel provides at build time; fall back to relative
// paths for local builds.
const siteUrl = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/$/, '')

const siteUrlPlugin = (): Plugin => ({
  name: 'site-url',
  transformIndexHtml: (html) => html
    .replaceAll('%SITE_URL%', siteUrl)
    .replace('<!-- seo:head -->', siteUrl
      ? `<link rel="canonical" href="${siteUrl}/" />\n    <script type="application/ld+json">${builderJsonLd(siteUrl)}</script>`
      : ''),
})

// Landing pages for search (one per sport plus a hub), sitemap.xml and
// robots.txt. Pages are written as <slug>.html; vercel.json's cleanUrls
// serves them at /<slug>.
const staticPages = (): Record<string, string> => ({
  [`${HUB_SLUG}.html`]: hubPageHtml(siteUrl),
  ...Object.fromEntries(SPORT_PAGES.map((p) => [`${p.slug}.html`, sportPageHtml(p, siteUrl)])),
  'robots.txt': robotsTxt(siteUrl),
  ...(siteUrl ? { 'sitemap.xml': sitemapXml(siteUrl, new Date().toISOString().slice(0, 10)) } : {}),
})

const seoPagesPlugin = (): Plugin => ({
  name: 'seo-pages',
  generateBundle() {
    for (const [fileName, source] of Object.entries(staticPages())) this.emitFile({ type: 'asset', fileName, source })
  },
  // Serve the same pages from the dev server, with or without ".html"
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = (req.url ?? '').split('?')[0].replace(/^\//, '')
      const pages = staticPages()
      const file = pages[path] !== undefined ? path : pages[`${path}.html`] !== undefined ? `${path}.html` : null
      if (!file) return next()
      res.setHeader('Content-Type', file.endsWith('.html') ? 'text/html; charset=utf-8' : file.endsWith('.xml') ? 'application/xml' : 'text/plain')
      res.end(pages[file])
    })
  },
})

export default defineConfig({
  plugins: [react(), siteUrlPlugin(), seoPagesPlugin()],
  build: {
    chunkSizeWarningLimit: 1000,
  },
})
