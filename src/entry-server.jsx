import React from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App.jsx'

// Used only at build time by scripts/prerender.mjs to write each route's HTML.
export function render(url) {
  return renderToString(
    <React.StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </React.StrictMode>,
  )
}

export { headHtml, indexedRoutes, llmsTxt, robotsTxt } from './lib/seo.js'
export { site } from './data/content.js'
