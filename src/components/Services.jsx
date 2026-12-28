import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { services, servicesSection } from '../data/content'
import useIsomorphicLayoutEffect from '../hooks/useIsomorphicLayoutEffect'
import useOnScreen from '../hooks/useOnScreen'

gsap.registerPlugin(ScrollTrigger)

const COUNT = services.length
const STEP_DEG = 360 / COUNT
// How fast the ring turns, right to left. 10 deg/s: a card passes the front
// every 4.5 s and a full turn takes 36 s.
const RING_SPEED_DEG_PER_S = 10
// Time to slow to a stop or get back up to speed
const EASE_SPEED_S = 0.4
const ARROW_TURN_S = 0.55
const HOLD_AFTER_USER_MS = 3000
const SWIPE_PX = 40
// The viewer sits this many radii in front of the ring, which sets how much
// cards shrink as they go round: about 92% at 45 deg and 77% at 90 deg
const VIEW_DISTANCE = 3.3
// Side cards turn by at most this much (at 90 deg), far less than their
// place on the ring, so their text stays readable
const TILT_DEG = 22
const CARD_PERSPECTIVE = 1000
// From 768px: the gap between the front card and the next one, and between
// two cards sharing the front, for a 345px front card (scaled with the card)
const FRONT_GAP_PX = 30
const SHARED_GAP_PX = 48
const pad = (n) => String(n).padStart(2, '0')

// Angle in degrees wrapped to -180..180 (0 = front, positive = right)
const wrapDeg = (deg) => ((((deg + 180) % 360) + 360) % 360) - 180
const frontIndex = (pos) => ((Math.round(pos) % COUNT) + COUNT) % COUNT
const ramp = (v, from, to) => Math.min(1, Math.max(0, (v - from) / (to - from)))
const toRad = (deg) => (deg * Math.PI) / 180
// Seen from in front of the ring: further round is further away, so smaller
const depthScale = (rad) => VIEW_DISTANCE / (VIEW_DISTANCE + 1 - Math.cos(rad))

// On-screen half widths of a card of width w at deg degrees round the ring:
// on the side towards the front (which the tilt brings nearer, so larger)
// and on the side away from it
function halves(w, deg) {
  const half = (depthScale(toRad(deg)) * w) / 2
  const tilt = toRad(Math.abs(TILT_DEG * Math.sin(toRad(deg))))
  const flat = half * Math.cos(tilt)
  const depth = half * Math.sin(tilt)
  return { inner: (flat * CARD_PERSPECTIVE) / (CARD_PERSPECTIVE - depth), outer: (flat * CARD_PERSPECTIVE) / (CARD_PERSPECTIVE + depth) }
}

// A smooth curve through the points (xs, ys) that never overshoots between
// them (monotone cubic, Fritsch-Carlson), so card spacing changes smoothly
function monotoneCurve(xs, ys) {
  const n = xs.length
  const slopes = xs.slice(0, -1).map((x, i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - x))
  const m = ys.map((_, i) => (i === 0 ? slopes[0] : i === n - 1 ? slopes[n - 2] : slopes[i - 1] * slopes[i] <= 0 ? 0 : (2 * slopes[i - 1] * slopes[i]) / (slopes[i - 1] + slopes[i])))
  slopes.forEach((d, i) => {
    if (d === 0) return
    const a = m[i] / d
    const b = m[i + 1] / d
    if (a * a + b * b > 9) {
      const t = 3 / Math.hypot(a, b)
      m[i] = t * a * d
      m[i + 1] = t * b * d
    }
  })
  return (x) => {
    let i = 0
    while (i < n - 2 && x > xs[i + 1]) i++
    const h = xs[i + 1] - xs[i]
    const t = (x - xs[i]) / h
    const t2 = t * t
    const t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]
  }
}

// From 768px a card's distance from the middle follows a curve through set
// points rather than a circle, which would leave wide gaps at the front: two
// cards sharing the front (22.5 deg) sit SHARED_GAP_PX apart, the card at 45 deg
// FRONT_GAP_PX from a centred front card, and the card at 90 deg reaches the
// content edge (reach). Past 90 deg the curve mirrors back behind the edge card.
function spreadCurve(w, reach) {
  const k = w / 345
  const x45 = Math.min(w / 2 + FRONT_GAP_PX * k + halves(w, 45).inner, reach - halves(w, 45).outer)
  const x22 = Math.min(halves(w, 22.5).inner + (SHARED_GAP_PX * k) / 2, x45 * 0.75)
  let x90 = Math.max(reach - halves(w, 90).outer, x45 + 1)
  let x67 = x45 + 0.72 * (x90 - x45)
  let curve
  // Pull the outer points in until no card passes the content edge
  for (let pass = 0; pass < 6; pass++) {
    curve = monotoneCurve([0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180], [0, x22, x45, x67, x90, x67, x45, x22, 0])
    let over = 0
    for (let deg = 45; deg <= 130; deg += 0.5) over = Math.max(over, curve(deg) + halves(w, deg).outer - reach)
    if (over <= 0.01) break
    x90 -= over
    x67 -= over
  }
  return curve
}

