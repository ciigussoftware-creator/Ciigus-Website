/* ═══════════════════════════════════════════════
   CIIGUS — content.js
   All editable website content lives here.
   Change text, add services / work / values etc.
═══════════════════════════════════════════════ */

export const site = {
  name: "Ciigus Software",
  logo: "/logo-full.png",
  // Named so the intent is explicit; every other crawler is allowed by "*" too
  crawlers: ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"],
  url: "https://www.ciigus.com", // canonical production domain (ciigus.com redirects here)
  ogImage: "/og-image.jpg",
  ogImageAlt: "Ciigus Software — We build software that moves businesses forward.",
};

// Per-route <title> and meta description. Also drives the sitemap and the
// prerendered HTML files that link-preview crawlers read.
export const pageMeta = {
  "/": {
    title: "Ciigus Software | ERP, AI & Web Development in Sri Lanka",
    description: "Ciigus Software builds ERP & business systems, AI & computer vision, and websites & e-commerce for growing businesses in Sri Lanka and worldwide.",
  },
  "/services": {
    title: "Software Development Services | Ciigus Software",
    description: "ERP & business systems, AI & computer vision, websites & e-commerce, restaurant systems, SEO, mobile & desktop apps, and branding & marketing.",
  },
  "/work": {
    title: "Our Work & Projects | Ciigus Software",
    description: "Business systems, e-commerce websites and AI solutions by Ciigus Software, from a construction ERP and LogMaster to AI defect detection and tea clone ID.",
  },
  "/company": {
    title: "Company | Ciigus Software",
    description: "Ciigus Software is a Sri Lankan team of developers, QA engineers, business analysts, project managers and content creators building clean, scalable software.",
  },
  "/packages": {
    title: "Industry Software Packages | Ciigus Software",
    description: "Ready-made software packages for pharmacies, restaurants, construction companies, retail shops and timber & plywood businesses. Every package can be customised.",
  },
  "/contact": {
    title: "Contact Us | Ciigus Software",
    description: "Tell us about your project. Email ciigussoftware@gmail.com or WhatsApp +94 78 261 2328. We typically respond within 24 hours.",
  },
  "/privacy": {
    title: "Privacy Policy | Ciigus Software",
    description: "How Ciigus Software collects, uses and protects the information you send through the contact forms on this website.",
  },
  "/terms": {
    title: "Terms of Service | Ciigus Software",
    description: "The terms that apply to your use of the Ciigus Software website, including pricing information, intellectual property and liability.",
  },
};

export const notFoundMeta = {
  title: "Page Not Found | Ciigus Software",
  description: "The page you're looking for doesn't exist or has moved.",
};

// The home page logo strip: the key tools behind our services, not every tool we use.
export const techStack = [
  { name: 'React', logo: '/assets/tech/react.svg' },
  { name: 'Node.js', logo: '/assets/tech/nodejs.svg' },
  { name: 'Python', logo: '/assets/tech/python.svg' },
  { name: 'Spring Boot', logo: '/assets/tech/spring.svg' },
  { name: 'Flutter', logo: '/assets/tech/flutter.svg' },
  { name: 'PostgreSQL', logo: '/assets/tech/postgresql.svg' },
  { name: 'Docker', logo: '/assets/tech/docker.svg' },
  { name: 'AWS', logo: '/assets/tech/aws.svg' },
  { name: 'TensorFlow', logo: '/assets/tech/tensorflow.svg' },
  { name: 'OpenCV', logo: '/assets/tech/opencv.svg' },
];

export const heroDesc =
  "Custom ERP, AI inspection and e-commerce for growing businesses in Sri Lanka and worldwide. Designed, built and supported by one team.";

export const footerAbout =
  "A Sri Lanka-based software company building ERP & business systems, AI & computer vision, and websites & e-commerce for clients worldwide.";

// The single source for service names: the footer, contact form, Packages
// page and both services sections all read from this list.
// "See projects" links to /work?service=<id>, which lists the workItems tagged
// with this id in their `services`; projectsLink overrides it.
export const services = [
  {
    id: "erp-business-systems",
    title: "ERP & Business Systems",
    desc: "Replace spreadsheets and paperwork with one system for projects, stock, payroll and costs, with live dashboards and reports to run on. We've delivered ERP and inventory systems for construction and plywood businesses.",
    features: ["ERP", "Inventory", "Payroll & HR", "Dashboards & reports"],
    proof: "Construction ERP, Plywood Inventory System; in development: LogMaster, Payroll System",
    image: "/assets/Services/business-dashboard-analytics-software.webp",
    featured: true,
  },
  {
    id: "ai-computer-vision",
    title: "AI & Computer Vision",
    desc: "Cameras and AI that check what people check by hand: defects on a production line, certificates in a stack, products on a conveyor. Each model is trained on your own images, so it recognises your products, not a demo set.",
    features: ["Quality inspection", "Defect detection", "Document verification", "Image identification"],
    proof: "Plywood Defect Detection, Vaccine Verification, Tea Clone Identification, Cream Bottle Side Identification",
    image: "/assets/Services/ai-computer-vision-quality-inspection.webp",
    featured: true,
  },
  {
    id: "websites-ecommerce",
    title: "Websites & E-commerce",
    desc: "Business websites and online stores with product catalogues, carts, payments and order management you can run yourself.",
    features: ["Online stores", "Product catalogues", "Payments", "Order management"],
    proof: "Greenhouse store, Printer Supplies store, Plywood company website",
    image: "/assets/Services/websites-ecommerce-online-store.webp",
  },
  {
    id: "restaurant-hospitality",
    title: "Restaurant & Hospitality Systems",
    desc: "Restaurant websites, QR digital menus you can update anytime, and ordering systems that cut printing costs and keep prices current.",
    features: ["Restaurant websites", "QR digital menus", "Online ordering"],
    proof: "Wild Cafe website + QR menu (Ella), Seylanis restaurant website (Canada)",
    image: "/assets/Services/restaurant-digital-menu-ordering-system.webp",
  },
  {
    id: "seo-search-visibility",
    title: "SEO & Search Visibility",
    desc: "Technical audits, on-page SEO and site structure that lift your Google rankings for the searches your customers actually make.",
    features: ["On-page SEO", "Technical audits", "Google rankings"],
    proof: "Plywood company website + SEO",
    image: "/assets/Services/seo-search-visibility-service-sri-lanka.webp",
  },
  {
    id: "mobile-desktop-apps",
    title: "Mobile & Desktop Applications",
    desc: "Android and iOS apps for your customers and staff, and Windows or macOS software for teams that work on their own machines.",
    features: ["Android", "iOS", "Windows", "macOS"],
    proof: "Customers and staff on Android and iOS, and teams on Windows or macOS",
    image: "/assets/Services/ciigus-mobile-app-development-android-ios.webp",
  },
  {
    id: "branding-content-marketing",
    title: "Branding, Content & Marketing",
    desc: "Brand identities, graphic design, social media campaigns and AI-produced promo videos, so your launch looks as strong as the product behind it.",
    features: ["Brand identity", "Graphic design", "Social media", "AI video"],
    proof: "Wild Cafe, Ella",
    image: "/assets/Services/branding-content-marketing.webp",
  },
  {
    id: "timber-plywood",
    title: "Industry Solutions: Timber & Plywood",
    desc: "Software for every stage of a timber and plywood business: LogMaster for the log yard, inventory for the factory, AI defect detection on the line, and a website that brings in enquiries.",
    features: ["LogMaster", "Inventory", "Defect detection", "Website + SEO"],
    proof: "Plywood Inventory System, Plywood Defect Detection, Plywood company website; in development: LogMaster",
    projectsLink: "/work#timber-plywood",
    image: "/assets/Services/industry-management-system-software.webp",
    highlight: true,
  },
];

