import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { services, servicesSection } from '../data/content'
import useIsomorphicLayoutEffect from '../hooks/useIsomorphicLayoutEffect'
import useOnScreen from '../hooks/useOnScreen'

gsap.registerPlugin(ScrollTrigger)

const COUNT = services.length
const TURN_EVERY_S = 4
const TURN_S = 0.8
const SWIPE_PX = 40
const pad = (n) => String(n).padStart(2, '0')

// Where a card sits at distance a (0 = front) from the front card, w = card width.
// Desktop: about five cards on a curve, turning away and shrinking. Phones:
// one card with the edges of its neighbours, tilted gently.
const CURVES = {
  desktop: { x: (a, w) => w * (0.6 * a - 0.065 * a * a), angle: 24, shrink: 0.13, fade: 0.18, shown: 2, gone: 2.6, perspective: 1100 },
  phone: { x: (a, w) => a * (w * 0.943 + 12), angle: 10, shrink: 0.1, fade: 0.35, shown: 1, gone: 1.6, perspective: 900 },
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
  // Time since the last turn; any move, automatic or not, starts it again
  const elapsedRef = useRef(0)
  const tweenRef = useRef(null)
  const holdRef = useRef({ hover: false, focus: false })
  const dragRef = useRef(null)
  const suppressClickRef = useRef(false)
  const indexRef = useRef(0)
  const desktopQueryRef = useRef(null)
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

  const curve = () => {
    desktopQueryRef.current ??= window.matchMedia('(min-width: 768px)')
    return CURVES[desktopQueryRef.current.matches ? 'desktop' : 'phone']
  }

  const setFront = useCallback((i) => {
    if (i === indexRef.current) return
    indexRef.current = i
    setIndex(i)
  }, [])

  // Places every card for the current (fractional) position
  const render = useCallback(() => {
    const track = trackRef.current
    const slides = slidesRef.current
    if (!track || !slides[0]) return
    const { x: curveX, ...shape } = curve()
    const w = slides[0].offsetWidth
    const centre = track.clientWidth / 2
    const pos = posRef.current.value
    slides.forEach((el, i) => {
      const d = wrap(i - pos)
      const a = Math.min(Math.abs(d), shape.gone)
      // Side cards stay solid (so the cards behind can't show through) and
      // fade towards the page colour under a veil; the outermost fade out
      const veil = shape.fade * Math.min(a, shape.shown)
      const opacity = a <= shape.shown ? 1 : 1 - (a - shape.shown) / (shape.gone - shape.shown)
      const x = Math.sign(d) * curveX(Math.abs(d), w) + centre - (el.offsetLeft + w / 2)
      el.style.transform = `translateX(${x.toFixed(2)}px) perspective(${shape.perspective}px) rotateY(${(Math.sign(d) * a * shape.angle).toFixed(2)}deg) scale(${(1 - shape.shrink * a).toFixed(4)})`
      el.style.opacity = opacity.toFixed(3)
      el.lastElementChild.style.opacity = veil.toFixed(3)
      el.style.zIndex = String(100 - Math.round(a * 10))
      // Cards out of view can't be focused or clicked
      el.inert = Math.abs(d) > shape.shown + 0.25
    })
    setFront(((Math.round(pos) % COUNT) + COUNT) % COUNT)
  }, [setFront])

  const goTo = useCallback(
    (target) => {
      targetRef.current = target
      elapsedRef.current = 0
      tweenRef.current?.kill()
      tweenRef.current = gsap.to(posRef.current, { value: target, duration: TURN_S, ease: 'power2.inOut', onUpdate: render })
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

  // Carousel: start from the first card, and re-place cards on resize
  useIsomorphicLayoutEffect(() => {
    if (!carousel) return
    const track = trackRef.current
    track.scrollLeft = 0
    render()
    const observer = new ResizeObserver(render)
    observer.observe(track)
    return () => {
      observer.disconnect()
      tweenRef.current?.kill()
    }
  }, [carousel, render])

  // Turns one card every few seconds while it is on screen and nobody is
  // hovering, focusing or has paused it. Nothing runs off screen.
  const turning = carousel && onScreen && !paused && !held
  useEffect(() => {
    if (!turning) return
    elapsedRef.current = 0
    const tick = (_time, deltaTime) => {
      if (dragRef.current) {
        elapsedRef.current = 0
        return
      }
      elapsedRef.current += deltaTime
      if (elapsedRef.current >= TURN_EVERY_S * 1000) goTo(targetRef.current + 1)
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

  const updateHeld = () => setHeld(holdRef.current.hover || holdRef.current.focus)
  const onPointerEnter = (e) => {
    if (e.pointerType !== 'mouse') return
    holdRef.current.hover = true
    updateHeld()
  }
  const onPointerLeave = (e) => {
    if (e.pointerType !== 'mouse') return
    holdRef.current.hover = false
    updateHeld()
  }
  const onFocus = (e) => {
    if (!e.target.matches(':focus-visible')) return
    holdRef.current.focus = true
    updateHeld()
  }
  const onBlur = (e) => {
    if (e.currentTarget.contains(e.relatedTarget)) return
    holdRef.current.focus = false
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
    tweenRef.current?.kill()
    dragRef.current = { x: e.clientX, y: e.clientY, start: posRef.current.value, active: false }
  }
  const onPointerMove = (e) => {
    const drag = dragRef.current
    if (!drag) return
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
    posRef.current.value = drag.start - dx / curve().x(1, slidesRef.current[0].offsetWidth)
    render()
  }
  const onPointerUp = (e) => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag) return
    if (!drag.active) {
      goTo(Math.round(posRef.current.value))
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
          onPointerEnter={onPointerEnter}
          onPointerLeave={onPointerLeave}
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
