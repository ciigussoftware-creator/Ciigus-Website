import { useEffect, useRef } from 'react'
import { contact, contactNextSteps, enquiryForm } from '../data/content'
import Icon from './Icon'

// Replaces the form once an enquiry is sent. Focus moves to the heading so
// keyboard and screen reader users land on the confirmation.
export default function EnquirySuccess({ onReset }) {
  const headingRef = useRef(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div role="status" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-left sm:p-8">
      <div className="flex items-start gap-4">
        <span className="shrink-0 text-emerald-700">
          <Icon name="checkCircle" className="h-8 w-8" />
        </span>
        <div>
          <h3 ref={headingRef} tabIndex={-1} className="font-head text-lg font-bold text-text outline-none">
            {enquiryForm.successTitle}
          </h3>
          <p className="mt-1 text-[0.9rem] leading-relaxed text-muted">
            {enquiryForm.success} {contact.responseTime}.
          </p>
        </div>
      </div>

      <p className="mt-6 text-[0.78rem] font-medium uppercase tracking-[0.12em] text-emerald-800">
        {enquiryForm.nextStepsLabel}
      </p>
      <ol className="mt-3 flex flex-col gap-2">
        {contactNextSteps.map((item) => (
          <li key={item.step} className="flex items-center gap-3 text-[0.9rem] text-text">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-emerald-300 bg-white font-head text-[0.8rem] font-bold text-emerald-800">
              {item.step}
            </span>
            {item.title}
          </li>
        ))}
      </ol>

      <button type="button" onClick={onReset} className="btn-outline mt-6 cursor-pointer bg-white">
        {enquiryForm.sendAnother}
      </button>
    </div>
  )
}
