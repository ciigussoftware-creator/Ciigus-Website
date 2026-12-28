import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { homePartners, partners } from '../data/content'
import { shouldReveal } from '../lib/motion'
import Icon from './Icon'
import PartnerTile from './PartnerTile'

gsap.registerPlugin(ScrollTrigger)

export default function Partners() {
  const sectionRef = useRef(null)
  const tilesRef = useRef([])
  const sweepRef = useRef(null)

  useEffect(() => {
    if (!shouldReveal(sectionRef.current)) return
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Set the start state, then tween back to it with to(): a from() would
        // also tween transformPerspective down to 0 and warp the tiles as they land.
        gsap.set('[data-partners-intro]', { y: 24, opacity: 0 })
        gsap.set(tilesRef.current, {
          y: 24,
          rotateX: 12,
          transformPerspective: 600,
          transformOrigin: '50% 100%',
          opacity: 0,
        })
        gsap
          .timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          })
          .to('[data-partners-intro]', {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'power3.out',
          })
          .to(
            tilesRef.current,
            {
              y: 0,
              rotateX: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.08,
              ease: 'power3.out',
            },
            '-=0.3',
          )
          // One pass of light across the grid once the last tile has landed
          .fromTo(
            sweepRef.current,
            { xPercent: -100, opacity: 1 },
            { xPercent: 200, duration: 1, ease: 'power1.inOut' },
          )
          .set(sweepRef.current, { opacity: 0 })
      })
    }, sectionRef)

    return () => {
      mm.revert()
      ctx.revert()
    }
  }, [])

  return (
    <section ref={sectionRef} id="partners" aria-labelledby="partners-title" className="bg-bg py-14 md:py-22">
      <div className="mx-auto max-w-7xl px-6 md:px-10 lg:grid lg:grid-cols-[18.75rem_minmax(0,1fr)] lg:items-center lg:gap-16">
        <div>
          <div data-partners-intro className="mb-4 text-sm font-medium uppercase tracking-[0.12em] text-teal">
            {homePartners.label}
          </div>
          <h2
            data-partners-intro
            id="partners-title"
            className="mb-4 font-head text-[2.125rem] font-bold leading-[1.15] tracking-[-1px] md:text-[2.75rem]"
          >
            {homePartners.title}
          </h2>
          <p data-partners-intro className="text-lg font-light text-muted">
            {homePartners.desc}
          </p>
        </div>

        <div className="relative mt-10 lg:mt-0">
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {partners.map((partner, i) => (
              <PartnerTile
                key={partner.name}
                tileRef={(el) => (tilesRef.current[i] = el)}
                className={partner.dark ? 'border-navy bg-navy' : 'border-tile-border bg-bg'}
              >
                <img
                  src={partner.logo}
                  alt={partner.name}
                  width={Math.round(partner.width / 2)}
                  height={Math.round(partner.height / 2)}
                  loading="lazy"
                  decoding="async"
                  className="max-h-[50%] max-w-[60%] object-contain transition-[scale] duration-300 ease-out motion-safe:group-hover/tile:scale-105"
                />
              </PartnerTile>
            ))}
            <PartnerTile
              as="a"
              href={homePartners.cta.href}
              tileRef={(el) => (tilesRef.current[partners.length] = el)}
              className="gap-1.5 whitespace-nowrap border-tile-border bg-teal-soft font-head text-[0.9375rem] font-semibold text-teal-ink focus-visible:border-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal motion-safe:focus-visible:-translate-y-1 md:gap-2 md:text-lg lg:text-[0.9375rem] xl:text-lg"
            >
              {homePartners.cta.label}
              <Icon
                name="arrowRight"
                className="h-5 w-5 transition-[translate] duration-300 ease-out motion-safe:group-hover/tile:translate-x-1.5 motion-safe:group-focus-visible:translate-x-1.5"
              />
            </PartnerTile>
          </ul>

          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-md">
            <div
              ref={sweepRef}
              className="absolute inset-y-0 left-0 w-1/2 opacity-0 bg-[linear-gradient(115deg,transparent_20%,rgb(10_124_105/0.07)_42%,rgb(10_124_105/0.12)_50%,rgb(10_124_105/0.07)_58%,transparent_80%)]"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
