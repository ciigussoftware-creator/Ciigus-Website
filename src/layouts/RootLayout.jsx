import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import usePageMeta from '../hooks/usePageMeta'
import { MarkHydrated } from '../hooks/useHydrated'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ScrollToTop from '../components/ScrollToTop'
import FloatingWhatsApp from '../components/FloatingWhatsApp'

export default function RootLayout() {
  usePageMeta(useLocation().pathname)

  return (
    <>
      <ScrollToTop />
      <Navbar />
      {/* Only shown while a page's chunk loads after in-app navigation */}
      <Suspense fallback={<div className="min-h-screen" />}>
        <Outlet />
        <MarkHydrated />
      </Suspense>
      <Footer />
      <FloatingWhatsApp />
    </>
  )
}