// One page per service at /services/<id>. Every line here restates facts from
// `services`, `workItems`, `industryPackages` or the Packages FAQ; nothing is
// new information. Each page has one search topic, used once in the answer,
// includesTitle, metaTitle and metaDescription.
// faqName: how questions refer to it mid-sentence.
// answer: the 2-3 sentence direct answer at the top (what it is, who it is
// for, where we work); it is also the Service description in the JSON-LD.
// included: one entry per `services` feature, in the same words: what it does
// and who it helps, with an optional link to a related page.
// faqs: service-specific questions; serviceFaqs() adds the projects question
// and the shared ones below. systems: packageSystems ids whose packages the page lists.
export const serviceDetails = {
  "erp-business-systems": {
    faqName: "ERP and business systems",
    answer: "Ciigus Software builds ERP software in Sri Lanka that replaces spreadsheets and paperwork with one system for projects, stock, payroll and costs, with live dashboards and reports. It is for growing businesses, and we have delivered ERP and inventory systems for construction and plywood companies. We are based in Colombo and work with businesses in Sri Lanka and worldwide.",
    includesTitle: "What does our ERP software include?",
    included: {
      "ERP": { text: "Projects, materials, labour and costs in one system instead of separate spreadsheets. It helps companies such as construction firms manage every site in one place.", link: { to: "/work?project=construction-erp", label: "See the Construction ERP System" } },
      "Inventory": { text: "Tracks raw materials, production stock and sales, so you can see what is running low and reorder in time. It helps manufacturers, shops and pharmacies that hold stock.", link: { to: "/work?project=plywood-inventory", label: "See the Plywood Inventory System" } },
      "Payroll & HR": { text: "Keeps staff and monthly salaries in the same system, with EPF/ETF and APIT worked out for you. Our Payroll System for Sri Lankan businesses is still in development.", link: { to: "/platforms/payroll", label: "About the Payroll System" } },
      "Dashboards & reports": { text: "Live dashboards and reports show your projects, stock and costs as they stand. They help owners and managers run the business on current figures." },
    },
    faqs: [],
    metaTitle: "ERP Software in Sri Lanka | Ciigus Software",
    metaDescription: "ERP software in Sri Lanka for projects, stock, payroll and costs in one system, with live dashboards. Delivered for construction and plywood companies.",
    systems: ["erp", "inventory", "payroll", "dms"],
  },
  "ai-computer-vision": {
    faqName: "AI and computer vision systems",
    answer: "Ciigus Software builds computer vision and AI inspection systems in Sri Lanka that check what people check by hand: defects on a production line, certificates in a stack, products on a conveyor. Each model is trained on your own images, and we have built them for plywood, healthcare, tea and production-line work. We are based in Colombo and work with businesses in Sri Lanka and worldwide.",
    includesTitle: "What does our computer vision and AI inspection include?",
    included: {
      "Quality inspection": { text: "A camera and a model trained on your own images check items the way a person would by hand. It helps manufacturers cut manual checking on the line." },
      "Defect detection": { text: "Finds surface defects such as cracks, knots and holes, as our system for plywood sheets does. It supports quality control in factories.", link: { to: "/services/timber-plywood", label: "Software for timber and plywood" } },
      "Document verification": { text: "Checks documents automatically, like the vaccine certificates our verification system checks. It helps teams that check many documents reduce manual work and errors.", link: { to: "/work?project=ai-vaccine-verification", label: "See the AI Vaccine Verification System" } },
      "Image identification": { text: "Recognises what an image shows, such as a tea clone variety from a leaf, or which side of a cream bottle faces the camera. It helps growers and production lines sort, label and pack correctly.", link: { to: "/work?project=tea-clone-identification", label: "See the AI Tea Clone Identification System" } },
    },
    faqs: [
      { q: "Does the AI recognise my own products?", a: "Yes. Each model is trained on your own images, so it recognises your products, not a demo set." },
    ],
    metaTitle: "Computer Vision & AI Inspection, Sri Lanka | Ciigus Software",
    metaDescription: "Computer vision and AI inspection in Sri Lanka, trained on your own images: defect detection, document verification and image identification.",
    systems: [],
  },
  "websites-ecommerce": {
    faqName: "websites and online stores",
    answer: "Ciigus Software offers website and e-commerce development in Sri Lanka: business websites and online stores with product catalogues, carts, payments and order management you can run yourself. They are for businesses that want to sell or get enquiries online, and we have built stores for a greenhouse business and a printer supplies shop. We are based in Colombo and work with businesses in Sri Lanka and worldwide.",
    includesTitle: "What does our website and e-commerce development include?",
    included: {
      "Online stores": { text: "A shop on your own website where customers browse, add to a cart and order. It helps businesses that want to sell online, like the greenhouse business and printer supplies shop we built stores for.", link: { to: "/work?project=greenhouse-ecommerce", label: "See the Greenhouse E-commerce Website" } },
      "Product catalogues": { text: "Your products in categories, with search, so shoppers find what they want. It helps shops with many products, such as a printer and printing supplies store.", link: { to: "/work?project=printer-supplies-ecommerce", label: "See the Printer Supplies E-commerce Website" } },
      "Payments": { text: "Customers pay as part of the checkout on your website. It helps you take paid orders online." },
      "Order management": { text: "You see and handle orders yourself, without waiting for a developer. It helps owners who run the store day to day." },
    },
    faqs: [
      { q: "Can I run the online store myself?", a: "Yes. The stores we build come with product catalogues, carts, payments and order management you can run yourself." },
    ],
    metaTitle: "Website & E-commerce Development in Sri Lanka | Ciigus Software",
    metaDescription: "Website and e-commerce development in Sri Lanka: business websites and online stores with catalogues, carts, payments and orders you manage yourself.",
    systems: ["website", "ecommerce"],
  },
  "restaurant-hospitality": {
    faqName: "restaurant systems",
    answer: "Ciigus Software builds restaurant websites and QR menus you can update anytime, plus online ordering systems, so restaurants cut printing costs and keep prices current. We delivered the website and QR digital menu for Wild Cafe in Ella, and built the website for Seylanis in Mississauga, Canada. We are based in Colombo and work with businesses in Sri Lanka and worldwide.",
    includesTitle: "What do our restaurant websites and QR menus include?",
    included: {
      "Restaurant websites": { text: "Shows your menu online and helps new customers find you on Google. It helps restaurants and cafes that want more people to find them.", link: { to: "/work?project=seylanis", label: "See the Seylanis website" } },
      "QR digital menus": { text: "Guests scan a QR code to open your menu, and you can change items and prices anytime without reprinting. It helps restaurants that want to cut printing costs and keep prices current.", link: { to: "/work?project=restaurant-ella", label: "See the Wild Cafe website and QR menu" } },
      "Online ordering": { text: "Customers can order online, or follow links to delivery services, as on the Seylanis website. It helps restaurants take orders beyond the counter." },
    },
    faqs: [
      { q: "Can I change the QR menu myself?", a: "Yes. A QR digital menu can be updated anytime, so prices stay current without reprinting." },
    ],
    metaTitle: "Restaurant Websites & QR Menus | Ciigus Software",
    metaDescription: "Restaurant websites and QR menus you can update anytime, plus online ordering. See our work for Wild Cafe in Ella and Seylanis in Mississauga, Canada.",
    systems: ["pos"],
  },
  "seo-search-visibility": {
    faqName: "SEO",
    answer: "Ciigus Software provides SEO services in Sri Lanka: technical audits, on-page SEO and site structure that lift your Google rankings for the searches your customers actually make. It is for businesses whose customers look for them on Google, and we have done it for a plywood company website. We are based in Colombo and work with businesses in Sri Lanka and worldwide.",
    includesTitle: "What do our SEO services include?",
    included: {
      "On-page SEO": { text: "Each page's title, description, headings and text are written around the searches your customers make. It helps your pages show up for what people actually type into Google." },
      "Technical audits": { text: "A check of how your website is built and how Google reads it, so problems that hold pages back can be fixed. It helps sites that get few visitors from search." },
      "Google rankings": { text: "Site structure and content aimed at moving your pages up Google for the searches that matter to you. The plywood company website we built has SEO to improve its rankings and bring in enquiries.", link: { to: "/work?project=plywood-website-seo", label: "See the Plywood Company Website + SEO" } },
    },
    faqs: [],
    metaTitle: "SEO Services in Sri Lanka | Ciigus Software",
    metaDescription: "SEO services in Sri Lanka: technical audits, on-page SEO and site structure that lift your Google rankings for the searches your customers make.",
    systems: ["website", "ecommerce"],
  },
  "mobile-desktop-apps": {
    faqName: "mobile and desktop apps",
    answer: "Ciigus Software offers mobile app development in Sri Lanka: Android and iOS apps for your customers and staff, plus Windows or macOS software for teams that work on their own machines. It is for businesses that need software their customers or staff use on a phone or a computer. We are based in Colombo and work with businesses in Sri Lanka and worldwide.",
    includesTitle: "What does our mobile app development include?",
    included: {
      "Android": { text: "Apps for Android phones, for your customers or for staff at work. It helps businesses whose customers or staff use Android." },
      "iOS": { text: "Apps for iPhone, for customers and staff who use Apple phones. It helps businesses that need to reach iPhone users." },
      "Windows": { text: "Desktop software for teams that work on Windows computers. It helps offices and counters that run on Windows." },
      "macOS": { text: "Desktop software for teams that work on Mac computers. It helps teams that use Macs every day." },
    },
    faqs: [
      { q: "Which platforms do you build for?", a: "Android and iOS for mobile apps, and Windows and macOS for desktop software." },
    ],
    metaTitle: "Mobile App Development in Sri Lanka | Ciigus Software",
    metaDescription: "Mobile app development in Sri Lanka: Android and iOS apps for customers and staff, plus Windows and macOS software for teams. By Ciigus Software.",
    systems: [],
  },
  "branding-content-marketing": {
    faqName: "branding and marketing",
    answer: "Ciigus Software creates branding and content for businesses in Sri Lanka and worldwide: brand identities, graphic design, social media campaigns and AI-produced promo videos, so your launch looks as strong as the product behind it. It is for businesses launching or refreshing a product, and we did the branding for Wild Cafe in Ella. We are based in Colombo.",
    includesTitle: "What do our branding and content services include?",
    included: {
      "Brand identity": { text: "One consistent look for your business, used everywhere it appears. It helps businesses launching or refreshing a product, like Wild Cafe in Ella, whose branding we did.", link: { to: "/work?project=restaurant-ella", label: "See the Wild Cafe project" } },
      "Graphic design": { text: "Designs for print and online, made in your brand's style. It helps businesses that need materials ready for a launch." },
      "Social media": { text: "Social media campaigns that show your product to the people you want to reach. It helps businesses that find customers on social media." },
      "AI video": { text: "Short promo videos produced with AI, for launches and social media. It helps businesses that want video without a full film shoot." },
    },
    faqs: [],
    metaTitle: "Branding & Content for Sri Lankan Businesses | Ciigus Software",
    metaDescription: "Branding and content for businesses in Sri Lanka: brand identity, graphic design, social media campaigns and AI-produced promo videos.",
    systems: [],
  },
  "timber-plywood": {
    faqName: "timber and plywood software",
    answer: "Ciigus Software builds software for timber and plywood businesses, for every stage: LogMaster for the log yard (in development), inventory for the factory, AI defect detection on the line, and a website that brings in enquiries. It is for timber and plywood companies in Sri Lanka, where we are based.",
    includesTitle: "What does our software for timber and plywood businesses include?",
    included: {
      "LogMaster": { text: "Digital log measurement, log tracking, supplier management and billing, to replace pen and paper in the log yard. It is still in development, and you can ask for a demo.", link: { to: "/platforms/logmaster", label: "About LogMaster" } },
      "Inventory": { text: "Raw materials, production stock and sales tracked in one place, as in the inventory system we built for a plywood manufacturer. It helps factories see their stock at any time.", link: { to: "/work?project=plywood-inventory", label: "See the Plywood Inventory System" } },
      "Defect detection": { text: "A computer vision system that inspects plywood sheets for cracks, knots and holes. It supports quality control on the production line.", link: { to: "/services/ai-computer-vision", label: "Computer vision and AI inspection" } },
      "Website + SEO": { text: "A company website built to rank on Google and bring in enquiries, like the one we built for a plywood manufacturer. It helps timber and plywood companies reach buyers.", link: { to: "/services/seo-search-visibility", label: "SEO services" } },
    },
    faqs: [
      { q: "Is LogMaster available now?", a: "LogMaster is in development. Request a demo and we'll show you where it is up to." },
    ],
    metaTitle: "Software for Timber & Plywood Businesses | Ciigus Software",
    metaDescription: "Software for timber and plywood businesses: LogMaster for the log yard (in development), inventory, AI defect detection and websites with SEO.",
    systems: ["logmaster"],
  },
};

