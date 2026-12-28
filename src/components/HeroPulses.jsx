// Small glowing pulses running out from the chip along the poster's circuit
// traces, so the hero moves even when no video plays (slow connections, Data
// Saver, iPhone Low Power Mode). SVG animation: it is in the pre-rendered HTML,
// starts at the first paint without JavaScript or a download, and moves by
// transform (animateMotion) and opacity only.
//
// Points are pixels of the 1280x720 poster, traced from its straight runs of
// trace. "slice" scales them exactly like the poster's object-cover, and the
// phone poster is the centre 404px of the same frame, so one set fits both.
const TRACES = [
  [[522, 165], [520, 162], [519, 1]],
  [[532, 160], [532, 41]],
  [[650, 254], [651, 163], [656, 158]],
  [[698, 221], [700, 180]],
  [[507, 549], [506, 718]],
  [[647, 488], [647, 579]],
  [[667, 469], [667, 552], [669, 554]],
  [[776, 370], [865, 370]],
  [[846, 195], [852, 191], [1031, 191]],
  [[793, 410], [856, 410], [862, 416]],
  [[788, 484], [839, 484]],
  [[738, 565], [805, 565], [814, 574]],
  [[501, 357], [418, 357], [397, 358], [393, 362]],
  [[467, 310], [426, 310], [415, 307]],
  [[372, 530], [236, 530]],
]
// Poster pixels per second, and the pause at the end of a trace before the
// pulse starts again from the chip
const SPEED = 60
const REST_S = 2.2

const length = (pts) => pts.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - pts[i][0], y - pts[i][1]), 0)
const round = (n) => Math.round(n * 1000) / 1000

const pulses = TRACES.map((pts, i) => {
  const travel = length(pts) / SPEED
  const cycle = travel + REST_S
  const end = round(travel / cycle)
  return {
    path: `M${pts.map((p) => p.join(',')).join('L')}`,
    cycle: round(cycle),
    // Spread the starts so the pulses never move in step
    begin: round(-((i * 1.37) % cycle)),
    end,
    fadeIn: round(end * 0.15),
    fadeOut: round(end * 0.75),
    colour: i % 2 ? 'blue' : 'teal',
  }
})

export default function HeroPulses({ svgRef, className = '' }) {
  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1280 720"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full motion-reduce:hidden ${className}`}
    >
      <defs>
        <radialGradient id="hero-pulse-teal">
          <stop offset="0" stopColor="var(--color-accent2)" stopOpacity="0.95" />
          <stop offset="1" stopColor="var(--color-accent2)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hero-pulse-blue">
          <stop offset="0" stopColor="var(--color-accent)" stopOpacity="0.95" />
          <stop offset="1" stopColor="var(--color-accent)" stopOpacity="0" />
        </radialGradient>
      </defs>
      {pulses.map((p) => (
        <g key={p.path} opacity="0">
          <circle r="11" fill={`url(#hero-pulse-${p.colour})`} />
          <circle r="2.4" fill="#e6fffb" />
          <animateMotion
            path={p.path}
            dur={`${p.cycle}s`}
            begin={`${p.begin}s`}
            repeatCount="indefinite"
            calcMode="linear"
            keyPoints="0;1;1"
            keyTimes={`0;${p.end};1`}
          />
          <animate
            attributeName="opacity"
            values="0;1;1;0;0"
            keyTimes={`0;${p.fadeIn};${p.fadeOut};${p.end};1`}
            dur={`${p.cycle}s`}
            begin={`${p.begin}s`}
            repeatCount="indefinite"
          />
        </g>
      ))}
    </svg>
  )
}
