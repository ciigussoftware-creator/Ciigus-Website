import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { stats, heroDesc } from '../data/content'
import HeroCalendars from './HeroCalendars'
import { shouldReveal } from '../lib/motion'

// Versioned names: vercel.json caches /assets/Video/* for a year, so a changed
// file needs a new name (.v3 and so on), never the same one.
// An 8 s seamless loop of the original's opening circuit scene at its own
// resolution and frame rate; the phone file is a 404x720 portrait crop of it.
// Each poster is its video's first frame, so the switch to video doesn't show.
const DESKTOP_VIDEO_SRC = '/assets/Video/Ciigus_hero.v3.mp4'
const PHONE_VIDEO_SRC = '/assets/Video/Ciigus_hero_mobile.v2.mp4'
const DESKTOP_POSTER_SRC = '/assets/Video/Ciigus_hero_poster.v3.webp'
const PHONE_POSTER_SRC = '/assets/Video/Ciigus_hero_poster_mobile.v1.webp'
const READY_TIMEOUT_MS = 8000
const STALL_LIMIT_MS = 1000

// Which video to try, or null for the poster only. Never when the visitor has
// asked for less motion or data, or the browser reports a slow connection.
// navigator.connection exists only in Chromium browsers, and its downlink
// estimate is too rough to judge good connections by, so everything else is
// left to the ready timeout and stall check below.
function videoSource() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  const conn = navigator.connection
  if (conn?.saveData) return null
  if (['slow-2g', '2g', '3g'].includes(conn?.effectiveType)) return null
  return window.matchMedia('(min-width: 768px)').matches ? DESKTOP_VIDEO_SRC : PHONE_VIDEO_SRC
}

const buttonSize =
  'inline-flex min-h-12 flex-1 basis-[9rem] items-center justify-center whitespace-nowrap !px-3 md:min-h-[3.25rem] md:flex-none md:basis-auto md:!px-8 md:!text-[1.0625rem]'

export default function Hero() {
  const sectionRef = useRef(null)
  const videoRef = useRef(null)
  const [videoVisible, setVideoVisible] = useState(false)

  // The poster is always shown first and the text never waits for the video.
  // After the page has loaded, the video downloads hidden and fades in only once
  // it can play through. If it isn't ready in time, errors, can't autoplay or
  // stalls while playing, it stops for good and the poster stays.
  useEffect(() => {
    const video = videoRef.current
    const source = videoSource()
    if (!source) return
    let done = false
    let idle, readyTimer, watchdog
    const listeners = []
    const on = (type, fn, options) => {
      video.addEventListener(type, fn, options)
      listeners.push(() => video.removeEventListener(type, fn, options))
    }
    const stopTimers = () => {
      clearTimeout(readyTimer)
      clearInterval(watchdog)
      listeners.forEach((remove) => remove())
    }

    const giveUp = () => {
      if (done) return
      done = true
      stopTimers()
      setVideoVisible(false)
      video.pause()
      // Removing the source and reloading cancels any download in progress
      video.removeAttribute('src')
      video.load()
    }

    // Playing but no progress for over a second means it has stalled
    const watchForStalls = () => {
      let lastTime = video.currentTime
      let lastProgress = performance.now()
      watchdog = setInterval(() => {
        // Browsers pause background tabs; that isn't a stall
        if (document.hidden || video.paused || video.currentTime !== lastTime) {
          lastTime = video.currentTime
          lastProgress = performance.now()
        } else if (performance.now() - lastProgress > STALL_LIMIT_MS) {
          giveUp()
        }
      }, 250)
    }

    const play = () => {
      clearTimeout(readyTimer)
      video
        .play()
        .then(() => {
          if (done) return
          setVideoVisible(true)
          watchForStalls()
        })
        .catch(giveUp)
    }

    const load = () => {
      if (done) return
      on('canplaythrough', play, { once: true })
      on('error', giveUp)
      readyTimer = setTimeout(giveUp, READY_TIMEOUT_MS)
      // iOS only autoplays inline video that is muted as a property, not just
      // as an attribute (React doesn't render the muted attribute either)
      video.muted = true
      video.defaultMuted = true
      video.setAttribute('muted', '')
      video.playsInline = true
      video.setAttribute('playsinline', '')
      video.setAttribute('webkit-playsinline', '')
      video.preload = 'auto'
      video.src = source
      video.load()
    }

    const afterLoad = () => {
      idle = (window.requestIdleCallback ?? setTimeout)(load)
    }
    if (document.readyState === 'complete') afterLoad()
    else window.addEventListener('load', afterLoad, { once: true })

    return () => {
      done = true
      stopTimers()
      window.removeEventListener('load', afterLoad)
      ;(window.cancelIdleCallback ?? clearTimeout)(idle)
      video.pause()
    }
  }, [])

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
      {/* Same 768px split as videoSource() */}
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