export const serviceDetailPage = {
  breadcrumbLabel: "Breadcrumb",
  home: "Home",
  services: "Services",
  projectsLabel: "Projects",
  projectsTitle: "Which projects show this work?",
  allProjects: "See these projects on our Work page",
  packagesTitle: "Which packages include these systems?",
  packageLink: "See the package",
  faqTitle: "Frequently asked questions",
  otherTitle: "What else does Ciigus build?",
  askLabel: "Ask about this",
  whatsappLabel: "Chat on WhatsApp",
  whatsappMessage: (title) => `Hi Ciigus Software, I'd like to talk about ${title}.`,
  ctaTitle: "Tell us how your business works today",
  ctaDesc: "We'll show you what this could look like for you.",
};

export const servicesSection = {
  label: "What We Do",
  titleLines: ["Everything your business", "needs, built right."],
  desc: "ERP and business systems, AI and computer vision, websites and online stores, plus the apps, SEO and branding around them.",
  viewAll: "View all services",
  learnMore: "Learn more",
  pause: "Pause scrolling",
  play: "Resume scrolling",
};
// icon: a key of Icon's shapes
export const journeySteps = [
  { id: 1, icon: "idea", title: "Client Idea", desc: "You bring the vision." },
  { id: 2, icon: "search", title: "Discovery & Requirements", desc: "We learn your goals and map out exactly what to build." },
  { id: 3, icon: "map", title: "Planning", desc: "Roadmap, architecture, and sprint plan defined." },
  { id: 4, icon: "design", title: "Design", desc: "Wireframes and UI mockups approved by you." },
  { id: 5, icon: "code", title: "Development", desc: "Frontend, backend, and APIs built by our team." },
  { id: 6, icon: "test", title: "Testing & QA", desc: "Every feature tested before it ships." },
  { id: 7, icon: "rocket", title: "Deployment", desc: "Released to production and checked live." },
  { id: 8, icon: "support", title: "Maintenance & Support", desc: "We stay with you after launch." },
];

export const journeySection = {
  label: "The Journey",
  titleLines: ["From idea", "to product."],
  desc: "Every project at Ciigus follows the same path, from the first conversation to a live, supported product.",
};

export const workCategories = ["Business Systems", "E-commerce & Web", "AI Solutions"];

export const workStatuses = {
  completed: "Completed",
  live: "Live",
  "in-development": "In Development",
};

