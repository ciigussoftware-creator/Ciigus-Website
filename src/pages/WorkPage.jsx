import { useRef, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { shouldReveal } from '../lib/motion'
import {
  workItems,
  workCategories,
  workCategorySlugs,
  workFilterAll,
  industryFocus,
  services,
  servicesPage,
  projectsForService,
} from '../data/content'
import { whatsappUrl } from '../lib/contact'
import useHydrated from '../hooks/useHydrated'
import ProjectModal from '../components/ProjectModal'
import WorkCover from '../components/WorkCover'
import ProjectCardFooter from '../components/ProjectCardFooter'
import CategoryIcon from '../components/CategoryIcon'

gsap.registerPlugin(ScrollTrigger)

const filters = [workFilterAll, ...workCategories]
const countFor = (filter) =>
  filter === workFilterAll ? workItems.length : workItems.filter((p) => p.category === filter).length
const logmaster = workItems.find((p) => p.id === 'logmaster')
const categoryBySlug = Object.fromEntries(Object.entries(workCategorySlugs).map(([label, slug]) => [slug, label]))
const noParams = new URLSearchParams()

export default function WorkPage() {
  const heroRef = useRef(null)
  const gridRef = useRef(null)
  const cardsRef = useRef([])
  const introTweenRef = useRef(null)
  const [searchParams, setSearchParams] = useSearchParams()
  // The URL is the source of truth: ?category=<slug>, ?service=<service id>
  // (from "See projects" on a service) or ?project=<id> to open its popup.
  const hydrated = useHydrated()
  const params = hydrated ? searchParams : noParams
  const service = services.find((s) => s.id === params.get('service')) ?? null
  const filter = service ? null : categoryBySlug[params.get('category')] ?? workFilterAll
  const filterKey = service ? `service:${service.id}` : filter
  const shownFilterRef = useRef(filterKey)
  const hydratedRef = useRef(hydrated)
  const projectParam = params.get('project')
  const [activeItem, setActiveItem] = useState(null)

  useEffect(() => {
    const project = workItems.find((p) => p.id === projectParam)
    if (project) setActiveItem(project)
  }, [projectParam])

  const closeModal = () => {
    setActiveItem(null)
    if (searchParams.has('project')) {
      const next = new URLSearchParams(searchParams)
      next.delete('project')
      setSearchParams(next, { replace: true })
    }
  }

  const chooseFilter = (f) => {
    setSearchParams(f === workFilterAll ? {} : { category: workCategorySlugs[f] }, { replace: true })
  }

  const visible = service
    ? projectsForService(service.id)
    : filter === workFilterAll
      ? workItems
      : workItems.filter((p) => p.category === filter)

  useGSAP(() => {
    if (!shouldReveal(heroRef.current)) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('[data-work-hero]', {
        y: 30,
        opacity: 0,
        duration: 0.7,
        stagger: 0.15,
        ease: 'power3.out',
      })
    })
    return () => mm.revert()
  }, { scope: heroRef })

  useEffect(() => {
    if (!shouldReveal(gridRef.current)) return
    const mm = gsap.matchMedia()
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        introTweenRef.current = gsap.from(cardsRef.current.filter(Boolean), {
          y: 40,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        })
      })
    }, gridRef)

    return () => {
      mm.revert()
      ctx.revert()
    }
  }, [])

  // On a filter change, finish the scroll-in intro (so no card is left hidden)
  // and fade the newly visible cards in, unless the visitor prefers reduced motion.
  useEffect(() => {
    // A filter from the URL, applied right after hydration, is the starting
    // state, not a change: show it without the switch animation
    if (!hydratedRef.current) {
      hydratedRef.current = hydrated
      shownFilterRef.current = filterKey
      return
    }
    if (shownFilterRef.current === filterKey) return
    shownFilterRef.current = filterKey
    introTweenRef.current?.progress(1)
    ScrollTrigger.refresh()

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        cardsRef.current.filter(Boolean),
        { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, stagger: 0.04, ease: 'power2.out' }
      )
    })
    return () => mm.revert()
  }, [filterKey, hydrated])

  return (
    <>
      <section ref={heroRef} className="pt-36 pb-12 px-6 md:px-10 text-center">
        <div data-work-hero className="section-label mx-auto">Portfolio</div>
        <h1 data-work-hero className="section-title mx-auto max-w-3xl">
          Our work.
        </h1>
        <p data-work-hero className="section-sub mx-auto">
          Business systems, e-commerce websites and AI solutions: projects
          we've delivered, and platforms we're building now.
        </p>
      </section>

      <section className="pb-24 px-6 md:px-10">
        <div
          role="group"
          aria-label="Filter projects by category"
          className="flex flex-wrap justify-center gap-2 max-w-5xl mx-auto mb-10"
        >
          {filters.map((f) => {
            const active = f === filter
            return (
              <button
                key={f}
                type="button"
                aria-pressed={active}
                onClick={() => chooseFilter(f)}
                className={`rounded-full border py-2 px-4 text-[0.85rem] transition-colors duration-200 cursor-pointer ${
                  active
                    ? 'bg-linear-to-br from-green to-accent border-transparent text-[#03130d] font-semibold'
                    : 'bg-faint border-border text-muted hover:border-accent2/50 hover:text-text'
                }`}
              >
                {f} <span className="font-normal">({countFor(f)})</span>
              </button>
            )
          })}
        </div>
        {service && (
          <div className="mx-auto mb-8 flex max-w-5xl flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-lg border border-accent2/40 bg-accent2/5 py-3 px-5 text-[0.9rem]">
            <span>
              {servicesPage.workFilter.label} <strong className="font-semibold">{service.title}</strong>
            </span>
            <button
              type="button"
              onClick={() => chooseFilter(workFilterAll)}
              className="cursor-pointer font-medium text-accent2-d underline underline-offset-4 hover:text-text"
            >
              {servicesPage.workFilter.clear}
            </button>
          </div>
        )}
        <p aria-live="polite" className="sr-only">
          Showing {visible.length} {visible.length === 1 ? 'project' : 'projects'}
          {service ? ` for ${service.title}` : filter === workFilterAll ? '' : ` in ${filter}`}
        </p>

        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto"
        >
          {visible.map((item, i) => (
            <article
              key={item.id}
              ref={(el) => (cardsRef.current[i] = el)}
              className="bg-surface border border-border rounded-lg overflow-hidden shadow-[0_30px_60px_-20px_rgba(0,0,0,0.3)] flex flex-col"
            >
              <div className="aspect-video shrink-0 overflow-hidden">
                <WorkCover item={item} />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h2 className={`font-head font-bold text-lg mb-2 ${item.image ? '' : 'sr-only'}`}>{item.title}</h2>
                <p className="text-[0.85rem] text-muted leading-relaxed flex-1">{item.desc}</p>
                {item.cta && (
                  <a
                    href={whatsappUrl(item.cta.message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline self-start mt-4 py-2 px-5 text-[0.85rem]"
                  >
                    {item.cta.label}
                  </a>
                )}
                <ProjectCardFooter item={item} onView={() => setActiveItem(item)} />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="timber-plywood" className="section-alt py-20 px-6 md:px-10">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <div className="section-label mx-auto">{industryFocus.label}</div>
            <h2 className="section-title mx-auto max-w-2xl">{industryFocus.title}</h2>
            <p className="section-sub mx-auto">{industryFocus.desc}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {industryFocus.items.map((entry) => {
              const project = workItems.find((p) => p.id === entry.projectId)
              return (
                <button
                  key={entry.projectId}
                  type="button"
                  onClick={() => setActiveItem(project)}
                  className="group text-left bg-bg border border-border rounded-lg p-5 flex flex-col transition-colors duration-200 hover:border-accent2 cursor-pointer"
                >
                  <span className="flex items-center justify-center w-10 h-10 rounded-lg bg-accent2/10 text-accent2-d mb-4">
                    <CategoryIcon category={project.category} className="w-5 h-5" />
                  </span>
                  <span className="font-head font-bold text-[0.95rem] mb-1.5">{entry.title}</span>
                  <span className="text-[0.83rem] text-muted leading-relaxed flex-1">{entry.desc}</span>
                  <span className="mt-4 text-[0.82rem] font-medium text-accent2-d group-hover:translate-x-1 transition-transform duration-200">
                    {industryFocus.viewLabel}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
            <a
              href={whatsappUrl(logmaster.cta.message)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              {industryFocus.demoLabel}
            </a>
            <Link to="/contact" className="btn-outline">
              {industryFocus.contactLabel}
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 md:px-10 text-center">
        <h2 className="section-title mx-auto max-w-2xl">
          Got a project in mind?
        </h2>
        <p className="section-sub mx-auto mb-8">
          Let's talk about what you're trying to build.
        </p>
        <Link to="/contact" className="btn-primary">
          Start a Project
        </Link>
      </section>

      <ProjectModal item={activeItem} onClose={closeModal} />
    </>
  )
}
