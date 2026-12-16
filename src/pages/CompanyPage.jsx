import { useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { companyPage, team, roles, site } from '../data/content'
import FadeUp from '../components/FadeUp'

gsap.registerPlugin(ScrollTrigger)

const { banner, about, story, stats, missionVision, culture, cta } = companyPage

// The project-card frame from the Work page
const frameClasses =
  'bg-surface border border-border rounded-lg overflow-hidden shadow-[0_30px_60px_-20px_rgba(0,0,0,0.3)]'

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
        const reveal = (targets, trigger) =>
          gsap.from(targets, {
            y: 48, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out',
            scrollTrigger: once(trigger),
          })

        reveal('[data-company-story]', '[data-company-story]')
        reveal('[data-company-stat]', '[data-company-stats]')
        reveal('[data-company-mv]', '[data-company-mv-grid]')
        reveal('[data-company-member]', '[data-company-team]')
        reveal('[data-company-photo]', '[data-company-gallery]')

        const counters = gsap.utils.toArray('[data-count]')
        counters.forEach((el) => {
          const target = Number(el.dataset.count)
          const counter = { value: 0 }
          el.textContent = '0'
          gsap.to(counter, {
            value: target, duration: 1.4, ease: 'power2.out',
            onUpdate: () => { el.textContent = Math.round(counter.value) },
            scrollTrigger: once('[data-company-stats]'),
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
              <img src={story.image} alt={story.imageAlt} className="aspect-video w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Stats: light embossed cards on the dark band from the Services page */}
      <section data-company-stats className="relative isolate overflow-hidden bg-[#0a0f1e] px-6 py-20 md:px-10 md:py-24">
        <div
          aria-hidden="true"
          className="absolute -bottom-40 -left-24 -z-10 h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,#00ba9c_0%,transparent_65%)] opacity-30 blur-3xl"
        />
        <div className="mx-auto max-w-7xl">
          <p className="mb-12 text-[0.78rem] font-medium uppercase tracking-[0.14em] text-accent2">{story.statsLabel}</p>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} data-company-stat>
                {/* Embossed card: white top-left highlight, dark bottom-right shadow (deepened for the navy band) */}
                <div className="h-full rounded-2xl border border-border bg-surface p-5 shadow-[-6px_-6px_14px_rgba(255,255,255,1),8px_8px_22px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,1)] transition-transform duration-300 ease-out motion-safe:hover:-translate-y-1.5 sm:p-8">
                  <p
                    aria-hidden="true"
                    data-count={stat.value}
                    className="inline-block bg-linear-to-r from-green via-accent2 to-accent bg-clip-text font-head text-[clamp(3rem,7vw,4.75rem)] font-bold leading-none tracking-[-0.04em] text-transparent"
                  >
                    {stat.value}
                  </p>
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
                <img src={item.image} alt="" loading="lazy" className="aspect-video w-full shrink-0 object-cover" />
                <div className="p-6">
                  <h3 className="font-head font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-[0.9rem] text-muted leading-relaxed">{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Our Team: home Services rail cards */}
      <section className="py-20 px-6 md:px-10 md:py-24">
        <div className="mx-auto max-w-7xl">
          <FadeUp className="mb-12 max-w-2xl">
            <div className="section-label">{companyPage.team.label}</div>
            <h2 className="section-title">{companyPage.team.title}</h2>
            <p className="section-sub">{companyPage.team.desc}</p>
          </FadeUp>
          <ul data-company-team className="grid grid-cols-2 gap-5 lg:grid-cols-4">
            {team.map((member) => (
              <li key={member.photo} data-company-member>
                <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-bg transition-[border-color,box-shadow] duration-300 hover:border-accent2/60 hover:shadow-[0_18px_40px_-24px_rgba(0,186,156,0.6)]">
                  <div className="aspect-square overflow-hidden bg-surface2">
                    <img
                      src={member.photo}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="font-head text-[1.02rem] font-bold leading-snug">{member.name}</h3>
                    <p className="mt-1 text-[0.82rem] text-muted">{member.role}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Our Culture: Work page image frames and grid */}
      <section className="section-alt py-20 px-6 md:px-10 md:py-24">
        <div className="mx-auto max-w-7xl">
          <FadeUp className="mb-12 max-w-2xl">
            <div className="section-label">{culture.label}</div>
            <h2 className="section-title">{culture.title}</h2>
            <p className="section-sub">{culture.desc}</p>
          </FadeUp>
          <div data-company-gallery className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {culture.photos.map((photo) => (
              <div key={photo.src} data-company-photo className={frameClasses}>
                <img src={photo.src} alt={photo.alt} loading="lazy" className="aspect-video w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to action */}
      <section className="py-20 px-6 md:px-10 text-center">
        <h2 className="section-title mx-auto max-w-2xl">{cta.title}</h2>
        <p className="section-sub mx-auto mb-8">{cta.desc}</p>
        <Link to={cta.to} className="btn-primary">
          {cta.label}
        </Link>
      </section>
    </div>
  )
}
