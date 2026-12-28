import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { journeySection, journeySteps } from '../data/content'
import Icon from './Icon'

gsap.registerPlugin(ScrollTrigger)

const SVG_WIDTH = 440
const SVG_HEIGHT = 1180
const NODE_RADIUS = 7
const CARD_WIDTH = 130
// Space in px between a card and its dot at the dot's full scale
const CARD_GAP = 13
const NODE_SCALE = 1.3
const PIN_HALF_WIDTH = 7

// Given 6 curves (7 waypoints) extended with one more segment so all 8
// journeySteps get a node — the map pin moves to the new final waypoint.
const PATH_D =
  'M 280,40 ' +
  'C 320,100 360,140 200,200 ' +
  'C 80,240 60,300 160,360 ' +
  'C 260,420 380,440 360,520 ' +
  'C 340,580 140,620 120,680 ' +
  'C 100,740 260,800 280,860 ' +
  'C 300,900 320,940 280,980 ' +
  'C 260,1020 220,1080 180,1140'

const PIN_PATH =
  'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z'

// side: the side of its dot with room for the card. dy: svg units the card
// moves up or down so neighbouring cards keep apart.
const RAW_POSITIONS = [
  { x: 280, y: 40, side: 'right' },
  { x: 200, y: 200, side: 'left', dy: -8 },
  { x: 160, y: 360, side: 'left', dy: 8 },
  { x: 360, y: 520, side: 'left' },
  { x: 120, y: 680, side: 'right' },
  { x: 280, y: 860, side: 'right', dy: -15 },
  { x: 280, y: 980, side: 'right', dy: 15 },
  { x: 180, y: 1140, side: 'left' },
]

const NODE_POSITIONS = RAW_POSITIONS.map((pt, i) => ({
  ...pt,
  isLeft: pt.side === 'left',
  isPin: i === RAW_POSITIONS.length - 1,
}))

// Narrow winding road for mobile screens, confined to x: 40–260.
const MOBILE_SVG_WIDTH = 280
const MOBILE_SVG_HEIGHT = 700
const MOBILE_NODE_RADIUS = 5

const MOBILE_PATH_D =
  'M 140,36 ' +
  'C 205,61 224,99 187,136 ' +
  'C 149,174 56,186 56,236 ' +
  'C 56,286 205,298 205,348 ' +
  'C 205,398 56,410 56,460 ' +
  'C 56,524 168,556 168,620 ' +
  'C 168,660 140,680 140,700'

// 7 waypoints from the path above, plus one extra node (midpoint of the
// longest segment) so all 8 journeySteps get a node — the pin stays on
// the path's final waypoint. Gaps kept at a minimum of 80 svg-units.
const MOBILE_RAW_POSITIONS = [
  { x: 140, y: 36, side: 'left' },
  { x: 187, y: 136, side: 'left', dy: -4 },
  { x: 56, y: 236, side: 'right' },
  { x: 205, y: 348, side: 'left' },
  { x: 56, y: 460, side: 'right', dy: -6 },
  { x: 112, y: 540, side: 'right', dy: 6 },
  { x: 168, y: 620, side: 'left', dy: 10 },
  { x: 140, y: 700, side: 'right' },
]

const MOBILE_NODE_POSITIONS = MOBILE_RAW_POSITIONS.map((pt, i) => ({
  ...pt,
  isLeft: pt.side === 'left',
  isPin: i === MOBILE_RAW_POSITIONS.length - 1,
}))

// Puts a card CARD_GAP px beyond its dot's edge (at full scale), so the space
// is the same at every width. The wrapper is a 0-high flex row that centres
// the card on the dot without a transform: translate(-50%) left cards on half
// pixels, which blurred their 1px borders.
function cardPlacement(pt, svgWidth, svgHeight, nodeRadius) {
  const reach = (pt.isPin ? PIN_HALF_WIDTH : nodeRadius) * NODE_SCALE
  const top = `${((pt.y + (pt.dy ?? 0)) / svgHeight) * 100}%`
  return pt.isLeft
    ? { top, right: `calc(${((svgWidth - pt.x + reach) / svgWidth) * 100}% + ${CARD_GAP}px)` }
    : { top, left: `calc(${((pt.x + reach) / svgWidth) * 100}% + ${CARD_GAP}px)` }
}

