import { Link } from 'react-router-dom'
import { serviceDetailPage } from '../data/content'
import Icon from './Icon'

// items: [{ label, to }]; the last item is the current page and is not a link.
// The BreadcrumbList structured data is built from the same items.
export default function Breadcrumbs({ items, tone = 'dark' }) {
  const linkClasses = tone === 'dark' ? 'text-[#a8b3cc] hover:text-white' : 'text-muted hover:text-text'
  const currentClasses = tone === 'dark' ? 'text-white' : 'text-text'

  return (
    <nav aria-label={serviceDetailPage.breadcrumbLabel} className="mb-8 text-[0.85rem]">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li key={item.label} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className={currentClasses}>{item.label}</span>
              ) : (
                <>
                  <Link to={item.to} className={`underline-offset-4 hover:underline ${linkClasses}`}>
                    {item.label}
                  </Link>
                  <Icon name="chevronRight" className={`h-3.5 w-3.5 ${linkClasses}`} />
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