// Each project: category is one of workCategories, status a key of workStatuses.
// tech: list of technologies (the popup's Tech Stack section appears once filled).
// link: live URL (optional; adds a "Visit website" button to the popup, opening
// in a new tab). image: screenshot path that replaces the designed cover, e.g.
// "/assets/work/logmaster-01-dashboard.webp" (optimized WebP, about 1600px wide;
// PNG originals stay out of git).
// thumb: the same screenshot 800px wide, used on cards (optional).
// imageAlt: the screenshot's alt text (optional; defaults to "Screenshot of <title>").
// services: ids from `services` this project is proof for (drives /work?service=).
// industry: used for the "industries served" count (delivered projects only).
// featured: shown first in the home page Recent Work carousel.
// No client names, except clients also listed in `partners`.
export const workItems = [
  {
    id: "construction-erp",
    services: ["erp-business-systems"],
    industry: "Construction",
    title: "Construction ERP System",
    category: "Business Systems",
    status: "completed",
    desc: "An ERP system for managing construction sites: projects, materials, labour, costs and reporting in one place.",
    tech: [],
    link: "",
    image: "/assets/work/construction-erp-01-dashboard.webp",
    thumb: "/assets/work/construction-erp-01-dashboard-800w.webp",
    featured: false,
  },
  {
    id: "plywood-inventory",
    services: ["erp-business-systems", "timber-plywood"],
    industry: "Timber & Plywood",
    title: "Plywood Inventory Management System",
    category: "Business Systems",
    status: "completed",
    desc: "Inventory system for a plywood manufacturer to track raw materials, production stock and sales.",
    tech: [],
    link: "",
    image: "",
    featured: false,
  },
  {
    id: "logmaster",
    services: ["erp-business-systems", "timber-plywood"],
    industry: "Timber & Plywood",
    title: "LogMaster — Timber Industry Platform",
    category: "Business Systems",
    status: "in-development",
    desc: "A digital management system for Sri Lankan timber and plywood businesses — replacing pen-and-paper with smart workflows for log tracking, supplier management, and billing.",
    tech: [],
    link: "",
    image: "",
    featured: true,
    cta: { label: "Request a demo", message: "Hi, I'm interested in a LogMaster demo." },
  },
  {
    id: "payroll",
    services: ["erp-business-systems"],
    title: "Payroll Management System",
    category: "Business Systems",
    status: "in-development",
    desc: "A payroll platform for Sri Lankan businesses that automates salary, EPF/ETF and APIT calculations.",
    tech: [],
    link: "",
    image: "",
    featured: false,
  },
  {
    id: "greenhouse-ecommerce",
    services: ["websites-ecommerce"],
    industry: "Agriculture",
    title: "Greenhouse E-commerce Website",
    category: "E-commerce & Web",
    status: "completed",
    desc: "An online store for a greenhouse business, with product catalogue, cart and order management.",
    tech: [],
    link: "",
    image: "/assets/work/greenhouse-store-01-home.webp",
    thumb: "/assets/work/greenhouse-store-01-home-800w.webp",
    featured: false,
  },
  {
    id: "printer-supplies-ecommerce",
    services: ["websites-ecommerce"],
    industry: "Retail",
    title: "Printer Supplies E-commerce Website",
    category: "E-commerce & Web",
    status: "completed",
    desc: "An online shop for a printer and printing supplies store, with product categories, search and ordering.",
    tech: [],
    link: "",
    image: "/assets/work/printer-store-01-home.webp",
    thumb: "/assets/work/printer-store-01-home-800w.webp",
    featured: false,
  },
  {
    id: "plywood-website-seo",
    services: ["websites-ecommerce", "seo-search-visibility", "timber-plywood"],
    industry: "Timber & Plywood",
    title: "Plywood Company Website + SEO",
    category: "E-commerce & Web",
    status: "completed",
    desc: "A company website for a plywood manufacturer, with search engine optimisation to improve Google rankings and bring in enquiries.",
    tech: [],
    link: "",
    image: "/assets/work/plywood-website-01-home.webp",
    thumb: "/assets/work/plywood-website-01-home-800w.webp",
    featured: false,
  },
  {
    id: "restaurant-ella",
    services: ["restaurant-hospitality", "branding-content-marketing"],
    industry: "Hospitality",
    title: "Wild Cafe, Ella: Restaurant Website + QR Digital Menu",
    category: "E-commerce & Web",
    status: "live",
    desc: "A restaurant website with branding and a QR-based digital menu that replaces printed menus and can be updated anytime.",
    tech: [],
    link: "https://wildcafesl.com/",
    image: "/assets/work/wild-cafe-01-home.webp",
    thumb: "/assets/work/wild-cafe-01-home-800w.webp",
    imageAlt: "Screenshot of the Wild Cafe home page",
    featured: false,
  },
  {
    id: "seylanis",
    services: ["restaurant-hospitality"],
    industry: "Hospitality",
    title: "Seylanis: Restaurant Website, Canada",
    category: "E-commerce & Web",
    status: "live",
    desc: "A website for a Sri Lankan restaurant in Mississauga, Canada, with an online menu, catering requests and links to order for delivery.",
    tech: [],
    link: "https://seylanis.ca/",
    image: "/assets/work/seylanis-01-home.webp",
    thumb: "/assets/work/seylanis-01-home-800w.webp",
    imageAlt: "Screenshot of the Seylanis home page",
    featured: false,
  },
  {
    id: "ai-vaccine-verification",
    services: ["ai-computer-vision"],
    industry: "Healthcare",
    title: "AI Vaccine Verification System",
    category: "AI Solutions",
    status: "completed",
    desc: "An AI-based system that verifies vaccine certificates automatically, reducing manual checking and errors.",
    tech: [],
    link: "",
    image: "/assets/work/vaccine-verification-01-result.webp",
    thumb: "/assets/work/vaccine-verification-01-result-800w.webp",
    featured: true,
  },
  {
    id: "plywood-defect-detection",
    services: ["ai-computer-vision", "timber-plywood"],
    industry: "Timber & Plywood",
    title: "AI Plywood Sheet Defect Detection",
    category: "AI Solutions",
    status: "completed",
    desc: "A computer vision system that inspects plywood sheets and detects surface defects such as cracks, knots and holes, helping quality control.",
    tech: [],
    link: "",
    image: "",
    featured: true,
  },
  {
    id: "cream-bottle-side-identification",
    services: ["ai-computer-vision"],
    industry: "Manufacturing",
    title: "Cream Bottle Side Identification System",
    category: "AI Solutions",
    status: "completed",
    desc: "A computer vision system that identifies which side of a cream bottle is facing the camera on a production line, for correct labelling and packaging.",
    tech: [],
    link: "",
    image: "/assets/work/cream-bottle-01-detection.webp",
    thumb: "/assets/work/cream-bottle-01-detection-800w.webp",
    featured: false,
  },
  {
    id: "tea-clone-identification",
    services: ["ai-computer-vision"],
    industry: "Agriculture",
    title: "AI Tea Clone Identification System",
    category: "AI Solutions",
    status: "completed",
    desc: "An AI system that identifies tea plant clone varieties from leaf images, supporting Sri Lanka's tea industry.",
    tech: [],
    link: "",
    image: "",
    featured: true,
  },
];

export const isDelivered = (project) => project.status === "completed" || project.status === "live";
const deliveredProjects = workItems.filter(isDelivered);

export const workStats = {
  delivered: deliveredProjects.length,
  aiBuilt: deliveredProjects.filter((p) => p.category === "AI Solutions").length,
  // Only industries with a Completed or Live project count as served
  industries: new Set(deliveredProjects.map((p) => p.industry).filter(Boolean)).size,
  inDevelopment: workItems.length - deliveredProjects.length,
};

export const projectsForService = (serviceId) => workItems.filter((p) => p.services?.includes(serviceId));

