import { useSearchParams } from 'react-router-dom'
import { contact, socialLinks, contactServices, officeHours, contactPageCopy } from '../data/content'
import { enquiryPrefill, whatsappUrl } from '../lib/contact'
import useEnquiryForm from '../hooks/useEnquiryForm'
import FadeUp from '../components/FadeUp'
import BrandIcon from '../components/BrandIcon'
import FieldError from '../components/FieldError'
import EnquiryActions from '../components/EnquiryActions'
import EnquirySuccess from '../components/EnquirySuccess'
import Icon from '../components/Icon'

const contactDetails = [
  { key: 'email', icon: 'mail', label: contact.email, href: `mailto:${contact.email}` },
  {
    key: 'whatsapp',
    icon: 'phone',
    label: contact.whatsappDisplay,
    href: whatsappUrl(),
    external: true,
  },
  { key: 'location', icon: 'pin', label: contact.location },
  { key: 'response', icon: 'clock', label: contact.responseTime },
]

const labelClasses = 'text-sm font-medium text-gray-700 mb-1 block'
const inputClasses = (hasError) =>
  `w-full border ${hasError ? 'border-red-500' : 'border-gray-300'} rounded-lg px-4 py-3 text-gray-900 font-body text-[0.9rem] transition-colors duration-200 ease-in-out outline-none focus:ring-2 focus:ring-accent`

export default function ContactPage() {
  const [searchParams] = useSearchParams()

  const { values, errors, status, field, idFor, errorIdFor, honeypot, handleSubmit, reset } = useEnquiryForm({
    initialValues: { name: '', email: '', phone: '', service: '', message: '' },
    requiredFields: ['name', 'email', 'message'],
    source: 'Contact page',
    prefill: enquiryPrefill(searchParams),
  })

  return (
    <div className="bg-white min-h-screen">
      <section
        style={{
          background: 'linear-gradient(135deg, #0a0f1e 0%, #0d1f3c 50%, #0a1628 100%)',
          padding: '80px 24px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.08,
            backgroundImage:
              'repeating-linear-gradient(45deg, #0095ff 0px, #0095ff 1px, transparent 0px, transparent 50%)',
            backgroundSize: '40px 40px',
          }}
        />

        <FadeUp style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="text-white font-bold text-5xl md:text-6xl mt-3">{contactPageCopy.title}</h1>
          <p className="text-lg text-[#a8b3cc] mt-3">{contactPageCopy.sub}</p>
        </FadeUp>
      </section>

      <FadeUp as="section" className="bg-white border-b border-gray-200 py-16 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="section-label">{contactPageCopy.label}</div>
          <h2 className="font-head text-gray-900 text-[clamp(1.8rem,4vw,2.8rem)] font-bold tracking-[-1px] leading-[1.15] mb-4">
            {contactPageCopy.heading}
          </h2>
          <p className="text-gray-600 font-light leading-relaxed mb-10 max-w-md mx-auto">{contactPageCopy.desc}</p>

          <div className="grid grid-cols-2 md:flex md:flex-row md:justify-center gap-6 md:gap-10 mb-10 max-w-2xl mx-auto">
            {contactDetails.map(({ key, icon, label, href, external }) => {
              const content = (
                <>
                  <Icon name={icon} className="w-4 h-4 shrink-0" />
                  <span style={key === 'whatsapp' ? { whiteSpace: 'nowrap' } : undefined}>{label}</span>
                </>
              )
              const itemClasses =
                'flex items-center justify-center gap-2 text-[0.85rem] text-gray-700'

              return href ? (
                <a
                  key={key}
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className={`${itemClasses} transition-colors duration-200 ease-in-out hover:text-accent2-d`}
                >
                  {content}
                </a>
              ) : (
                <div key={key} className={itemClasses}>
                  {content}
                </div>
              )
            })}
          </div>

          <div className="flex justify-center gap-3">
            {socialLinks.map(({ key, href, label }) => (
              <a
                key={key}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${label} (opens in a new tab)`}
                className="w-11 h-11 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 transition-all duration-200 ease-in-out hover:-translate-y-1 hover:text-accent2-d hover:border-accent2"
              >
                <BrandIcon name={key} />
              </a>
            ))}
          </div>
        </div>
      </FadeUp>

      <FadeUp as="section" delay={0.1} className="bg-white py-12 px-6">
        <div className="max-w-2xl mx-auto">
          {status === 'success' ? (
            <EnquirySuccess onReset={reset} />
          ) : (
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            <div>
              <label htmlFor={idFor('name')} className={labelClasses}>Name</label>
              <input type="text" autoComplete="name" className={inputClasses(errors.name)} {...field('name')} />
              <FieldError id={errorIdFor('name')} message={errors.name} />
            </div>

            <div>
              <label htmlFor={idFor('email')} className={labelClasses}>Email Address</label>
              <input type="email" autoComplete="email" className={inputClasses(errors.email)} {...field('email')} />
              <FieldError id={errorIdFor('email')} message={errors.email} />
            </div>

            <div>
              <label htmlFor={idFor('phone')} className={labelClasses}>
                Phone Number <span className="font-normal text-gray-600">(optional)</span>
              </label>
              <input type="tel" autoComplete="tel" className={inputClasses(errors.phone)} {...field('phone')} />
              <FieldError id={errorIdFor('phone')} message={errors.phone} />
            </div>

            <div>
              <label htmlFor={idFor('service')} className={labelClasses}>
                Service you're interested in <span className="font-normal text-gray-600">(optional)</span>
              </label>
              <select
                className={`${inputClasses(errors.service)} ${values.service ? 'text-gray-900' : 'text-gray-600'}`}
                {...field('service')}
              >
                <option value="" className="text-gray-600">
                  Select a service
                </option>
                {contactServices.map((s) => (
                  <option key={s} value={s} className="text-gray-900">
                    {s}
                  </option>
                ))}
              </select>
              <FieldError id={errorIdFor('service')} message={errors.service} />
            </div>

            <div>
              <label htmlFor={idFor('message')} className={labelClasses}>Tell us about your project</label>
              <textarea rows={5} className={`${inputClasses(errors.message)} resize-y`} {...field('message')} />
              <FieldError id={errorIdFor('message')} message={errors.message} />
            </div>
            <input {...honeypot} />

            <EnquiryActions status={status} name={values.name} message={values.message} />
          </form>
          )}
        </div>
      </FadeUp>

      <FadeUp as="section" delay={0.15} className="bg-gray-50 border-t border-gray-200 py-10 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-[0.72rem] uppercase tracking-[0.12em] text-accent2-d font-medium mb-6">
            {contactPageCopy.officeHoursLabel}
          </div>
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-14">
            {officeHours.map((oh) => (
              <div key={oh.day} className="flex flex-col items-center">
                <div className="font-semibold text-gray-900 text-[0.9rem]">{oh.day}</div>
                <div className="text-gray-600 text-[0.82rem]">{oh.hours}</div>
              </div>
            ))}
          </div>
        </div>
      </FadeUp>
    </div>
  )
}
