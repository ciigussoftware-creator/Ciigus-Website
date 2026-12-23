import { Routes, Route, Navigate } from 'react-router-dom'
import RootLayout from './layouts/RootLayout'
import NotFoundPage from './pages/NotFoundPage'
import { routes } from './routes'

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        {routes.map(({ path, Page, props, key }) => (
          <Route key={path} path={path} element={<Page key={key} {...props} />} />
        ))}
        <Route path="/about" element={<Navigate to="/company" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