// Our own platforms, one page each at /platforms/<id>. projectId: the workItems
// entry with its status and description. systemId: the packageSystems entry,
// so the page lists the packages that include it. features restate the
// project description and package benefits.
export const platforms = [
  {
    id: "logmaster",
    projectId: "logmaster",
    systemId: "logmaster",
    name: "LogMaster",
    faqName: "LogMaster",
    metaTitle: "LogMaster: Timber Log Tracking Software | Ciigus Software",
    metaDescription: "LogMaster is timber log tracking software in development for Sri Lankan timber and plywood businesses: log measurement, suppliers and billing.",
    answer: "LogMaster is timber log tracking software that Ciigus Software is building for Sri Lankan timber and plywood businesses. It replaces pen-and-paper with digital workflows for log measurement, log tracking, supplier management and billing. It is in development, and you can ask us for a demo.",
    featuresTitle: "What will LogMaster do for timber log tracking?",
    faqs: [
      { q: "Is LogMaster available now?", a: "LogMaster is in development. Request a demo and we'll show you where it is up to." },
      { q: "Who is LogMaster for?", a: "Timber and plywood businesses in Sri Lanka that track logs, suppliers and billing on paper today." },
    ],
    features: ["Log measurement records", "Log tracking", "Supplier management", "Billing"],
    // One entry per feature: what it will do and who it helps
    included: {
      "Log measurement records": { text: "Records log measurements digitally instead of on paper. It is for log yards that measure and write down logs by hand today." },
      "Log tracking": { text: "Keeps track of your logs in one system instead of notebooks. It helps timber businesses that track logs on paper today." },
      "Supplier management": { text: "Keeps your log suppliers and their records together in one place. It helps businesses that buy logs from many suppliers." },
      "Billing": { text: "Handles billing in the same system as your logs and suppliers. It helps you stop keeping separate paper bill books." },
    },
    enquiryLabel: "Request a demo",
    enquiryMessage: "Hi, I'm interested in a LogMaster demo.",
  },
  {
    id: "payroll",
    projectId: "payroll",
    systemId: "payroll",
    name: "Payroll System",
    faqName: "the Payroll System",
    metaTitle: "Payroll Software for Sri Lanka: EPF, ETF, APIT | Ciigus Software",
    metaDescription: "Payroll software for Sri Lanka, in development: monthly salary runs with EPF, ETF and APIT worked out for you. By Ciigus Software in Colombo.",
    answer: "The Payroll System is payroll software for Sri Lanka that Ciigus Software is building. It runs monthly salaries and works out EPF, ETF and APIT for you. It is in development; ask us where it is up to.",
    featuresTitle: "What will our payroll software for Sri Lanka do?",
    faqs: [
      { q: "Is the Payroll System available now?", a: "The Payroll System is in development. Ask us where it is up to." },
      { q: "Does it work out EPF/ETF and APIT?", a: "Yes. It is built to automate salary, EPF/ETF and APIT calculations for Sri Lankan businesses." },
    ],
    features: ["Monthly salary runs", "EPF/ETF calculations", "APIT calculations"],
    included: {
      "Monthly salary runs": { text: "Works out each month's salaries for your staff. It helps businesses that run payroll by hand or in spreadsheets today." },
      "EPF/ETF calculations": { text: "Works out EPF and ETF contributions for every employee, so you don't calculate them by hand. It helps any Sri Lankan employer with staff on EPF and ETF." },
      "APIT calculations": { text: "Works out APIT, the advance personal income tax deducted from salaries. It helps employers deduct the right amount each month." },
    },
    enquiryLabel: "Ask about Payroll",
    enquiryMessage: "Hi Ciigus Software, I'd like to know more about the Payroll System.",
  },
];

export const platformPage = {
  work: "Work",
  packagesTitle: (name) => `Where can I get ${name}?`,
  servicesTitle: "Which services is it part of?",
  modalLink: (name) => `About ${name}`,
  statusNote: "This platform is still in development. Ask us where it is up to.",
  workLink: (name) => `See ${name} on our Work page`,
  whatsappLabel: "Chat on WhatsApp",
};

export const stats = [
  { val: String(workStats.delivered), lbl: "Projects Delivered" },
  { val: String(workStats.inDevelopment), lbl: "In Development" },
  { val: String(workStats.industries), lbl: "Industries Served" },
];

export const workCategorySlugs = {
  "Business Systems": "business-systems",
  "E-commerce & Web": "ecommerce-web",
  "AI Solutions": "ai-solutions",
};

export const workFilterAll = "All";

export const industryFocus = {
  label: "Industry Focus",
  title: "Digital solutions for the timber & plywood industry",
  desc: "From the log yard to Google search, we build software for every stage of a timber and plywood business.",
  items: [
    { projectId: "logmaster", title: "LogMaster platform", desc: "Log tracking, supplier management and billing in one system." },
    { projectId: "plywood-inventory", title: "Inventory management", desc: "Raw materials, production stock and sales, tracked in one place." },
    { projectId: "plywood-defect-detection", title: "AI defect detection", desc: "Computer vision that spots cracks, knots and holes in plywood sheets." },
    { projectId: "plywood-website-seo", title: "Website + SEO", desc: "A company website built to rank on Google and bring in enquiries." },
  ],
  viewLabel: "View project",
  demoLabel: "Request a LogMaster demo",
  contactLabel: "Talk to us",
};

export const servicesPage = {
  hero: {
    label: "Services",
    title: "Software that runs",
    highlight: "real businesses.",
    desc: "ERP systems that replace the paperwork, AI that inspects and verifies, and online stores that sell. Designed, built and supported by one team in Sri Lanka.",
    primaryCta: { label: "Start a Project", to: "/contact" },
    secondaryCta: { label: "See Our Work", to: "/work" },
    indexLabel: "What we build",
  },
  grid: {
    label: "What we do",
    title: "Eight ways we build for your business",
    desc: "Each card shows the projects behind the service. Ask about any of them and we'll tell you how it would work for you.",
  },
  card: { builtFor: "Built for", seeProjects: "See projects", askAbout: "Ask about this", highlightLabel: "Industry focus" },
  workFilter: { label: "Showing projects for", clear: "Show all projects" },
  spotlight: {
    label: "Industry spotlight",
    title: industryFocus.title,
    desc: industryFocus.desc,
    demoLabel: industryFocus.demoLabel,
    projectsLabel: "See timber projects",
    projectsLink: "/work#timber-plywood",
  },
  process: {
    label: "How we work",
    title: "From first call to long-term support",
    steps: [
      { title: "Discover", desc: "We learn how your business runs today, map the workflows and agree a clear scope, timeline and quote." },
      { title: "Design", desc: "Wireframes and screen designs you can click through and approve before development starts." },
      { title: "Build", desc: "We develop in short sprints with regular demos, then test every feature before launch." },
      { title: "Support", desc: "We launch, train your team and stay on for fixes and improvements as you grow." },
    ],
  },
  why: {
    label: "Why Ciigus",
    title: "Proof, not promises",
    points: [
      { value: workStats.delivered, label: "Projects delivered", desc: "ERP systems, AI tools, websites and online stores." },
      { value: workStats.aiBuilt, label: "AI systems built", desc: "Computer vision for inspection, verification and identification." },
      { value: workStats.industries, label: "Industries served", desc: "Including construction, timber & plywood, tea, healthcare and hospitality." },
      { value: workStats.inDevelopment, label: "Platforms in development", desc: "LogMaster for the timber industry and a Sri Lankan payroll system." },
    ],
  },
  finalCta: {
    title: "Have a process that still runs on paper?",
    desc: "Tell us how it works today and we'll show you what it could look like.",
    primary: { label: "Start a Project", to: "/contact" },
    whatsapp: { label: "Chat on WhatsApp", message: "Hi Ciigus Software, I'd like to discuss a project." },
  },
};

export const roles = [
  "Developers",
  "QA Engineers",
  "Business Analysts",
  "Project Managers",
  "UI/UX Designers",
];

// icon: a key of Icon's shapes
export const values = [
  {
    icon: "layers",
    title: "Clean Architecture",
    desc: "We build systems designed to last — scalable, maintainable, and easy to extend as your business grows.",
  },
  {
    icon: "layout",
    title: "UI/UX Quality",
    desc: "Great software feels as good as it works. We invest in interfaces that users actually enjoy.",
  },
  {
    icon: "zap",
    title: "Agile Workflows",
    desc: "We ship iteratively, communicate clearly, and adapt fast — keeping clients in the loop every step of the way.",
  },
  {
    icon: "trending",
    title: "Long-Term Thinking",
    desc: "From commissioned projects today to SaaS platforms tomorrow — we build with the future in mind.",
  },
];

export const homeAbout = {
  label: "About Ciigus",
  titleLines: ["A versatile team.", "Ready for anything."],
  desc: `Ciigus brings together developers, QA engineers, business analysts, project managers and content creators. Together we've delivered ${workStats.delivered} projects across ${workStats.industries} industries.`,
};

export const homePartners = {
  label: "Our Partners",
  title: "Companies we work with.",
  desc: "The businesses and brands we build software with.",
  cta: { label: "Work with us", href: "#contact" },
};

