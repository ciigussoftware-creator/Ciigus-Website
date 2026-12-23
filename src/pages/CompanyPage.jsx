import { useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { shouldReveal } from '../lib/motion'
import { companyPage, team, roles, site, isPlaceholder } from '../data/content'
import FadeUp from '../components/FadeUp'
import CountUp from '../components/CountUp'

gsap.registerPlugin(ScrollTrigger)

const { banner, about, story, stats, missionVision, founder, culture, careers, cta } = companyPage

// The project-card frame from the Work page
const frameClasses =
  'bg-surface border border-border rounded-lg overflow-hidden shadow-[0_30px_60px_-20px_rgba(0,0,0,0.3)]'

// Desktop ring: 8 points on an ellipse, clockwise from top left (two top, two
// per side, two bottom). Each point is the centre of that member's photo.
const ringPositions = [
  'lg:left-[36%] lg:top-[9%]',
  'lg:left-[64%] lg:top-[9%]',
  'lg:left-[89%] lg:top-[33%]',
  'lg:left-[89%] lg:top-[67%]',
  'lg:left-[64%] lg:top-[91%]',
  'lg:left-[36%] lg:top-[91%]',
  'lg:left-[11%] lg:top-[67%]',
  'lg:left-[11%] lg:top-[33%]',
]

// Placeholders (see isPlaceholder in content.js) never reach the page: each stat,
// person, photo or section appears once its real content is filled in.
const filled = (...values) => values.every((value) => !isPlaceholder(value))
const shownStats = stats.filter((stat) => filled(stat.value, stat.label))
const shownTeam = team.filter((member) => filled(member.name, member.role, member.photo))
const shownPhotos = culture.photos.filter((photo) => filled(photo.src, photo.alt))
const showFounder = filled(founder.name, founder.role, founder.message, founder.photo, founder.photoAlt)
const statColumns = ['', 'grid-cols-1 max-w-xs', 'grid-cols-2 max-w-2xl', 'grid-cols-2 lg:grid-cols-3', 'grid-cols-2 lg:grid-cols-4']

export default function CompanyPage() {
  const pageRef = useRef(null)
  const heroRef = useRef(null)

  useGSAP(() => {
    if (!shouldReveal(heroRef.current)) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-company-hero]', { y: 30, opacity: 0, duration: 0.7, stagger: 0.15, ease: 'power3.out' })
    })
    return () => mm.revert()
  }, { scope: heroRef })

  // Every element animated here is a plain wrapper with no CSS transition.
  useEffect(() => {
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const once = (trigger) => ({ trigger, start: 'top 80%', toggleActions: 'play none none none' })
        const reveal = (targets, trigger) => {
          if (!pageRef.current.querySelector(trigger)) return
          gsap.from(targets, {
            y: 48, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out',
            scrollTrigger: once(trigger),
          })
        }

        reveal('[data-company-story]', '[data-company-story]')
        reveal('[data-company-stat]', '[data-company-stats]')
        reveal('[data-company-mv]', '[data-company-mv-grid]')
        reveal('[data-company-founder]', '[data-company-founder-grid]')
        reveal('[data-company-member]', '[data-company-team]')
        reveal('[data-company-photo]', '[data-company-gallery]')
      })
    }, pageRef)

    return () => {
      mm.revert()
      ctx.revert()
    }
  }, [])

  return (
    <div ref={pageRef}>
      {/* Banner */}
      <section ref={heroRef} className="pt-36 pb-12 px-6 md:px-10 text-center">
        <div data-company-hero className="section-label mx-auto">{site.name}</div>
        <h1 data-company-hero className="section-title mx-auto max-w-3xl">{banner.title}</h1>
        <p data-company-hero className="section-sub mx-auto">{banner.desc}</p>
      </section>

      {/* About Us + Our Story */}
      <section className="pb-20 px-6 md:px-10 md:pb-24">
        <div className="mx-auto max-w-7xl">
          <FadeUp className="max-w-2xl">
            <div className="section-label">{about.label}</div>
            <h2 className="section-title">{about.title}</h2>
            <p className="section-sub">{about.desc}</p>
          </FadeUp>
          <FadeUp delay={0.15} className="flex flex-wrap gap-[0.6rem] mt-8">
            {roles.map((role) => (
              <div
                key={role}
                className="bg-faint border border-border rounded-full py-[0.35rem] px-4 text-[0.82rem] text-muted transition-all duration-200 ease-in-out hover:border-accent2/50 hover:text-text hover:-translate-y-0.5"
              >
                {role}
              </div>
            ))}
          </FadeUp>

          <div className="mt-20 grid items-center gap-12 lg:grid-cols-2">
            <FadeUp>
              <h2 className="section-title">{story.title}</h2>
              <p className="section-sub">{story.text}</p>
            </FadeUp>
            <div data-company-story className={frameClasses}>
              <img
                src={story.image}
                alt={story.imageAlt}
                width="1200"
                height="676"
                loading="lazy"
                decoding="async"
                className="aspect-video w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats: light embossed cards on the dark band from the Services page */}
      {shownStats.length > 0 && (
      <section data-company-stats className="relative isolate overflow-hidden bg-[#0a0f1e] px-6 py-20 md:px-10 md:py-24">
        <div
          aria-hidden="true"
          className="absolute -bottom-40 -left-24 -z-10 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,#00ba9c_0%,transparent_65%)] opacity-30 blur-3xl"
        />
        <div className="mx-auto max-w-7xl">
          <p className="mb-12 text-[0.78rem] font-medium uppercase tracking-[0.14em] text-accent2">{story.statsLabel}</p>
          <div className={`grid gap-4 sm:gap-6 ${statColumns[shownStats.length]}`}>
            {shownStats.map((stat) => (
              <div key={stat.label} data-company-stat>
                {/* Embossed card: white top-left highlight, dark bottom-right shadow (deepened for the navy band) */}
                <div className="h-full rounded-2xl border border-border bg-surface p-5 shadow-[-6px_-6px_14px_rgba(255,255,255,1),8px_8px_22px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,1)] transition-transform duration-300 ease-out motion-safe:hover:-translate-y-1.5 sm:p-8">
                  <CountUp
                    value={stat.value}
                    className="inline-block bg-linear-to-r from-green via-accent2 to-accent bg-clip-text font-head text-[clamp(3rem,7vw,4.75rem)] font-bold leading-none tracking-[-0.04em] text-transparent"
                  />
                  <h3 className="mt-3 font-head text-[1rem] font-bold text-text">
                    <span className="sr-only">{stat.value} </span>
                    {stat.label}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Mission & Vision: Work page project cards */}
      <section className="section-alt py-20 px-6 md:px-10 md:py-24">
        <div className="mx-auto max-w-7xl">
          <FadeUp className="mb-12 max-w-2xl">
            <div className="section-label">{missionVision.label}</div>
            <h2 className="section-title">{missionVision.title}</h2>
          </FadeUp>
          <div data-company-mv-grid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {missionVision.items.map((item) => (
              <article key={item.title} data-company-mv className={`${frameClasses} flex flex-col`}>
                {filled(item.image) && (
                  <img src={item.image} alt="" loading="lazy" className="aspect-video w-full shrink-0 object-cover" />
                )}
                <div className="p-6">
                  <h3 className="font-head font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-[0.9rem] text-muted leading-relaxed">{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Founder message: Work page frame for the photo, card for the message */}
      {showFounder && (
      <section className="py-20 px-6 md:px-10 md:py-24">
        <div data-company-founder-grid className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12">
          <div data-company-founder className="mx-auto w-full max-w-md lg:col-span-5">
            <div className={frameClasses}>
              <img src={founder.photo} alt={founder.photoAlt} loading="lazy" className="aspect-4/5 w-full object-cover" />
            </div>
          </div>
          <div data-company-founder className="lg:col-span-7">
            <div className="section-label">{founder.label}</div>
            <h2 className="section-title">{founder.title}</h2>
            <figure className="mt-8 rounded-2xl border border-border bg-surface p-6 sm:p-8">
              <blockquote className="text-[1.05rem] leading-relaxed text-muted">
                <p>{founder.message}</p>
              </blockquote>
              <figcaption className="mt-8">
                {filled(founder.signature) && (
                  <img src={founder.signature} alt="" loading="lazy" className="h-14 w-auto" />
                )}
                <p className="mt-3 font-head text-[1.02rem] font-bold">{founder.name}</p>
                <p className="mt-1 text-[0.82rem] text-muted">{founder.role}</p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
      )}

      {/* Our Team: a ring of round photos on desktop, a 2-column grid below lg */}
      {shownTeam.length > 0 && (
      <section className="section-alt py-20 px-6 md:px-10 md:py-24">
        <div className="mx-auto max-w-5xl lg:relative lg:aspect-16/11 lg:my-10">
          <FadeUp className="mx-auto mb-12 max-w-md text-center lg:absolute lg:inset-x-0 lg:top-[54%] lg:mb-0 lg:max-w-sm lg:-translate-y-1/2">
            <div className="section-label">{companyPage.team.label}</div>
            <h2 className="section-title">{companyPage.team.title}</h2>
            <p className="section-sub mx-auto">{companyPage.team.desc}</p>
          </FadeUp>
          <ul data-company-team className="grid grid-cols-2 gap-x-5 gap-y-10 lg:block">
            {shownTeam.map((member, i) => (
              <li
                key={member.photo}
                className={`lg:absolute lg:w-44 lg:-translate-x-1/2 lg:-translate-y-18 ${ringPositions[i]}`}
              >
                <div data-company-member>
                  <div className="group flex flex-col items-center text-center">
                    <div className="size-28 overflow-hidden rounded-full border-2 border-border bg-surface2 transition-[border-color,box-shadow] duration-300 group-hover:border-accent2/60 group-hover:shadow-[0_18px_40px_-16px_rgba(0,186,156,0.6)] sm:size-32 lg:size-36">
                      <img
                        src={member.photo}
                        alt=""
                        loading="lazy"
                        className="h-full w-full rounded-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
                      />
                    </div>
                    <h3 className="mt-4 font-head text-[1.02rem] font-bold leading-snug">{member.name}</h3>
                    <p className="mt-1 text-[0.82rem] text-muted">{member.role}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      )}

      {/* Our Culture: Work page image frames and grid */}
      {shownPhotos.length > 0 && (
      <section className="py-20 px-6 md:px-10 md:py-24">
        <div className="mx-auto max-w-7xl">
          <FadeUp className="mb-12 max-w-2xl">
            <div className="section-label">{culture.label}</div>
            <h2 className="section-title">{culture.title}</h2>
            {filled(culture.desc) && <p className="section-sub">{culture.desc}</p>}
          </FadeUp>
          <div data-company-gallery className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {shownPhotos.map((photo) => (
              <div key={photo.src} data-company-photo className={frameClasses}>
                <img src={photo.src} alt={photo.alt} loading="lazy" className="aspect-video w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Call to action */}
      <section className="section-alt py-20 px-6 md:px-10 text-center">
        <h2 className="section-title mx-auto max-w-2xl">{cta.title}</h2>
        <p className="section-sub mx-auto mb-8">{cta.desc}</p>
        <Link to={cta.to} className="btn-primary">
          {cta.label}
        </Link>
        {filled(careers.text) && (
          <p className="mt-8 text-[0.9rem] text-muted">
            {careers.text}{' '}
            <Link to={careers.to} className="link-underline font-medium text-accent2-d">
              {careers.linkLabel}
            </Link>
          </p>
        )}
      </section>
    </div>
  )
}
