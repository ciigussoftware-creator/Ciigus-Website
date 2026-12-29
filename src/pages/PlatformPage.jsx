import { Link, useLocation, useParams } from 'react-router-dom'
import {
  industryPackages,
  packageSystems,
  platformFaqs,
  platformPage as copy,
  platforms,
  services,
  serviceDetailPage,
  workItems,
} from '../data/content'
import { contactLink, whatsappUrl } from '../lib/contact'
import { breadcrumbsFor } from '../lib/seo'
import BrandIcon from '../components/BrandIcon'
import CtaBand from '../components/CtaBand'
import DetailHero from '../components/DetailHero'
import FadeUp from '../components/FadeUp'
import FaqList from '../components/FaqList'
import Icon from '../components/Icon'
import PackageIcon from '../components/PackageIcon'
import StatusBadge from '../components/StatusBadge'
import NotFoundPage from './NotFoundPage'

export default function PlatformPage() {
  const { platformId } = useParams()
  const { pathname } = useLocation()
  const platform = platforms.find((p) => p.id === platformId)
  if (!platform) return <NotFoundPage />

  const project = workItems.find((p) => p.id === platform.projectId)
  const system = packageSystems[platform.systemId]
  const packages = industryPackages
    .map((pkg) => ({ pkg, entry: pkg.systems.find((s) => s.id === platform.systemId) }))
    .filter(({ entry }) => entry)
  const relatedServices = services.filter((s) => project.services?.includes(s.id))
  const enquiryLink = contactLink({ platform: platform.id })

  return (
    <>
      <DetailHero breadcrumbs={breadcrumbsFor(pathname)} title={project.title}>
        <div className="mt-6">
          <StatusBadge status={project.status} />
        </div>
        {/* The direct answer: what it is, who it is for, where it stands */}
        <p className="mt-6 max-w-2xl text-[1.05rem] leading-relaxed text-[#c8d1e0]">{platform.answer}</p>
        <div className="mt-9 flex flex-wrap gap-4">
          <Link to={enquiryLink} className="btn-primary">
            {platform.enquiryLabel}
          </Link>
          <a
            href={whatsappUrl(platform.enquiryMessage)}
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
            <h2 className="section-title">{platform.featuresTitle}</h2>
          </FadeUp>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {platform.features.map((feature) => (
              <li key={feature} className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-accent2/10 text-accent2-d">
                  <PackageIcon name={system.icon} />
                </span>
                <div>
                  <h3 className="font-head text-[0.95rem] font-bold">{feature}</h3>
                  <p className="mt-1.5 text-[0.85rem] leading-relaxed text-muted">{platform.included[feature].text}</p>
                </div>
              </li>
            ))}
          </ul>
          {project.status === 'in-development' && (
            <p className="mt-8 flex items-start gap-3 text-[0.95rem] text-muted">
              <Icon name="clock" className="mt-0.5 h-5 w-5 shrink-0 text-accent2-d" />
              {copy.statusNote}
            </p>
          )}
          <Link to={`/work?project=${project.id}`} className="link-underline mt-4 inline-block text-[0.95rem] font-medium text-accent2-d">
            {copy.workLink(platform.faqName)}
          </Link>
        </div>
      </section>

      {packages.length > 0 && (
        <section className="section-alt px-6 py-20 md:px-10 md:py-24">
          <div className="mx-auto max-w-7xl">
            <FadeUp className="mb-10 max-w-2xl">
              <h2 className="section-title">{copy.packagesTitle(platform.faqName)}</h2>
            </FadeUp>
            <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {packages.map(({ pkg, entry }) => (
                <li key={pkg.id}>
                  <Link
                    to={`/packages?industry=${pkg.id}`}
                    className="group flex h-full flex-col rounded-xl border border-border bg-bg p-5 transition-colors duration-200 hover:border-accent2"
                  >
                    <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent2/10 text-accent2-d">
                      <PackageIcon name={pkg.icon} />
                    </span>
                    <span className="font-head text-[1rem] font-bold">{pkg.name}</span>
                    <span className="mt-1.5 flex-1 text-[0.85rem] leading-relaxed text-muted">{entry.benefit}</span>
                    <span className="mt-4 text-[0.85rem] font-medium text-accent2-d">{serviceDetailPage.packageLink}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {relatedServices.length > 0 && (
        <section className="px-6 py-16 md:px-10">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-6 font-head text-xl font-bold">{copy.servicesTitle}</h2>
            <ul className="flex flex-wrap gap-3">
              {relatedServices.map((s) => (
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
      )}

      <FaqList title={serviceDetailPage.faqTitle} items={platformFaqs(platform)} />

      <CtaBand
        title={serviceDetailPage.ctaTitle}
        desc={serviceDetailPage.ctaDesc}
        primary={{ label: platform.enquiryLabel, to: enquiryLink }}
        whatsapp={{ label: copy.whatsappLabel, message: platform.enquiryMessage }}
      />
    </>
  )
}
