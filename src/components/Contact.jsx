import { contact, homeContact } from '../data/content'
import { whatsappUrl } from '../lib/contact'
import useEnquiryForm from '../hooks/useEnquiryForm'
import FadeUp from './FadeUp'
import FieldError from './FieldError'
import EnquiryActions from './EnquiryActions'
import EnquirySuccess from './EnquirySuccess'
import Icon from './Icon'

const contactLinkClasses =
  'flex items-center gap-2 text-[0.9rem] text-muted transition-all duration-200 ease-in-out hover:text-accent2-d hover:-translate-y-0.5'

export default function Contact() {
  const { values, errors, status, field, idFor, errorIdFor, honeypot, handleSubmit, reset } = useEnquiryForm({
    initialValues: { name: '', email: '', message: '' },
    requiredFields: ['name', 'email', 'message'],
    source: 'Home page',
  })

  const inputClasses = (name) =>
    `bg-bg border ${errors[name] ? 'border-red-500' : 'border-[#d0d0d0]'} rounded-lg py-3 px-4 text-text font-body text-[0.9rem] transition-colors duration-200 ease-in-out outline-none w-full placeholder:text-muted focus:border-accent2`

  return (
    <section
      className="bg-surface border-t border-b border-border py-24 px-10 md:py-16 md:px-5"
      id="contact"
    >
      <div className="max-w-170 mx-auto text-center">
        <FadeUp>
          <div className="section-label">{homeContact.label}</div>
          <h2 className="section-title">
            {homeContact.titleLines[0]}<br />{homeContact.titleLines[1]}
          </h2>
          <p className="section-sub mx-auto">{homeContact.desc}</p>
        </FadeUp>

        <div className="mt-10 max-w-120 mx-auto">
          {status === 'success' ? (
            <EnquirySuccess onReset={reset} />
          ) : (
            <FadeUp
              as="form"
              delay={0.15}
              className="flex flex-col gap-4 text-left"
              onSubmit={handleSubmit}
              noValidate
            >
              <div>
                <label htmlFor={idFor('name')} className="sr-only">Your name</label>
                <input
                  type="text"
                  placeholder="Your name"
                  autoComplete="name"
                  className={inputClasses('name')}
                  {...field('name')}
                />
                <FieldError id={errorIdFor('name')} message={errors.name} />
              </div>
              <div>
                <label htmlFor={idFor('email')} className="sr-only">Email address</label>
                <input
                  type="email"
                  placeholder="Email address"
                  autoComplete="email"
                  className={inputClasses('email')}
                  {...field('email')}
                />
                <FieldError id={errorIdFor('email')} message={errors.email} />
              </div>
              <div>
                <label htmlFor={idFor('message')} className="sr-only">Tell us about your project</label>
                <textarea
                  placeholder="Tell us about your project..."
                  className={`${inputClasses('message')} resize-y min-h-30`}
                  {...field('message')}
                />
                <FieldError id={errorIdFor('message')} message={errors.message} />
              </div>
              <input {...honeypot} />

              <EnquiryActions status={status} name={values.name} message={values.message} />
            </FadeUp>
          )}
        </div>

        <FadeUp delay={0.25} className="flex justify-center gap-8 mt-10 flex-wrap">
          <a className={contactLinkClasses} href={`mailto:${contact.email}`}>
            <Icon name="mail" className="w-4 h-4" />
            {contact.email}
          </a>
          <a className={contactLinkClasses} href={whatsappUrl()} target="_blank" rel="noopener noreferrer">
            <Icon name="message" className="w-4 h-4" />
            WhatsApp: {contact.whatsappDisplay}
          </a>
        </FadeUp>
      </div>
    </section>
  )
}
