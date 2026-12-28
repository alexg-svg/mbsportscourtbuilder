import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { builderJsonLd, hubPageHtml, robotsTxt, sitemapXml, sportPageHtml } from './src/seo/pageHtml'
import { HUB_SLUG, ownSportPages } from './src/seo/sportPages'

// The public address, for link previews, canonical links and the sitemap.
// Every build (previews included) points at the live domain so search
// engines only index that one; SITE_URL overrides it.
const siteUrl = (process.env.SITE_URL || 'https://app.mbsportsbuilders.com').replace(/\/$/, '')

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
  ...Object.fromEntries(ownSportPages().map((p) => [`${p.slug}.html`, sportPageHtml(p, siteUrl)])),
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
