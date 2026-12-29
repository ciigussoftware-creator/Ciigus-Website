import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { companyPage, team } from '../data/content'
import FadeUp from './FadeUp'
import useOnScreen from '../hooks/useOnScreen'
import useIsomorphicLayoutEffect from '../hooks/useIsomorphicLayoutEffect'

const copy = companyPage.team
const COUNT = team.length
const STEP_DEG = 360 / COUNT
const AUTO_MS = 2400
const TURN_S = 0.6
// The centre fades out and back in within the turn
const FADE_OUT_S = 0.14
const FADE_IN_S = 0.24
const USER_WAIT_MS = 4000
// On touch screens it stays still this long after the last touch
const TOUCH_WAIT_MS = 4000

// Two designs, both scaled to the circle's width with cqw: phones (a 350px
// square, photos only) and from 768px (640x670, names under the photos, which
// scale with it too so they keep clear of their neighbours).
// A ring photo shrinks when its neighbours would come closer than `gap`.
const chord = (radius) => 2 * radius * Math.sin(Math.PI / COUNT)
const cqw = (px, box) => `${((px / box) * 100).toFixed(3)}cqw`
const geometry = ({ box, radius, photo, gap, centre, text }) => ({
  r: cqw(radius, box),
  p: cqw(Math.min(photo, chord(radius) - gap), box),
  c: cqw(centre, box),
  w: cqw(text, box),
})
const phone = geometry({ box: 350, radius: 144, photo: 60, gap: 10, centre: 104, text: 180 })
const wide = geometry({ box: 640, radius: 252, photo: 104, gap: 44, centre: 170, text: 296 })
const circleVars = {
  '--r-sm': phone.r, '--p-sm': phone.p, '--c-sm': phone.c, '--w-sm': phone.w,
  '--r-md': wide.r, '--p-md': wide.p, '--c-md': wide.c, '--w-md': wide.w,
}

// -180..180, so a turn always goes the short way round
const wrapDeg = (deg) => ((((deg + 180) % 360) + 360) % 360) - 180
// Moves a photo round the ring's centre by `deg` (0 = top), keeping it upright.
// Fixed decimals, so the server and the browser write the same string.
const place = (deg) => `rotate(${deg.toFixed(3)}deg) translateY(calc(var(--r) * -1)) rotate(${(-deg).toFixed(3)}deg)`

function Face({ member, alt, letterClass }) {
  if (member.photo) {
    return <img src={member.photo} alt={alt} width={800} height={800} loading="lazy" decoding="async" className="size-full rounded-full object-cover" />
  }
  return (
    <span
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      className={`flex size-full items-center justify-center rounded-full bg-accent2-d font-head font-bold text-white ${letterClass}`}
    >
      <span aria-hidden="true">{member.name[0]}</span>
    </span>
  )
}

