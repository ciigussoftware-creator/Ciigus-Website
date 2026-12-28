# CLAUDE.md

Marketing site for Ciigus Software (Sri Lanka). React SPA, pre-rendered to static HTML at build time, deployed on Vercel.

## Stack
- React 18 + Vite 5, plain JS/JSX (no TypeScript, no PropTypes)
- react-router-dom 7 (`BrowserRouter` in `src/main.jsx`, `StaticRouter` in `src/entry-server.jsx`)
- Tailwind CSS v4 via `@tailwindcss/vite`; theme lives in `src/index.css` `@theme` (no `tailwind.config.js`)
- GSAP + `@gsap/react` for all animation. Don't add another animation library.
- No lint, formatter, tests or CI are configured.

## Commands
```bash
npm install
cp .env.example .env   # set VITE_WEB3FORMS_KEY
npm run dev            # http://localhost:5173
npm run build          # client build + server build + scripts/prerender.mjs
npm run preview        # serves dist/, but not like Vercel: unknown URLs get index.html, not 404
```

## Routes (`src/routes.jsx` + `src/App.jsx`, all nested in `src/layouts/RootLayout.jsx`)
| Path | Page |
|---|---|
| `/` | `pages/HomePage.jsx` (Hero, TechMarquee, Services, Process, Work, About, Partners, Contact) |
| `/services` | `pages/ServicesPage.jsx` |
| `/services/:serviceId` | `pages/ServiceDetailPage.jsx`, one per `services` entry (`serviceDetails` holds its meta) |
| `/platforms/:platformId` | `pages/PlatformPage.jsx`, one per `platforms` entry (LogMaster, Payroll) |
| `/work` | `pages/WorkPage.jsx` (`?category=` or `?service=` filter, `?project=<id>` opens that project's popup, `#timber-plywood`) |
| `/company` | `pages/CompanyPage.jsx` (`/about` redirects here) |
| `/packages` | `pages/PackagesPage.jsx` (`?industry=` selects a package tab) |
| `/contact` | `pages/ContactPage.jsx` (`?service=`, `?package=`, `?systems=`, `?platform=` pre-fill; see `enquiryPrefill`) |
| `/privacy`, `/terms` | `pages/LegalPage.jsx` with `privacyPolicy` / `termsOfService` |
| `*` | `pages/NotFoundPage.jsx` |

`RootLayout` renders ScrollToTop, Navbar, the page (inside `Suspense`), Footer and FloatingWhatsApp, and calls `usePageMeta`. Each page is its own chunk via `lazyPage()` in `routes.jsx`. Adding a route means adding it to `routes` in `routes.jsx` (with its `chunk` source path) **and** a `pageMeta` entry in `content.js` (that drives titles, the sitemap and which pages are pre-rendered). Service and platform pages get their `pageMeta` entries from the data automatically.

## Pre-rendering (SEO)
`npm run build` runs the client build, a server build of `src/entry-server.jsx`, then `scripts/prerender.mjs`, which renders every `pageMeta` route to `dist/<route>.html` with its full text and meta tags, plus `404.html`, `sitemap.xml` and `robots.txt`. `src/main.jsx` hydrates that HTML. `vercel.json` `cleanUrls` serves the files and Vercel returns `404.html` with a 404 status for anything else, so don't add a catch-all rewrite.
- Components must render the same HTML on the server and in the browser. Don't read `window`, `navigator`, `matchMedia`, the date or the URL query during render; read them in an effect. For the query string use `useHydrated()` (see `WorkPage`, `PackagesPage`); for form pre-fill pass `prefill` to `useEnquiryForm`.
- Text must be in the HTML: never hide content until JavaScript runs.
- Pre-rendered pages load the app through `scripts/boot.js` (copied to `dist/assets/boot.js`), which waits for the first paint and then imports the entry bundle and the page's chunks named on its script tag. `main.jsx` loads the current page's chunk before hydrating.
- `seo.js` also builds each page's JSON-LD (`structuredData`: Organization, LocalBusiness, Service, BreadcrumbList, FAQPage), `robots.txt` and `/llms.txt`, all from `content.js`. Structured data must only describe what the page shows: FAQ answers come from the same `serviceFaqs`/`platformFaqs` lists the page renders. The LocalBusiness address is only "Colombo, LK"; don't add a street address, coordinates, ratings or reviews.
- `drafts/blog/` holds unpublished Markdown drafts. Nothing there is routed or built.

## Structure
- `src/pages/` one file per route; `src/components/` sections and shared UI (one default-exported function per file)
- `src/data/content.js` single source for copy and data: `services`, `workItems`, `industryPackages`/`packageSystems`, `contact`, `pageMeta`, legal text, nav/footer links. Components map over it; put new copy here, not in JSX. Stats (`workStats`) are computed from `workItems`.
- `src/lib/contact.js` WhatsApp URLs, form validation, Web3Forms submit
- `src/lib/seo.js` per-route meta tags and breadcrumbs, shared by `scripts/prerender.mjs` and `src/hooks/usePageMeta.js`
- `src/hooks/useEnquiryForm.js` form state, errors, honeypot, submit status
- `public/assets/` Services, work screenshots, hero video, tech logos, partner logos (referenced as `/assets/...`). Partner logos (`partners/`, listed in `partners` in `content.js`) are WebP at 2x their largest tile size. Commit optimized `.webp` only; PNG originals in `public/assets/work/` are git-ignored. A work screenshot is ~1600px wide (`image`) plus an 800px copy (`thumb`, `-800w.webp`) for cards. Tech logos are self-hosted (Devicon, MIT, see `LICENSE-devicon.txt`).
- `public/fonts/` self-hosted Space Grotesk and Plus Jakarta Sans (variable, latin subset, OFL), declared in `index.css` and preloaded in `index.html`. Nothing is loaded from third-party origins.
- `src/assets/` logo images imported by `Logo.jsx`

## Contact forms
Two forms (`components/Contact.jsx` on Home, `pages/ContactPage.jsx`) share `useEnquiryForm`. On submit they POST JSON to `https://api.web3forms.com/submit` with `access_key` = `import.meta.env.VITE_WEB3FORMS_KEY`. The key is inlined into the public bundle (normal for Web3Forms) and must also be set in Vercel's environment variables; without it the forms show the error state with a WhatsApp fallback. Every WhatsApp link goes through `whatsappUrl()` in `lib/contact.js`.

## Security headers
`vercel.json` sets a CSP (`script-src 'self'`, `style-src 'self' 'unsafe-inline'` because pre-rendered HTML has inline `style` attributes, `connect-src` adds `https://api.web3forms.com`), HSTS without `includeSubDomains`/`preload`, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`. `/assets/Video/*` is cached for a year (`immutable`), so a changed hero video or poster needs a new versioned filename (`Ciigus_hero.v4.mp4`, `Ciigus_hero_mobile.v3.mp4`), never the same name. Each poster must be its video's first frame. Adding a third-party script, font, image or API means updating the CSP. Never add inline `<script>` code (JSON-LD data blocks are fine).

## Styling
- Tailwind classes inline in JSX. No CSS modules, CSS-in-JS or per-component stylesheets.
- Repeated patterns are `@utility` classes in `index.css` (`section-label`, `section-title`, `section-sub`, `btn-primary`, `btn-outline`, `btn-outline-light`…). Add tokens to `@theme` before reusing an arbitrary value.
- Home page sections put their content in `section-container` (max width, side padding, centring), so their left and right edges line up; use it for new home sections too.
- Base styles must stay inside `@layer base`, or they override Tailwind utilities.

## Animation (GSAP)
- On-mount animations: `useGSAP(() => {...}, { scope: ref })`, targeting children by `data-*` attributes. Start them with `if (!shouldReveal(ref.current)) return` (`lib/motion.js`) so pre-rendered text already on screen isn't hidden and faded back in. `FadeUp` does this already.
- Scroll reveals: `gsap.registerPlugin(ScrollTrigger)` at module scope; in `useEffect`, use `gsap.context(..., ref)` and return `ctx.revert()`. Use `start: 'top 80%'` and `toggleActions: 'play none none none'`.
- Lists: collect nodes with `ref={(el) => (arr.current[i] = el)}` and animate with `stagger`.
- Wrap new animations in `gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', ...)`.
- Animate a plain wrapper, not elements with CSS `transition-*` classes (buttons); otherwise GSAP records wrong end values.

## Conventions
- Destructure props with defaults in the signature (`Logo({ variant = 'mark', size = 36 })`).
- Comments only for non-obvious constraints or workarounds.
- Some older components still hardcode copy or use inline `style={{}}`; don't copy that pattern into new code.
