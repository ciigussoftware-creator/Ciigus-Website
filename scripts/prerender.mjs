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
const { render, chunkFor, headHtml, indexedRoutes, llmsTxt, robotsTxt, site } = await import(
  pathToFileURL(path.join(serverDir, 'entry-server.js')).href
)

const SEO_BLOCK = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/
const ROOT_DIV = '<div id="root"></div>'
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
if (!SEO_BLOCK.test(template) || !template.includes(ROOT_DIV)) {
  throw new Error('dist/index.html is missing the seo block or the empty root div')
}

// Each page is its own chunk: find it and the shared chunks it imports, so
// they load alongside the entry script instead of after it.
const manifest = JSON.parse(fs.readFileSync(path.join(dist, '.vite', 'manifest.json'), 'utf8'))
const entryKey = Object.keys(manifest).find((key) => manifest[key].isEntry)
function chunkFiles(key, seen = new Set()) {
  if (!key || seen.has(key) || key === entryKey) return seen
  seen.add(key)
  for (const imported of manifest[key].imports ?? []) chunkFiles(imported, seen)
  return seen
}
function pageChunks(route) {
  const key = chunkFor(route)
  if (!key) return []
  if (!manifest[key]) throw new Error(`${key} is not in the Vite manifest`)
  return [...chunkFiles(key)].map((k) => `/${manifest[k].file}`)
}

// The text is already in the HTML, so the app (needed only for interactivity)
// starts loading after the first paint: scripts/boot.js loads the entry and
// the page's chunks named on its tag.
const ENTRY_SCRIPT = /<script type="module" crossorigin src="(\/assets\/[^"]+\.js)"><\/script>/
const entryFile = template.match(ENTRY_SCRIPT)?.[1]
if (!entryFile) throw new Error('dist/index.html has no module entry script')
fs.copyFileSync(path.join(root, 'scripts', 'boot.js'), path.join(dist, 'assets', 'boot.js'))

async function writePage(file, route) {
  const boot = `<script type="module" src="/assets/boot.js" data-entry="${entryFile}" data-chunks="${pageChunks(route).join(' ')}"></script>`
  const html = template
    .replace(ENTRY_SCRIPT, boot)
    .replace(SEO_BLOCK, `<!-- seo:start -->
    ${headHtml(route)}
    <!-- seo:end -->`)
    .replace(ROOT_DIV, `<div id="root">${await render(route)}</div>`)
  const out = path.join(dist, file)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, html)
  return html
}

for (const route of indexedRoutes) {
  // vercel.json cleanUrls serves /services/erp from services/erp.html
  const file = route === '/' ? 'index.html' : `${route.slice(1)}.html`
  const html = await writePage(file, route)
  if (!html.includes('<h1')) throw new Error(`${route} rendered without an <h1>`)
}

// Vercel serves 404.html, with a 404 status, for any path with no file
await writePage('404.html', '/404')

const urls = indexedRoutes.map((route) => `  <url>\n    <loc>${site.url}${route}</loc>\n  </url>`).join('\n')
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
)
fs.writeFileSync(path.join(dist, 'robots.txt'), robotsTxt())
fs.writeFileSync(path.join(dist, 'llms.txt'), llmsTxt())

fs.rmSync(serverDir, { recursive: true, force: true })
// The manifest is a build input only; don't publish it
fs.rmSync(path.join(dist, '.vite'), { recursive: true, force: true })
console.log(`Pre-rendered ${indexedRoutes.length} routes and 404.html; wrote sitemap.xml, robots.txt, llms.txt`)
