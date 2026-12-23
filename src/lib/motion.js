import { isHydrating } from '../hooks/useHydrated'

// Pre-rendered text that is already on screen when the page opens must stay
// put: hiding it and fading it back in would flash, and delay the main content.
// Below the fold, and on in-app navigation, reveal animations run as before.
export function shouldReveal(el) {
  if (!el || !isHydrating()) return true
  return el.getBoundingClientRect().top > window.innerHeight
}
