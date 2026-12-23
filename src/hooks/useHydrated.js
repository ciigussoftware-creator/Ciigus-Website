import { useState } from 'react'
import useIsomorphicLayoutEffect from './useIsomorphicLayoutEffect'

let hydrated = false

// True on the server and while the browser hydrates the pre-rendered HTML.
export const isHydrating = () => !hydrated

// Called once by App. Parent layout effects run after their children's, so
// every component sees isHydrating() === true throughout the first commit.
export function useMarkHydrated() {
  useIsomorphicLayoutEffect(() => {
    hydrated = true
  }, [])
}

// False on the server and during the browser's first (hydration) render, true
// after it. Pre-rendered HTML has no query string, so anything read from the
// URL's query must wait for this to avoid a hydration mismatch. Pages opened
// later by in-app navigation get true straight away, so they never flash.
export default function useHydrated() {
  const [isHydrated, setIsHydrated] = useState(hydrated)
  useIsomorphicLayoutEffect(() => {
    setIsHydrated(true)
  }, [])
  return isHydrated
}