// One line per partner, shown in this order. Logos live in public/assets/partners
// as WebP at twice their largest display size; width and height are the file's
// pixels. `wide: true` lets a thin, light logo use up to 72% of the tile width
// instead of 60%, so it holds its own on white (export its file that much larger).
export const partners = [
  { name: "DCH", logo: "/assets/partners/dch.webp", width: 129, height: 132 },
  { name: "Pearl Gro", logo: "/assets/partners/pearl-gro.webp", width: 240, height: 106 },
  { name: "Seylanis", logo: "/assets/partners/seylanis.webp", width: 284, height: 96, wide: true },
  { name: "Jayawansa Constructions", logo: "/assets/partners/jayawansa.webp", width: 146, height: 132 },
  { name: "Wayamba Ply Industries", logo: "/assets/partners/wayamba-ply.webp", width: 240, height: 88 },
  { name: "Wild Cafe", logo: "/assets/partners/wild-cafe.webp", width: 100, height: 132 },
  { name: "Pramotec International", logo: "/assets/partners/pramotec.webp", width: 233, height: 132 },
];

export const navItems = [
  { href: "/services", label: "Services" },
  { href: "/work", label: "Work" },
  { href: "/company", label: "Company" },
  { href: "/packages", label: "Packages" },
  { href: "/contact", label: "Contact" },
];

// Shown on a turning circle, clockwise from the top in this order (rows with
// JavaScript off). Any size from 3 to 14 fits.
// photo: a square 800x800 .webp with the face centred, since it is cropped to a circle.
// Without a photo, a teal circle shows the first letter of the name.
export const team = [
  { name: "Pramuditha", role: "Full-Stack Developer", photo: "/assets/team/pramuditha.webp", alt: "Pramuditha, Full-Stack Developer" },
  { name: "Sadesh", role: "QA Engineer & Business Analyst", photo: "/assets/team/sadesh.webp", alt: "Sadesh, QA Engineer & Business Analyst" },
  { name: "Chandupa", role: "Backend & DevOps Engineer", photo: "/assets/team/chandupa.webp", alt: "Chandupa, Backend & DevOps Engineer" },
  { name: "Ashen", role: "Frontend & Mobile Developer", photo: "/assets/team/ashen.webp", alt: "Ashen, Frontend & Mobile Developer" },
  { name: "Chavindu", role: "Full-Stack Developer & SEO Specialist", photo: "/assets/team/chavindu.webp", alt: "Chavindu, Full-Stack Developer & SEO Specialist" },
  { name: "Sachin", role: "Frontend Developer & SEO Specialist", photo: "/assets/team/sachin.webp", alt: "Sachin, Frontend Developer & SEO Specialist" },
  { name: "Paboda", role: "Project Manager", photo: "/assets/team/paboda.webp", alt: "Paboda, Project Manager" },
  { name: "Prathibha", role: "Project Manager", photo: "/assets/team/prathibha.webp", alt: "Prathibha, Project Manager" },
  { name: "Esitha", role: "Content Creator", photo: "/assets/team/esitha.webp", alt: "Esitha, Content Creator" },
];

// Company page (/company). Photos are optional: put the .webp in
// public/assets/company/ and add its path where the comment says.
export const companyPage = {
  banner: {
    title: "Company",
    desc: footerAbout,
  },
  about: {
    label: "About Us",
    title: "A versatile team. Ready for anything.",
    desc: homeAbout.desc,
  },
  // To show a photo beside the text, add image (a 1600x900 .webp) and imageAlt.
  story: {
    title: "Our Story",
    text: "Ciigus Software is a Colombo-based team of developers, QA engineers, business analysts, project managers, UI/UX designers and content creators. We've built ERP and inventory systems for construction and plywood businesses, AI that checks plywood sheets for defects and identifies tea clones, and websites and online stores for growing businesses. Now we're also building our own platforms: LogMaster for the timber industry and a payroll system for Sri Lankan businesses.",
    statsLabel: "Ciigus in numbers",
  },
  // value is a string: a number with an optional suffix ("8", "5+") counts up
  // when it scrolls into view. A year ("2024") is shown as it is.
  stats: [
    { value: "2024", label: "Year founded" },
    { value: String(team.length), label: "Team size" },
    { value: "4", label: "Countries served" },
    { value: "12", label: "Number of clients" },
  ],
  // image: a 1600x900 (16:9) .webp, shown whole above the text.
  missionVision: {
    label: "Mission & Vision",
    title: "What drives us",
    items: [
      {
        title: "Our Mission",
        text: "We replace paper and spreadsheets in Sri Lankan factories, sites and shops with software that pays for itself.",
        image: "/assets/company/company-mission.webp",
        imageAlt: "Paper records and spreadsheets turning into a digital dashboard",
      },
      {
        title: "Our Vision",
        text: "To be a trusted technology partner that empowers businesses to grow with confidence in a digital world.",
        image: "/assets/company/company-vision.webp",
        imageAlt: "A shop, construction site, factory and office building growing step by step",
      },
    ],
  },
  team: {
    label: "Behind the Code",
    title: "Our Team",
    desc: "The developers, QA engineers, business analysts, project managers and content creators behind every Ciigus project.",
    pause: "Pause",
    play: "Play",
  },
  culture: {
    label: "Our Culture",
    title: "Life at Ciigus",
    desc: "We work in small steps, talk openly and keep every client in the loop.",
    // 16:9 .webp photos, one line each: { src: "/assets/company/culture-1.webp", alt: "..." }.
    // The grid appears once there are 3, and shows up to 6.
    photos: [],
  },
  careers: {
    text: "We're growing. If you'd like to join Ciigus, send us your CV.",
    linkLabel: "Get in touch",
    to: "/contact",
  },
  cta: {
    title: "Ready to work with us?",
    desc: "Tell us about your project and let's figure out the path forward.",
    label: "Start a Project",
    to: "/contact",
  },
};

// Systems offered across the industry packages. A package can rename a system
// (e.g. "Full ERP System"); the Mix and match section lists these default names.
// icon: a key of PackageIcon's shapes.
export const packageSystems = {
  queue: { name: "Patient Queue Management System", icon: "queue" },
  inventory: { name: "Inventory Management System", icon: "inventory" },
  pos: { name: "POS System", icon: "pos" },
  payroll: { name: "Payroll System", icon: "payroll" },
  erp: { name: "ERP System", icon: "erp" },
  website: { name: "Portfolio Website + SEO", icon: "website" },
  ecommerce: { name: "E-commerce Website + SEO", icon: "ecommerce" },
  dms: { name: "Document Management System (DMS)", icon: "dms" },
  logmaster: { name: "LogMaster (Timber Measurement System)", icon: "logmaster" },
};

const payrollBenefit = "Run monthly salaries, with EPF/ETF and APIT worked out for you.";

