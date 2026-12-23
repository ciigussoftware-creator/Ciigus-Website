import FadeUp from './FadeUp'

// Visible questions and answers; the page's FAQPage structured data is built
// from the same list (seo.js), so the two always match.
export default function FaqList({ title, items }) {
  return (
    <section className="section-alt px-6 py-20 md:px-10">
      <div className="mx-auto max-w-3xl">
        <FadeUp className="mb-10">
          <h2 className="section-title">{title}</h2>
        </FadeUp>
        <div className="flex flex-col gap-4">
          {items.map((item) => (
            <div key={item.q} className="rounded-lg border border-border bg-bg p-5">
              <h3 className="mb-2 font-head text-[1rem] font-bold">{item.q}</h3>
              <p className="text-[0.9rem] leading-relaxed text-muted">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
