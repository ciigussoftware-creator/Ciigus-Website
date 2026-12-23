import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { homeWork, isDelivered, workItems } from '../data/content'
import FadeUp from './FadeUp'
import Icon from './Icon'
import ProjectModal from './ProjectModal'
import WorkCover from './WorkCover'
import ProjectCardFooter from './ProjectCardFooter'

// Delivered projects with a real screenshot first, then other delivered
// projects, then platforms still in development.
const rank = (p) => (isDelivered(p) ? (p.image ? 0 : 1) : 2)
const projects = [...workItems].sort((a, b) => rank(a) - rank(b))

const arrowClasses =
  'flex h-11 w-11 items-center justify-center rounded-full border border-border bg-bg text-text transition-colors duration-200 hover:border-accent2 hover:text-accent2-d disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-border disabled:hover:text-text cursor-pointer'

export default function Work() {
  const trackRef = useRef(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [activeItem, setActiveItem] = useState(null)

  useEffect(() => {
    const track = trackRef.current
    const update = () => {
      setAtStart(track.scrollLeft <= 4)
      setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 4)
    }
    update()
    track.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      track.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  // Moves by one card, so the arrows behave the same at 1, 2 or 3 cards per view.
  const step = (direction) => {
    const track = trackRef.current
    const card = track.firstElementChild
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: smooth ? 'smooth' : 'auto' })
  }

  return (
    <section id="work" className="py-20 md:py-24">
      <FadeUp className="mx-auto mb-10 flex max-w-7xl flex-col gap-6 px-6 md:flex-row md:items-end md:justify-between md:px-10">
        <div className="max-w-xl">
          <div className="section-label">{homeWork.label}</div>
          <h2 className="section-title">
            {homeWork.titleLines[0]}<br />{homeWork.titleLines[1]}
          </h2>
          <p className="section-sub">{homeWork.desc}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/work" className="btn-outline">
            {homeWork.viewAll}
          </Link>
          <button type="button" onClick={() => step(-1)} disabled={atStart} aria-label={homeWork.prev} className={arrowClasses}>
            <Icon name="chevronLeft" className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => step(1)} disabled={atEnd} aria-label={homeWork.next} className={arrowClasses}>
            <Icon name="chevronRight" className="h-5 w-5" />
          </button>
        </div>
      </FadeUp>

      <FadeUp delay={0.1} className="mx-auto max-w-7xl md:px-10">
        <ul
          ref={trackRef}
          aria-label={homeWork.label}
          className="no-scrollbar flex snap-x snap-mandatory scroll-px-6 gap-6 overflow-x-auto px-6 pt-2 pb-8 md:scroll-px-0 md:px-0"
        >
          {projects.map((item) => (
            <li
              key={item.id}
              className="relative flex shrink-0 basis-[85%] snap-start sm:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)]"
            >
              <article className="flex w-full flex-col overflow-hidden rounded-lg border border-border bg-surface shadow-[0_20px_40px_-24px_rgba(0,0,0,0.45)]">
                <div className="aspect-video shrink-0 overflow-hidden">
                  <WorkCover item={item} />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className={`font-head font-bold text-lg mb-2 ${item.image ? '' : 'sr-only'}`}>{item.title}</h3>
                  <p className="text-[0.85rem] leading-relaxed text-muted line-clamp-4 mb-4">{item.desc}</p>
                  <ProjectCardFooter item={item} onView={() => setActiveItem(item)} className="mt-auto pt-4" />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </FadeUp>

      <ProjectModal item={activeItem} onClose={() => setActiveItem(null)} />
    </section>
  )
}
