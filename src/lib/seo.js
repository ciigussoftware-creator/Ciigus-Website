import {
  contact,
  footerAbout,
  industryPackages,
  notFoundMeta,
  officeHours,
  packagesPage,
  pageMeta,
  platformFaqs,
  platformPage,
  platforms,
  serviceDetailPage,
  serviceDetails,
  serviceFaqs,
  services,
  site,
  socialLinks,
  workItems,
} from '../data/content.js'

export const indexedRoutes = Object.keys(pageMeta)

const absolute = (path) => site.url + (path === '/' ? '/' : path)

// Visible breadcrumbs (and their BreadcrumbList data) for the generated pages.
export function breadcrumbsFor(path) {
  const [, section, id] = path.split('/')
  const service = section === 'services' && services.find((s) => s.id === id)
  if (service) {
    return [
      { label: serviceDetailPage.home, to: '/' },
      { label: serviceDetailPage.services, to: '/services' },
      { label: service.title, to: path },
    ]
  }
  const platform = section === 'platforms' && platforms.find((p) => p.id === id)
  if (platform) {
    return [
      { label: serviceDetailPage.home, to: '/' },
      { label: platformPage.work, to: '/work' },
      { label: workItems.find((w) => w.id === platform.projectId).title, to: path },
    ]
  }
  return null
}

export function metaFor(rawPath) {
  const path = rawPath.length > 1 ? rawPath.replace(/\/+$/, '') : rawPath
  const known = pageMeta[path]
  const meta = known || notFoundMeta
  return {
    ...meta,
    path,
    url: absolute(path),
    image: site.url + site.ogImage,
    imageAlt: site.ogImageAlt,
    noindex: !known,
  }
}

// The tag list is shared by the build (prerendered HTML) and the client
// (usePageMeta), so crawlers and in-app navigation always agree.
export function metaTags(path) {
  const m = metaFor(path)
  return [
    { tag: 'meta', key: 'name', id: 'description', content: m.description },
    { tag: 'meta', key: 'name', id: 'robots', content: m.noindex ? 'noindex' : 'index, follow' },
    { tag: 'meta', key: 'property', id: 'og:type', content: 'website' },
    { tag: 'meta', key: 'property', id: 'og:site_name', content: site.name },
    { tag: 'meta', key: 'property', id: 'og:title', content: m.title },
    { tag: 'meta', key: 'property', id: 'og:description', content: m.description },
    { tag: 'meta', key: 'property', id: 'og:url', content: m.url },
    { tag: 'meta', key: 'property', id: 'og:image', content: m.image },
    { tag: 'meta', key: 'property', id: 'og:image:width', content: '1200' },
    { tag: 'meta', key: 'property', id: 'og:image:height', content: '630' },
    { tag: 'meta', key: 'property', id: 'og:image:alt', content: m.imageAlt },
    { tag: 'meta', key: 'name', id: 'twitter:card', content: 'summary_large_image' },
    { tag: 'meta', key: 'name', id: 'twitter:title', content: m.title },
    { tag: 'meta', key: 'name', id: 'twitter:description', content: m.description },
    { tag: 'meta', key: 'name', id: 'twitter:image', content: m.image },
    { tag: 'meta', key: 'name', id: 'twitter:image:alt', content: m.imageAlt },
    ...(m.noindex ? [] : [{ tag: 'link', key: 'rel', id: 'canonical', content: m.url }]),
  ]
}

// --- Structured data. Every value comes from content.js and is visible on the
// page it describes (the footer shows the business details on every page).
// No street address, coordinates, reviews or ratings: we don't publish them.
const orgId = `${site.url}/#organization`

const organization = () => ({
  '@type': 'Organization',
  '@id': orgId,
  name: site.name,
  url: absolute('/'),
  logo: site.url + site.logo,
  description: footerAbout,
  email: contact.email,
  telephone: contact.whatsappDisplay,
  sameAs: socialLinks.map((link) => link.href),
})

const localBusiness = () => ({
  '@type': 'LocalBusiness',
  '@id': `${site.url}/#localbusiness`,
  name: site.name,
  url: absolute('/'),
  image: site.url + site.ogImage,
  logo: site.url + site.logo,
  description: footerAbout,
  email: contact.email,
  telephone: contact.whatsappDisplay,
  address: { '@type': 'PostalAddress', addressLocality: 'Colombo', addressCountry: 'LK' },
  openingHoursSpecification: officeHours
    .filter((h) => h.opens)
    .map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days, opens: h.opens, closes: h.closes })),
  sameAs: socialLinks.map((link) => link.href),
})

