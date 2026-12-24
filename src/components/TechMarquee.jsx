import { useRef } from 'react'
import { techStack } from '../data/content'
import useOnScreen from '../hooks/useOnScreen'

// The second row starts halfway through the list, so the rows don't line up.
const half = Math.ceil(techStack.length / 2)
const rows = [techStack, [...techStack.slice(half), ...techStack.slice(0, half)]]

// Each set is at least as wide as the screen, so two sets always cover the
// loop. Only the first set of the first row is read out; every repeat is
// hidden from screen readers. With reduced motion only that first set shows,
// wrapped and still.
function LogoSet({ items, copy = false }) {
  return (
    <ul
      aria-hidden={copy || undefined}
      className={`flex min-w-[100vw] shrink-0 items-center justify-around gap-12 pr-12 motion-reduce:w-full motion-reduce:min-w-0 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-5 motion-reduce:pr-0 ${
        copy ? 'motion-reduce:hidden' : ''
      }`}
    >
      {items.map((item) => (
        <li key={item.name} className="group flex shrink-0 items-center gap-2">
          <img
            src={item.logo}
            alt=""
            width="36"
            height="36"
            loading="lazy"
            decoding="async"
            className="h-9 w-9 object-contain opacity-60 grayscale transition duration-200 group-hover:opacity-100 group-hover:grayscale-0"
          />
          <span className="text-[0.75rem] font-medium uppercase tracking-[0.06em] text-muted">{item.name}</span>
        </li>
      ))}
    </ul>
  )
}

export default function TechMarquee() {
  const stripRef = useRef(null)
  const onScreen = useOnScreen(stripRef)

  return (
    <div ref={stripRef} data-running={onScreen || undefined} className="overflow-hidden border-b border-border bg-white py-5">
      {/* The rows only run near the screen and stop while hovered; without
          JavaScript they stay still. The mask fades both edges. */}
      <div className="flex flex-col gap-4 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)] motion-reduce:[mask-image:none]">
        {rows.map((items, row) => (
          <div
            key={row}
            className={`flex w-max animate-scroll [animation-play-state:paused] [[data-running]:not(:hover)_&]:[animation-play-state:running] motion-reduce:w-full motion-reduce:animate-none ${
              row ? '[animation-direction:reverse] [animation-duration:52s] motion-reduce:hidden' : '[animation-duration:44s]'
            }`}
          >
            <LogoSet items={items} copy={row > 0} />
            <LogoSet items={items} copy />
          </div>
        ))}
      </div>
    </div>
  )
}
