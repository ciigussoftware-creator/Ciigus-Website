import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { preloadAll, routeFor } from './routes'
import './index.css'

const root = document.getElementById('root')
const app = (
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)

// Built pages arrive pre-rendered (scripts/prerender.mjs). Load the current
// page's chunk first (the HTML already preloads it), so hydration renders the
// same tree as the server; the dev server serves an empty root instead.
async function start() {
  if (!root.hasChildNodes()) {
    ReactDOM.createRoot(root).render(app)
    return
  }
  await routeFor(window.location.pathname)?.Page.preload()
  // Let the browser paint the pre-rendered page before hydration takes the main thread
  await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))
  ReactDOM.hydrateRoot(root, app)
}

start().then(() => {
  // Fetch the other pages once the browser is idle, so in-app navigation is instant
  const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 2000))
  const preloadRest = () => idle(() => preloadAll().catch(() => {}))
  if (document.readyState === 'complete') preloadRest()
  else window.addEventListener('load', preloadRest, { once: true })
})
