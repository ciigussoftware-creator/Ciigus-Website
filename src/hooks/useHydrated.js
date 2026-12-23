import { useEffect, useSyncExternalStore } from 'react'

let hydrated = false

// True on the server and while the browser hydrates the pre-rendered page.
export const isHydrating = () => !hydrated

// Rendered by RootLayout after the page, inside the same Suspense boundary.
// Its effect runs after every layout and passive effect of the hydrated page
// (the layout around it hydrates and commits earlier, so marking there would
// be too soon).
export function MarkHydrated() {
  useEffect(() => {
    hydrated = true
  }, [])
  return null
}

const subscribe = () => () => {}

// False on the server and during hydration (React uses the server value
// there, wherever the component sits), true afterwards. Pre-rendered HTML has
// no query string, so anything read from the URL's query must wait for this
// to avoid a hydration mismatch. Pages opened later by in-app navigation get
// true straight away, so they never flash.
export default function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false)
}
