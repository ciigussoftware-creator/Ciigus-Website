import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import useOnScreen from '../hooks/useOnScreen'
import { shouldReveal } from '../lib/motion'

gsap.registerPlugin(ScrollTrigger)

// Where each label (in roles order) is centred, and the globe box, all in CSS
// so they are right before and without JavaScript; the script only measures
// them to draw the lines. Below 1024px: Developers top centre, the next row
// above the globe's top edge, the last row below its bottom edge. Sizes come
// from the label font (em) and the stage width (cqw); --r is the globe radius.
// From 1024px the labels sit at five evenly spaced angles round the globe,
// mirrored left and right, at least 24px clear of it (worked out from the
// labels' size at 0.82rem, plus 4px to spare).
const SPOTS = [
  '[--lx:50cqw] [--ly:var(--dev-y)] lg:[--ly:20.91cqw]',
  '[--lx:calc(100cqw-var(--side-up))] [--ly:var(--row-y)] lg:[--lx:87.05cqw] lg:[--ly:37.96cqw]',
  '[--lx:calc(100cqw-var(--side-low))] [--ly:var(--low-y)] lg:[--lx:70.51cqw] lg:[--ly:78.23cqw]',
  '[--lx:var(--side-low)] [--ly:var(--low-y)] lg:[--lx:29.49cqw] lg:[--ly:78.23cqw]',
  '[--lx:var(--side-up)] [--ly:var(--row-y)] lg:[--lx:12.95cqw] lg:[--ly:37.96cqw]',
]
const STAGE =
  '[--h:calc(1.375em+10px)] [--dev-y:calc(var(--h)/2+2px)] [--row-y:calc(var(--dev-y)+var(--h)+6px)] ' +
  '[--r:19cqw] [--gap:clamp(2rem,15cqw,4.5rem)] [--cy:calc(var(--row-y)+var(--h)/2+var(--gap)+var(--r))] ' +
  '[--low-y:calc(var(--cy)+var(--r)+var(--gap)+var(--h)/2)] ' +
  '[--side-up:max(calc(4em+0.75rem),18cqw)] [--side-low:max(calc(4.4em+0.75rem),18cqw)] ' +
  'md:[--h:calc(1.375em+14px)] md:[--r:6.875rem] md:[--side-up:max(calc(4em+1rem),18cqw)] md:[--side-low:max(calc(4.4em+1rem),18cqw)] ' +
  'lg:[--r:21cqw] lg:[--cy:50cqw] h-[calc(var(--low-y)+var(--h)/2+3px)] lg:h-auto lg:aspect-square'
// Gap between the globe's outline and the start of each line
const LINE_START_GAP = 3
const LINE_WIDTH = 1.5
const DASH = [2, 5]
// The still view fades out once the canvas has drawn (data-live on the stage)
const STILL = 'transition-opacity duration-500 group-data-[live]/globe:opacity-0'
const FRAME_MS = 1000 / 30
const TURN_S = 40
const TILT = 0.38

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

// The still globe for no JavaScript and reduced motion: the outline and a few
// dots at the animated globe's starting angle, in units of its radius
const STILL_DOTS = spherePoints(90).map(([px, py, pz, accent]) => {
  const [sinA, cosA, sinT, cosT] = [Math.sin(0.6), Math.cos(0.6), Math.sin(TILT), Math.cos(TILT)]
  const x = px * cosA + pz * sinA
  const z1 = -px * sinA + pz * cosA
  const y = py * cosT - z1 * sinT
  const z = py * sinT + z1 * cosT
  return { x: x.toFixed(3), y: y.toFixed(3), front: z > 0, accent }
})

