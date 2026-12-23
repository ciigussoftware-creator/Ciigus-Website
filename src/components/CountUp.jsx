import { useEffect, useRef } from 'react'
import gsap from 'gsap'

// "8", "5+" or "2024" -> [8, "+"]; anything else is shown as it is, not counted.
export function parseCount(value) {
  const match = /^(\d+)(\D*)$/.exec(String(value))
  return match ? [Number(match[1]), match[2]] : null
}

// Always renders the final value, so the HTML (JavaScript off, crawlers, fast
// scrolling) never shows a 0. It counts up only when the number scrolls fully
// into view later; a number already on screen when the page opens stays put.
// The text is aria-hidden: callers put the value in their label for screen readers.
export default function CountUp({ value, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    const parsed = parseCount(value)
    if (!parsed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight) return

    const [target, suffix] = parsed
    let tween
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        // Years count up over the last few years, not from 0
        const counter = { value: target >= 1000 ? target - 20 : 0 }
        tween = gsap.to(counter, {
          value: target,
          duration: 1.4,
          ease: 'power2.out',
          onUpdate: () => { el.textContent = `${Math.round(counter.value)}${suffix}` },
        })
      },
      { threshold: 1 }
    )
    observer.observe(el)

    return () => {
      observer.disconnect()
      tween?.kill()
      el.textContent = String(value)
    }
  }, [value])

  return (
    <span ref={ref} aria-hidden="true" className={`tabular-nums ${className}`}>
      {value}
    </span>
  )
}
