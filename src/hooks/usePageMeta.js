import { useEffect } from 'react'
import { jsonLdText, metaFor, metaTags, structuredData } from '../lib/seo'

export default function usePageMeta(path) {
  useEffect(() => {
    document.title = metaFor(path).title
    const tags = metaTags(path)
    // A noindex page has no canonical: drop the one left by the previous page
    if (!tags.some((t) => t.id === 'canonical')) document.head.querySelector('link[rel="canonical"]')?.remove()
    for (const { tag, key, id, content } of tags) {
      const attr = tag === 'link' ? 'href' : 'content'
      let el = document.head.querySelector(`${tag}[${key}="${id}"]`)
      if (!el) {
        el = document.createElement(tag)
        el.setAttribute(key, id)
        document.head.appendChild(el)
      }
      el.setAttribute(attr, content)
    }

    // Structured data for the page now shown (a data block, never executed)
    const data = structuredData(path)
    let ld = document.head.querySelector('script[type="application/ld+json"][data-seo]')
    if (!data) {
      ld?.remove()
    } else {
      if (!ld) {
        ld = document.createElement('script')
        ld.type = 'application/ld+json'
        ld.setAttribute('data-seo', '')
        document.head.appendChild(ld)
      }
      ld.textContent = jsonLdText(data)
    }
  }, [path])
}
