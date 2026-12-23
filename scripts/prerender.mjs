// Runs after the client build and the server build (see "build" in package.json).
// Renders every route in pageMeta, plus the 404 page, into its own HTML file
// with the full page text, its meta tags and structured data, so search engines, AI
// crawlers and link previews get complete HTML without running JavaScript.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const dist = path.join(root, 'dist')
const serverDir = path.join(root, 'dist-server')
const { render, headHtml, indexedRoutes, llmsTxt, robotsTxt, site } = await import(
  pathToFileURL(path.join(serverDir, 'entry-server.js')).href
)

const SEO_BLOCK = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/
const ROOT_DIV = '<div id="root"></div>'
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
if (!SEO_BLOCK.test(template) || !template.includes(ROOT_DIV)) {
  throw new Error('dist/index.html is missing the seo block or the empty root div')
}

function writePage(file, route, url = route) {
  const html = template
    .replace(SEO_BLOCK, `<!-- seo:start -->\n    ${headHtml(route)}\n    <!-- seo:end -->`)
    .replace(ROOT_DIV, `<div id="root">${render(url)}</div>`)
  const out = path.join(dist, file)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, html)
  return html
}

for (const route of indexedRoutes) {
  // vercel.json cleanUrls serves /services/erp from services/erp.html
  const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`
  const html = writePage(file, route)
  if (!html.includes('<h1')) throw new Error(`${route} rendered without an <h1>`)
}

// Vercel serves 404.html, with a 404 status, for any path with no file
writePage('404.html', '/404', '/404')

const urls = indexedRoutes.map((route) => `  <url>\n    <loc>${site.url}${route}</loc>\n  </url>`).join('\n')
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
)
fs.writeFileSync(path.join(dist, 'robots.txt'), robotsTxt())
fs.writeFileSync(path.join(dist, 'llms.txt'), llmsTxt())

fs.rmSync(serverDir, { recursive: true, force: true })
console.log(`Pre-rendered ${indexedRoutes.length} routes and 404.html; wrote sitemap.xml, robots.txt, llms.txt`)
