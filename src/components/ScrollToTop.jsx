import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  const firstRun = useRef(true)

  useEffect(() => {
    const initial = firstRun.current
    firstRun.current = false
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (target) {
        target.scrollIntoView()
        return
      }
    }
    // On first load the browser restores the scroll position itself
    if (!initial) window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}
