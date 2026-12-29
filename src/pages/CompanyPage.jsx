import { useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { companyPage, team, roles, site } from '../data/content'
import FadeUp from '../components/FadeUp'
import { shouldReveal } from '../lib/motion'

gsap.registerPlugin(ScrollTrigger)

const { banner, about, story, stats, missionVision, culture, careers, cta } = companyPage

// The culture grid waits for at least 3 real photos and shows up to 6
const culturePhotos = culture.photos.slice(0, 6)
const showCulturePhotos = culturePhotos.length >= 3

// The project-card frame from the Work page
const frameClasses =
  'bg-surface border border-border rounded-lg overflow-hidden shadow-[0_30px_60px_-20px_rgba(0,0,0,0.3)]'

// Desktop ring: 9 points 40° apart on an ellipse, clockwise from top left (two
// top, one bottom centre). Each point is the centre of that member's photo.
// At 1024px, where the ring is narrowest, cards are 33px apart and 81px from the
// heading; a 10th member needs new points and probably a taller aspect ratio.
const ringPositions = [
  'lg:left-[35.5%] lg:top-[7%]',
  'lg:left-[64.5%] lg:top-[7%]',
  'lg:left-[86.5%] lg:top-[25%]',
  'lg:left-[91.5%] lg:top-[52%]',
  'lg:left-[77%] lg:top-[76%]',
  'lg:left-[50%] lg:top-[85.5%]',
  'lg:left-[23%] lg:top-[76%]',
  'lg:left-[8.5%] lg:top-[52%]',
  'lg:left-[13.5%] lg:top-[24.5%]',
]

// "8" or "5+" -> [8, "+"]; anything else is shown as it is, not counted.
function parseCount(value) {
  const match = /^(\d+)(\D*)$/.exec(value)
  return match ? [Number(match[1]), match[2]] : null
}

export default function CompanyPage() {
  const pageRef = useRef(null)
  const heroRef = useRef(null)

  useGSAP(() => {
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
        // Optional blocks (the story photo, the culture grid) may not be on the page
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
        reveal('[data-company-member]', '[data-company-team]')
        reveal('[data-company-photo]', '[data-company-gallery]')

        // A year stays as it is. Each number counts once its own card is in view,
        // and one already on screen when the page opens is left alone.
        const counters = gsap.utils.toArray('[data-count]').filter((el) => {
          const count = parseCount(el.dataset.count)
          return count && count[0] < 1000 && shouldReveal(el)
        })
        counters.forEach((el) => {
          const [target, suffix] = parseCount(el.dataset.count)
          const counter = { value: 0 }
          el.textContent = `0${suffix}`
          gsap.to(counter, {
            value: target, duration: 1.4, ease: 'power2.out',
            onUpdate: () => { el.textContent = `${Math.round(counter.value)}${suffix}` },
            scrollTrigger: once(el),
          })
        })

        return () => counters.forEach((el) => { el.textContent = el.dataset.count })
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
      <section className="pb-20 md:pb-24">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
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

          {story.image ? (
            <div className="mt-20 grid items-center gap-12 lg:grid-cols-2">
              <FadeUp>
                <h2 className="section-title">{story.title}</h2>
                <p className="section-sub">{story.text}</p>
              </FadeUp>
              <div data-company-story className={frameClasses}>
                <img
                  src={story.image}
                  alt={story.imageAlt}
                  width={1600}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="aspect-video w-full object-cover"
                />
              </div>
            </div>
          ) : (
            // No photo: heading on the left, text on the right from 1024px
            <FadeUp className="mt-20 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
              <h2 className="section-title">{story.title}</h2>
              <p className="section-sub lg:max-w-2xl">{story.text}</p>
            </FadeUp>
          )}
        </div>
      </section>

      {/* Stats: glass cards on the dark band from the Services page */}
      <section data-company-stats className="relative isolate overflow-hidden bg-[#0a0f1e] py-20 md:py-24">
        <div
          aria-hidden="true"
          className="absolute -bottom-40 -left-24 -z-10 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,#00ba9c_0%,transparent_65%)] opacity-30 blur-3xl"
        />
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <p className="mb-12 text-[0.78rem] font-medium uppercase tracking-[0.14em] text-mint-d">{story.statsLabel}</p>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} data-company-stat>
                {/* The 2px mint top border follows the rounded corners */}
                <div className="h-full rounded-[14px] border border-t-2 border-white/14 border-t-mint bg-white/5 px-3.5 py-4 transition duration-300 ease-out hover:border-white/22 hover:border-t-mint motion-safe:hover:-translate-y-0.5">
                  <p aria-hidden="true" data-count={stat.value} className="font-head text-3xl font-medium leading-none text-mint">
                    {stat.value}
                  </p>
                  <h3 className="mt-2 text-[0.8125rem] text-white/80">
                    <span className="sr-only">{stat.value} </span>
                    {stat.label}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision: Work page project cards */}
      <section className="py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <FadeUp className="mb-12 max-w-2xl">
            <div className="section-label">{missionVision.label}</div>
            <h2 className="section-title">{missionVision.title}</h2>
          </FadeUp>
          <div data-company-mv-grid className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {missionVision.items.map((item) => (
              <article key={item.title} data-company-mv className={`${frameClasses} flex flex-col`}>
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  width={1600}
                  height={900}
                  loading="lazy"
                  decoding="async"
                  className="aspect-video w-full shrink-0 object-contain"
                />
                <div className="p-6">
                  <h3 className="font-head font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-[0.9rem] text-muted leading-relaxed">{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Our Team: a ring of round photos on desktop, a 2-column grid below lg
          (an odd last member is centred on its own row) */}
      <section className="section-alt py-20 px-6 md:px-10 md:py-24">
        <div className="mx-auto max-w-5xl lg:relative lg:aspect-20/23 lg:my-10">
          <FadeUp className="mx-auto mb-12 max-w-md text-center lg:absolute lg:inset-x-0 lg:top-1/2 lg:mb-0 lg:max-w-sm lg:-translate-y-1/2">
            <div className="section-label">{companyPage.team.label}</div>
            <h2 className="section-title">{companyPage.team.title}</h2>
            <p className="section-sub mx-auto">{companyPage.team.desc}</p>
          </FadeUp>
          <ul data-company-team className="grid grid-cols-2 gap-x-5 gap-y-10 lg:block">
            {team.map((member, i) => (
              <li
                key={member.name}
                className={`max-lg:odd:last:col-span-2 max-lg:odd:last:mx-auto max-lg:odd:last:w-1/2 lg:absolute lg:w-44 lg:-translate-x-1/2 lg:-translate-y-18 ${ringPositions[i]}`}
              >
                <div data-company-member>
                  <div className="group flex flex-col items-center text-center">
                    <div className="size-28 overflow-hidden rounded-full border-2 border-border bg-surface2 transition-[border-color,box-shadow] duration-300 group-hover:border-accent2/60 group-hover:shadow-[0_18px_40px_-16px_rgba(0,186,156,0.6)] sm:size-32 lg:size-36">
                      {member.photo ? (
                        <img
                          src={member.photo}
                          alt={member.alt}
                          loading="lazy"
                          className="h-full w-full rounded-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
                        />
                      ) : (
                        <div
                          role="img"
                          aria-label={member.alt}
                          className="flex h-full w-full items-center justify-center rounded-full bg-accent2-d font-head text-5xl font-bold text-white transition-transform duration-700 ease-out motion-safe:group-hover:scale-105 lg:text-6xl"
                        >
                          <span aria-hidden="true">{member.name[0]}</span>
                        </div>
                      )}
                    </div>
                    <h3 className="mt-4 font-head text-[1.02rem] font-bold leading-snug">{member.name}</h3>
                    {/* Roles wrap to two lines; reserve both so every card is the same height */}
                    <p className="mt-1 min-h-[2lh] text-balance text-[0.82rem] text-muted">{member.role}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Our Culture: Work page image frames and grid */}
      <section className="py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <FadeUp className={`max-w-2xl ${showCulturePhotos ? 'mb-12' : ''}`}>
            <div className="section-label">{culture.label}</div>
            <h2 className="section-title">{culture.title}</h2>
            <p className="section-sub">{culture.desc}</p>
          </FadeUp>
          {showCulturePhotos && (
            <div data-company-gallery className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {culturePhotos.map((photo, i) => (
                // With an odd number of photos the first one spans both columns, so no cell is left empty
                <div
                  key={photo.src}
                  data-company-photo
                  className={`${frameClasses} ${i === 0 && culturePhotos.length % 2 ? 'md:col-span-2' : ''}`}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width={1600}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="aspect-video w-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Call to action */}
      <section className="section-alt py-20 px-6 md:px-10 text-center">
        <h2 className="section-title mx-auto max-w-2xl">{cta.title}</h2>
        <p className="section-sub mx-auto mb-8">{cta.desc}</p>
        <Link to={cta.to} className="btn-primary">
          {cta.label}
        </Link>
        <p className="mt-8 text-[0.9rem] text-muted">
          {careers.text}{' '}
          <Link to={careers.to} className="link-underline font-medium text-accent2-d">
            {careers.linkLabel}
          </Link>
        </p>
      </section>
    </div>
  )
}