const faqPage = (path, items) => ({
  '@type': 'FAQPage',
  '@id': `${absolute(path)}#faq`,
  mainEntity: items.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  })),
})

const breadcrumbList = (path, items) => ({
  '@type': 'BreadcrumbList',
  '@id': `${absolute(path)}#breadcrumb`,
  itemListElement: items.map((item, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: item.label,
    item: absolute(item.to),
  })),
})

export function structuredData(rawPath) {
  const { path, noindex } = metaFor(rawPath)
  if (noindex) return null
  const graph = [organization(), localBusiness()]

  if (path === '/') {
    graph.push({ '@type': 'WebSite', '@id': `${site.url}/#website`, url: absolute('/'), name: site.name, publisher: { '@id': orgId } })
  }
  if (path === '/packages') graph.push(faqPage(path, packagesPage.faq.items))

  const [, section, id] = path.split('/')
  const breadcrumbs = breadcrumbsFor(path)
  if (breadcrumbs) graph.push(breadcrumbList(path, breadcrumbs))

  const service = section === 'services' && services.find((s) => s.id === id)
  if (service) {
    graph.push({
      '@type': 'Service',
      '@id': `${absolute(path)}#service`,
      name: service.title,
      serviceType: service.title,
      description: serviceDetails[service.id].answer,
      url: absolute(path),
      provider: { '@id': orgId },
    })
    graph.push(faqPage(path, serviceFaqs(service)))
  }
  const platform = section === 'platforms' && platforms.find((p) => p.id === id)
  if (platform) graph.push(faqPage(path, platformFaqs(platform)))

  return { '@context': 'https://schema.org', '@graph': graph }
}

// Safe inside <script>: "<" can't close the tag, and the U+2028/U+2029 line
// separators can't break it. Each becomes a JSON unicode escape.
const LINE_SEPARATORS = new RegExp(`[${String.fromCharCode(0x2028, 0x2029)}]`, 'g')
const unicodeEscape = (c) => `${String.fromCharCode(92)}u${c.charCodeAt(0).toString(16).padStart(4, '0')}`
export const jsonLdText = (data) => JSON.stringify(data).replace(/</g, unicodeEscape).replace(LINE_SEPARATORS, unicodeEscape)

const escapeHtml = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function headHtml(path) {
  const tags = metaTags(path).map(({ tag, key, id, content }) =>
    tag === 'link'
      ? `<link rel="${id}" href="${escapeHtml(content)}" />`
      : `<meta ${key}="${id}" content="${escapeHtml(content)}" />`
  )
  const data = structuredData(path)
  const ld = data ? [`<script type="application/ld+json" data-seo>${jsonLdText(data)}</script>`] : []
  return [`<title>${escapeHtml(metaFor(path).title)}</title>`, ...tags, ...ld].join('\n    ')
}

// --- robots.txt: search and AI crawlers are named and allowed explicitly
export function robotsTxt() {
  const groups = ['*', ...site.crawlers].map((agent) => `User-agent: ${agent}\nAllow: /`).join('\n\n')
  return `${groups}\n\nSitemap: ${site.url}/sitemap.xml\n`
}

// --- /llms.txt (llmstxt.org): a plain summary of the site for AI tools
export function llmsTxt() {
  const line = (label, path, desc) => `- [${label}](${absolute(path)}): ${desc}`
  const hours = officeHours.map((h) => `${h.day}: ${h.hours}`).join('; ')
  return [
    `# ${site.name}`,
    '',
    `> ${footerAbout}`,
    '',
    `Based in ${contact.location}. Email: ${contact.email}. WhatsApp: ${contact.whatsappDisplay}. Office hours: ${hours}. ${contact.responseTime}.`,
    '',
    '## Services',
    '',
    ...services.map((s) => line(s.title, `/services/${s.id}`, serviceDetails[s.id].answer)),
    '',
    '## Our platforms',
    '',
    ...platforms.map((p) => line(p.name, `/platforms/${p.id}`, p.answer)),
    '',
    '## Industry packages',
    '',
    ...industryPackages.map((pkg) => line(`${pkg.name} package`, `/packages?industry=${pkg.id}`, pkg.pitch)),
    '',
    '## Pages',
    '',
    ...['/work', '/company', '/packages', '/contact'].map((p) => line(pageMeta[p].title.split(' | ')[0], p, pageMeta[p].description)),
    '',
    '## Optional',
    '',
    line('Privacy Policy', '/privacy', pageMeta['/privacy'].description),
    line('Terms of Service', '/terms', pageMeta['/terms'].description),
    '',
  ].join('\n')
}
