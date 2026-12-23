import { gridBackground } from '../lib/backgrounds'
import Breadcrumbs from './Breadcrumbs'

// The dark hero of the Services page, for the service and platform pages.
export default function DetailHero({ breadcrumbs, label, title, children, image, imageAlt = '' }) {
  return (
    <section className="relative isolate overflow-hidden bg-[#0a0f1e] px-6 pt-32 pb-16 md:px-10 md:pt-40 md:pb-24">
      <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.16]" style={gridBackground} />
      <div
        aria-hidden="true"
        className="absolute -top-48 -left-40 -z-10 h-[36rem] w-[36rem] rounded-full opacity-40 blur-3xl"
        style={{ background: 'radial-gradient(circle, #00ba9c 0%, transparent 65%)' }}
      />

      <div className={`mx-auto grid max-w-7xl items-center gap-12 ${image ? 'lg:grid-cols-[1.2fr_1fr]' : ''}`}>
        <div>
          <Breadcrumbs items={breadcrumbs} />
          {label && (
            <p className="mb-4 text-[0.78rem] font-medium uppercase tracking-[0.14em] text-accent2">{label}</p>
          )}
          <h1 className="font-head text-[clamp(2.2rem,6vw,3.6rem)] font-bold leading-[1.05] tracking-[-0.03em] text-white">
            {title}
          </h1>
          {children}
        </div>
        {image && (
          <div className="overflow-hidden rounded-2xl border border-white/10 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]">
            <img src={image} alt={imageAlt} width="1200" height="800" className="aspect-[3/2] w-full object-cover" />
          </div>
        )}
      </div>
    </section>
  )
}
