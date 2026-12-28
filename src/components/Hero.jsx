import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { stats, heroDesc } from '../data/content'
import HeroCalendars from './HeroCalendars'
import HeroPulses from './HeroPulses'
import useOnScreen from '../hooks/useOnScreen'
import { shouldReveal } from '../lib/motion'

// Versioned names: vercel.json caches /assets/Video/* for a year, so a changed
// file needs a new name (.v3 and so on), never the same one.
// An 8 s seamless loop of the original's opening circuit scene; the phone files
// are a 404x720 portrait crop of it. The small files are the same loop and
// crop at lower resolution and bitrate (854x480 263 KB, 304x540 166 KB).
// Each poster is its video's first frame, so the switch to video doesn't show.
const VIDEOS = {
  full: { desktop: '/assets/Video/Ciigus_hero.v3.mp4', phone: '/assets/Video/Ciigus_hero_mobile.v2.mp4' },
  small: { desktop: '/assets/Video/Ciigus_hero_small.v1.mp4', phone: '/assets/Video/Ciigus_hero_mobile_small.v1.mp4' },
}
const DESKTOP_POSTER_SRC = '/assets/Video/Ciigus_hero_poster.v3.webp'
const PHONE_POSTER_SRC = '/assets/Video/Ciigus_hero_poster_mobile.v1.webp'
// The full files (1.19 MB, 574 KB) are used only at a speed that brings them in
// within about 2.5 s; anything slower, or unknown, gets the small file
const FULL_MIN_MBPS = { desktop: 4, phone: 2 }
const FIRST_FRAME_LIMIT_MS = 20000
const STALL_LIMIT_MS = 1000

// Download speed seen so far, from the files the page has already received:
// their bytes over the time spent receiving them (overlapping downloads count
// once). Only files of 20 KB or more say anything about speed. null when there
// is nothing to go on: everything came from the cache, or the browser hides
// the sizes.
function measuredMbps() {
  const entries = [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')]
    .filter((e) => e.transferSize > 0 && e.encodedBodySize >= 20000 && e.responseEnd > e.responseStart)
    .sort((a, b) => a.responseStart - b.responseStart)
  if (!entries.length) return null
  let bytes = 0
  let busy = 0
  let until = 0
  for (const e of entries) {
    bytes += e.encodedBodySize
    busy += Math.max(0, e.responseEnd - Math.max(e.responseStart, until))
    until = Math.max(until, e.responseEnd)
  }
  return busy > 0 ? (bytes * 8) / (busy / 1000) / 1e6 : null
}

// Which video to play, or null for the poster and its pulses only. Decided once
// per page load (see `choice` below), so the page never downloads two videos.
// navigator.connection exists only in Chromium browsers; elsewhere the speed
// measured above decides, and the small file is used when in doubt.
function chooseVideo() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  const conn = navigator.connection
  if (conn?.saveData || ['slow-2g', '2g'].includes(conn?.effectiveType)) return null
  const device = window.matchMedia('(min-width: 768px)').matches ? 'desktop' : 'phone'
  if (conn?.effectiveType === '3g') return VIDEOS.small[device]
  const mbps = measuredMbps() ?? conn?.downlink ?? null
  return mbps !== null && mbps >= FULL_MIN_MBPS[device] ? VIDEOS.full[device] : VIDEOS.small[device]
}

// Per page load, not per visit to the home page: in-app navigation back to it
// reuses the choice, and a video that failed once isn't tried again
let choice
let failed = false

const buttonSize =
  'inline-flex min-h-12 flex-1 basis-[9rem] items-center justify-center whitespace-nowrap !px-3 md:min-h-[3.25rem] md:flex-none md:basis-auto md:!px-8 md:!text-[1.0625rem]'