export default function TeamGlobe({ roles }) {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const globeRef = useRef(null)
  // The outer label boxes (placed, never animated) and their inner wrappers
  // (animated by the entrance)
  const labelsRef = useRef([])
  const revealsRef = useRef([])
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
    if (scene.reduced) return
    sceneRef.current = scene

    const layout = () => {
      // The observer can still fire as the page unmounts, after React has
      // cleared the refs
      if (!globeRef.current || labelsRef.current.some((li) => !li)) return
      const box = stage.getBoundingClientRect()
      const globe = globeRef.current.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(box.width * dpr)
      canvas.height = Math.round(box.height * dpr)
      scene.ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      scene.w = box.width
      scene.h = box.height
      scene.radius = globe.width / 2
      scene.cx = globe.left - box.left + scene.radius
      scene.cy = globe.top - box.top + scene.radius
      // Bigger globes (tablet, desktop) get more and slightly larger dots
      scene.big = scene.radius >= 90
      const count = scene.big ? 520 : 240
      if (!scene.points || scene.points.length !== count) scene.points = spherePoints(count)
      // The outer <li> holds the label's place and is never animated, so its
      // box is where the label sits once the entrance has finished
      scene.anchors = labelsRef.current.map((li) => lineTo(li.getBoundingClientRect(), box, scene))
      draw(scene)
      if (!('live' in stage.dataset)) stage.dataset.live = ''
    }
    layout()
    // Again on resize, when a label changes size (the web font arriving) and
    // once every font has loaded
    const observer = new ResizeObserver(layout)
    observer.observe(stage)
    labelsRef.current.forEach((li) => observer.observe(li))
    document.fonts?.ready.then(layout)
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
        gsap.set(revealsRef.current, { opacity: 0, y: 12 })
        const tl = gsap.timeline({
          scrollTrigger: { trigger: stageRef.current, start: 'top 75%', toggleActions: 'play none none none' },
        })
        tl.to(reveal, { lines: 1, duration: 0.9, ease: 'power2.out', onUpdate: redraw })
        tl.to(revealsRef.current, { opacity: 1, y: 0, duration: 0.5, stagger: 0.15, ease: 'power3.out' })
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
    // The wrapper is the size container (cqw) for the stage and its labels; the
    // stage's font size is the labels', so its em values follow them
    <div className="mx-auto mt-10 w-full max-w-[34rem] [container-type:inline-size] lg:mt-0">
      <div
        ref={stageRef}
        className={`group/globe relative [font-size:clamp(0.75rem,calc(0.75rem+(100vw-20rem)*0.02857),0.875rem)] leading-[1.375] md:text-[0.9375rem] lg:text-[0.82rem] lg:leading-[1.7] ${STAGE}`}
      >
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 block size-full" />
        {/* Where the globe is drawn (the canvas reads it), holding the still
            globe until the canvas has drawn */}
        <div
          ref={globeRef}
          aria-hidden="true"
          className="pointer-events-none absolute top-[calc(var(--cy)-var(--r))] left-[calc(50%-var(--r))] size-[calc(var(--r)*2)]"
        >
          <svg viewBox="-1 -1 2 2" className={`size-full overflow-visible ${STILL}`}>
            <circle r="1" fill="none" stroke="var(--color-accent2)" strokeOpacity="0.28" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            {STILL_DOTS.map((d, i) => (
              <circle
                key={i}
                cx={d.x}
                cy={d.y}
                r={d.front ? 0.024 : 0.016}
                fill={d.accent ? 'var(--color-accent-d)' : 'var(--color-accent2-d)'}
                fillOpacity={d.front ? 0.8 : 0.2}
              />
            ))}
          </svg>
        </div>
        <ul className="absolute inset-0">
          {roles.map((role, i) => (
            // Centring stays on the <li>, which nothing animates: GSAP once took
            // over the label's own transform and cleared the CSS translate
            <li
              key={role}
              ref={(el) => (labelsRef.current[i] = el)}
              className={`absolute top-(--ly) left-(--lx) -translate-x-1/2 -translate-y-1/2 whitespace-nowrap ${SPOTS[i]}`}
            >
              {/* Still line: from the label's centre to the globe's edge, its
                  length and angle worked out in CSS; the label covers the
                  part under it, so it meets the label at any size */}
              <span
                aria-hidden="true"
                className={`absolute top-1/2 left-1/2 h-[1.5px] origin-left -translate-y-1/2 bg-[repeating-linear-gradient(90deg,var(--color-accent-d)_0_2px,transparent_2px_5px)] opacity-60 [--dx:calc(50cqw-var(--lx))] [--dy:calc(var(--cy)-var(--ly))] [rotate:atan2(var(--dy),var(--dx))] [width:calc(hypot(var(--dx),var(--dy))-var(--r)-3px)] ${STILL}`}
              />
              <div ref={(el) => (revealsRef.current[i] = el)} className="relative">
                <div className="rounded-full border border-border bg-faint px-2.5 py-1 text-muted transition-all duration-200 ease-in-out hover:-translate-y-0.5 hover:border-accent2/50 hover:text-text md:px-3.5 md:py-1.5 lg:px-4 lg:py-[0.35rem]">
                  {role}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

// A line from just outside the globe towards the label's centre, ending where it
// meets the label's rounded outline (a pill: a segment widened by half its
// height), less half the line's width so its round cap stops on the edge
function lineTo(rect, stage, scene) {
  const { cx, cy, radius } = scene
  const lx = rect.left - stage.left + rect.width / 2
  const ly = rect.top - stage.top + rect.height / 2
  const dx = lx - cx
  const dy = ly - cy
  const len = Math.hypot(dx, dy)
  const ux = dx / len
  const uy = dy / len
  const pill = rect.height / 2
  const reach = Math.max(0, rect.width / 2 - pill)
  const outside = (t) => {
    const px = cx + dx * t - lx
    const py = cy + dy * t - ly
    const nearX = Math.max(-reach, Math.min(reach, px))
    return Math.hypot(px - nearX, py) > pill
  }
  let lo = 0
  let hi = 1
  for (let k = 0; k < 40; k++) {
    const mid = (lo + hi) / 2
    if (outside(mid)) lo = mid
    else hi = mid
  }
  const end = lo * len - LINE_WIDTH / 2
  const start = radius + LINE_START_GAP
  return { x0: cx + ux * start, y0: cy + uy * start, x1: cx + ux * end, y1: cy + uy * end }
}

function draw(scene) {
  const { ctx, w, h, radius: R, colours, points } = scene
  if (!ctx || !w) return
  ctx.clearRect(0, 0, w, h)
  const { cx, cy } = scene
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
  const dot = scene.big ? 1.7 : 1.4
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
    const period = DASH[0] + DASH[1]
    ctx.setLineDash(DASH)
    ctx.lineWidth = LINE_WIDTH
    ctx.lineCap = 'round'
    ctx.strokeStyle = colours.blueDark
    ctx.globalAlpha = 0.6
    scene.anchors.forEach(({ x0, y0, x1, y1 }, i) => {
      // Each line starts a little after the one before
      const p = Math.max(0, Math.min(1, lines * 1.6 - i * 0.15))
      if (p <= 0) return
      // Shift the dashes so one ends exactly at the label, never a gap
      ctx.lineDashOffset = (((DASH[0] - Math.hypot(x1 - x0, y1 - y0)) % period) + period) % period
      ctx.beginPath()
      ctx.moveTo(x0, y0)
      ctx.lineTo(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p)
      ctx.stroke()
    })
    ctx.setLineDash([])
    ctx.lineDashOffset = 0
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
