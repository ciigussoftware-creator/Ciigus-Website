import React from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App.jsx'
import { preloadAll, routeFor } from './routes'

// Used only at build time by scripts/prerender.mjs to write each route's HTML.
// Every page chunk is loaded first, so nothing suspends during rendering.
export async function render(url) {
  await preloadAll()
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

// The page's source file, for its modulepreload link
export const chunkFor = (path) => routeFor(path)?.chunk ?? null
