import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import {
  industryPackages,
  platforms,
  projectsForService,
  serviceDetailPage as copy,
  serviceDetails,
  serviceFaqs,
  services,
  servicesPage,
  workStatuses,
} from '../data/content'
import { breadcrumbsFor } from '../lib/seo'
import BrandIcon from '../components/BrandIcon'
import CtaBand from '../components/CtaBand'
import DetailHero from '../components/DetailHero'
import FadeUp from '../components/FadeUp'
import FaqList from '../components/FaqList'
import Icon from '../components/Icon'
import PackageIcon from '../components/PackageIcon'
import ProjectCardFooter from '../components/ProjectCardFooter'
import ProjectModal from '../components/ProjectModal'
import WorkCover from '../components/WorkCover'
import { whatsappUrl } from '../lib/contact'
import NotFoundPage from './NotFoundPage'

const askLinkFor = (service) => `/contact?service=${encodeURIComponent(service.title)}`
// Our own platforms have a page of their own; other projects open on the Work page
const projectLinkFor = (project) => {
  const platform = platforms.find((p) => p.projectId === project.id)
  return platform ? `/platforms/${platform.id}` : `/work?project=${project.id}`
}

export default function ServiceDetailPage() {
  const { serviceId } = useParams()
  const { pathname } = useLocation()
  const [activeItem, setActiveItem] = useState(null)
  const service = services.find((s) => s.id === serviceId)
  if (!service) return <NotFoundPage />

  const details = serviceDetails[service.id]
  const projects = projectsForService(service.id)
  const packages = industryPackages.filter((pkg) => pkg.systems.some((sys) => details.systems.includes(sys.id)))
  const others = services.filter((s) => s.id !== service.id)
  const projectsLink = service.projectsLink ?? `/work?service=${service.id}`

  return (
    <>
      <DetailHero
        breadcrumbs={breadcrumbsFor(pathname)}
        label={service.highlight ? servicesPage.card.highlightLabel : copy.services}
        title={service.title}
        image={service.image}
      >
        {/* The direct answer: what it is, who it is for, where we work */}
        <p className="mt-6 max-w-2xl text-[1.05rem] leading-relaxed text-[#c8d1e0]">{details.answer}</p>
        <div className="mt-9 flex flex-wrap gap-4">
          <Link to={askLinkFor(service)} className="btn-primary">
            {copy.askLabel}
          </Link>
          <a
            href={whatsappUrl(copy.whatsappMessage(service.title))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-outline-light"
          >
            <BrandIcon name="whatsapp" className="mr-2 inline-block h-5 w-5 align-[-4px]" />
            {copy.whatsappLabel}
          </a>
        </div>
      </DetailHero>

      <section className="px-6 py-20 md:px-10 md:py-24">
        <div className="mx-auto max-w-7xl">
          <FadeUp className="mb-10 max-w-2xl">
            <h2 className="section-title">{details.includesTitle}</h2>
          </FadeUp>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {service.features.map((feature) => {
              const item = details.included[feature]
              return (
                <li key={feature} className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent2/10 text-accent2-d">
                    <Icon name="check" className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="font-head text-[0.95rem] font-bold">{feature}</h3>
                    <p className="mt-1.5 text-[0.85rem] leading-relaxed text-muted">{item.text}</p>
                    {item.link && (
                      <Link to={item.link.to} className="link-underline mt-2 inline-block text-[0.85rem] font-medium text-accent2-d">
                        {item.link.label}
                      </Link>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
          {/* The projects behind this service, each with its status, so work in
              development never reads as finished */}
          {projects.length > 0 ? (
            <p className="mt-8 max-w-3xl text-[0.95rem] leading-relaxed text-muted">
              <strong className="font-semibold text-text">{copy.projectsLabel}: </strong>
              {projects.map((project, i) => (
                <span key={project.id}>
                  {i > 0 && '; '}
                  <Link to={projectLinkFor(project)} className="link-underline font-medium text-accent2-d">
                    {project.title}
                  </Link>{' '}
                  ({workStatuses[project.status]})
                </span>
              ))}
            </p>
          ) : (
            service.proof && (
              <p className="mt-8 max-w-3xl text-[0.95rem] leading-relaxed text-muted">
                <strong className="font-semibold text-text">{servicesPage.card.builtFor}: </strong>
                {service.proof}
              </p>
            )
          )}
        </div>
      </section>

      {projects.length > 0 && (
        <section className="section-alt px-6 py-20 md:px-10 md:py-24">
          <div className="mx-auto max-w-7xl">
            <FadeUp className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <h2 className="section-title !mb-0">{copy.projectsTitle}</h2>
              <Link to={projectsLink} className="link-underline self-start font-medium text-accent2-d md:self-auto">
                {copy.allProjects}
              </Link>
            </FadeUp>
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((item) => (
                <li key={item.id} className="relative flex">
                  <article className="flex w-full flex-col overflow-hidden rounded-lg border border-border bg-bg shadow-[0_20px_40px_-24px_rgba(0,0,0,0.4)]">
                    <div className="aspect-video shrink-0 overflow-hidden">
                      <WorkCover item={item} />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className={`font-head font-bold text-lg mb-2 ${item.image ? '' : 'sr-only'}`}>{item.title}</h3>
                      <p className="mb-4 text-[0.85rem] leading-relaxed text-muted">{item.desc}</p>
                      <ProjectCardFooter item={item} onView={() => setActiveItem(item)} className="mt-auto pt-4" />
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {packages.length > 0 && (
        <section className="px-6 py-20 md:px-10 md:py-24">
          <div className="mx-auto max-w-7xl">
            <FadeUp className="mb-10 max-w-2xl">
              <h2 className="section-title">{copy.packagesTitle}</h2>
            </FadeUp>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {packages.map((pkg) => (
                <li key={pkg.id}>
                  <Link
                    to={`/packages?industry=${pkg.id}`}
                    className="group flex h-full flex-col rounded-xl border border-border bg-surface p-5 transition-colors duration-200 hover:border-accent2"
                  >
                    <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent2/10 text-accent2-d">
                      <PackageIcon name={pkg.icon} />
                    </span>
                    <span className="font-head text-[1rem] font-bold">{pkg.name}</span>
                    <span className="mt-1.5 flex-1 text-[0.85rem] leading-relaxed text-muted">{pkg.pitch}</span>
                    <span className="mt-4 text-[0.85rem] font-medium text-accent2-d">{copy.packageLink}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <FaqList title={copy.faqTitle} items={serviceFaqs(service)} />

      <section className="px-6 py-16 md:px-10">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-6 font-head text-xl font-bold">{copy.otherTitle}</h2>
          <ul className="flex flex-wrap gap-3">
            {others.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/services/${s.id}`}
                  className="inline-block rounded-full border border-border bg-surface py-2 px-4 text-[0.88rem] text-muted transition-colors duration-200 hover:border-accent2 hover:text-text"
                >
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand
        title={copy.ctaTitle}
        desc={copy.ctaDesc}
        primary={{ label: copy.askLabel, to: askLinkFor(service) }}
        whatsapp={{ label: copy.whatsappLabel, message: copy.whatsappMessage(service.title) }}
      />

      <ProjectModal item={activeItem} onClose={() => setActiveItem(null)} />
    </>
  )
}