// The counter re-renders on its own, so the cards never re-render as the
// ring turns. Services updates it through the setter it hands over.
function Counter({ store }) {
  const [state, setState] = useState({ index: 0, turning: false })
  useEffect(() => {
    store.current = setState
    return () => {
      store.current = null
    }
  }, [store])
  return (
    <p aria-live={state.turning ? 'off' : 'polite'} className="min-w-[4.5rem] text-center font-head text-[0.95rem] font-medium tabular-nums text-muted">
      {pad(state.index + 1)} / {pad(COUNT)}
    </p>
  )
}

const controlClass =
  'inline-flex h-12 items-center gap-2 rounded-sm border border-border px-4 text-[0.85rem] text-muted transition-colors hover:border-accent2 hover:text-text'

export default function Services() {
  const sectionRef = useRef(null)
  const headerRef = useRef(null)
  const trackRef = useRef(null)
  const slidesRef = useRef([])
  // The ring's position in cards: card i sits at (i - pos) * STEP_DEG degrees.
  // pos grows as the ring turns, so the cards move right to left.
  // target: the card an arrow, key or click is turning to (null otherwise)
  const ringRef = useRef({ pos: 0, speed: 0, momentum: 0, holdUntil: 0, target: null })
  // Card size and radius, measured on resize only
  const geoRef = useRef(null)
  const tweenRef = useRef(null)
  const dragRef = useRef(null)
  const suppressClickRef = useRef(false)
  const indexRef = useRef(0)
  // What stops the ring: kept in a ref so the ticker always sees the latest
  const holdRef = useRef({ ring: false, onScreen: false, paused: false, hover: false, focus: false, ticking: false, timer: null })
  // The ring's controls live on one stable object; the ticker calls through it,
  // so it always uses the latest versions
  const ctl = useRef({}).current
  // The pre-rendered HTML (and JavaScript off) is a plain swipeable row. After
  // hydration it becomes the ring, or stays a row with reduced motion. Cards
  // keep their place in the layout either way; the ring only moves them with
  // transforms, so switching causes no layout shift.
  const [mode, setMode] = useState(null)
  const counterRef = useRef(null)
  const [paused, setPaused] = useState(false)
  const onScreen = useOnScreen(sectionRef)
  const ring = mode === 'ring'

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
    setMode(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'row' : 'ring')
  }, [])

  const setFront = useCallback((i) => {
    if (i === indexRef.current) return
    indexRef.current = i
    counterRef.current?.((c) => ({ ...c, index: i }))
  }, [])

  // Card positions are fitted so no card on its way round goes past the edge
  // of the content (the heading's left edge, the View all button's right edge)
  ctl.measure = () => {
    const track = trackRef.current
    const slides = slidesRef.current
    const header = headerRef.current
    if (!track || !slides[0]) return
    const w = slides[0].offsetWidth
    const centre = track.clientWidth / 2
    const box = track.getBoundingClientRect()
    const hb = header.getBoundingClientRect()
    const hs = getComputedStyle(header)
    const left = hb.left + parseFloat(hs.paddingLeft) - box.left
    const right = hb.right - parseFloat(hs.paddingRight) - box.left
    const reach = Math.min(centre - left, right - centre)
    if (window.innerWidth >= 768) {
      const spread = spreadCurve(w, reach)
      geoRef.current = { w, centre, spread, cardPx: spread(STEP_DEG), naturals: slides.map((el) => el.offsetLeft + w / 2) }
      return
    }
    // Phones: a circle. A card's outer edge is at radius * sin * scale + half
    // its turned width; the widest point comes a little before 90 deg
    let radius = Infinity
    for (let deg = 5; deg <= 130; deg += 1) {
      const rad = toRad(deg)
      const scale = depthScale(rad)
      const half = (w / 2) * scale * Math.cos(toRad(TILT_DEG * Math.sin(rad)))
      radius = Math.min(radius, (reach - half) / (Math.sin(rad) * scale))
    }
    radius = Math.max(w * 0.2, radius)
    // Pointer movement per card on the ring: the distance between the front
    // card and the next one, but at least most of a card's width, so a swipe
    // on a phone (where cards sit close together) doesn't spin it
    const cardPx = Math.max(Math.sin(toRad(STEP_DEG)) * radius * depthScale(toRad(STEP_DEG)), w * 0.6)
    geoRef.current = { w, centre, radius, cardPx, naturals: slides.map((el) => el.offsetLeft + w / 2) }
  }

  // Places every card from its angle on the ring
  ctl.render = () => {
    const geo = geoRef.current
    if (!geo) return
    const { pos } = ringRef.current
    slidesRef.current.forEach((el, i) => {
      const deg = wrapDeg((i - pos) * STEP_DEG)
      const rad = toRad(deg)
      const back = Math.abs(deg)
      const scale = depthScale(rad)
      const offset = geo.spread ? Math.sign(deg) * geo.spread(back) : Math.sin(rad) * geo.radius * scale
      const x = offset + geo.centre - geo.naturals[i]
      // A right-hand card's outer (right) edge turns away, as on a real ring
      const tilt = TILT_DEG * Math.sin(rad)
      el.style.transform = `translateX(${x.toFixed(2)}px) perspective(${CARD_PERSPECTIVE}px) rotateY(${tilt.toFixed(2)}deg) scale(${scale.toFixed(4)})`
      // From 45 to 90 deg cards fade towards the page colour under a veil, to
      // about 45%, so they stay solid; past 90 deg they slide back behind the
      // edge card and fade out
      el.lastElementChild.style.opacity = (0.55 * ramp(back, 45, 90)).toFixed(3)
      el.style.opacity = (1 - ramp(back, 90, 130)).toFixed(3)
      const z = String(50 + Math.round(50 * Math.cos(rad)))
      if (el.style.zIndex !== z) el.style.zIndex = z
      // Cards at the back can't be clicked or focused
      if (el.inert !== back > 100) el.inert = back > 100
    })
    setFront(frontIndex(pos))
  }

  // One ticker drives the ring. It runs only on screen, and stops itself once
  // the ring has come to rest (paused, hovered, focused or holding a card).
  ctl.held = () => {
    const h = holdRef.current
    return h.paused || h.hover || h.focus || performance.now() < ringRef.current.holdUntil
  }
  ctl.tick = (_time, deltaTime) => {
    const r = ringRef.current
    // A slow frame is made up for (up to 100 ms), so the speed stays constant
    const dt = Math.min(deltaTime, 100) / 1000
    const busy = r.target !== null || !!dragRef.current?.active
    const hold = busy || ctl.held()
    // Speed eases towards full or zero, over about EASE_SPEED_S
    r.speed += ((hold ? 0 : 1) - r.speed) * Math.min(1, (dt * 3) / EASE_SPEED_S)
    if (hold && r.speed < 0.002) r.speed = 0
    let moved = false
    if (!busy && r.momentum) {
      r.pos += r.momentum * dt
      r.momentum *= Math.exp(-dt / 0.25)
      if (Math.abs(r.momentum) < 0.04) {
        r.momentum = 0
        ctl.holdFor(HOLD_AFTER_USER_MS)
      }
      moved = true
    }
    if (!busy && r.speed > 0) {
      r.pos += (r.speed * RING_SPEED_DEG_PER_S * dt) / STEP_DEG
      moved = true
    }
    if (moved) ctl.render()
    if (hold && !busy && !r.momentum && r.speed === 0) ctl.stop()
  }
  ctl.ticker ??= (time, deltaTime) => ctl.tick(time, deltaTime)
  // Starts the ticker if the ring has somewhere to go
  ctl.start = () => {
    const h = holdRef.current
    const r = ringRef.current
    if (h.ticking || !h.ring || !h.onScreen) return
    if (ctl.held() && !r.momentum && !dragRef.current?.active) return
    h.ticking = true
    gsap.ticker.add(ctl.ticker)
    counterRef.current?.((c) => ({ ...c, turning: true }))
  }
  ctl.stop = () => {
    const h = holdRef.current
    if (!h.ticking) return
    h.ticking = false
    gsap.ticker.remove(ctl.ticker)
    counterRef.current?.((c) => ({ ...c, turning: false }))
  }
  // Holds the ring still for ms, then lets it pick up speed again
  ctl.holdFor = (ms) => {
    const h = holdRef.current
    ringRef.current.holdUntil = performance.now() + ms
    clearTimeout(h.timer)
    h.timer = setTimeout(() => ctl.start(), ms + 20)
  }
  ctl.setHold = (key, value) => {
    if (holdRef.current[key] === value) return
    holdRef.current[key] = value
    if (!value) ctl.start()
  }

  useEffect(() => {
    const h = holdRef.current
    h.ring = ring
    h.onScreen = onScreen
    h.paused = paused
    if (ring && onScreen) ctl.start()
    else ctl.stop()
  }, [ctl, ring, onScreen, paused])
  // A layout effect, so the ticker is gone within the same commit that clears
  // the card refs: a passive cleanup runs later, and a frame in between drew
  // cards that no longer exist (an error on every navigation away from home)
  useIsomorphicLayoutEffect(
    () => () => {
      gsap.ticker.remove(ctl.ticker)
      clearTimeout(holdRef.current.timer)
    },
    [ctl],
  )

  // Arrows, keys and side-card clicks: turn to a card in ARROW_TURN_S, hold it
  // at the exact centre for HOLD_AFTER_USER_MS, then carry on turning
  ctl.turnTo = (target) => {
    const r = ringRef.current
    r.momentum = 0
    r.speed = 0
    r.target = target
    tweenRef.current?.kill()
    ctl.holdFor(HOLD_AFTER_USER_MS + ARROW_TURN_S * 1000)
    tweenRef.current = gsap.to(r, {
      pos: target,
      duration: ARROW_TURN_S,
      ease: 'power2.inOut',
      onUpdate: () => ctl.render(),
      onComplete: () => {
        r.target = null
        ctl.holdFor(HOLD_AFTER_USER_MS)
      },
    })
  }
  ctl.cancelTurn = () => {
    tweenRef.current?.kill()
    ringRef.current.target = null
  }
  // Where the ring is heading if it is already turning to a card, so quick
  // clicks add up
  const settledPos = () => ringRef.current.target ?? ringRef.current.pos
  // The next card still to come (dir 1) or the one just passed (dir -1)
  const stepTarget = (dir) => {
    const pos = settledPos()
    return dir > 0 ? Math.floor(pos + 0.02) + 1 : Math.ceil(pos - 0.02) - 1
  }
  const step = (dir) => {
    if (mode === 'row') {
      const slides = slidesRef.current
      trackRef.current.scrollBy({ left: dir * (slides[1].offsetLeft - slides[0].offsetLeft), behavior: 'auto' })
      return
    }
    ctl.turnTo(stepTarget(dir))
  }
  // The shortest way round to card i
  const turnToCard = (i) => {
    const pos = ringRef.current.pos
    ctl.turnTo(Math.round(pos + wrapDeg((i - pos) * STEP_DEG) / STEP_DEG))
  }

  // Ring: start from the first card, and measure and re-place cards on resize
  useIsomorphicLayoutEffect(() => {
    if (!ring) return
    const track = trackRef.current
    track.scrollLeft = 0
    const update = () => {
      ctl.measure()
      ctl.render()
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(track)
    return () => {
      observer.disconnect()
      ctl.cancelTurn()
    }
  }, [ctl, ring])

  // Row (reduced motion): the counter follows the first card in view
  const onScroll = () => {
    if (mode !== 'row') return
    const slides = slidesRef.current
    const stepPx = slides[1].offsetLeft - slides[0].offsetLeft
    setFront(Math.min(COUNT - 1, Math.round(trackRef.current.scrollLeft / stepPx)))
  }

  // The mouse over any card pauses the ring
  const onTrackPointerOver = (e) => {
    if (e.pointerType === 'mouse') ctl.setHold('hover', slidesRef.current.some((el) => el.contains(e.target)))
  }
  const onTrackPointerLeave = (e) => {
    if (e.pointerType === 'mouse') ctl.setHold('hover', false)
  }
  const onFocus = (e) => {
    if (e.target.matches(':focus-visible')) ctl.setHold('focus', true)
  }
  const onBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) ctl.setHold('focus', false)
  }
  const onKeyDown = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const dir = e.key === 'ArrowRight' ? 1 : -1
    if (!ring || !slidesRef.current.includes(e.target.parentElement)) {
      step(dir)
      return
    }
    // Keep keyboard focus on the card that comes to the front
    const target = stepTarget(dir)
    ctl.turnTo(target)
    const next = slidesRef.current[frontIndex(target)]
    next.inert = false
    next.firstElementChild.focus({ preventScroll: true })
  }

  // Drag or swipe: the ring follows the pointer, then keeps a little momentum
  const onPointerDown = (e) => {
    if (!ring || !e.isPrimary || e.button !== 0) return
    // A touch swipe ends without a click, so a click held back after the
    // last drag must not swallow this new press
    suppressClickRef.current = false
    dragRef.current = { x: e.clientX, y: e.clientY, start: ringRef.current.pos, active: false, samples: [] }
  }
  const onPointerMove = (e) => {
    const drag = dragRef.current
    const geo = geoRef.current
    if (!drag || !geo) return
    const dx = e.clientX - drag.x
    if (!drag.active) {
      if (Math.abs(dx) < 8) return
      // Mostly vertical: leave it to the page's scrolling
      if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) {
        dragRef.current = null
        return
      }
      drag.active = true
      e.currentTarget.setPointerCapture(e.pointerId)
      ctl.cancelTurn()
      ringRef.current.momentum = 0
      drag.start = ringRef.current.pos
      drag.x = e.clientX
      ctl.start()
    }
    ringRef.current.pos = drag.start - (e.clientX - drag.x) / geo.cardPx
    drag.samples.push([performance.now(), ringRef.current.pos])
    if (drag.samples.length > 5) drag.samples.shift()
    ctl.render()
  }
  const onPointerUp = (e) => {
    const drag = dragRef.current
    dragRef.current = null
    if (!drag?.active) return
    suppressClickRef.current = true
    const [t0, p0] = drag.samples[0] ?? [0, 0]
    const [t1, p1] = drag.samples[drag.samples.length - 1] ?? [0, 0]
    const velocity = t1 > t0 ? ((p1 - p0) / (t1 - t0)) * 1000 : 0
    const r = ringRef.current
    r.momentum = Math.max(-2.5, Math.min(2.5, velocity))
    // A short flick still carries on a little
    if (!r.momentum && Math.abs(e.clientX - drag.x) >= SWIPE_PX) r.momentum = e.clientX < drag.x ? 0.6 : -0.6
    if (!r.momentum) ctl.holdFor(HOLD_AFTER_USER_MS)
    ctl.start()
  }
  const onClickCapture = (e) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      e.preventDefault()
      e.stopPropagation()
      return
    }
    // A side card comes to the front instead of opening
    if (!ring) return
    const i = slidesRef.current.findIndex((el) => el.contains(e.target))
    if (i < 0) return
    if (Math.abs(wrapDeg((i - ringRef.current.pos) * STEP_DEG)) > STEP_DEG / 2) {
      e.preventDefault()
      turnToCard(i)
    }
  }
  const onSlideFocus = (i) => (e) => {
    if (!ring || i === indexRef.current || !e.target.matches(':focus-visible')) return
    turnToCard(i)
  }

  return (
    <section id="services" ref={sectionRef} className="py-20 md:py-24">
      <div
        ref={headerRef}
        className="section-container mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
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
            ring ? 'touch-pan-y select-none overflow-hidden' : 'overflow-x-auto overscroll-x-contain'
          }`}
          onScroll={onScroll}
          onPointerOver={onTrackPointerOver}
          onPointerLeave={onTrackPointerLeave}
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
              className="relative w-[min(18rem,calc(100vw-5rem))] shrink-0 lg:w-[clamp(18rem,calc(11rem+10.94vw),21.5rem)]"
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

        {/* Previous / Pause / next, then the counter. From 640px the buttons sit
            exactly centred under the cards, with the counter to their right;
            phones centre the whole row, and below 380px Pause shows only its
            icon (the label stays for screen readers) so it fits on one line.
            Shown once JavaScript runs; the space is kept so nothing moves. */}
        <div className={`mt-6 flex items-center justify-center gap-2 px-4 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:gap-3 sm:px-6 ${mode ? '' : 'invisible'}`}>
          <div className="flex items-center gap-2 sm:col-start-2 sm:gap-3">
            <button type="button" onClick={() => step(-1)} aria-label={servicesSection.previous} className={controlClass}>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 3 5 8l5 5" />
              </svg>
            </button>
            {mode !== 'row' && (
              <button type="button" onClick={() => setPaused((p) => !p)} className={controlClass}>
                <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
                  {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zm6 0h3v11h-3z" />}
                </svg>
                <span className="sr-only min-[380px]:not-sr-only">{paused ? servicesSection.play : servicesSection.pause}</span>
              </button>
            )}
            <button type="button" onClick={() => step(1)} aria-label={servicesSection.next} className={controlClass}>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 3 5 5-5 5" />
              </svg>
            </button>
          </div>
          <div className="sm:justify-self-start">
            <Counter store={counterRef} />
          </div>
        </div>
      </div>
    </section>
  )
}
