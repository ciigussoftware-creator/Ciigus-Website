import { useEffect } from 'react'
import { metaFor, metaTags } from '../lib/seo'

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
  }, [path])
}