// Our Team: the selected person sits at the top of a turning ring and large in
// its centre. The ring is laid out in CSS, so the pre-rendered page already
// shows it; script only turns it. With JavaScript off the rows show instead.
export default function TeamCircle() {
  const circleRef = useRef(null)
  const itemsRef = useRef([])
  const buttonsRef = useRef([])
  const centresRef = useRef([])
  const liveRef = useRef(null)
  // phi: the ring's turn in degrees; target: where it is heading; index: the
  // person at (or on the way to) the top
  const ringRef = useRef({ phi: 0, target: 0, index: 0 })
  const tweensRef = useRef({ turn: null, fade: null })
  const swipeRef = useRef(null)
  const suppressClickRef = useRef(false)
  // What stops the automatic turn; resumeAt: the wait after a visitor's turn
  const holdRef = useRef({ reduced: true, paused: false, hover: false, focus: false, touch: false, onScreen: false, resumeAt: 0, timer: null })
  const [selected, setSelected] = useState(0)
  const [shown, setShown] = useState(0)
  const [paused, setPaused] = useState(false)
  const onScreen = useOnScreen(circleRef)

  const render = () => {
    const { phi } = ringRef.current
    itemsRef.current.forEach((el, i) => {
      if (el) el.style.transform = place(i * STEP_DEG + phi)
    })
  }

  const schedule = () => {
    const h = holdRef.current
    clearTimeout(h.timer)
    if (h.reduced || h.paused || h.hover || h.focus || h.touch || !h.onScreen) return
    const delay = Math.max(AUTO_MS, h.resumeAt - performance.now())
    h.timer = setTimeout(() => turnTo((ringRef.current.index + 1) % COUNT, false), delay)
  }

  // The person in the centre fades out and the next one fades in. Every
  // person has their own block in the same spot, so only opacity changes.
  const showInCentre = (i) => {
    const tweens = tweensRef.current
    const blocks = centresRef.current
    const others = blocks.filter((el, k) => el && k !== i)
    tweens.fade?.kill()
    setShown(i)
    if (holdRef.current.reduced) {
      gsap.set(others, { autoAlpha: 0 })
      gsap.set(blocks[i], { autoAlpha: 1 })
      return
    }
    tweens.fade = gsap
      .timeline()
      .to(others, { autoAlpha: 0, duration: FADE_OUT_S, ease: 'power1.out' })
      .to(blocks[i], { autoAlpha: 1, duration: FADE_IN_S, ease: 'power1.inOut' })
  }

  // Turns the ring the short way until person i is at the top. Only a visitor's
  // turn is announced, and it holds the automatic turn for USER_WAIT_MS.
  const turnTo = (i, byVisitor) => {
    const ring = ringRef.current
    const h = holdRef.current
    if (i === ring.index) return
    ring.target += wrapDeg(-i * STEP_DEG - ring.target)
    ring.index = i
    setSelected(i)
    showInCentre(i)
    const tweens = tweensRef.current
    tweens.turn?.kill()
    if (h.reduced) {
      ring.phi = ring.target
      render()
    } else {
      tweens.turn = gsap.to(ring, { phi: ring.target, duration: TURN_S, ease: 'power2.inOut', onUpdate: render })
    }
    if (byVisitor) {
      h.resumeAt = Math.max(h.resumeAt, performance.now() + TURN_S * 1000 + USER_WAIT_MS)
      liveRef.current.textContent = `${team[i].name}, ${team[i].role}`
    }
    schedule()
  }
  const step = (dir) => turnTo((ringRef.current.index + dir + COUNT) % COUNT, true)

  const setHold = (key, value) => {
    if (holdRef.current[key] === value) return
    holdRef.current[key] = value
    schedule()
  }

  useEffect(() => {
    const h = holdRef.current
    h.paused = paused
    h.onScreen = onScreen
    schedule()
  }, [paused, onScreen])

  // Reduced motion: no automatic turn, and changes happen at once
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      holdRef.current.reduced = query.matches
      if (query.matches) {
        const tweens = tweensRef.current
        tweens.turn?.progress(1)
        tweens.fade?.progress(1)
      }
      schedule()
    }
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  // A layout effect, so nothing is left running into the next page's frames
  useIsomorphicLayoutEffect(
    () => () => {
      const tweens = tweensRef.current
      tweens.turn?.kill()
      tweens.fade?.kill()
      clearTimeout(holdRef.current.timer)
    },
    [],
  )

  const onPointerEnter = (e) => {
    if (e.pointerType === 'mouse') setHold('hover', true)
  }
  const onPointerLeave = (e) => {
    if (e.pointerType === 'mouse') setHold('hover', false)
  }
  const onFocus = (e) => {
    if (e.target.matches(':focus-visible')) setHold('focus', true)
  }
  const onBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setHold('focus', false)
  }

  // A finger on the circle holds it; it carries on TOUCH_WAIT_MS after the
  // last touch (or after the page takes over to scroll)
  const releaseTouch = () => {
    const h = holdRef.current
    if (!h.touch) return
    h.touch = false
    h.resumeAt = Math.max(h.resumeAt, performance.now() + TOUCH_WAIT_MS)
    schedule()
  }

  // A sideways swipe changes the person; the page still scrolls up and down
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse') {
      swipeRef.current = null
      return
    }
    swipeRef.current = { x: e.clientX, y: e.clientY }
    setHold('touch', true)
  }
  const onPointerUp = (e) => {
    const start = swipeRef.current
    swipeRef.current = null
    releaseTouch()
    if (!start) return
    const dx = e.clientX - start.x
    const dy = e.clientY - start.y
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2) return
    // The tap at the end of a swipe isn't a click on a person
    suppressClickRef.current = true
    setTimeout(() => (suppressClickRef.current = false), 400)
    step(dx < 0 ? 1 : -1)
  }
  const onClickCapture = (e) => {
    if (!suppressClickRef.current) return
    e.preventDefault()
    e.stopPropagation()
  }

  // Arrow keys move through the team, keeping focus on the selected person
  const onRingKeyDown = (e) => {
    const dirs = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
    let i
    if (e.key in dirs) i = (ringRef.current.index + dirs[e.key] + COUNT) % COUNT
    else if (e.key === 'Home') i = 0
    else if (e.key === 'End') i = COUNT - 1
    else return
    e.preventDefault()
    turnTo(i, true)
    buttonsRef.current[i]?.focus({ preventScroll: true })
  }

  return (
    <section className="section-alt py-20 md:py-24 lg:py-16">
      <div
        className="section-container lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,min(640px,58%))] lg:items-center lg:gap-12 noscript:lg:block"
        onFocus={onFocus}
        onBlur={onBlur}
      >
        <FadeUp className="relative mx-auto mb-12 max-w-md text-center lg:mx-0 lg:mb-0 lg:max-w-[460px] lg:text-left">
          <div className="section-label">{copy.label}</div>
          <h2 className="section-title">{copy.title}</h2>
          <p className="section-sub mx-auto lg:mx-0">{copy.desc}</p>
          {/* For keyboard users only: invisible and unclickable until Tab
              reaches it. It takes no space, so the text stays centred: above
              the label in the section's top padding below lg, under the text
              from lg. */}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="btn-control pointer-events-none absolute bottom-full left-1/2 z-10 mb-4 -translate-x-1/2 bg-bg opacity-0 focus-visible:pointer-events-auto focus-visible:opacity-100 lg:bottom-auto lg:left-0 lg:top-full lg:mb-0 lg:mt-6 lg:translate-x-0 noscript:hidden"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
              {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zm6 0h3v11h-3z" />}
            </svg>
            {paused ? copy.play : copy.pause}
          </button>
          <p ref={liveRef} aria-live="polite" className="sr-only" />
        </FadeUp>

        <FadeUp delay={0.15} className="noscript:hidden">
          <div
            ref={circleRef}
            style={circleVars}
            className="@container relative mx-auto aspect-square w-full max-w-[350px] touch-pan-y select-none [--c:var(--c-sm)] [--hit:max(var(--p),44px)] [--p:var(--p-sm)] [--r:var(--r-sm)] [--w:var(--w-sm)] md:aspect-[640/670] md:max-w-[580px] md:[--c:var(--c-md)] md:[--p:var(--p-md)] md:[--r:var(--r-md)] md:[--w:var(--w-md)] lg:max-w-[640px]"
            onPointerEnter={onPointerEnter}
            onPointerLeave={onPointerLeave}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={() => {
              swipeRef.current = null
              releaseTouch()
            }}
            onClickCapture={onClickCapture}
          >
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 size-[calc(var(--r)*2)] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dotted border-team-ring"
            />

            {/* The selected person: one block per person, stacked in the same
                grid cell, so changing person moves nothing (no layout shift).
                Two lines are kept for the role, so every block is the same size. */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 grid w-(--w) -translate-x-1/2 -translate-y-1/2 text-center">
              {team.map((member, k) => (
                <div
                  key={member.name}
                  ref={(el) => (centresRef.current[k] = el)}
                  aria-hidden={k === shown ? undefined : 'true'}
                  className={`col-start-1 row-start-1 flex w-full flex-col items-center ${k === 0 ? '' : 'invisible opacity-0'}`}
                >
                  <div className="size-(--c) rounded-full bg-surface2 shadow-[0_0_0_4px_var(--color-bg),0_0_0_7px_var(--color-accent2)]">
                    <Face member={member} alt={member.alt} letterClass="text-[calc(var(--c)*0.42)]" />
                  </div>
                  <h3 className="mt-3 w-full whitespace-nowrap font-head text-[clamp(1rem,5.714cqw,1.25rem)] font-bold leading-tight md:mt-4 md:text-[1.5rem] lg:text-[1.625rem]">
                    {member.name}
                  </h3>
                  <p className="mt-1 min-h-[2lh] w-full text-balance text-[clamp(0.75rem,4cqw,0.875rem)] leading-[1.45] text-muted md:text-[0.9375rem] lg:text-base">
                    {member.role}
                  </p>
                </div>
              ))}
            </div>

            <ul aria-label={copy.title}>
              {team.map((member, i) => {
                const isSelected = i === selected
                return (
                  <li
                    key={member.name}
                    ref={(el) => (itemsRef.current[i] = el)}
                    style={{ transform: place(i * STEP_DEG) }}
                    className="absolute left-1/2 top-1/2 -ml-[calc(var(--hit)/2)] -mt-[calc(var(--hit)/2)] size-(--hit)"
                  >
                    <button
                      ref={(el) => (buttonsRef.current[i] = el)}
                      type="button"
                      aria-label={`${member.name}, ${member.role}`}
                      aria-current={isSelected ? 'true' : undefined}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => turnTo(i, true)}
                      onKeyDown={onRingKeyDown}
                      className="group relative flex size-full cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent2-d"
                    >
                      <span className="relative block size-(--p) rounded-full border-2 border-border bg-surface2">
                        <Face member={member} alt="" letterClass="text-[calc(var(--p)*0.42)]" />
                        <span
                          aria-hidden="true"
                          className={`absolute -inset-[3px] rounded-full border-[3px] border-accent2 transition-opacity duration-300 ${
                            isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'
                          }`}
                        />
                      </span>
                      <span
                        aria-hidden="true"
                        className={`absolute left-1/2 top-full mt-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-sm bg-surface px-1.5 font-head text-[clamp(0.75rem,2.344cqw,0.9375rem)] font-semibold leading-snug md:block ${
                          isSelected ? 'text-accent2-d' : 'text-text'
                        }`}
                      >
                        {member.name}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </FadeUp>

        {/* JavaScript off: the team as rows, a 2-column grid below lg and
            centred rows of up to 5 from lg */}
        <ul className="hidden grid-cols-2 gap-x-5 gap-y-10 noscript:mt-12 noscript:grid lg:flex-wrap lg:justify-center lg:gap-x-0 lg:gap-y-6 noscript:lg:flex">
          {team.map((member) => (
            <li key={member.name} className="max-lg:odd:last:col-span-2 max-lg:odd:last:mx-auto max-lg:odd:last:w-1/2 lg:w-1/5 lg:px-2">
              <div className="flex flex-col items-center text-center">
                <div className="size-28 overflow-hidden rounded-full border-2 border-border bg-surface2 sm:size-32 lg:size-36">
                  <Face member={member} alt={member.alt} letterClass="text-5xl lg:text-6xl" />
                </div>
                <h3 className="mt-4 font-head text-[1.02rem] font-bold leading-snug">{member.name}</h3>
                <p className="mt-1 min-h-[2lh] text-balance text-[0.82rem] text-muted">{member.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
