import { Routes, Route, Navigate } from 'react-router-dom'
import RootLayout from './layouts/RootLayout'
import HomePage from './pages/HomePage'
import ServicesPage from './pages/ServicesPage'
import ServiceDetailPage from './pages/ServiceDetailPage'
import PlatformPage from './pages/PlatformPage'
import WorkPage from './pages/WorkPage'
import CompanyPage from './pages/CompanyPage'
import PackagesPage from './pages/PackagesPage'
import ContactPage from './pages/ContactPage'
import NotFoundPage from './pages/NotFoundPage'
import LegalPage from './pages/LegalPage'
import { useMarkHydrated } from './hooks/useHydrated'
import { privacyPolicy, termsOfService } from './data/content'

export default function App() {
  useMarkHydrated()

  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:serviceId" element={<ServiceDetailPage />} />
        <Route path="/platforms/:platformId" element={<PlatformPage />} />
        <Route path="/work" element={<WorkPage />} />
        <Route path="/company" element={<CompanyPage />} />
        <Route path="/about" element={<Navigate to="/company" replace />} />
        <Route path="/packages" element={<PackagesPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<LegalPage key="privacy" doc={privacyPolicy} />} />
        <Route path="/terms" element={<LegalPage key="terms" doc={termsOfService} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
