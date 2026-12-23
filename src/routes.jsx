import { lazy, useState } from 'react'
import { matchPath } from 'react-router-dom'
import { privacyPolicy, termsOfService } from './data/content'

// Each page is its own chunk. preload() fetches it ahead of time; a page that
// is already loaded when it mounts renders straight away instead of through
// React.lazy, which is what lets the server render it and the browser hydrate
// it without a Suspense fallback. The choice is made once per mount, so a page
// never remounts when it re-renders.
function lazyPage(load) {
  let Loaded = null
  const preload = () =>
    load().then((module) => {
      Loaded = module.default
      return module
    })
  const Lazy = lazy(preload)
  function Page(props) {
    const [Component] = useState(() => Loaded ?? Lazy)
    return <Component {...props} />
  }
  Page.preload = preload
  return Page
}

const HomePage = lazyPage(() => import('./pages/HomePage.jsx'))
const ServicesPage = lazyPage(() => import('./pages/ServicesPage.jsx'))
const ServiceDetailPage = lazyPage(() => import('./pages/ServiceDetailPage.jsx'))
const PlatformPage = lazyPage(() => import('./pages/PlatformPage.jsx'))
const WorkPage = lazyPage(() => import('./pages/WorkPage.jsx'))
const CompanyPage = lazyPage(() => import('./pages/CompanyPage.jsx'))
const PackagesPage = lazyPage(() => import('./pages/PackagesPage.jsx'))
const ContactPage = lazyPage(() => import('./pages/ContactPage.jsx'))
const LegalPage = lazyPage(() => import('./pages/LegalPage.jsx'))

// chunk: the page's source file, which scripts/prerender.mjs looks up in the
// Vite manifest to add a modulepreload link to that route's HTML.
export const routes = [
  { path: '/', Page: HomePage, chunk: 'src/pages/HomePage.jsx' },
  { path: '/services', Page: ServicesPage, chunk: 'src/pages/ServicesPage.jsx' },
  { path: '/services/:serviceId', Page: ServiceDetailPage, chunk: 'src/pages/ServiceDetailPage.jsx' },
  { path: '/platforms/:platformId', Page: PlatformPage, chunk: 'src/pages/PlatformPage.jsx' },
  { path: '/work', Page: WorkPage, chunk: 'src/pages/WorkPage.jsx' },
  { path: '/company', Page: CompanyPage, chunk: 'src/pages/CompanyPage.jsx' },
  { path: '/packages', Page: PackagesPage, chunk: 'src/pages/PackagesPage.jsx' },
  { path: '/contact', Page: ContactPage, chunk: 'src/pages/ContactPage.jsx' },
  { path: '/privacy', Page: LegalPage, chunk: 'src/pages/LegalPage.jsx', props: { doc: privacyPolicy }, key: 'privacy' },
  { path: '/terms', Page: LegalPage, chunk: 'src/pages/LegalPage.jsx', props: { doc: termsOfService }, key: 'terms' },
]

export const routeFor = (pathname) => routes.find((route) => matchPath(route.path, pathname)) ?? null

export const preloadAll = () => Promise.all(routes.map((route) => route.Page.preload()))