export default function Process() {
  const sectionRef = useRef(null)
  const headerRef = useRef(null)
  const roadRef = useRef(null)
  const progressPathRef = useRef(null)
  const nodesRef = useRef([])
  const cardsRef = useRef([])
  const mobileRoadRef = useRef(null)
  const mobileProgressPathRef = useRef(null)
  const mobileNodesRef = useRef([])
  const mobileCardsRef = useRef([])

  useGSAP(() => {
    const mm = gsap.matchMedia()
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

      const length = progressPathRef.current.getTotalLength()
      gsap.set(progressPathRef.current, {
        strokeDasharray: length,
        strokeDashoffset: length,
      })

      gsap.to(progressPathRef.current, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: roadRef.current,
          start: 'top 80%',
          end: 'bottom bottom',
          scrub: 1,
        },
      })

      const mobileLength = mobileProgressPathRef.current.getTotalLength()
      gsap.set(mobileProgressPathRef.current, {
        strokeDasharray: mobileLength,
        strokeDashoffset: mobileLength,
      })

      gsap.to(mobileProgressPathRef.current, {
        strokeDashoffset: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: mobileRoadRef.current,
          start: 'top 80%',
          end: 'bottom bottom',
          scrub: 1,
        },
      })

      NODE_POSITIONS.forEach((pt, i) => {
        const node = nodesRef.current[i]
        const card = cardsRef.current[i]

        gsap.set(card, { opacity: 0, x: pt.isLeft ? -40 : 40 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: node,
            start: 'top 60%',
            toggleActions: 'play none none none',
          },
        })

        tl.to(node, {
          scale: NODE_SCALE,
          filter: 'drop-shadow(0 0 8px var(--color-green))',
          transformOrigin: '50% 50%',
          duration: 0.4,
          ease: 'power2.out',
        }, 0)
        tl.to(card, {
          opacity: 1,
          x: 0,
          duration: 0.5,
          ease: 'power3.out',
        }, 0)
      })

      MOBILE_NODE_POSITIONS.forEach((pt, i) => {
        const node = mobileNodesRef.current[i]
        const card = mobileCardsRef.current[i]

        gsap.set(card, { opacity: 0, x: pt.isLeft ? -40 : 40 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: node,
            start: 'top 60%',
            toggleActions: 'play none none none',
          },
        })

        tl.to(node, {
          scale: NODE_SCALE,
          filter: 'drop-shadow(0 0 8px var(--color-green))',
          transformOrigin: '50% 50%',
          duration: 0.4,
          ease: 'power2.out',
        }, 0)
        tl.to(card, {
          opacity: 1,
          x: 0,
          duration: 0.5,
          ease: 'power3.out',
        }, 0)
      })
    })
    return () => mm.revert()
  }, { scope: sectionRef })

  return (
    <section
      className="section-alt overflow-x-clip py-8 md:py-24"
      id="process"
      ref={sectionRef}
    >
      {/* Two columns from 1024px. Below that the road column is too narrow
          for the cards, so 768-1023px stacks like phones, with the road at
          its large-desktop width. The section clips sideways because cards
          wait 40px off to their side before sliding in. The road scales with
          its column, so that column is held at half the box less 8px, at most
          552px, the size the road, dots and cards were laid out for. */}
      <div className="section-container grid grid-cols-1 lg:grid-cols-[minmax(0,min(calc(50%-0.5rem),34.5rem))_minmax(0,1fr)] gap-12 items-start">
        {/* Left: hand-drawn road map */}
        <div className="relative z-0">
          {/* Desktop SVG */}
          <div
            ref={roadRef}
            className="hidden md:block relative md:max-w-[34.5rem] lg:max-w-none"
            style={{ minHeight: SVG_HEIGHT }}
          >
            <svg
              width="100%"
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              className="block"
            >
              <path
                d={PATH_D}
                fill="none"
                stroke="#e0e0e0"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                ref={progressPathRef}
                d={PATH_D}
                fill="none"
                stroke="var(--color-green)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {NODE_POSITIONS.map((pt, i) => (
                <g key={journeySteps[i].id} ref={(el) => (nodesRef.current[i] = el)}>
                  {pt.isPin ? (
                    <g transform={`translate(${pt.x - 12}, ${pt.y - 22})`}>
                      <path d={PIN_PATH} fill="#ef4444" />
                      <circle cx={12} cy={9} r={2.5} fill="var(--color-surface)" />
                    </g>
                  ) : (
                    <>
                      <circle cx={pt.x} cy={pt.y} r={NODE_RADIUS} fill="var(--color-green)" />
                      <circle cx={pt.x} cy={pt.y} r={4} fill="#fff" />
                    </>
                  )}
                </g>
              ))}
            </svg>

            {NODE_POSITIONS.map((pt, i) => {
              const step = journeySteps[i]
              const cardStyle = {
                ...cardPlacement(pt, SVG_WIDTH, SVG_HEIGHT, NODE_RADIUS),
                width: `${(CARD_WIDTH / SVG_WIDTH) * 100}%`,
              }

              return (
                <div key={step.id} className="absolute flex h-0 items-center" style={cardStyle}>
                  <div
                    ref={(el) => (cardsRef.current[i] = el)}
                    data-step-card=""
                    className="w-full text-sm bg-surface border border-[#00ba9c] rounded-xl p-3"
                  >
                    <div className="mb-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-accent2/10 text-accent2-d">
                      <Icon name={step.icon} className="h-[18px] w-[18px]" />
                    </div>
                    <div className="font-head font-bold mb-0.5">{step.title}</div>
                    <div className="text-muted text-xs leading-relaxed">{step.desc}</div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Mobile SVG */}
          <div
            ref={mobileRoadRef}
            className="block md:hidden relative"
          >
            <svg
              width="100%"
              viewBox={`0 0 ${MOBILE_SVG_WIDTH} ${MOBILE_SVG_HEIGHT}`}
              className="block"
            >
              <path
                d={MOBILE_PATH_D}
                fill="none"
                stroke="#e0e0e0"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                ref={mobileProgressPathRef}
                d={MOBILE_PATH_D}
                fill="none"
                stroke="var(--color-green)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {MOBILE_NODE_POSITIONS.map((pt, i) => (
                <g key={journeySteps[i].id} ref={(el) => (mobileNodesRef.current[i] = el)}>
                  {pt.isPin ? (
                    <g transform={`translate(${pt.x - 12}, ${pt.y - 22})`}>
                      <path d={PIN_PATH} fill="#ef4444" />
                      <circle cx={12} cy={9} r={2.5} fill="var(--color-surface)" />
                    </g>
                  ) : (
                    <>
                      <circle cx={pt.x} cy={pt.y} r={MOBILE_NODE_RADIUS} fill="var(--color-green)" />
                      <circle cx={pt.x} cy={pt.y} r={4} fill="#fff" />
                    </>
                  )}
                </g>
              ))}
            </svg>

            {MOBILE_NODE_POSITIONS.map((pt, i) => {
              const step = journeySteps[i]

              return (
                <div
                  key={step.id}
                  className="absolute flex h-0 items-center"
                  style={cardPlacement(pt, MOBILE_SVG_WIDTH, MOBILE_SVG_HEIGHT, MOBILE_NODE_RADIUS)}
                >
                  <div
                    ref={(el) => (mobileCardsRef.current[i] = el)}
                    data-step-card=""
                    className="w-24 h-auto bg-surface border border-[#00ba9c] rounded-xl px-2 py-2"
                  >
                    <div className="font-head font-bold text-[10px] text-text">{step.title}</div>
                    <div className="text-[9px] text-muted leading-tight mt-0.5">{step.desc}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right: section text */}
        <div ref={headerRef} className="lg:sticky lg:top-40 self-start z-10">
          <div className="section-label">{journeySection.label}</div>
          <h2 className="section-title">
            {journeySection.titleLines[0]}<br />{journeySection.titleLines[1]}
          </h2>
          <p className="section-sub">{journeySection.desc}</p>
        </div>
      </div>
    </section>
  )
}
