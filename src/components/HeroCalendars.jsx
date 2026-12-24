import { useCallback, useEffect, useState } from 'react'
import useIsomorphicLayoutEffect from '../hooks/useIsomorphicLayoutEffect'
import { isHydrating } from '../hooks/useHydrated'

// Stagger between the three calendars, and the time each page takes to turn.
// With 3 pages on the last calendar: 0.15 + 0.4 + 3 x 0.5 = 2.05 s in total.
const START_DELAY_S = 0.15
const STAGGER_S = 0.2
const TURN_S = 0.5
const MAX_PAGES = 3
// On a first page load, if the app arrives later than this the CSS fallback
// has (nearly) shown the final numbers already, so they stay put
const LATE_START_MS = 2500

// The pages that turn away before the final number: up to 3, never below 0
// (10 -> 7, 8, 9; 2 -> 0, 1; 0 -> none)
const turningNumbers = (final) => {
  const count = Math.min(MAX_PAGES, final)
  return Array.from({ length: count }, (_, i) => final - count + i)
}

function Calendar({ value, label, index, turning, onDone }) {
  const final = Number(value)
  const pages = turning ? turningNumbers(final) : []
  const delay = (k) => START_DELAY_S + index * STAGGER_S + k * TURN_S

  // A calendar with nothing to turn (0) is finished straight away
  useEffect(() => {
    if (turning && pages.length === 0) onDone()
  }, [turning, pages.length, onDone])

  return (
    <li className="flex w-[min(84px,calc((100%-2rem)/3))] flex-col items-center md:w-[108px]">
      {/* Phones 84x72 paper, 768px+ 108x96, plus a paper edge 4% of the height */}
      <div className="relative aspect-[84/75] w-full [container-type:inline-size] [perspective:600px] md:aspect-[108/100]">
        <div className="absolute inset-x-0 bottom-0 h-[8%] rounded-b-[4px] bg-[#263350]" />
        <div className="absolute inset-x-0 top-0 bottom-[4%] rounded-[4px] border border-[#33425e] bg-[#16213a]" />
        <div className="absolute inset-x-0 top-0 bottom-[4%] flex items-center justify-center pt-[6%]">
          {/* pt-[6%] sits the number slightly below centre, as in the design.
              The final number is always in the HTML. While the pages are
              about to turn it waits hidden; data-cal-final lets the
              noscript rule show it at once when JavaScript is off */}
          <span
            data-cal-final=""
            className={`font-head text-[40.5cqw] font-medium leading-none tracking-[-0.02em] text-[#e8edf5] md:text-[42.6cqw] ${
              turning === null ? 'motion-safe:animate-cal-wait' : ''
            }`}
          >
            {final}
          </span>
        </div>
        {pages.map((n, k) => (
          <div
            key={n}
            aria-hidden="true"
            className="absolute inset-x-0 top-0 bottom-[4%] flex origin-top items-center justify-center rounded-[4px] border border-[#33425e] bg-[#16213a] pt-[6%] [backface-visibility:hidden] animate-cal-turn"
            style={{ zIndex: pages.length - k, animationDelay: `${delay(k)}s` }}
            onAnimationEnd={k === pages.length - 1 ? onDone : undefined}
          >
            <span className="font-head text-[40.5cqw] font-medium leading-none tracking-[-0.02em] text-[#e8edf5] md:text-[42.6cqw]">{n}</span>
          </div>
        ))}
        {/* Two wire rings over the top edge, drawn above the turning pages */}
        <span aria-hidden="true" className="absolute top-[-6%] left-[24%] z-10 h-[13%] w-[2px] rounded-full bg-[#66758f]" />
        <span aria-hidden="true" className="absolute top-[-6%] right-[24%] z-10 h-[13%] w-[2px] rounded-full bg-[#66758f]" />
      </div>
      {/* Phones put the video under only a 60% overlay; a tight halo in the hero's
          own navy keeps the label at WCAG AA where a bright line passes behind it */}
      <span className="mt-3 text-center text-[0.875rem] leading-[1.35] text-[#aab6c9] max-md:[text-shadow:0_0_2px_rgba(10,15,30,0.95),0_0_4px_rgba(10,15,30,0.9),0_0_8px_rgba(10,15,30,0.6)] md:text-[0.9375rem]">
        {label}
      </span>
    </li>
  )
}

// Hero stats as wall calendars. On each load 2-3 pages turn upward before the
// final number; reduced motion, JavaScript off or a late start show it at once.
export default function HeroCalendars({ stats, className = '' }) {
  // null: pre-rendered / hydrating; true: pages turning; false: final numbers only
  const [turning, setTurning] = useState(null)
  const [finished, setFinished] = useState(0)

  // Before paint, so the hidden final number never shows as a blank frame.
  // In-app navigation starts the CSS fallback at mount, so it can always turn.
  useIsomorphicLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const late = isHydrating() && performance.now() > LATE_START_MS
    setTurning(!reduced && !late)
  }, [])

  // Remove the turned pages once every calendar has stopped
  useEffect(() => {
    if (turning && finished >= stats.length) setTurning(false)
  }, [turning, finished, stats.length])

  // A safety net in case an animationend event never fires (a background tab)
  useEffect(() => {
    if (!turning) return
    const timer = setTimeout(() => setTurning(false), 4000)
    return () => clearTimeout(timer)
  }, [turning])

  const markDone = useCallback(() => setFinished((n) => n + 1), [])

  return (
    <>
      <ul data-hero="stats" className={`flex justify-between md:justify-start md:gap-8 ${className}`}>
        {stats.map((s, i) => (
          <Calendar key={s.lbl} value={s.val} label={s.lbl} index={i} turning={turning} onDone={markDone} />
        ))}
      </ul>
      <noscript>
        <style>{'[data-cal-final]{animation:none!important;opacity:1!important}'}</style>
      </noscript>
    </>
  )
}