export default function Hero() {
  const sectionRef = useRef(null)
  const videoRef = useRef(null)
  const pulsesRef = useRef(null)
  const controlRef = useRef(null)
  const [videoVisible, setVideoVisible] = useState(false)
  const onScreen = useOnScreen(sectionRef, '0px')

  // The poster and its pulses show from the first paint, and the text never
  // waits for the video. After the page has loaded, one video is chosen and
  // started; it fades in on its first real frame. If it errors, shows no frame
  // within the limit or stalls, it stops for good and the pulses come back.
  useEffect(() => {
    const video = videoRef.current
    const pulses = pulsesRef.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pulses.pauseAnimations()
      return
    }
    let done = failed
    let shown = false
    let wanted = true
    let retried = false
    let idle, limitTimer, watchdog, fadeTimer
    const cleanups = []
    const listen = (target, type, fn, options) => {
      target.addEventListener(type, fn, options)
      cleanups.push(() => target.removeEventListener(type, fn, options))
    }

    const showPulses = () => {
      clearTimeout(fadeTimer)
      pulses.unpauseAnimations()
    }

    const giveUp = () => {
      if (done) return
      done = true
      failed = true
      clearTimeout(limitTimer)
      clearInterval(watchdog)
      setVideoVisible(false)
      showPulses()
      video.pause()
      // Removing the source and reloading cancels any download in progress
      video.removeAttribute('src')
      video.load()
    }

    // No progress for over a second while it should be playing means it has
    // stalled. A video that paused by itself (WebKit can, at the loop point)
    // is asked to play again first, so a still frame never stays on screen.
    const watchForStalls = () => {
      let lastTime = video.currentTime
      let lastProgress = performance.now()
      watchdog = setInterval(() => {
        // Paused off screen or in a hidden tab isn't a stall
        if (document.hidden || !wanted || video.currentTime !== lastTime) {
          lastTime = video.currentTime
          lastProgress = performance.now()
          return
        }
        if (video.paused) play()
        if (performance.now() - lastProgress > STALL_LIMIT_MS) giveUp()
      }, 250)
    }

    const reveal = () => {
      if (done || shown) return
      shown = true
      clearTimeout(limitTimer)
      setVideoVisible(true)
      watchForStalls()
      // The pulses stop once the video has faded in over them (700 ms)
      fadeTimer = setTimeout(() => pulses.pauseAnimations(), 800)
      if (!wanted) video.pause()
    }

    // Fade in on the first frame actually drawn, not on a loading event: iOS may
    // fetch nothing until play() is called, so canplaythrough can't be awaited
    const onFirstFrame = () => {
      if (video.requestVideoFrameCallback) {
        video.requestVideoFrameCallback(reveal)
        return
      }
      const check = () => {
        if (video.currentTime > 0) reveal()
        else video.addEventListener('timeupdate', check, { once: true })
      }
      video.addEventListener('playing', check, { once: true })
    }

    // Autoplay refused (iPhone Low Power Mode, a browser setting): the pulses
    // stay, the download is cancelled, and the video gets one more try on the
    // visitor's first tap or scroll, which a gesture usually allows
    const retryOnGesture = () => {
      clearTimeout(limitTimer)
      video.removeAttribute('src')
      video.load()
      const events = ['pointerdown', 'touchend', 'keydown', 'scroll']
      const retry = () => {
        events.forEach((type) => window.removeEventListener(type, retry, { capture: true }))
        if (done || retried) return
        retried = true
        start()
      }
      events.forEach((type) => listen(window, type, retry, { capture: true, passive: true }))
    }

    const play = () =>
      video.play().catch((err) => {
        if (done || shown) return
        if (err.name === 'NotAllowedError' && !retried) retryOnGesture()
        else if (err.name !== 'AbortError') giveUp()
      })

    const start = () => {
      if (done) return
      if (choice === undefined) choice = chooseVideo()
      if (!choice) return
      // iOS only autoplays inline video that is muted as a property, not just
      // as an attribute (React doesn't render the muted attribute either). All
      // of it has to be set before the source.
      video.muted = true
      video.defaultMuted = true
      video.setAttribute('muted', '')
      video.playsInline = true
      video.setAttribute('playsinline', '')
      video.setAttribute('webkit-playsinline', '')
      video.autoplay = true
      video.preload = 'auto'
      video.src = choice
      onFirstFrame()
      limitTimer = setTimeout(giveUp, FIRST_FRAME_LIMIT_MS)
      play()
    }
    listen(video, 'error', () => giveUp())
    // A pause nobody asked for (WebKit can stop at the loop point): play on
    listen(video, 'pause', () => {
      if (shown && !done && wanted && !document.hidden) play()
    })

    // Off screen, in a hidden tab, or after the iPhone back button (the page
    // comes back from the back-forward cache with its video paused)
    controlRef.current = {
      setRunning(run) {
        wanted = run
        if (run) {
          if (!shown || done) pulses.unpauseAnimations()
          if (shown && !done && video.paused) play()
        } else {
          pulses.pauseAnimations()
          if (shown && !done) video.pause()
        }
      },
    }
    listen(window, 'pageshow', (e) => {
      if (!e.persisted) return
      const box = sectionRef.current.getBoundingClientRect()
      controlRef.current?.setRunning(document.visibilityState === 'visible' && box.bottom > 0 && box.top < window.innerHeight)
    })

    const afterLoad = () => {
      idle = (window.requestIdleCallback ?? setTimeout)(start)
    }
    if (done) showPulses()
    else if (document.readyState === 'complete') afterLoad()
    else listen(window, 'load', afterLoad, { once: true })

    return () => {
      done = true
      clearTimeout(limitTimer)
      clearTimeout(fadeTimer)
      clearInterval(watchdog)
      cleanups.forEach((remove) => remove())
      ;(window.cancelIdleCallback ?? clearTimeout)(idle)
      controlRef.current = null
      video.pause()
    }
  }, [])

  useEffect(() => {
    controlRef.current?.setRunning(onScreen)
  }, [onScreen])

  // The headline never fades in: it is the main content. The rest animates
  // in only on in-app navigation, not over the pre-rendered page.
  useGSAP(() => {
    if (!shouldReveal(sectionRef.current)) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } })

      tl.from('[data-hero="desc"]', {
        y: 30,
        opacity: 0,
        duration: 0.7,
      })
      // Animate the wrapper, not the buttons: btn-primary/btn-outline carry a
      // CSS `transition-all` that makes GSAP record opacity ~0 as the end value.
      .from('[data-hero="cta"]', {
        y: 25,
        opacity: 0,
        duration: 0.6,
      }, '-=0.4')
      .from('[data-hero="stats"] > *', {
        y: 25,
        opacity: 0,
        duration: 0.6,
        stagger: 0.1,
      }, '-=0.3')
    })
    return () => mm.revert()
  }, { scope: sectionRef })

  return (
    <section
      ref={sectionRef}
      id="home"
      className="items-start md:items-center"
      style={{
        position: 'relative',
        minHeight: '100vh',
        overflow: 'hidden',
        display: 'flex',
        backgroundColor: '#0a0f1e',
      }}
    >
      {/* The poster is its own layer, so it shows straight away and stays
          whenever the video is hidden */}
      {/* Same 768px split as chooseVideo() */}
      <picture>
        <source media="(max-width: 767px)" srcSet={PHONE_POSTER_SRC} width="404" height="720" />
        <img
          src={DESKTOP_POSTER_SRC}
          alt=""
          aria-hidden="true"
          width="1280"
          height="720"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover motion-safe:animate-poster-drift"
          style={{ zIndex: 0 }}
        />
      </picture>
      <video
        ref={videoRef}
        preload="none"
        muted
        loop
        playsInline
        aria-hidden="true"
        tabIndex={-1}
        className={`pointer-events-none absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
          videoVisible ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ zIndex: 0 }}
      />

      <div
        className="hidden md:block"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          background: 'rgba(10,15,30,0.92)',
        }}
      />
      <div
        className="md:hidden"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          background: 'rgba(10,15,30,0.60)',
        }}
      />
      {/* Over the dark overlays (under them they would barely show), under
          the text; it zooms with the poster, so the pulses stay on its traces */}
      <HeroPulses
        svgRef={pulsesRef}
        className={`z-[1] transition-opacity duration-700 ease-out motion-safe:animate-poster-drift ${
          videoVisible ? 'opacity-0' : 'opacity-75 md:opacity-60'
        }`}
      />

      {/* One container lined up with the navbar's content: the navbar is
          min(95%, 1400px) wide with 24px padding. Phones stack from the top;
          768-1099px puts the calendars under the buttons; 1100px+ is two
          columns. The headline's width is in em, so it breaks the same way
          at every size. */}
      <div className="relative z-[2] w-full px-6 pt-[7.5rem] pb-24 md:mx-auto md:w-[calc(min(95%,1400px)-3rem)] md:px-0 md:pt-32 md:pb-12 hero:grid hero:grid-cols-[minmax(0,1fr)_auto] hero:items-center hero:gap-10">
        <div className="min-w-0">
          <h1 className="max-w-[10.9em] font-head text-[clamp(2rem,10.25vw,2.5rem)] font-extrabold leading-[1.13] tracking-[-1px] text-white md:text-[clamp(3rem,6.5vw,4rem)] hero:text-[clamp(3rem,calc(8.6vw-2.8rem),4.5rem)]">
            {/* From 768px the three lines can't re-wrap, so the web font
                swapping in never moves them; phones wrap naturally */}
            <span className="md:block md:whitespace-nowrap">We build software that</span>{' '}
            <span className="md:block md:whitespace-nowrap">
              moves <span
                className="bg-clip-text text-transparent motion-safe:animate-gradient-wave"
                style={{
                  backgroundImage: 'linear-gradient(90deg, #d5e73c, #00ba9c, #0095fc, #00ba9c, #d5e73c)',
                  backgroundSize: '300% 100%',
                }}
              >businesses</span>
            </span>{' '}
            <span className="md:block">forward.</span>
          </h1>

          <p data-hero="desc" className="mt-7 max-w-[35rem] text-[1.0625rem] font-light leading-[1.6] text-[#a8b3cc] md:text-[1.25rem]">
            {heroDesc}
          </p>

          {/* Side by side while each fits (9rem); otherwise they stack */}
          <div data-hero="cta" className="mt-6 flex flex-wrap gap-3 md:mt-9 md:gap-4">
            <Link to="/services" className={`btn-primary ${buttonSize}`}>
              Explore Services
            </Link>
            <Link to="/contact" className={`btn-outline ${buttonSize} !font-semibold !border-[#e2e8f0]/30 !text-[#e2e8f0] hover:!text-white hover:!border-white/60`}>
              Start a Project
            </Link>
          </div>
        </div>

        {/* The dark calendars are shorter than the earlier white ones (phones
            min(92px, a third) at 116/108 -> min(84px, a third) at 75/84, labels
            2px closer; 768-1099px 20px). Where they follow the buttons, the padding
            gives that height back, so the text and hero height stay exactly as before. */}
        <HeroCalendars
          stats={stats}
          className="mt-10 pb-[calc(min(92px,(100%_-_2rem)/3)*1.0741_-_min(84px,(100%_-_2rem)/3)*0.8929_+_2px)] md:mt-12 md:pb-5 hero:mt-0 hero:pb-0"
        />
      </div>
    </section>
  )
}
