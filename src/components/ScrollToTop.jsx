import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import useIsomorphicLayoutEffect from '../hooks/useIsomorphicLayoutEffect'

// Scroll position of each history entry, for back and forward. The router
// numbers its entries, the first page loaded included, in history.state.idx;
// entries it didn't create (a plain #hash link) have none, and the browser
// handles those itself.
const positions = new Map()
const entry = () => window.history.state?.idx
// Between a back/forward and the page it leads to being drawn, scroll events
// (the browser's own restore, made on the old page) must not overwrite it
let restoring = false

export default function ScrollToTop() {
  const { pathname, hash, key } = useLocation()
  const navigationType = useNavigationType()
  const firstRun = useRef(true)

  useEffect(() => {
    const save = () => {
      if (!restoring && entry() !== undefined) positions.set(entry(), window.scrollY)
    }
    const pop = () => {
      restoring = true
    }
    window.addEventListener('scroll', save, { passive: true })
    window.addEventListener('popstate', pop)
    return () => {
      window.removeEventListener('scroll', save)
      window.removeEventListener('popstate', pop)
    }
  }, [])

  // A layout effect, so the new page is never drawn at the old page's scroll
  // position (which showed the footer for a frame). 'instant' overrides the
  // smooth scrolling set on <html>.
  useIsomorphicLayoutEffect(() => {
    const initial = firstRun.current
    firstRun.current = false
    restoring = false
    // Back and forward: where the visitor was on that entry
    if (!initial && navigationType === 'POP' && positions.has(entry())) {
      window.scrollTo({ top: positions.get(entry()), behavior: 'instant' })
      return
    }
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        target.scrollIntoView()
        return
      }
    }
    // On first load the browser restores the scroll position itself
    if (!initial && navigationType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash, key, navigationType])

  return null
}