// id: tab id and the /packages?industry= value. shortName: tab label on phones.
// projectId: optional workItems id whose screenshot is shown in the panel; its
// "See it in action" button opens that project's popup, or goes to workLink if set.
// systems[].id: a key of packageSystems; name overrides its default name.
export const industryPackages = [
  {
    id: "pharmacy",
    name: "Pharmacy / Dispensary",
    shortName: "Pharmacy",
    icon: "pharmacy",
    pitch: "Systems that help a pharmacy or dispensary serve patients in order and keep track of medicine stock.",
    systems: [
      { id: "queue", benefit: "Call patients in turn so your counter stays calm and organised." },
      { id: "inventory", benefit: "Track medicine stock so you can see what's running low and reorder in time." },
    ],
  },
  {
    id: "restaurant",
    name: "Restaurant",
    shortName: "Restaurant",
    icon: "restaurant",
    pitch: "Everything a restaurant needs day to day, from taking orders at the counter to paying staff and showing your menu online.",
    projectId: "restaurant-ella",
    systems: [
      { id: "pos", benefit: "Take orders and handle bills quickly at the counter." },
      { id: "inventory", benefit: "Keep track of ingredients and supplies so you don't run out mid-service." },
      { id: "payroll", benefit: payrollBenefit },
      { id: "erp", name: "Full ERP System", benefit: "Bring orders, stock and staff together in one system." },
      { id: "website", name: "Portfolio Website with Menu + SEO", benefit: "Show your menu online and help new customers find you on Google." },
    ],
  },
  {
    id: "construction",
    name: "Construction Company",
    shortName: "Construction",
    icon: "construction",
    pitch: "Software for construction companies that need their projects, documents and online presence in order.",
    projectId: "construction-erp",
    systems: [
      { id: "erp", benefit: "Manage projects, materials, labour and costs in one place." },
      { id: "website", benefit: "Show your completed projects and help clients find you on Google." },
      { id: "dms", benefit: "Keep drawings, contracts and site records organised and easy to find." },
    ],
  },
  {
    id: "retail",
    name: "Retail Shop",
    shortName: "Retail",
    icon: "retail",
    pitch: "Sell online, keep track of your stock and pay your staff, with systems built for a growing shop.",
    projectId: "printer-supplies-ecommerce",
    systems: [
      { id: "ecommerce", benefit: "Sell your products online and help shoppers find your store on Google." },
      { id: "inventory", benefit: "See what's selling and what needs reordering before it runs out." },
      { id: "payroll", benefit: payrollBenefit },
    ],
  },
  {
    id: "timber-plywood",
    name: "Plywood & Timber Company",
    shortName: "Timber",
    icon: "timber",
    pitch: "Built around how timber and plywood businesses work, from measuring logs to paying staff and bringing in enquiries online.",
    projectId: "plywood-website-seo",
    workLink: "/work#timber-plywood",
    systems: [
      { id: "payroll", benefit: payrollBenefit },
      { id: "website", benefit: "Present your products and help buyers find you on Google." },
      { id: "logmaster", benefit: "Record and track log measurements digitally instead of on paper." },
    ],
  },
];

export const packagesPage = {
  hero: {
    label: "Packages",
    title: "Ready-made solutions for your industry",
    sub: "Choose your industry to see what's included. Every package can be customised to fit your business.",
  },
  tabsLabel: "Choose your industry",
  includedLabel: "What's included",
  includedCount: (n) => `${n} ${n === 1 ? "system" : "systems"} included`,
  quoteLabel: "Request a Quote",
  formLabel: "Request via contact form",
  quoteMessage: (packageName) => `Hi Ciigus Software, I'd like a quote for the ${packageName} package.`,
  showcaseLabel: "From our work",
  seeLabel: "See it in action",
  noShowcase: {
    title: "See it before you decide",
    desc: "Every package starts with a free consultation and a demo of the systems.",
  },
  buildOwn: {
    label: "Build your own package",
    title: "Pick only the systems you need.",
    desc: "Choose systems from any package, in any combination, and we'll quote for exactly what you pick.",
    hint: "Tap a system to add or remove it.",
    selectedCount: (n) => (n === 0 ? "No systems selected yet" : `${n} ${n === 1 ? "system" : "systems"} selected`),
    clearLabel: "Clear selection",
    ctaLabel: "Get a quote on WhatsApp",
    formLabel: "Send via contact form",
    ctaMessage: "Hi Ciigus Software, I'd like to build a custom package of systems.",
    selectionMessage: (names) =>
      `Hi Ciigus Software, I'd like a quote for these systems:\n${names.map((name) => `- ${name}`).join("\n")}`,
  },
  process: {
    label: "How it works",
    title: "From first chat to ongoing support.",
    steps: [
      { title: "Free consultation", desc: "We talk through how your business runs and which systems you need." },
      { title: "Demo", desc: "We show you the systems working so you can see how they fit." },
      { title: "Setup", desc: "We set up and configure the systems for your business." },
      { title: "Training", desc: "We train you and your staff to use the systems day to day." },
      { title: "Ongoing support", desc: "We stay available for help, fixes and updates after you go live." },
    ],
  },
  faq: {
    label: "FAQ",
    title: "Common questions about our packages.",
    items: [
      {
        q: "Can I customise a package?",
        a: "Yes. Every package is a starting point, and we adjust the systems to match how your business works.",
      },
      {
        q: "Can I buy just one system?",
        a: "Yes. You can choose a single system from any package.",
      },
      {
        q: "Can I combine systems from different packages?",
        a: "Yes. Pick the systems you need from any package and we'll quote for that combination.",
      },
      {
        q: "How do I get a price?",
        a: "Every business is different, so we quote after a free consultation. Message us on WhatsApp or send an enquiry through the contact page.",
      },
      {
        q: "Do you provide training and support?",
        a: "Yes. We train your staff during setup and stay available for support after you go live.",
      },
      {
        q: "What if my industry isn't listed?",
        a: "We also build custom systems. Tell us what you need and we'll suggest the right approach.",
      },
    ],
  },
  finalCta: {
    title: "Need something different? We build custom systems too.",
    desc: "Tell us how your business works and we'll suggest the right system.",
    whatsapp: { label: "Chat on WhatsApp", message: "Hi Ciigus Software, I'd like to discuss a custom system." },
    contact: { label: "Contact Us", to: "/contact" },
  },
};

// Questions every service and platform page answers. Each answer restates the
// Packages FAQ, the "How we work" steps or the footer description.
export const sharedFaqs = {
  price: (name) => ({
    q: `How is pricing worked out for ${name}?`,
    a: "Every business is different, so we quote after a free consultation. Message us on WhatsApp or send an enquiry through the contact page.",
  }),
  process: {
    q: "How does a project with Ciigus work?",
    a: "We learn how your business runs today and agree a clear scope, timeline and quote. Then we design screens you can click through and approve, build in short sprints with regular demos, test every feature before launch, and stay on for fixes and improvements.",
  },
  support: {
    q: "Do you provide training and support?",
    a: "Yes. We train your staff during setup and stay available for support after you go live.",
  },
  location: {
    q: "Where is Ciigus Software based?",
    a: "We are based in Colombo, Sri Lanka, and build software for clients in Sri Lanka and worldwide.",
  },
};

const listTitles = (items) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

// The FAQs shown on a service page (and in its FAQPage structured data)
export function serviceFaqs(service) {
  const { faqName, faqs } = serviceDetails[service.id];
  const projects = projectsForService(service.id);
  const delivered = projects.filter(isDelivered).map((p) => p.title);
  const building = projects.filter((p) => !isDelivered(p)).map((p) => p.title);
  const built = [];
  if (delivered.length) built.push(`Delivered: ${listTitles(delivered)}.`);
  if (building.length) built.push(`In development: ${listTitles(building)}.`);
  return [
    ...faqs,
    ...(delivered.length ? [{ q: `Has Ciigus delivered ${faqName} before?`, a: `Yes. ${built.join(" ")}` }] : []),
    sharedFaqs.price(faqName),
    sharedFaqs.process,
    sharedFaqs.support,
    sharedFaqs.location,
  ];
}

// The FAQs shown on a platform page
export function platformFaqs(platform) {
  const packages = industryPackages.filter((pkg) => pkg.systems.some((sys) => sys.id === platform.systemId));
  return [
    ...platform.faqs,
    ...(packages.length
      ? [{
          q: `Which packages include ${platform.faqName}?`,
          a: `The ${listTitles(packages.map((pkg) => `${pkg.name} package`))}. Every package can be customised, and you can also buy a single system.`,
        }]
      : []),
    sharedFaqs.price(platform.faqName),
    sharedFaqs.location,
  ];
}

export const contact = {
  email: "ciigussoftware@gmail.com",
  whatsapp: "94782612328", // wa.me format: country code + number, no "+", spaces or leading 0
  whatsappDisplay: "+94 78 261 2328",
  location: "Colombo, Sri Lanka",
  responseTime: "We typically respond within 24 hours",
};

export const homeContact = {
  label: "Get In Touch",
  titleLines: ["Let's build something", "great together."],
  desc: "Tell us about your project. Whether you have a clear brief or just an idea, we'll help you figure out the path forward.",
};

