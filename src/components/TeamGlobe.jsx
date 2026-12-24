import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import useOnScreen from '../hooks/useOnScreen'
import { shouldReveal } from '../lib/motion'

gsap.registerPlugin(ScrollTrigger)

// Label centres (percent of the square stage) on a ring around the globe,
// from the top, clockwise: a pentagon, a little narrower than it is tall so
// the longest labels stay inside.
const RING = [
  [50, 8],
  [87, 36],
  [71, 84],
  [29, 84],
  [13, 36],
]
const FRAME_MS = 1000 / 30
const TURN_S = 40
const TILT = 0.38
const desktopQuery = '(min-width: 1024px)'

// Points spread evenly over a sphere
function spherePoints(count) {
  const points = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    points.push([Math.cos(golden * i) * r, y, Math.sin(golden * i) * r, i % 9 === 0])
  }
  return points
}

export default function TeamGlobe({ roles }) {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const labelsRef = useRef([])
  const sceneRef = useRef(null)
  // How far the lines have drawn in (0-1); shared by the reveal and the canvas
  const revealRef = useRef({ lines: 1 })
  const onScreen = useOnScreen(stageRef)

  // Canvas size, globe and label anchors; redrawn on resize
  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    const css = getComputedStyle(document.documentElement)
    const colour = (name) => css.getPropertyValue(name).trim()
    const scene = {
      ctx: canvas.getContext('2d'),
      colours: { teal: colour('--color-accent2'), tealDark: colour('--color-accent2-d'), blue: colour('--color-accent'), blueDark: colour('--color-accent-d'), lime: colour('--color-green') },
      reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      angle: 0.6,
      reveal: revealRef.current,
      time: 0,
    }
    sceneRef.current = scene

    const layout = () => {
      const desktop = window.matchMedia(desktopQuery).matches
      const box = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(box.width * dpr)
      canvas.height = Math.round(box.height * dpr)
      scene.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      scene.w = box.width
      scene.h = box.height
      scene.desktop = desktop
      scene.radius = box.width * (desktop ? 0.24 : 0.45)
      if (!scene.points || scene.points.length !== (desktop ? 520 : 240)) scene.points = spherePoints(desktop ? 520 : 240)
      // Lines run from the globe's edge towards each label and stop short of it
      const cx = box.width / 2
      const cy = box.height / 2
      scene.anchors = desktop
        ? labelsRef.current.map((li) => {
            // Layout position, which ignores the reveal's offset: the list
            // covers the canvas, and each label is centred on its left/top
            const r = { width: li.offsetWidth, height: li.offsetHeight }
            const lx = li.offsetLeft
            const ly = li.offsetTop
            const dx = lx - cx
            const dy = ly - cy
            const len = Math.hypot(dx, dy)
            const ux = dx / len
            const uy = dy / len
            // Distance from the label centre to its edge along the line, plus a gap
            const edge = Math.min(Math.abs(r.width / 2 / (ux || 1e-6)), Math.abs(r.height / 2 / (uy || 1e-6))) + 8
            return { x0: cx + ux * (scene.radius + 8), y0: cy + uy * (scene.radius + 8), x1: lx - ux * edge, y1: ly - uy * edge }
          })
        : []
      draw(scene)
    }
    layout()
    const observer = new ResizeObserver(layout)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  // Turns the globe and moves the dots along the lines, 30 frames a second
  // at most, only while the section is near the screen and the tab is visible
  useEffect(() => {
    const scene = sceneRef.current
    if (!onScreen || !scene || scene.reduced) return
    let frame = 0
    let last = performance.now()
    const loop = (now) => {
      frame = requestAnimationFrame(loop)
      const dt = now - last
      if (dt < FRAME_MS) return
      last = now
      scene.angle += (Math.min(dt, 100) / 1000) * ((Math.PI * 2) / TURN_S)
      scene.time += Math.min(dt, 100)
      draw(scene)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [onScreen])

  // Lines draw in when the globe comes into view, then the labels follow one
  // by one. Labels already on screen at load, and reduced motion, show at once.
  useGSAP(
    () => {
      const reveal = revealRef.current
      const redraw = () => sceneRef.current && draw(sceneRef.current)
      if (!shouldReveal(stageRef.current)) return
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        reveal.lines = 0
        redraw()
        gsap.set(labelsRef.current, { opacity: 0, y: 12 })
        const tl = gsap.timeline({
          scrollTrigger: { trigger: stageRef.current, start: 'top 75%', toggleActions: 'play none none none' },
        })
        if (window.matchMedia(desktopQuery).matches) {
          tl.to(reveal, { lines: 1, duration: 0.9, ease: 'power2.out', onUpdate: redraw })
        } else {
          reveal.lines = 1
        }
        tl.to(labelsRef.current, { opacity: 1, y: 0, duration: 0.5, stagger: 0.15, ease: 'power3.out' })
        return () => {
          reveal.lines = 1
          redraw()
        }
      })
      return () => mm.revert()
    },
    { scope: stageRef },
  )

  return (
    <div ref={stageRef} className="relative mx-auto mt-10 w-full max-w-[34rem] lg:mt-0 lg:aspect-square">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="mx-auto block size-48 md:size-56 lg:absolute lg:inset-0 lg:size-full"
      />
      <ul className="mt-6 flex flex-wrap justify-center gap-[0.6rem] lg:absolute lg:inset-0 lg:mt-0 lg:block">
        {roles.map((role, i) => (
          <li
            key={role}
            ref={(el) => (labelsRef.current[i] = el)}
            className="lg:absolute lg:top-(--y) lg:left-(--x) lg:-translate-x-1/2 lg:-translate-y-1/2 lg:whitespace-nowrap"
            style={RING[i] ? { '--x': `${RING[i][0]}%`, '--y': `${RING[i][1]}%` } : undefined}
          >
            <div className="bg-faint border border-border rounded-full py-[0.35rem] px-4 text-[0.82rem] text-muted transition-all duration-200 ease-in-out hover:border-accent2/50 hover:text-text hover:-translate-y-0.5">
              {role}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function draw(scene) {
  const { ctx, w, h, radius: R, colours, points } = scene
  if (!ctx || !w) return
  ctx.clearRect(0, 0, w, h)
  const cx = w / 2
  const cy = h / 2
  const sinA = Math.sin(scene.angle)
  const cosA = Math.cos(scene.angle)
  const sinT = Math.sin(TILT)
  const cosT = Math.cos(TILT)

  // Globe outline, so its edge reads on the light background
  ctx.beginPath()
  ctx.arc(cx, cy, R, 0, Math.PI * 2)
  ctx.strokeStyle = colours.teal
  ctx.globalAlpha = 0.28
  ctx.lineWidth = 1
  ctx.stroke()

  // Dots, grouped by colour and depth so each group is one fill
  const groups = new Map()
  const dot = scene.desktop ? 1.7 : 1.4
  for (const [px, py, pz, accent] of points) {
    const x = px * cosA + pz * sinA
    const z1 = -px * sinA + pz * cosA
    const y = py * cosT - z1 * sinT
    const z = py * sinT + z1 * cosT
    const front = z > 0
    const key = `${accent ? 'b' : 't'}${front ? (z > 0.55 ? 3 : 2) : z > -0.5 ? 1 : 0}`
    let path = groups.get(key)
    if (!path) groups.set(key, (path = new Path2D()))
    const size = dot * (front ? 0.8 + z * 0.5 : 0.65)
    path.moveTo(cx + x * R + size, cy + y * R)
    path.arc(cx + x * R, cy + y * R, size, 0, Math.PI * 2)
  }
  const alphas = [0.16, 0.3, 0.7, 0.95]
  for (const [key, path] of groups) {
    const level = +key[1]
    ctx.fillStyle = key[0] === 'b' ? (level >= 2 ? colours.blueDark : colours.blue) : level >= 2 ? colours.tealDark : colours.teal
    ctx.globalAlpha = alphas[level]
    ctx.fill(path)
  }

  // Dotted lines to the labels, drawn in from the globe
  const lines = scene.reveal.lines
  if (scene.anchors.length && lines > 0) {
    ctx.setLineDash([2, 5])
    ctx.lineWidth = 1.5
    ctx.lineCap = 'round'
    ctx.strokeStyle = colours.blueDark
    ctx.globalAlpha = 0.6
    scene.anchors.forEach(({ x0, y0, x1, y1 }, i) => {
      // Each line starts a little after the one before
      const p = Math.max(0, Math.min(1, lines * 1.6 - i * 0.15))
      if (p <= 0) return
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      ctx.lineTo(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p)
      ctx.stroke()
    })
    ctx.setLineDash([])
    // Anchor dots on the globe's edge
    ctx.globalAlpha = 1
    ctx.fillStyle = colours.tealDark
    for (const { x0, y0 } of scene.anchors) {
      ctx.beginPath()
      ctx.arc(x0, y0, 2.6, 0, Math.PI * 2)
      ctx.fill()
    }
    // Small lime dots travel along the finished lines; a dark teal ring keeps
    // the lime visible on the light background
    if (lines >= 1 && !scene.reduced) {
      ctx.lineWidth = 1.2
      ctx.strokeStyle = colours.tealDark
      ctx.fillStyle = colours.lime
      scene.anchors.forEach(({ x0, y0, x1, y1 }, i) => {
        const t = (scene.time / 2600 + i * 0.37) % 1
        const x = x0 + (x1 - x0) * t
        const y = y0 + (y1 - y0) * t
        ctx.globalAlpha = Math.min(1, Math.sin(t * Math.PI) * 2)
        ctx.beginPath()
        ctx.arc(x, y, 3.2, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      })
    }
  }
  ctx.globalAlpha = 1
}
