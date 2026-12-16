# Ciigus Website: Project Overview

_Analysis date: 2026-11-29 · Commit `ec20c7b` ("Redesign Packages page around industry packages") on `main`, clean working tree. This file replaces the 2026-11-04 overview, which was written before the Packages redesign._

**How this was produced:**
- I read every file under `src/` in full, plus `index.html`, `package.json`, `package-lock.json` (for versions), `vite.config.js`, `vercel.json`, `.env.example`, `.gitignore`, `README.md`, `CLAUDE.md` and the stray `vite.config.js.timestamp-*.mjs`.
- I checked that every local asset path the code references exists, and measured file sizes.
- I compared locked versions against the npm registry and ran `npm audit --package-lock-only`.
- I did **not** install dependencies, run the dev server, build the site or test it in a browser. Runtime behaviour below is read from the code.
- Anything I inferred rather than read is marked **(inferred)**.
- No secret values appear in this file. The only environment variable is listed by name.

---

## Contents

1. [Project summary](#1-project-summary)
2. [Tech stack](#2-tech-stack)
3. [Folder structure](#3-folder-structure)
4. [Pages](#4-pages)
5. [Backend / API](#5-backend--api)
6. [Data model](#6-data-model)
7. [Key flows](#7-key-flows)
8. [How to run it](#8-how-to-run-it)
9. [Observations](#9-observations)

---

## 1. Project summary

### What it is
The public marketing website for **Ciigus Software**, a software development company in Colombo, Sri Lanka (`src/data/content.js`: `site`, `contact.location`). It's a client-side React single-page app hosted on Vercel at `https://www.ciigus.com` (`site.url`).

### Who it's for
Small and growing businesses, mainly in Sri Lanka. The copy and data focus on:
- the **timber & plywood industry**, which gets its own service, a Work page section, a Services page spotlight and a package
- construction, agriculture/tea, retail, hospitality, healthcare and manufacturing (`workItems[].industry`)
- pharmacies, restaurants, construction companies, retail shops and timber businesses as package buyers (`industryPackages`)

### What it does (main features)
The site exists to **generate leads**. Every page ends in a contact form, a WhatsApp link or a "Start a Project" call to action.

| Feature | Where |
|---|---|
| 8 services with descriptions, features and "built for" proof | `services` → Home carousel, `/services` bento grid, footer, contact form dropdown |
| Portfolio of 12 projects with category filter, status badges and a detail popup | `workItems` → Home carousel, `/work` |
| 5 industry software packages, plus a "build your own" system picker | `industryPackages`, `packageSystems` → `/packages` |
| Two enquiry forms, emailed through **Web3Forms** | `components/Contact.jsx` (Home), `pages/ContactPage.jsx` |
| WhatsApp deep links with pre-filled messages throughout | `lib/contact.js` `whatsappUrl()`, `FloatingWhatsApp` |
| Per-route SEO: meta tags, Open Graph, canonical, prerendered HTML, sitemap and robots.txt | `lib/seo.js`, `hooks/usePageMeta.js`, `vite.config.js` |
| Privacy Policy and Terms of Service | `pages/LegalPage.jsx` + `privacyPolicy` / `termsOfService` |
| GSAP animation throughout, with reduced-motion fallbacks | most components |

There is **no** login, user accounts, database, payments, CMS, blog or analytics.

### Current state: functionally complete, with content gaps
- All 8 routes and the 404 page are built, styled and linked.
- The forms send real email, provided `VITE_WEB3FORMS_KEY` is set at build time.
- The git history runs from 2026-05-21 to now (74 commits). Recent work is polish: accessibility fixes, image compression and the Packages redesign.
- No `TODO`, `FIXME` or placeholder text was found in `src/`.

**Unfinished or obviously incomplete parts:**
- **No project has tech stack details or a live link.** Every one of the 12 `workItems` has `tech: []` and `link: ""`, so the popup's "Tech Stack" block and "Visit Live Site" button never appear. The Ella restaurant project is marked `live` but has no link.
- **5 of 12 projects have no screenshot** and show a designed placeholder cover: Plywood Inventory, LogMaster, Payroll, Plywood Defect Detection and Tea Clone Identification. Three of these are `featured`, so the Home carousel opens on placeholder covers.
- **Both legal pages show a public "Template notice"** saying they aren't legal advice and should be reviewed by a professional (`legalReviewNote`).
- The Pharmacy package has no linked project, so it shows a "See it before you decide" fallback. That's intended in code, but it's a content gap.
- No testimonials, client logos, team bios or pricing. Packages are quote-only.

---

## 2. Tech stack

### Languages
| Language | Version | Notes |
|---|---|---|
| JavaScript (ES modules, JSX) | ES2020+ | `"type": "module"`; no TypeScript, no PropTypes |
| CSS | Tailwind v4 syntax | `src/index.css` only |
| HTML | — | `index.html` shell |
| Node.js (build only) | README says 18+; no `engines` field | I observed Node 22.11 / npm 10.9 on this machine |

### Frontend
| Concern | What's used |
|---|---|
| Framework | **React 18.3.1** (`createRoot`, `StrictMode`) |
| Routing | **react-router-dom 7.18.2** in "declarative" mode: `BrowserRouter` + `<Routes>`, one layout route (`RootLayout` + `<Outlet>`). No loaders or actions. |
| Styling | **Tailwind CSS 4.3** via `@tailwindcss/vite`. Theme tokens in an `@theme` block and shared `@utility` classes in `src/index.css`. No `tailwind.config.js`. Some older components still use inline `style={{}}`. |
| UI/component library | None. All components are hand-written. Icons are inline SVG (`BrandIcon`, `CategoryIcon`, `PackageIcon`) and emoji. |
| Animation | **GSAP 3.15** + **ScrollTrigger** + `@gsap/react` (`useGSAP`). There's also a CSS ticker for the tech marquee and Tailwind `animate-*` tokens. |
| Fonts | Google Fonts: Space Grotesk (headings) and Plus Jakarta Sans (body), loaded in `index.html` |
| State management | Local React state only (`useState`, `useRef`). No Redux, Zustand or Context. URL search params hold shareable UI state (`?category=`, `?industry=`, `?project=`). |
| Forms & validation | Custom hook `useEnquiryForm` + `validateEnquiry()` in `lib/contact.js`: required fields plus an email regex. No form library. |
| Data | Static JS objects in `src/data/content.js`, bundled at build time |

### Backend, database, auth
| Concern | Status |
|---|---|
| Backend / server | **None.** The site is static files on Vercel. |
| Database / ORM | **None.** All content lives in `content.js`. |
| Authentication / authorization | **None.** Every page is public. |
| Server-side rendering | None. The build only prerenders each route's `<head>` (meta tags); the `<body>` is an empty `#root` until JS runs. |

### Third-party services
| Service | Used for | Where |
|---|---|---|
| **Web3Forms** (`api.web3forms.com`) | Receives form submissions and emails them to the company inbox | `lib/contact.js` `sendEnquiry()` |
| **WhatsApp** (`wa.me`) | Click-to-chat links with pre-filled text | `lib/contact.js` `whatsappUrl()` |
| **Google Fonts** | Web fonts | `index.html` |
| **jsDelivr CDN** (devicon) | 22 of the 25 tech-strip logos | `content.js` `techStack` |
| **Wikimedia Commons** | scikit-learn logo | `content.js` `techStack` |
| **Gmail** | The inbox Web3Forms delivers to, according to the Privacy Policy | `privacyPolicy` text |
| Facebook / LinkedIn / Instagram | Outbound profile links only (no SDKs or embeds) | `socialLinks` |
| **Vercel** | Hosting | `vercel.json` |
| Payments, maps, analytics, storage, email SDKs | **None** | — |

### Build & tooling
| Tool | Status |
|---|---|
| Bundler / dev server | **Vite 5.4.21** with `@vitejs/plugin-react` 4.7.0, `@tailwindcss/vite`, and a custom `ciigus-seo` plugin |
| Package manager | **npm** (`package-lock.json`; README uses npm). A `bun.lockb` is also committed (see §9). |
| Linter / formatter | **None** configured |
| Tests | **None** (no test runner, no test files) |
| CI/CD | **None** in the repo. Vercel presumably builds on push via its Git integration **(inferred; no Vercel project settings are in the repo)**. |
| Docker | None |

### Deployment
- **Vercel** builds with `npm run build` and serves `dist/`.
- `vercel.json`:
  - `"cleanUrls": true` serves `/services` from `services.html`, and so on.
  - The rewrite `/(.*) → /` sends any other path to `index.html`, so the SPA can show its 404 page.
- **Environment variables** (names only):

| Name | Required | Used in | Purpose |
|---|---|---|---|
| `VITE_WEB3FORMS_KEY` | Yes, for the forms to work | `src/lib/contact.js` | Web3Forms access key. It's inlined into the client bundle at build time, so it must be set in Vercel's project environment variables before building. Without it, every submit shows the error state with a WhatsApp fallback. |

### Key dependencies

From `package.json`, with versions resolved from `package-lock.json`:

| Package | Locked | Latest on npm | Used for |
|---|---|---|---|
| `react` | 18.3.1 | 19.3.1 | UI library |
| `react-dom` | 18.3.1 | 19.3.1 | DOM renderer (`createRoot`) |
| `react-router-dom` | 7.18.2 | 7.18.7 | Client-side routing, `Link`/`NavLink`, `useSearchParams`, `useLocation` |
| `gsap` | 3.15.0 | 3.15.1 | All JS animation, including ScrollTrigger reveals, the home services auto-scroll ticker and counters |
| `@gsap/react` | 2.1.2 | 2.1.2 | `useGSAP` hook (scoped animations with automatic cleanup) |
| `tailwindcss` | 4.3.2 | 4.3.5 | Utility CSS framework |
| `@tailwindcss/vite` | 4.3.2 | 4.3.5 | Tailwind v4 Vite integration (a *runtime* dependency in `package.json`, though it's build-only) |
| `vite` (dev) | 5.4.21 | 8.4.0 | Dev server and production bundler |
| `@vitejs/plugin-react` (dev) | 4.7.0 | 6.3.0 | JSX transform and Fast Refresh |

---

## 3. Folder structure

```
Ciigus-Website/
├── index.html                  ← HTML shell: fonts, favicons, theme-color, <!-- seo:start/end --> placeholder,
│                                  inline CSS for the tech ticker, <div id="root">, loads /src/main.jsx
├── vite.config.js              ← Vite config + "ciigus-seo" plugin (per-route HTML, sitemap.xml, robots.txt)
├── vercel.json                 ← cleanUrls + catch-all SPA rewrite
├── package.json / package-lock.json / bun.lockb
├── .env.example                ← documents VITE_WEB3FORMS_KEY (placeholder only)
├── .gitignore
├── README.md / CLAUDE.md       ← developer docs
├── PROJECT_REPORT.md           ← older (Sep–Oct 2026) analysis + fix log; partly outdated
├── PROJECT_OVERVIEW.md         ← this file
├── vite.config.js.timestamp-…mjs ← Vite temp file committed by mistake (see §9)
├── public/                     ← served as-is from the site root
│   ├── favicon.ico, favicon.png, apple-touch-icon.png, og-image.jpg (1200×630 social preview)
│   ├── circuit-bg.jpg          ← hero fallback background
│   ├── logo-full.png, logo-mark.png ← not referenced by any code
│   └── assets/
│       ├── Services/           ← 8 service card images (.webp, 16–48 KB)
│       ├── work/               ← 7 project screenshots (.webp, 32–120 KB); PNG originals are git-ignored
│       ├── Video/              ← Ciigus_hero.mp4 (4.2 MB) + poster .webp
│       └── tech/               ← self-hosted aws.svg, clickup.svg
└── src/
    ├── main.jsx                ← ENTRY POINT: createRoot → StrictMode → BrowserRouter → App
    ├── App.jsx                 ← intro overlay animation + route table
    ├── index.css               ← @import "tailwindcss", @theme tokens, keyframes, @layer base, @utility classes
    ├── layouts/
    │   └── RootLayout.jsx      ← ScrollToTop, Navbar, <Outlet/>, Footer, FloatingWhatsApp; calls usePageMeta
    ├── pages/                  ← one file per route
    │   ├── HomePage.jsx        ← composes 7 section components
    │   ├── ServicesPage.jsx, WorkPage.jsx, AboutPage.jsx, PackagesPage.jsx, ContactPage.jsx
    │   ├── LegalPage.jsx       ← renders privacyPolicy or termsOfService from a `doc` prop
    │   └── NotFoundPage.jsx
    ├── components/             ← page sections + shared UI (one default export per file)
    │   ├── Home sections: Hero, TechMarquee, Services, Process, Work, About, Contact
    │   ├── Layout: Navbar, Footer, FloatingWhatsApp, ScrollToTop, Logo
    │   ├── Portfolio: ProjectModal, WorkCover, ProjectCardFooter, StatusBadge, CategoryIcon
    │   ├── Services/Packages: ServiceCard, PackageIcon
    │   ├── Forms: EnquiryActions, FieldError
    │   └── Misc: FadeUp (scroll reveal wrapper), ValueCard (3D tilt card), BrandIcon (social/WhatsApp SVGs)
    ├── hooks/
    │   ├── useEnquiryForm.js   ← form values, errors, status, honeypot, submit
    │   └── usePageMeta.js      ← updates <title>/meta/canonical on client-side navigation
    ├── lib/
    │   ├── contact.js          ← whatsappUrl, whatsappEnquiryText, validateEnquiry, sendEnquiry (Web3Forms)
    │   └── seo.js              ← metaFor, metaTags, headHtml, indexedRoutes (shared by build and client)
    ├── data/
    │   └── content.js          ← single source of all copy and data (857 lines)
    └── assets/                 ← logo PNGs imported by Logo.jsx (bundled and hashed by Vite)
```

**Entry points**
- Browser: `index.html` → `src/main.jsx` → `src/App.jsx`.
- Build: `vite.config.js`. The `ciigus-seo` plugin's `transformIndexHtml` and `closeBundle` hooks import `src/data/content.js` and `src/lib/seo.js` directly into Node.
- Content: `src/data/content.js`. Nearly every component imports from it.

---

## 4. Pages

### Shared shell (on every page)
Rendered by `src/layouts/RootLayout.jsx`, inside the `App.jsx` wrapper:

| Element | File | What it does |
|---|---|---|
| **Intro overlay** | `App.jsx` | A full-screen white overlay with the logo mark. On every full page load, the mark fades out and the overlay slides up (about 1.4 s total). Under reduced motion it's hidden immediately. |
| **ScrollToTop** | `components/ScrollToTop.jsx` | When the pathname or hash changes, it scrolls to the element whose `id` matches the hash, or to the top. Query-string changes (filters, tabs) don't scroll. |
| **Navbar** | `components/Navbar.jsx` | A fixed, pill-shaped dark bar. Logo → `/`; links to Services, Work, About, Packages and Contact (`navItems`), with an underline on the active route; a gradient "Start a Project" button → `/contact`. On mobile, a hamburger opens a dropdown, which closes when a link is tapped. The background darkens after scrolling 8 px. |
| **Footer** | `components/Footer.jsx` | Logo, tagline, `footerAbout`, social icons (Facebook, LinkedIn, Instagram). Columns: **Services** (8 links → `/services#<id>`), **Company** (Home, Work, About, Packages, Contact), **Get in Touch** (mailto, WhatsApp, location, office hours). Bottom row: © year and Privacy · Terms links. Columns fade up on scroll. |
| **FloatingWhatsApp** | `components/FloatingWhatsApp.jsx` | A fixed green button, bottom-right, that opens WhatsApp with "Hi Ciigus Software, I'd like to know more about your services." It pops in after 1.6 s. |
| **usePageMeta** | `hooks/usePageMeta.js` | Sets `document.title`, description, robots, Open Graph, Twitter and canonical tags from `pageMeta` for the current path. Unknown paths get `notFoundMeta` + `noindex`. |

**Access rules:** every route is public. There's no auth anywhere.
**Global loading/error handling:** none beyond the intro overlay. There's no React error boundary, no `Suspense` and no route-level code splitting (all pages are imported statically in `App.jsx`).

---

### 4.1 Home: `/`
| | |
|---|---|
| **Files** | `pages/HomePage.jsx`, composing `Hero`, `TechMarquee`, `Services`, `Process`, `Work`, `About`, `Contact` |
| **Purpose** | First impression: a quick tour of everything, ending in a contact form |
| **Linked from** | Navbar logo, footer "Home", 404 "Back to Home" |
| **Leads to** | `/services`, `/services#<id>`, `/contact`, WhatsApp, project popups |

**Sections, top to bottom**

1. **Hero** (`#home`, `components/Hero.jsx`)
   - A looping muted background video (`/assets/Video/Ciigus_hero.mp4`, with a poster, over `circuit-bg.jpg`) under a dark overlay. Autoplay is skipped when the browser reports Save-Data or a 2G connection.
   - Headline "We build software that moves *businesses* forward." (gradient word) and `heroDesc`.
   - Buttons: **Explore Services** → `/services`; **Start a Project** → `/contact`.
   - Animated counters from `stats`: **10** Projects Delivered and **2** In Development (both computed from `workItems`), plus a fixed "100%" Client Focused. They count up once when visible.
2. **TechMarquee** (`components/TechMarquee.jsx`): an endlessly scrolling strip of 25 grayscale tech logos and names (`techStack`). Logos turn colour on hover.
3. **Services** (`#services`, `components/Services.jsx`)
   - Header ("What We Do") + **View all services** → `/services`.
   - A horizontal track of 8 service cards (image, number, title, description, "Learn more"). Each card links to `/services#<service-id>`.
   - The track auto-scrolls at 36 px/s and loops seamlessly using a duplicated, `aria-hidden` set of cards. It pauses on mouse hover, on keyboard focus, and for 2.5 s after a touch.
   - A **Pause/Resume scrolling** button toggles it. Under reduced motion there's no auto-scroll and no duplicates.
4. **Process** (`#process`, `components/Process.jsx`): "The Journey: From idea to product."
   - An SVG winding road with 8 steps from `journeySteps` (Client Idea → Maintenance & Support), each with an emoji card.
   - The green progress line draws as you scroll (scrubbed), and each node pops and its card slides in.
   - Desktop and mobile use separate SVG geometry. The text column is sticky on desktop.
5. **Work** (`#work`, `components/Work.jsx`): "Recent Work."
   - A stacked-card carousel of all 12 projects, featured first (LogMaster, AI Vaccine Verification, AI Plywood Defect Detection, AI Tea Clone ID, then the rest).
   - Navigation: ‹ › arrows on desktop (disabled at the ends, no wrap-around); swipe and dot buttons on mobile; an "01 / 12" counter.
   - Each card has a cover (screenshot or designed placeholder), a description, a status badge and **View Project**, which opens `ProjectModal`.
6. **About** (`#about`, `components/About.jsx`): "A versatile team. Ready for anything." 5 role chips (`roles`) and 4 value cards (`values`) with a 3D mouse-tilt effect.
7. **Contact** (`#contact`, `components/Contact.jsx`): "Let's build something great together."

**Home contact form** (all three fields required)

| Field | Input | Validation |
|---|---|---|
| Name | text (visually hidden label) | required |
| Email address | email | required + regex `^[^\s@]+@[^\s@]+\.[^\s@]+$` |
| Tell us about your project | textarea | required |
| `botcheck` | hidden checkbox (honeypot) | — |

Actions (`components/EnquiryActions.jsx`):
- **Send Message**: validates the form, then POSTs to Web3Forms with `form: "Home page"`.
- **Send via WhatsApp**: opens `wa.me` with "Hi Ciigus! I'm {name}.\n\n{message}", or a default message if the fields are empty.

Below the form are a mailto link and a WhatsApp link.

**States**
- **Field errors:** red border plus a message linked through `aria-describedby`, and focus moves to the first invalid field.
- **Sending:** the button is disabled, shows a spinner and reads "Sending…".
- **Success:** a green message and the form is cleared.
- **Error:** a red alert with an "Or message us on WhatsApp" link.
- Typing after a success or error resets the status.

**Data sent:** `POST https://api.web3forms.com/submit` (see §5). Nothing is loaded; all content is bundled.

---

### 4.2 Services: `/services`
| | |
|---|---|
| **File** | `pages/ServicesPage.jsx`, using `ServiceCard`, `StatusBadge`, `BrandIcon` |
| **Purpose** | Full service catalogue with proof, plus the timber-industry pitch |
| **Linked from** | Navbar, Hero "Explore Services", Home "View all services", Home service cards and footer service links (`/services#<id>`), 404 chips |
| **Leads to** | `/contact`, `/contact?service=<title>`, `/work`, `/work?category=<slug>`, `/work#timber-plywood`, WhatsApp |

**Sections**
1. **Hero** (dark, with an animated grid and glows)
   - "Software that runs *real businesses*."
   - Buttons: **Start a Project** → `/contact`; **See Our Work** → `/work`.
   - On large screens, a numbered "What we build" index of the 8 services, linking to in-page anchors (`#erp-business-systems` and so on).
2. **Services bento grid** ("Eight ways we build for your business"): 8 `ServiceCard`s, each wrapped in a `<div id={service.id}>` so the anchors work.
   - The two featured cards (ERP, AI & CV) span 2 columns, and the timber card has a gradient border with an "Industry focus" label.
   - Each card shows its number, image, title, description, feature chips and "Built for: …" proof.
   - **See projects** goes to `/work?category=business-systems | ecommerce-web | ai-solutions`, or `/work#timber-plywood` for timber. It's hidden for Mobile & Desktop Apps and for Branding, which have no projects.
   - **Ask about this** → `/contact?service=<service title>`, which pre-selects the dropdown on the Contact page.
3. **Timber & plywood spotlight** (`#timber-spotlight`): 4 numbered items (LogMaster, Inventory, AI defect detection, Website + SEO) with live status badges.
   - **Request a LogMaster demo** opens WhatsApp with "Hi, I'm interested in a LogMaster demo."
   - **See timber projects** → `/work#timber-plywood`.
4. **How we work**: 4 steps (Discover, Design, Build, Support) on a gradient line that draws on scroll.
5. **Why Ciigus: "Proof, not promises."** Counters that animate on scroll, all computed from `workItems`: **10** projects delivered, **4** AI systems built, **7** industries served, **2** platforms in development.
6. **Final CTA**: **Start a Project** → `/contact`; **Chat on WhatsApp**.

**Forms:** none. **Data:** none loaded. **States:** none needed.

---

### 4.3 Work: `/work`
| | |
|---|---|
| **File** | `pages/WorkPage.jsx`, using `ProjectModal`, `WorkCover`, `ProjectCardFooter`, `CategoryIcon` |
| **Purpose** | Browse the portfolio |
| **URL state** | `?category=business-systems \| ecommerce-web \| ai-solutions` sets the initial filter (unknown values fall back to All). `?project=<workItem id>` opens that project's popup on load. `#timber-plywood` scrolls to the industry section. |
| **Linked from** | Navbar, footer, Services page ("See Our Work", "See projects", "See timber projects"), Packages page (Timber "See it in action" → `#timber-plywood`), 404 chips |
| **Leads to** | `/contact`, WhatsApp, project popups |

**Sections**
1. **Hero:** "Portfolio / Our work."
2. **Filter buttons:** **All (12)**, **Business Systems (4)**, **E-commerce & Web (4)**, **AI Solutions (4)**.
   - They're toggle buttons (`aria-pressed`). Clicking one updates `?category=` with `replace` and fades the matching cards in.
   - A screen-reader-only live region announces "Showing N projects in …".
3. **Project grid** (2 columns on desktop). Each card has a cover, a title (visually hidden when the placeholder cover already shows it), a description, a status badge and **View Project** (opens the popup).
   - The LogMaster card also has **Request a demo**, which opens WhatsApp.
4. **Industry focus** (`#timber-plywood`): "Digital solutions for the timber & plywood industry."
   - 4 clickable tiles, each of which opens the related project's popup.
   - **Request a LogMaster demo** (WhatsApp) and **Talk to us** → `/contact`.
5. **CTA:** "Got a project in mind?" **Start a Project** → `/contact`.

**Project popup** (`components/ProjectModal.jsx`)
- Content: the cover (full-height screenshot or placeholder), category, title, description and status badge. "Tech Stack" chips appear only if `tech` is filled, and a "Visit Live Site ↗" button only if `link` is set. The project's `cta` (WhatsApp) appears if it has one.
- Closes with the ✕ button, **Escape** or a backdrop click. When a `?project=` popup closes, that parameter is removed from the URL.
- Accessibility: `role="dialog"`, `aria-modal`, Tab focus is trapped inside, and focus returns to the element that opened it.

**States:** an invalid `?project=` id just shows no popup. There's no empty-grid state, because every category has projects.

---

### 4.4 About: `/about`
| | |
|---|---|
| **File** | `pages/AboutPage.jsx`, using `FadeUp`, `ValueCard`, `Process` |
| **Purpose** | Team and values |
| **Linked from** | Navbar, footer, 404 chips |
| **Leads to** | `/contact` |

**Sections**
1. **Hero:** "About Ciigus / A versatile team. Ready for anything." plus 5 role chips.
2. **Values grid:** the same 4 `ValueCard`s as the Home About section.
3. **Process:** the same `Process` component as on Home (the 8-step road).
4. **CTA:** "Ready to work with us?" **Start a Project** → `/contact`.

No forms, data or states. All of the copy except roles and values is hard-coded in the JSX.

---

### 4.5 Packages: `/packages`
| | |
|---|---|
| **File** | `pages/PackagesPage.jsx`, using `FadeUp`, `PackageIcon`, `BrandIcon`, `WorkCover`, `ProjectModal` |
| **Purpose** | Ready-made software bundles per industry, plus a custom picker. Pricing is quote-only. |
| **URL state** | `?industry=pharmacy \| restaurant \| construction \| retail \| timber-plywood` selects the tab (unknown or missing → Pharmacy). Changing tabs updates it with `replace`. |
| **Linked from** | Navbar, footer, 404 chips. Nothing in the code links to a specific `?industry=`. |
| **Leads to** | WhatsApp (pre-filled quotes), `/contact`, `/work#timber-plywood`, project popups |

**Sections**
1. **Hero:** "Ready-made solutions for your industry."
2. **Industry tabs:** an ARIA `tablist` with 5 tabs and a dark highlight that slides between them (GSAP; instant under reduced motion; repositions on resize).
   - On phones they sit in a 3 + 2 grid with short names; on desktop, in a single row with full names.
   - Keyboard: ← → wrap around, plus Home and End.
3. **Package panel** (`role="tabpanel"`, dark)
   - Left side: the industry icon, "{Name} package", a pitch, and **Request a Quote**, which opens WhatsApp with "Hi Ciigus Software, I'd like a quote for the {Name} package."
   - Below that, a showcase of the linked project's cover with **See it in action**. For Timber it links to `/work#timber-plywood`; for the others it opens the popup in place.
   - Pharmacy has no project, so it shows a "See it before you decide" note instead.
   - Right side: "What's included" with "N systems included", listed as a chain of cards with connectors that animate on tab change.

   | Package | Systems | Showcase project |
   |---|---|---|
   | Pharmacy / Dispensary | Patient Queue, Inventory | — |
   | Restaurant | POS, Inventory, Payroll, Full ERP, Portfolio Website with Menu + SEO | Ella restaurant |
   | Construction Company | ERP, Portfolio Website + SEO, Document Management System | Construction ERP |
   | Retail Shop | E-commerce + SEO, Inventory, Payroll | Printer Supplies store |
   | Plywood & Timber Company | Payroll, Portfolio Website + SEO, LogMaster | Plywood website → links to `/work#timber-plywood` |

4. **Build your own package**: all 9 `packageSystems` as toggle buttons (`aria-pressed`, with a +/✓ indicator).
   - A live "N systems selected" counter, and **Clear selection** (uses `aria-disabled` when nothing is selected, so it keeps focus).
   - **Get a quote on WhatsApp** opens WhatsApp with a bulleted list of the chosen systems, or a generic message if none are chosen.
   - The selection lives only in React state: it isn't saved and isn't in the URL.
5. **How it works:** 5 steps (Free consultation → Demo → Setup → Training → Ongoing support).
6. **FAQ:** 6 static question-and-answer cards. They aren't a collapsible accordion.
7. **Final CTA:** **Chat on WhatsApp** and **Contact Us** → `/contact`.

**Data:** none loaded or sent. Every action is a `wa.me` link.

---

### 4.6 Contact: `/contact`
| | |
|---|---|
| **File** | `pages/ContactPage.jsx`, using `useEnquiryForm`, `FadeUp`, `BrandIcon`, `FieldError`, `EnquiryActions` |
| **Purpose** | The main enquiry form and contact details |
| **URL state** | `?service=<exact service title or "Other">` pre-selects the service dropdown (other values are ignored). `?package=<text>` pre-fills the message with "Hi, I'm interested in the {package}. ". **Nothing in the current code links with `?package=`** (see §9). |
| **Linked from** | The most-linked page: Navbar link and "Start a Project" button (desktop and mobile), footer, Home Hero, Services page (hero, cards via `?service=`, final CTA), Work page (twice), About CTA, Packages final CTA, 404 "Contact Us" |
| **Leads to** | mailto, WhatsApp, social profiles |

**Sections**
1. **Dark hero:** "Contact Us / Have a project in mind? We'd love to hear from you." Styled with inline `style` objects.
2. **Get In Touch:** a mailto link for the email address, a WhatsApp link, location, "We typically respond within 24 hours", and social icons.
3. **Form**

   | Field | Input | Required |
   |---|---|---|
   | Name | text | ✔ |
   | Email Address | email | ✔ (+ regex) |
   | Phone Number | tel | optional, not validated |
   | Service you're interested in | `<select>`: 8 service titles + "Other" (`contactServices`) | optional |
   | Tell us about your project | textarea | ✔ |
   | `botcheck` | hidden honeypot checkbox | — |

   Actions and states are the same as on the Home form (**Send Message** / **Send via WhatsApp**). Submissions are tagged `form: "Contact page"`.
4. **Office hours:** Mon–Fri 9:00–18:00 (Sri Lanka time), Sat 10:00–14:00, Sun closed (`officeHours`).

---

### 4.7 Privacy Policy `/privacy` and Terms of Service `/terms`
| | |
|---|---|
| **Files** | `pages/LegalPage.jsx` with `doc={privacyPolicy}` or `doc={termsOfService}`, from `content.js`. A `key` prop forces a remount between the two. |
| **Purpose** | Legal text |
| **Linked from** | Footer legal links on every page; Terms §7 links to Privacy |
| **Leads to** | `/privacy`, mailto |

What the user sees:
- The label, title and "Last updated: 1 October 2026".
- An amber **"Template notice"** box saying the text isn't legal advice and should be professionally reviewed.
- The intro, then numbered sections (Privacy has 8, Terms has 10), which can contain paragraphs, bullet lists, links and a contact `<address>`.

The Privacy Policy states:
- form data goes to Web3Forms and then a Gmail inbox
- there's no analytics or advertising cookies
- third-party resources are loaded from Google Fonts and jsDelivr
- it mentions Sri Lanka's PDPA No. 9 of 2022

---

### 4.8 Not found: `*`
| | |
|---|---|
| **File** | `pages/NotFoundPage.jsx` |
| **What the user sees** | A large gradient "404", "This page took a wrong turn.", chips for every `navItems` route, **Back to Home** → `/` and **Contact Us** → `/contact` |
| **Meta** | `notFoundMeta` title + `robots: noindex` (from `metaFor()`) |
| **Note** | Vercel's catch-all rewrite serves `index.html` with **HTTP 200** for unknown URLs, so this is a "soft 404" **(inferred from `vercel.json`)**. The `noindex` tag reduces the SEO impact. |

---

## 5. Backend / API

There's **no backend in this repository**: no server code, API routes, serverless functions, middleware, background jobs, cron tasks or webhooks. The browser makes one network call of its own (form submission). Everything else is static files or outbound links.

### Outbound HTTP calls made by the app
| Method | URL | Purpose | Auth | Request body (JSON) | Response used |
|---|---|---|---|---|---|
| `POST` | `https://api.web3forms.com/submit` | Deliver an enquiry by email | `access_key` field = `VITE_WEB3FORMS_KEY` (public by design) | `name`, `email`, `message`, optional `phone` and `service` (empty fields are dropped), `form` ("Home page" / "Contact page"), `access_key`, `subject` ("New enquiry from Ciigus website"), `from_name` ("Ciigus Website"), `replyto` (= email), and `botcheck` only when the honeypot is ticked | `{ success: boolean, message?: string }`. A non-2xx response or `success: false` throws, which shows the error state. There's a 15 s timeout via `AbortSignal.timeout`. |

Source: `src/lib/contact.js` `sendEnquiry()`, called from `src/hooks/useEnquiryForm.js`.

### Outbound links (navigation, not API calls)
| Link | Built by | Used in |
|---|---|---|
| `https://wa.me/<number>?text=<encoded>` | `whatsappUrl(text)` | Floating button, both forms, Packages (quote, custom package, final CTA), Services/Work (LogMaster demo), project CTAs, Contact page, footer |
| `mailto:<address>` | inline | Home contact section, Contact page, footer, legal pages |
| Social profile URLs | `socialLinks` | Footer, Contact page |

### Static files generated at build time (`ciigus-seo` plugin, `vite.config.js`)
| Output | Content |
|---|---|
| `dist/index.html` | `<head>` SEO block for `/` (`transformIndexHtml`) |
| `dist/services.html`, `work.html`, `about.html`, `packages.html`, `contact.html`, `privacy.html`, `terms.html` | Copies of `index.html` with each route's `<title>`, description, robots, OG, Twitter and canonical tags (`closeBundle`) |
| `dist/sitemap.xml` | All 8 `pageMeta` routes under `https://www.ciigus.com`, with `lastmod` set to the build date |
| `dist/robots.txt` | `Allow: /` + sitemap URL |

The dev server only gets the `/` meta block. The per-route files are build-only.

### Hosting config (`vercel.json`)
- `cleanUrls: true`: `/work` → `work.html` (and `.html` URLs redirect to clean ones; that's standard Vercel behaviour, **inferred**).
- Rewrite `/(.*)` → `/`: anything that isn't a real file is served by `index.html`, so the client router handles it.
- No headers, redirects, functions, cron or middleware are configured.

---

## 6. Data model

There's **no database**. The site's "data model" is the set of plain JS objects in `src/data/content.js`, linked by string ids. Components read them at import time.

### Main collections

**`services`** (8 items): the single source for service names (footer, contact dropdown, both services sections)
| Field | Type | Notes |
|---|---|---|
| `id` | string | Anchor id on `/services` (e.g. `erp-business-systems`) |
| `title`, `desc` | string | |
| `features` | string[] | Chips |
| `proof` | string? | "Built for: …" line |
| `workCategory` | string? | One of `workCategories`; drives "See projects" → `/work?category=` |
| `projectsLink` | string? | Overrides the link above (timber → `/work#timber-plywood`) |
| `image` | string | `/assets/Services/*.webp` |
| `featured`, `highlight` | bool? | Bento layout (2-column span) / gradient border |

**`workItems`** (12 items)
| Field | Type | Notes |
|---|---|---|
| `id` | string | Used by `?project=`, `industryFocus`, `industryPackages.projectId` |
| `title`, `desc` | string | |
| `category` | string | One of `workCategories`: "Business Systems", "E-commerce & Web", "AI Solutions" |
| `status` | string | Key of `workStatuses`: `completed`, `live`, `in-development` |
| `industry` | string? | Counted for "industries served" (payroll has none) |
| `tech` | string[] | **Empty for all 12 projects** |
| `link` | string | **Empty for all 12 projects** |
| `image` | string | Screenshot path, or `""` for a placeholder cover (5 projects) |
| `featured` | bool | Shown first in the Home carousel |
| `cta` | `{label, message}`? | Only LogMaster ("Request a demo") |

**Derived values:**
- `workStats`: `delivered` = 10, `aiBuilt` = 4, `industries` = 7, `inDevelopment` = 2.
- `stats`: the Hero counters.
- `workCategorySlugs`: category name ↔ URL slug.

**`packageSystems`** (9 entries, keyed by id): `queue`, `inventory`, `pos`, `payroll`, `erp`, `website`, `ecommerce`, `dms`, `logmaster`. Each entry is `{ name, icon }`, where `icon` is a `PackageIcon` key.

**`industryPackages`** (5 items)
| Field | Type | Notes |
|---|---|---|
| `id` | string | Tab id and `?industry=` value |
| `name`, `shortName`, `icon`, `pitch` | string | |
| `projectId` | string? | Key into `workItems` for the showcase |
| `workLink` | string? | Overrides the popup with a link (timber) |
| `systems` | `{ id, name?, benefit }[]` | `id` is a key of `packageSystems`; `name` optionally overrides its default name |

**`industryFocus.items`** (4): `{ projectId → workItems.id, title, desc }`, used on `/work#timber-plywood` and in the Services spotlight.

**`pageMeta`** (8 routes): `{ "<path>": { title, description } }`. Drives titles, the sitemap and prerendered HTML. `notFoundMeta` covers unknown paths.

**Other content objects:** `site`, `techStack` (25), `journeySteps` (8), `roles` (5), `values` (4), `navItems`, `contact`, `officeHours`, `socialLinks`, `enquiryForm` (labels, messages, validation text), `floatingWhatsApp`, `servicesSection`, `servicesPage`, `packagesPage`, `privacyPolicy`, `termsOfService`, footer link lists, `contactServices`, `notFound`, `heroDesc`, `footerAbout`.

**Enquiry (transient):** not stored by the site. It exists only as the Web3Forms POST body and the resulting email.

### ER diagram (content relationships)

```mermaid
erDiagram
    WORK_CATEGORY {
        string name PK "Business Systems | E-commerce & Web | AI Solutions"
        string slug "business-systems | ecommerce-web | ai-solutions"
    }
    WORK_STATUS {
        string key PK "completed | live | in-development"
        string label
    }
    SERVICE {
        string id PK
        string title
        string workCategory FK
        string projectsLink
        bool featured
        bool highlight
    }
    WORK_ITEM {
        string id PK
        string title
        string category FK
        string status FK
        string industry
        string image
        bool featured
    }
    INDUSTRY_FOCUS_ITEM {
        string projectId FK
        string title
    }
    INDUSTRY_PACKAGE {
        string id PK "also ?industry= value"
        string name
        string projectId FK
        string workLink
    }
    PACKAGE_SYSTEM_ENTRY {
        string packageId FK
        string systemId FK
        string nameOverride
        string benefit
    }
    PACKAGE_SYSTEM {
        string id PK
        string name
        string icon
    }
    PAGE_META {
        string path PK
        string title
        string description
    }
    ENQUIRY {
        string name
        string email
        string phone
        string service "a SERVICE title or Other"
        string message
        string form "Home page | Contact page"
    }

    WORK_CATEGORY ||--o{ WORK_ITEM : groups
    WORK_STATUS ||--o{ WORK_ITEM : describes
    WORK_CATEGORY |o--o{ SERVICE : "See projects filter"
    WORK_ITEM ||--o{ INDUSTRY_FOCUS_ITEM : "featured in"
    WORK_ITEM |o--o{ INDUSTRY_PACKAGE : showcases
    INDUSTRY_PACKAGE ||--|{ PACKAGE_SYSTEM_ENTRY : includes
    PACKAGE_SYSTEM ||--o{ PACKAGE_SYSTEM_ENTRY : "used by"
    SERVICE |o--o{ ENQUIRY : "selected in"
```

`PAGE_META` has no foreign keys. It's keyed by the route paths in `App.jsx`, and the two must be kept in sync by hand. `ENQUIRY` is sent to Web3Forms, never stored by the site.

---

## 7. Key flows

### 7.1 Sending an enquiry through a form
1. The visitor fills in the form: `components/Contact.jsx` (Home) or `pages/ContactPage.jsx`. Each input is spread from `field(name)` in `hooks/useEnquiryForm.js`, which supplies the id, value, onChange and ARIA attributes.
2. Each keystroke updates `values`, clears that field's error and resets a finished success/error status to idle.
3. Pressing **Send Message** runs `handleSubmit` (`useEnquiryForm.js`). It ignores the click if a send is already in progress, then calls `validateEnquiry(values, requiredFields)` (`lib/contact.js`).
4. **If the form is invalid:** errors render through `components/FieldError.jsx`, focus moves to the first invalid field, and the flow stops.
5. **If it's valid:** status becomes `sending`, and `components/EnquiryActions.jsx` disables the button and shows a spinner.
6. `sendEnquiry({...values, form: source})` (`lib/contact.js`):
   - reads `import.meta.env.VITE_WEB3FORMS_KEY` and throws if it's missing
   - drops empty fields
   - POSTs JSON to Web3Forms with a 15 s timeout
7. Web3Forms emails the enquiry to the configured inbox. Per the Privacy Policy, that's the company's Gmail. Which address the key routes to is set in the Web3Forms dashboard, not in this repo.
8. **Success:** the form is cleared (`blank` values) and a success message appears. **Failure:** an error message appears with a pre-filled WhatsApp fallback link, and the error is logged to the console in dev only.

### 7.2 Enquiring through WhatsApp instead
1. **Send via WhatsApp** (`EnquiryActions.jsx`) builds its text from the current name and message with `whatsappEnquiryText()`.
2. `whatsappUrl(text)` (`lib/contact.js`) returns `https://wa.me/<contact.whatsapp>?text=…`, which opens in a new tab.
3. Nothing is validated or recorded. The visitor sends the message from WhatsApp themselves.

### 7.3 From a service to a pre-filled enquiry
1. On `/services`, the visitor clicks **Ask about this** on a `ServiceCard` (`components/ServiceCard.jsx`). That goes to `/contact?service=<encoded title>`.
2. `ContactPage.jsx` reads `useSearchParams().get('service')`. If the value is one of `contactServices`, it becomes the initial value of the dropdown.
3. The visitor then follows flow 7.1. The selected service is included in the Web3Forms payload.

### 7.4 Choosing a package and requesting a quote
1. `/packages` (`pages/PackagesPage.jsx`) reads `?industry=` and picks the active tab, falling back to Pharmacy.
2. Clicking a tab, or using the arrow, Home and End keys, runs `selectTab`:
   - updates state and `?industry=`
   - `placeHighlight` moves the dark highlight with GSAP
   - the panel content re-animates, and `ScrollTrigger.refresh()` recalculates the reveals below it
3. **Request a Quote** opens WhatsApp with `packagesPage.quoteMessage(active.name)`.
4. **See it in action** opens `ProjectModal` in place. For Timber it navigates to `/work#timber-plywood`, where `ScrollToTop` scrolls to the section.
5. **Build your own:** `toggleSystem(id)` adds or removes ids in `selected`. The CTA link is rebuilt with `buildOwn.selectionMessage(names)`, and **Get a quote on WhatsApp** opens it.

### 7.5 Browsing the portfolio
1. `/work` (`pages/WorkPage.jsx`) maps `?category=` to a category name using the inverted `workCategorySlugs`, and opens the popup if `?project=` matches a `workItems` id.
2. A filter click runs `chooseFilter`: it sets state and `?category=` with `replace`, finishes the scroll-in intro animation so no card stays hidden, then fades in the visible cards.
3. **View Project** (`components/ProjectCardFooter.jsx`) sets `activeItem`, which renders `components/ProjectModal.jsx`. The modal focuses itself, traps Tab and listens for Escape.
4. Closing the modal clears `activeItem`, removes `?project=` from the URL and returns focus to the opener.

### 7.6 Page load and navigation (SEO path)
1. **Crawlers and first loads:** Vercel serves the prerendered `<route>.html`, with that route's `<title>` and meta baked in by `vite.config.js`, so link previews (WhatsApp, Facebook, LinkedIn) work without JS.
2. `src/main.jsx` mounts `App`. `App.jsx` plays the intro overlay, and `<Routes>` renders `RootLayout` with the matched page.
3. `RootLayout` calls `usePageMeta(pathname)`, which rewrites the same tags from `lib/seo.js`'s `metaTags()`. Client-side navigation therefore keeps titles and canonical URLs correct.
4. `ScrollToTop` scrolls to the top or to the hash target on each path or hash change.

### 7.7 Build and deploy
1. `npm run build` → `vite build`. React, Tailwind and the SEO plugin run, and `content.js` + `seo.js` are imported into Node.
2. `closeBundle` writes the per-route HTML files, `sitemap.xml` and `robots.txt` into `dist/`.
3. Vercel serves `dist/` using `vercel.json` (clean URLs + SPA rewrite). `VITE_WEB3FORMS_KEY` must be set in Vercel **before** this build, because Vite inlines it.

---

## 8. How to run it

### Prerequisites
- Node.js 18+ (README). Node 22 works for Vite 5 **(inferred; I didn't run it)**.
- npm.
- A Web3Forms access key, only if you want to test real form submissions.

### Commands
```bash
npm install
cp .env.example .env      # then set VITE_WEB3FORMS_KEY in .env
npm run dev               # Vite dev server → http://localhost:5173
npm run build             # production build → dist/ (+ per-route HTML, sitemap.xml, robots.txt)
npm run preview           # serve dist/ locally
```

- **Tests:** none exist. There's no `test` script, linter or formatter.
- **Dev server limitation:** `npm run dev` only injects the `/` meta block into the HTML. Per-route HTML is generated by `npm run build` only (the client still updates the tags after load).
- **Clean URLs locally:** `npm run preview` doesn't apply `vercel.json`, so deep links like `/services` probably get Vite preview's SPA fallback rather than `services.html` **(inferred)**.

### Environment variables (names only)
| Name | Needed for |
|---|---|
| `VITE_WEB3FORMS_KEY` | Form submissions. Without it the site runs normally, but every form submit shows the error state. |

### External services needed locally
- **Internet access** for Google Fonts, jsDelivr/Wikimedia logos and Web3Forms. The site works without them, minus fonts, most tech logos and form delivery.
- No database, Docker or other local services.

---

## 9. Observations

### Strengths
- **Content is well centralised.** Almost all copy, data and derived stats come from `content.js`, so adding a project or service updates the counters, filters, footer and dropdown automatically.
- **One source for SEO.** `lib/seo.js` is shared by the build plugin and the client hook, so prerendered and client-side meta can't drift apart.
- **Accessibility is clearly a priority in the newer code:**
  - ARIA tabs with keyboard support on Packages
  - focus trap and focus restore in the modal
  - `aria-invalid` / `aria-describedby` on form fields
  - live regions for filter results and selection counts
  - `inert` on hidden carousel cards and the closed mobile menu
  - reduced-motion handling on nearly every GSAP animation
- **Careful GSAP patterns:** context and matchMedia cleanup, StrictMode-safe guards, and comments explaining the non-obvious fixes (wrapper animation, highlight under reduced motion).
- **Small assets:** WebP images are 16–120 KB.

### Inconsistencies and outdated docs
- **`?package=` on `/contact` is now dead input.** `ContactPage.jsx` still reads it, but the redesigned Packages page sends quotes to WhatsApp, and nothing links with `?package=`. Either remove it or link to it.
- **Stale comment and docs about `?project=`.** `WorkPage.jsx:30` and `CLAUDE.md` say it's "linked from /packages", but Packages now opens `ProjectModal` in place. The parameter still works for shared links.
- **The process is described three different ways:** `journeySteps` (8 steps, Home and About), `servicesPage.process` (4 steps) and `packagesPage.process` (5 steps). Decide whether that's intentional.
- **Copy is still hard-coded in JSX**, against the `CLAUDE.md` rule:
  - Hero headline and CTAs
  - Home Work, About and Contact section headings
  - all of `ContactPage.jsx`'s visible text (including the typo "Tell us about your project **,** we'll…")
  - `AboutPage.jsx` and `WorkPage.jsx` headings and CTAs
  - `Process.jsx` text
  - the footer tagline and copyright line
  - "Eight ways we build…" in `servicesPage.grid.title`, which won't update if a service is added
- **Inline `style={{}}` and JS hover handlers** remain in `Hero`, `Navbar`, `Footer`, `TechMarquee` and `ContactPage`. The footer's `onMouseEnter`/`onMouseLeave` colour changes don't apply on keyboard focus.
- **Duplicated code:** `components/About.jsx` and `pages/AboutPage.jsx` both define `accentColors` and repeat the role chips and value grid markup and animation.
- `ContactPage.jsx` uses Tailwind's default `gray-*` / `red-*` palette instead of the theme tokens the rest of the site uses.

### Dead code and leftovers
| Item | Where |
|---|---|
| `markLogo` import never used; the `variant="full"` branch of `Logo` is never rendered | `components/Logo.jsx` |
| `contactNextSteps` export never used | `content.js` |
| `public/logo-full.png`, `public/logo-mark.png` not referenced anywhere | `public/` |
| Unused theme tokens `--animate-scroll`, `--animate-pulse-slow`, `--animate-pulse-fast`, `--animate-marquee-vertical`; unused `@keyframes marquee-scroll` | `src/index.css` |
| `.ticker-track` CSS lives in an inline `<style>` in `index.html` instead of `index.css` | `index.html` |
| Conflicting duplicate padding classes (`pb-6 … pb-24`, `md:pb-8 … md:pb-20`) | `components/Hero.jsx:140` |
| Empty `<span aria-hidden="true"></span>` inside both "Start a Project" buttons | `components/Navbar.jsx` |
| **`vite.config.js.timestamp-…mjs` is committed** (since `2baac17`) even though `.gitignore` excludes `*.timestamp-*.mjs`. It's an outdated copy of the config and exposes a developer's local path. Remove it with `git rm --cached`. | repo root |
| **Two lockfiles:** `bun.lockb` and `package-lock.json`. The docs use npm, so `bun.lockb` is probably stale **(inferred)**. | repo root |
| `PROJECT_REPORT.md` (Sep–Oct 2026) is partly outdated | repo root |

### Security
- **No secrets are committed.** `.env` is git-ignored, and `.env.example` holds only a placeholder.
- **The Web3Forms key is public by design** (it's inlined into the bundle), so anyone can submit to your inbox through Web3Forms. Spam protection is a honeypot checkbox only. Web3Forms offers domain restriction and captcha options; whether they're available depends on your plan **(not verified)**.
- **No input limits:** phone isn't validated, and there's no maximum length on any field. Web3Forms escapes email content on its side **(inferred)**, and the site never renders user input back as HTML.
- **No security headers** (CSP, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy`, `Permissions-Policy`) in `vercel.json`.
- No `dangerouslySetInnerHTML` anywhere. Every `target="_blank"` link has `rel="noopener noreferrer"`.
- **`npm audit`: 7 advisories (4 high, 3 moderate)**, all in build or dev-server tooling: `vite`, `esbuild`, `postcss`, `nanoid`, `source-map-js`, `browserslist`, `baseline-browser-mapping`. None of this code ships to visitors' browsers.
  - `npm audit fix` resolves the transitive ones.
  - `vite`/`esbuild` need a major upgrade (Vite ≥ 6.4.6).
  - The dev server is the main exposure, so don't run `vite --host` on an untrusted network.

### Outdated dependencies
- **Vite 5.4 → 8.4** and **@vitejs/plugin-react 4.7 → 6.3** are several majors behind. Upgrading also clears the audit findings. Vite 5 has likely stopped receiving fixes **(inferred)**.
- **React 18.3 → 19.3** (major). The code is compatible in principle. The `inert={'' | undefined}` workaround in `Navbar` and `Work` would become `inert={boolean}` under React 19.
- Patch updates are available for `react-router-dom` (7.18.7), `tailwindcss` and `@tailwindcss/vite` (4.3.5) and `gsap` (3.15.1).
- `@tailwindcss/vite` and `tailwindcss` are in `dependencies`, though they're build-only. That's harmless for a static site.

### Accessibility and UX
- **Low-contrast small text.** `text-accent2` (#00ba9c) on white works out to about **2.5:1** (my calculation, below the 4.5:1 WCAG AA minimum for body text). It's used for:
  - "Get In Touch" and "Office Hours" labels on `ContactPage`
  - "View Project" in `ProjectCardFooter`
  - "View project" on the Work page's industry tiles

  The rest of the site already switched to the darker `text-accent2-d` for this reason (commit `dde0b00`).
- **Animations that ignore reduced motion:**
  - the gradient text animation on the Hero and 404 (`animate-gradient-wave` without `motion-safe:`)
  - the tech ticker (the CSS in `index.html` has no reduced-motion rule)
  - the hero video, which autoplays regardless of motion preference
- **Mobile menu:** the button's `aria-label` stays "Open menu" when it's open. There's no `aria-controls`, and it doesn't close on Escape or an outside tap.
- **ProjectModal** doesn't lock body scroll behind it.
- **Tech marquee:** each logo's `alt` repeats the visible name, so screen readers read every item twice (and the duplicated loop isn't `aria-hidden`).
- **The intro overlay delays content by about 1.4 s on every full page load**, which likely hurts Largest Contentful Paint **(inferred)**.
- **The hero video is 4.2 MB** with `preload="auto"` on most connections.
- **Home Work carousel:** all 12 cards are stacked in the same spot, so `loading="lazy"` probably doesn't defer their screenshots once the section is in view **(inferred)**.

### SEO
- `<head>` meta is prerendered per route, but the **`<body>` is empty until JS runs**, and there's no `<noscript>` fallback. Google renders JS; some other crawlers won't see any content.
- There's no structured data (`Organization` / `LocalBusiness` JSON-LD), which would suit a local Sri Lankan business.
- Unknown URLs return **HTTP 200** (soft 404), mitigated by `noindex`.
- The sitemap's `lastmod` is the build date for every URL, even unchanged pages.

### Suggested next steps (by value for effort)
1. **Content:** fill in `tech` and `link` for projects, add the 5 missing screenshots (starting with the three featured ones), and get the legal templates reviewed so the "Template notice" can be removed.
2. **Quick fixes:**
   - `git rm --cached` the timestamp file
   - remove `bun.lockb` if unused
   - swap `text-accent2` → `text-accent2-d` on small text
   - add `motion-safe:` to the gradient animations and a reduced-motion rule for the ticker
   - remove or wire up `?package=`
   - fix the stale `WorkPage.jsx:30` comment and the `CLAUDE.md` line
3. **Dependencies:** run `npm audit fix`, then plan a Vite 5 → current upgrade (and optionally React 19).
4. **Hardening:** add security headers in `vercel.json` and turn on Web3Forms domain restriction or captcha if your plan allows.
5. **Maintainability:**
   - move the remaining hard-coded copy into `content.js`
   - merge the About section and page duplicates
   - add ESLint + Prettier and a minimal CI build check (`npm run build` on pull requests), so a broken `content.js` reference is caught before deploy
6. **SEO:** add Organization/LocalBusiness JSON-LD, and consider prerendering page bodies as well as heads.
