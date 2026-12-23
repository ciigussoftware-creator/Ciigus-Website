// Copied to dist/assets/boot.js by scripts/prerender.mjs. Pre-rendered pages
// already show their full text, so the app (needed only for interactivity) is
// loaded once the browser has painted that text, never ahead of it. The
// script tag carries the entry file and the page's chunks.
const tag = document.querySelector('script[data-entry]')

function load() {
  for (const href of (tag.dataset.chunks ?? '').split(' ').filter(Boolean)) {
    const link = document.createElement('link')
    link.rel = 'modulepreload'
    link.href = href
    document.head.append(link)
  }
  import(tag.dataset.entry)
}

const painted = new Promise((resolve) => {
  if (performance.getEntriesByName('first-contentful-paint').length) return resolve()
  try {
    new PerformanceObserver((list, observer) => {
      if (!list.getEntriesByName('first-contentful-paint').length) return
      observer.disconnect()
      resolve()
    }).observe({ type: 'paint', buffered: true })
  } catch {
    resolve()
  }
  // Browsers without paint timing, or a tab opened in the background
  setTimeout(resolve, 3000)
})

painted.then(() => setTimeout(load, 0))
