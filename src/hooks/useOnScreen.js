import { useEffect, useState } from 'react'

// True while the element is within `margin` of the screen and the tab is
// visible, so looping animations can start just before they are seen and stop
// when nobody can see them. False on the server and until the first check.
export default function useOnScreen(ref, margin = '200px') {
  const [onScreen, setOnScreen] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let inView = false
    const update = () => setOnScreen(inView && document.visibilityState === 'visible')
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting
        update()
      },
      { rootMargin: `${margin} 0px` },
    )
    observer.observe(el)
    document.addEventListener('visibilitychange', update)
    // A page restored by the back button (back-forward cache) may not get a
    // visibilitychange, which left everything using this stopped
    window.addEventListener('pageshow', update)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
      window.removeEventListener('pageshow', update)
    }
  }, [ref, margin])

  return onScreen
}
