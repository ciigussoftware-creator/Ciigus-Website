import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { services, servicesSection } from '../data/content'
import useIsomorphicLayoutEffect from '../hooks/useIsomorphicLayoutEffect'
import useOnScreen from '../hooks/useOnScreen'

gsap.registerPlugin(ScrollTrigger)

const COUNT = services.length
const AUTO_EVERY_MS = 2800
const AFTER_USER_MS = 4000
const RESUME_MS = 500
const AUTO_TURN_S = 0.6
const USER_TURN_S = 0.45
const SWIPE_PX = 40
// Space between the front card and its neighbours, from 768px
const GAP_PX = 20
const PERSPECTIVE = 1100
const pad = (n) => String(n).padStart(2, '0')

// How a card looks at each distance from the front card (a = 0): tilt in
// degrees, size, and how much a veil of the page colour fades it. The last
// stop is where a card leaving the view has faded out. Desktop shows five
// cards, 768-1023px three, phones the front card and its neighbours' edges.
const LOOKS = {
  desktop: [
    { a: 0, angle: 0, scale: 1, veil: 0 },
    { a: 1, angle: 18, scale: 0.92, veil: 0.15 },
    { a: 2, angle: 30, scale: 0.8, veil: 0.3 },
    { a: 2.6, angle: 34, scale: 0.76, veil: 0.3, gone: true },
  ],
  tablet: [
    { a: 0, angle: 0, scale: 1, veil: 0 },
    { a: 1, angle: 18, scale: 0.92, veil: 0.15 },
    { a: 1.6, angle: 24, scale: 0.86, veil: 0.15, gone: true },
  ],
  phone: [
    { a: 0, angle: 0, scale: 1, veil: 0 },
    { a: 1, angle: 10, scale: 0.9, veil: 0.35 },
    { a: 1.6, angle: 16, scale: 0.84, veil: 0.35, gone: true },
  ],
}

// Half the on-screen width of a card of width w turned by angle, on the side
// nearer the front card (inner, which the perspective makes larger) and away from it
function halves(w, { angle, scale }) {
  const rad = (angle * Math.PI) / 180
  const half = (scale * w) / 2
  const flat = half * Math.cos(rad)
  const depth = half * Math.sin(rad)
  return { inner: (flat * PERSPECTIVE) / (PERSPECTIVE - depth), outer: (flat * PERSPECTIVE) / (PERSPECTIVE + depth) }
}

// Horizontal centre of the card at each stop. From 768px the outermost cards
// reach the edges of the content (heading to Pause button) and the cards next
// to the front one keep GAP_PX clear of it; phones keep their spacing.
function placeStops(size, w, reach) {
  const stops = LOOKS[size].map((stop) => ({ ...stop, x: 0 }))
  if (size === 'phone') {
    stops[1].x = w * 0.943 + 12
    stops[2].x = stops[1].x * 1.6
    return stops
  }
  const inner = halves(w, stops[1])
  stops[1].x = Math.min(w / 2 + GAP_PX + inner.inner, reach - inner.outer)
  if (size === 'desktop') {
    stops[2].x = Math.max(stops[1].x + 1, reach - halves(w, stops[2]).outer)
  }
  const last = stops.length - 1
  stops[last].x = stops[last - 1].x + 12
  return stops
}

function lookAt(stops, a) {
  const last = stops[stops.length - 1]
  if (a >= last.a) return { ...last, opacity: 0 }
  let k = 0
  while (a > stops[k + 1].a) k++
  const from = stops[k]
  const to = stops[k + 1]
  const t = (a - from.a) / (to.a - from.a)
  const mix = (key) => from[key] + (to[key] - from[key]) * t
  return { x: mix('x'), angle: mix('angle'), scale: mix('scale'), veil: mix('veil'), opacity: to.gone ? 1 - t : 1 }
}

const wrap = (d) => {
  const m = (((d % COUNT) + COUNT) % COUNT)
  return m >= COUNT / 2 ? m - COUNT : m
}

const controlClass =
  'inline-flex h-12 items-center gap-2 rounded-sm border border-border px-4 text-[0.85rem] text-muted transition-colors hover:border-accent2 hover:text-text'