export const contactPageCopy = {
  title: "Contact Us",
  sub: "Have a project in mind? We'd love to hear from you.",
  label: "Get In Touch",
  heading: "Let's build something great together.",
  desc: "Tell us about your project, and we'll figure out the path forward.",
};

export const floatingWhatsApp = {
  message: "Hi Ciigus Software, I'd like to know more about your services.",
  label: "Chat with Ciigus Software on WhatsApp (opens in a new tab)",
  tooltip: "Chat with us on WhatsApp",
};

export const enquiryForm = {
  subject: "New enquiry from Ciigus website",
  fromName: "Ciigus Website",
  submitLabel: "Send Message",
  sendingLabel: "Sending…",
  whatsappLabel: "Send via WhatsApp",
  success: "Thanks! Your message has been sent. We'll get back to you soon.",
  successTitle: "Message sent",
  nextStepsLabel: "What happens next",
  sendAnother: "Send another message",
  reassurance: "We typically respond within 24 hours. Your details are only used to reply to your enquiry.",
  privacyLabel: "Privacy Policy",
  error: "Sorry, your message couldn't be sent. Please try again in a moment.",
  errorFallback: "Or message us on WhatsApp",
  whatsappIntro: "Hi Ciigus!",
  whatsappDefault: "I'd like to talk about a project.",
  validation: {
    name: "Please enter your name.",
    email: "Please enter your email address.",
    emailInvalid: "Please enter a valid email address.",
    message: "Please tell us a little about your project.",
  },
};

export const socialLinks = [
  { key: "facebook", label: "Facebook", href: "https://www.facebook.com/profile.php?id=61560167747196", brand: "#1877F2" },
  { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/ciigus-software-8362a241b/", brand: "#0A66C2" },
  { key: "instagram", label: "Instagram", href: "https://www.instagram.com/ciigussoftware/", brand: "#bc1888" },
];

export const footerLegalLinks = [
  { label: "Privacy Policy", to: "/privacy" },
  { label: "Terms of Service", to: "/terms" },
];

export const privacyPolicy = {
  label: "Legal",
  title: "Privacy Policy",
  updated: "23 December 2026",
  intro:
    "Ciigus Software (\"Ciigus\", \"we\", \"us\") is a software development business based in Sri Lanka. This policy explains what information we collect through this website, how we use it, and the choices you have.",
  sections: [
    {
      heading: "Information we collect",
      body: ["When you send us an enquiry through a contact form on this website, we collect the details you enter:"],
      list: [
        "Your name",
        "Your email address",
        "Your phone number (optional)",
        "The service you're interested in (optional)",
        "Your message",
      ],
      after: [
        "If you contact us on WhatsApp or by email instead, we receive the details you choose to share through those services.",
      ],
    },
    {
      heading: "How your enquiry is delivered",
      body: [
        "Contact form submissions are sent through Web3Forms, a third-party form-delivery service, which forwards them by email to our inbox at ciigussoftware@gmail.com (a Google Gmail account). Web3Forms and Google handle your message only to deliver and store it for us, under their own privacy policies.",
      ],
    },
    {
      heading: "How we use your information",
      body: [
        "We use the information you send only to reply to your enquiry and, if you decide to work with us, to discuss and deliver your project.",
        "We do not add you to marketing lists, and we do not sell, rent or share your personal information with third parties. It passes only through the services needed to deliver your message, described above.",
      ],
    },
    {
      heading: "Cookies and analytics",
      body: [
        "This website does not use analytics or advertising cookies, and it does not track you across other websites.",
        "The website does not load content from third-party providers, and our hosting provider keeps standard server logs. Like any web server, it receives technical information such as your IP address and browser type as part of normal web requests.",
      ],
    },
    {
      heading: "How long we keep your information",
      body: [
        "We keep enquiry emails for as long as we need them to respond to you and to maintain normal business records. You can ask us to delete your enquiry at any time.",
      ],
    },
    {
      heading: "Your rights",
      body: [
        "You can ask us to access, correct or delete the personal information you have sent us, or to stop contacting you. Email us and we will respond within a reasonable time. Sri Lanka's Personal Data Protection Act, No. 9 of 2022, may give you additional rights.",
      ],
    },
    {
      heading: "Changes to this policy",
      body: ["We may update this policy from time to time. The \"Last updated\" date above shows when it last changed."],
    },
    {
      heading: "Contact us",
      body: ["If you have any questions about this policy or your information, contact us:"],
      showContact: true,
    },
  ],
};

export const termsOfService = {
  label: "Legal",
  title: "Terms of Service",
  updated: "1 October 2026",
  intro:
    "These terms apply to your use of the Ciigus Software website. By using the website, you agree to them. If you don't agree, please don't use the website.",
  sections: [
    {
      heading: "About this website",
      body: [
        "This website provides information about Ciigus Software and our services. Its content is for general information only and may change without notice.",
      ],
    },
    {
      heading: "Quotes and pricing",
      body: [
        "Package descriptions on this website are general information, not binding offers. A project is confirmed only by a written proposal or agreement that sets out its scope, price and timeline.",
      ],
    },
    {
      heading: "Intellectual property",
      body: [
        "The website's content, including its text, graphics, logos and design, belongs to Ciigus Software or is used with permission. You may not copy or reuse it for commercial purposes without our written consent. Third-party names and logos, such as technology logos, belong to their respective owners.",
      ],
    },
    {
      heading: "Acceptable use",
      body: [
        "Please don't misuse the website or its contact forms, for example by sending spam, attempting to gain unauthorised access, or interfering with how the website works.",
      ],
    },
    {
      heading: "Third-party links",
      body: [
        "The website links to third-party services such as WhatsApp, Facebook, LinkedIn and Instagram. We are not responsible for their content or practices; their own terms and privacy policies apply.",
      ],
    },
    {
      heading: "Limitation of liability",
      body: [
        "We work to keep the website accurate and available, but it is provided \"as is\", without warranties of any kind. To the extent permitted by law, Ciigus Software is not liable for any loss arising from your use of the website or your reliance on its content.",
      ],
    },
    {
      heading: "Privacy",
      body: ["How we handle the information you send us is explained in our Privacy Policy."],
      links: [{ label: "Read the Privacy Policy", to: "/privacy" }],
    },
    {
      heading: "Governing law",
      body: [
        "These terms are governed by the laws of Sri Lanka, and any disputes are subject to the jurisdiction of the courts of Sri Lanka.",
      ],
    },
    {
      heading: "Changes to these terms",
      body: ["We may update these terms from time to time. The \"Last updated\" date above shows when they last changed."],
    },
    {
      heading: "Contact us",
      body: ["If you have any questions about these terms, contact us:"],
      showContact: true,
    },
  ],
};

export const footerServiceLinks = services.map((s) => ({ label: s.title, to: `/services/${s.id}` }));

export const footerPlatformLinks = platforms.map((p) => ({ label: p.name, to: `/platforms/${p.id}` }));

// Pages generated from data: one per service and per platform
for (const service of services) {
  const { metaTitle, metaDescription } = serviceDetails[service.id];
  pageMeta[`/services/${service.id}`] = { title: metaTitle, description: metaDescription };
}
for (const platform of platforms) {
  pageMeta[`/platforms/${platform.id}`] = { title: platform.metaTitle, description: platform.metaDescription };
}

export const footerCompanyLinks = [
  { label: "Home", to: "/" },
  { label: "Work", to: "/work" },
  { label: "Company", to: "/company" },
  { label: "Packages", to: "/packages" },
  { label: "Contact", to: "/contact" },
];

export const contactServices = [...services.map((s) => s.title), "Other"];

export const contactNextSteps = [
  { step: 1, title: "We review your message" },
  { step: 2, title: "We schedule a discovery call" },
  { step: 3, title: "We send a proposal" },
];

export const notFound = {
  label: "Error 404",
  title: "This page took a wrong turn.",
  desc: "The page you're looking for doesn't exist or has moved. Try one of these instead:",
  primaryCta: { label: "Back to Home", to: "/" },
  secondaryCta: { label: "Contact Us", to: "/contact" },
};

