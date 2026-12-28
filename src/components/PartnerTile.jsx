import { useRef } from 'react'
import gsap from 'gsap'

const MAX_TILT = 6

// Only a mouse tilts a tile; touch screens get the entrance alone
const canTilt = (e) =>
  e.pointerType === 'mouse' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Three layers so no two animations write the same transform: the <li> takes
// the entrance and never tilts (a tilted hover area would slip out from under
// the mouse at the corners and flicker), the plain wrapper takes the tilt, and
// the face takes the CSS lift and border, keyed to the steady <li> hover.
export default function PartnerTile({ as: Tag = 'div', tileRef, className = '', children, ...rest }) {
  const tiltRef = useRef(null)

  const handlePointerMove = (e) => {
    if (!canTilt(e)) return
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    gsap.to(tiltRef.current, {
      rotateY: px * 2 * MAX_TILT,
      rotateX: -py * 2 * MAX_TILT,
      transformPerspective: 600,
      duration: 0.4,
      ease: 'power2.out',
      overwrite: true,
    })
  }

  const handlePointerLeave = (e) => {
    if (e.pointerType !== 'mouse') return
    gsap.to(tiltRef.current, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power2.out', overwrite: true })
  }

  return (
    <li
      ref={tileRef}
      className="group/tile h-26 md:h-33"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div ref={tiltRef} className="h-full">
        <Tag
          className={`group flex h-full items-center justify-center rounded-md border transition-[translate,border-color] duration-300 ease-out group-hover/tile:border-teal motion-safe:group-hover/tile:-translate-y-1 ${className}`}
          {...rest}
        >
          {children}
        </Tag>
      </div>
    </li>
  )
}