export default function Services() {
  const sectionRef = useRef(null)
  const headerRef = useRef(null)
  const trackRef = useRef(null)
  const slidesRef = useRef([])
  const posRef = useRef({ value: 0 })
  // Where the cards are heading, so quick clicks add up
  const targetRef = useRef(0)
  // When the next automatic turn is due, and when someone last moved it
  const dueRef = useRef(0)
  const userAtRef = useRef(-Infinity)
  const resumeSoonRef = useRef(false)
  const tweenRef = useRef(null)
  const hoverRef = useRef(-1)
  const focusRef = useRef(false)
  const heldRef = useRef(false)
  const dragRef = useRef(null)
  const suppressClickRef = useRef(false)
  const indexRef = useRef(0)
  // Card geometry, measured on resize only, so turning never reads layout
  const geoRef = useRef(null)
  // The pre-rendered HTML (and JavaScript off) is a plain swipeable row. After
  // hydration it becomes the carousel, or stays a row with reduced motion.
  // Cards keep their place in the layout either way; the carousel only moves
  // them with transforms, so switching causes no layout shift.
  const [mode, setMode] = useState(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [held, setHeld] = useState(false)
  const onScreen = useOnScreen(sectionRef)
  const carousel = mode === 'carousel'

  useEffect(() => {
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(headerRef.current.children, {
          y: 30,
          opacity: 0,
          duration: 0.7,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        })
      })
    }, sectionRef)

    return () => {
      mm.revert()
      ctx.revert()
    }
  }, [])

  useIsomorphicLayoutEffect(() => {
    setMode(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'row' : 'carousel')
  }, [])

  // Autoplay holds while the mouse is over the front card (not the side
  // cards) or something in the carousel has keyboard focus. When the hold
  // ends, the next turn comes within RESUME_MS.
  const updateHeld = useCallback(() => {
    const next = hoverRef.current === indexRef.current || focusRef.current
    if (heldRef.current && !next) resumeSoonRef.current = true
    heldRef.current = next
    setHeld(next)
  }, [])

  const setFront = useCallback(
    (i) => {
      if (i === indexRef.current) return
      indexRef.current = i
      setIndex(i)
      updateHeld()
    },
    [updateHeld],
  )

  const measure = useCallback(() => {
    const track = trackRef.current
    const slides = slidesRef.current
    if (!track || !slides[0]) return
    const width = window.innerWidth
    const size = width >= 1024 ? 'desktop' : width >= 768 ? 'tablet' : 'phone'
    const w = slides[0].offsetWidth
    const box = track.getBoundingClientRect()
    const centre = track.clientWidth / 2
    // Content edges: the heading's left edge and the Pause button's right edge
    const header = headerRef.current
    const left = header.firstElementChild.getBoundingClientRect().left - box.left
    const right = header.lastElementChild.getBoundingClientRect().right - box.left
    const reach = Math.min(centre - left, right - centre)
    geoRef.current = { w, centre, naturals: slides.map((el) => el.offsetLeft + w / 2), stops: placeStops(size, w, reach) }
  }, [])

  // Places every card for the current (fractional) position
  const render = useCallback(() => {
    const geo = geoRef.current
    if (!geo) return
    const pos = posRef.current.value
    slidesRef.current.forEach((el, i) => {
      const d = wrap(i - pos)
      const a = Math.abs(d)
      const side = Math.sign(d)
      const look = lookAt(geo.stops, a)
      const x = side * look.x + geo.centre - geo.naturals[i]
      el.style.transform = `translateX(${x.toFixed(2)}px) perspective(${PERSPECTIVE}px) rotateY(${(side * look.angle).toFixed(2)}deg) scale(${look.scale.toFixed(4)})`
      // Side cards stay solid, so the cards behind can't show through, and
      // fade towards the page colour under a veil
      el.style.opacity = look.opacity.toFixed(3)
      el.lastElementChild.style.opacity = look.veil.toFixed(3)
      el.style.zIndex = String(100 - Math.round(Math.min(a, 9) * 10))
      // Cards out of view can't be focused or clicked
      el.inert = look.opacity < 0.5
    })
    setFront(((Math.round(pos) % COUNT) + COUNT) % COUNT)
  }, [setFront])

  // user: an arrow, swipe, click or key, which turns faster and then waits
  // longer before the carousel moves by itself again
  const goTo = useCallback(
    (target, user = true) => {
      const now = performance.now()
      targetRef.current = target
      if (user) userAtRef.current = now
      dueRef.current = now + (user ? AFTER_USER_MS : AUTO_EVERY_MS)
      tweenRef.current?.kill()
      tweenRef.current = gsap.to(posRef.current, {
        value: target,
        duration: user ? USER_TURN_S : AUTO_TURN_S,
        ease: user ? 'power2.out' : 'power2.inOut',
        onUpdate: render,
      })
    },
    [render],
  )
  const step = useCallback(
    (dir) => {
      if (mode === 'row') {
        const slides = slidesRef.current
        trackRef.current.scrollBy({ left: dir * (slides[1].offsetLeft - slides[0].offsetLeft), behavior: 'auto' })
        return
      }
      goTo(targetRef.current + dir)
    },
    [goTo, mode],
  )

  // Carousel: start from the first card, and measure and re-place cards on resize
  useIsomorphicLayoutEffect(() => {
    if (!carousel) return
    const track = trackRef.current
    track.scrollLeft = 0
    const update = () => {
      measure()
      render()
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(track)
    return () => {
      observer.disconnect()
      tweenRef.current?.kill()
    }
  }, [carousel, measure, render])

  // Turns one card every AUTO_EVERY_MS while it is on screen and nobody is
  // hovering the front card, focusing or has paused it. Nothing runs off screen.
  const turning = carousel && onScreen && !paused && !held
  useEffect(() => {
    if (!turning) return
    // After a hover on the front card it carries on soon; otherwise it waits a
    // full interval. Never sooner than AFTER_USER_MS after someone moved it.
    const now = performance.now()
    dueRef.current = Math.max(now + (resumeSoonRef.current ? RESUME_MS : AUTO_EVERY_MS), userAtRef.current + AFTER_USER_MS)
    resumeSoonRef.current = false
    const tick = () => {
      if (!dragRef.current && performance.now() >= dueRef.current) goTo(targetRef.current + 1, false)
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [turning, goTo])

  // Row (reduced motion): the counter follows the first card in view
  const onScroll = () => {
    if (mode !== 'row') return
    const slides = slidesRef.current
    const stepPx = slides[1].offsetLeft - slides[0].offsetLeft
    setFront(Math.min(COUNT - 1, Math.round(trackRef.current.scrollLeft / stepPx)))
  }

  const onSlideHover = (i, over) => (e) => {
    if (e.pointerType !== 'mouse') return
    if (over) hoverRef.current = i
    else if (hoverRef.current === i) hoverRef.current = -1
    updateHeld()
  }
  const onFocus = (e) => {
    if (!e.target.matches(':focus-visible')) return
    focusRef.current = true
    updateHeld()
  }
  const onBlur = (e) => {
    if (e.currentTarget.contains(e.relatedTarget)) return
    focusRef.current = false
    updateHeld()
  }
  const onKeyDown = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const dir = e.key === 'ArrowRight' ? 1 : -1
    const next = (((targetRef.current + dir) % COUNT) + COUNT) % COUNT
    step(dir)
    // Keep keyboard focus on the card that comes to the front
    if (carousel && slidesRef.current.includes(e.target.parentElement)) {
      slidesRef.current[next].inert = false
      slidesRef.current[next].firstElementChild.focus({ preventScroll: true })
    }
  }

  // Swipe (touch, pen or mouse drag): the cards follow the pointer, then
  // settle on the nearest card, at least one card on from where it started
  const onPointerDown = (e) => {
    if (!carousel || !e.isPrimary || e.button !== 0) return
    // A touch swipe ends without a click, so a click held back after the
    // last drag must not swallow this new press
    suppressClickRef.current = false
    tweenRef.current?.kill()
    dragRef.current = { x: e.clientX, y: e.clientY, start: posRef.current.value, active: false }
  }
  const onPointerMove = (e) => {
    const drag = dragRef.current
    if (!drag || !geoRef.current) return
    const dx = e.clientX - drag.x
    if (!drag.active) {
      if (Math.abs(dx) < 8) return
      if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) {
        dragRef.current = null
        return
      }
      drag.active = true
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    posRef.current.value = drag.start - dx / geoRef.current.stops[1].x
    render()
  }
  const onPointerUp = (e) => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag) return
    if (!drag.active) {
      // A tap or click that stopped a turn half way: finish it
      if (posRef.current.value !== targetRef.current) goTo(targetRef.current)
      return
    }
    suppressClickRef.current = true
    const dx = e.clientX - drag.x
    let target = Math.round(posRef.current.value)
    if (target === Math.round(drag.start) && Math.abs(dx) >= SWIPE_PX) target += dx < 0 ? 1 : -1
    goTo(target)
  }
  const onClickCapture = (e) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      e.preventDefault()
      e.stopPropagation()
      return
    }
    // A side card comes to the front instead of opening
    if (!carousel) return
    const i = slidesRef.current.findIndex((el) => el.contains(e.target))
    if (i >= 0 && i !== indexRef.current) {
      e.preventDefault()
      goTo(Math.round(posRef.current.value + wrap(i - posRef.current.value)))
    }
  }
  const onSlideFocus = (i) => (e) => {
    if (!carousel || i === indexRef.current || !e.target.matches(':focus-visible')) return
    goTo(Math.round(posRef.current.value + wrap(i - posRef.current.value)))
  }

  return (
    <section id="services" ref={sectionRef} className="py-20 md:py-24">
      <div
        ref={headerRef}
        className="mx-auto mb-10 flex max-w-7xl flex-col gap-6 px-6 md:flex-row md:items-end md:justify-between md:px-10"
      >
        <div className="max-w-2xl">
          <div className="section-label">{servicesSection.label}</div>
          <h2 className="section-title">
            {servicesSection.titleLines[0]}
            <br />
            {servicesSection.titleLines[1]}
          </h2>
          <p className="section-sub">{servicesSection.desc}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/services" className="btn-primary">
            {servicesSection.viewAll}
          </Link>
          {carousel && (
            <button type="button" onClick={() => setPaused((p) => !p)} className={controlClass}>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
                {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zm6 0h3v11h-3z" />}
              </svg>
              {paused ? servicesSection.play : servicesSection.pause}
            </button>
          )}
        </div>
      </div>

      <div
        role="region"
        aria-label={servicesSection.label}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        <div
          ref={trackRef}
          className={`no-scrollbar relative isolate flex gap-5 px-6 pb-4 md:px-[max(2.5rem,calc((100%-80rem)/2+2.5rem))] ${
            carousel ? 'touch-pan-y select-none overflow-hidden' : 'overflow-x-auto overscroll-x-contain'
          }`}
          onScroll={onScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClickCapture={onClickCapture}
          onDragStart={(e) => e.preventDefault()}
        >
          {services.map((service, i) => (
            <div
              key={service.id}
              ref={(el) => (slidesRef.current[i] = el)}
              className="relative w-[min(18rem,calc(100vw-5rem))] shrink-0"
              onFocus={onSlideFocus(i)}
              onPointerEnter={onSlideHover(i, true)}
              onPointerLeave={onSlideHover(i, false)}
            >
              <Link
                to={`/services/${service.id}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-bg transition-[border-color,box-shadow] duration-300 hover:border-accent2/60 hover:shadow-[0_18px_40px_-24px_rgba(0,186,156,0.6)] focus-visible:border-accent2"
              >
                <div className="relative h-40 shrink-0 overflow-hidden bg-[#0a0f1e]">
                  <img
                    src={service.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover opacity-80 transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{ background: 'linear-gradient(180deg, rgba(10,15,30,0.1) 30%, rgba(10,15,30,0.85) 100%)' }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3 left-4 font-head text-[3rem] font-bold leading-none tracking-[-0.04em] number-outline"
                  >
                    {pad(i + 1)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-head text-[1.02rem] font-bold leading-snug">{service.title}</h3>
                  <p className="mt-2 flex-1 text-[0.82rem] leading-relaxed text-muted">{service.desc}</p>
                  <span className="mt-4 text-[0.82rem] font-semibold text-accent-d">
                    {servicesSection.learnMore}
                  </span>
                </div>
              </Link>
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-2xl bg-bg opacity-0" />
            </div>
          ))}
        </div>

        {/* Shown once JavaScript runs; the space is kept so nothing moves */}
        <div className={`mt-6 flex items-center justify-center gap-3 px-6 ${mode ? '' : 'invisible'}`}>
          <button type="button" onClick={() => step(-1)} aria-label={servicesSection.previous} className={controlClass}>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 3 5 8l5 5" />
            </svg>
          </button>
          <p aria-live={turning ? 'off' : 'polite'} className="min-w-[4.5rem] text-center font-head text-[0.95rem] font-medium tabular-nums text-muted">
            {pad(index + 1)} / {pad(COUNT)}
          </p>
          <button type="button" onClick={() => step(1)} aria-label={servicesSection.next} className={controlClass}>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  )
}
