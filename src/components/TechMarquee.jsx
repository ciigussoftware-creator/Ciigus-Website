import { useRef } from 'react'
import { techStack } from '../data/content'
import useOnScreen from '../hooks/useOnScreen'

// Each set is at least as wide as the screen, so two sets always cover the
// loop. The second set only exists for the loop: hidden from screen readers,
// and from everyone when reduced motion is on (the first set then wraps).
function LogoSet({ copy = false }) {
  return (
    <ul
      aria-hidden={copy || undefined}
      className={`flex min-w-[100vw] shrink-0 items-center justify-around gap-12 pr-12 motion-reduce:w-full motion-reduce:min-w-0 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-5 motion-reduce:pr-0 ${
        copy ? 'motion-reduce:hidden' : ''
      }`}
    >
      {techStack.map((item) => (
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
      {/* The row only runs near the screen and stops while hovered; without
          JavaScript it stays still. The mask fades both edges. */}
      <div className="[mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)] motion-reduce:[mask-image:none]">
        <div className="flex w-max animate-scroll [animation-duration:44s] [animation-play-state:paused] [[data-running]:not(:hover)_&]:[animation-play-state:running] motion-reduce:w-full motion-reduce:animate-none">
          <LogoSet />
          <LogoSet copy />
        </div>
      </div>
    </div>
  )
}
