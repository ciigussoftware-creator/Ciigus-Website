import { Link } from 'react-router-dom'
import { gridBackground } from '../lib/backgrounds'
import { whatsappUrl } from '../lib/contact'
import BrandIcon from './BrandIcon'

// The closing call to action of the Services page, shared by the detail pages.
export default function CtaBand({ title, desc, primary, whatsapp }) {
  return (
    <section className="px-6 py-20 md:px-10 md:py-24">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[#0a0f1e] px-6 py-16 text-center md:px-16 md:py-20">
        <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-[0.12]" style={gridBackground} />
        <div
          aria-hidden="true"
          className="absolute -top-32 left-1/2 -z-10 h-[26rem] w-[44rem] -translate-x-1/2 rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(ellipse, #00ba9c 0%, #0095fc 35%, transparent 70%)' }}
        />
        <h2 className="mx-auto max-w-3xl font-head text-[clamp(1.9rem,4.5vw,3.25rem)] font-bold leading-[1.1] tracking-[-0.02em] text-white">
          {title}
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-[1.02rem] leading-relaxed text-[#c8d1e0]">{desc}</p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link to={primary.to} className="btn-primary">
            {primary.label}
          </Link>
          <a href={whatsappUrl(whatsapp.message)} target="_blank" rel="noopener noreferrer" className="btn-outline-light">
            <BrandIcon name="whatsapp" className="mr-2 inline-block h-5 w-5 align-[-4px]" />
            {whatsapp.label}
          </a>
        </div>
      </div>
    </section>
  )
}
