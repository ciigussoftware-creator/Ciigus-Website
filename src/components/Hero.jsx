import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { stats, heroDesc } from '../data/content'
import CountUp from './CountUp'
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
      style={{
        position: 'relative',
        minHeight: '100vh',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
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

      <div style={{ position: 'relative', zIndex: 2, width: '100%', paddingTop: '200px', paddingBottom: '80px' }} className="flex items-center">
        <div className="relative z-10 flex flex-col justify-center pb-6 px-6 md:pb-8 md:px-[1.2rem] pb-24 md:pb-20 ml-3 md:w-[55%] min-w-0">
          <h1 className="font-head text-white text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight tracking-[-2px] md:tracking-[-1px] max-w-205 mb-4 -mt-2 ml-3">
            We build software<br />
            that moves <span
              className="bg-clip-text text-transparent motion-safe:animate-gradient-wave"
              style={{
                backgroundImage: 'linear-gradient(90deg, #d5e73c, #00ba9c, #0095fc, #00ba9c, #d5e73c)',
                backgroundSize: '300% 100%',
              }}
            >businesses</span><br />
            forward.
          </h1>

          <p data-hero="desc" className="text-[1rem] md:text-[0.95rem] text-[#a8b3cc] max-w-130 mb-0 font-light leading-[1.7]">
            {heroDesc}
          </p>

          <div data-hero="cta" className="flex flex-wrap gap-4 mt-6">
            <Link to="/services" className="btn-primary">
              Explore Services
            </Link>
            <Link to="/contact" className="btn-outline !border-[#e2e8f0]/30 !text-[#e2e8f0] hover:!text-white hover:!border-white/60">
              Start a Project
            </Link>
          </div>

          <div data-hero="stats" className="flex md:hidden gap-8 mt-6">
            {stats.map((s) => (
              <div key={s.lbl} className="text-center">
                <CountUp value={s.val} className="block font-head text-2xl sm:text-3xl font-bold text-white" />
                <div className="text-[0.7rem] sm:text-[0.82rem] text-[#a8b3cc] mt-0.5">
                  <span className="sr-only">{s.val} </span>
                  {s.lbl}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div data-hero="stats" className="hidden md:flex self-center relative z-10 md:w-[40%] min-w-0 h-[300px] mr-8 lg:mr-16 ml-auto">
          <div className="flex h-full w-full flex-col items-center justify-center gap-8">
            {stats.map((s) => (
              <div key={s.lbl} className="text-center">
                <CountUp value={s.val} className="block font-head text-2xl sm:text-3xl font-bold text-white" />
                <div className="text-[0.7rem] sm:text-[0.82rem] text-[#a8b3cc] mt-0.5">
                  <span className="sr-only">{s.val} </span>
                  {s.lbl}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
