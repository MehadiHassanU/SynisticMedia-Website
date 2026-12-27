/**
 * Single source of truth for all marketing copy.
 * TODO(owner): replace every field flagged `sample` and the booking
 * details below with real business information — see CONTENT_TODO.md.
 * Contact details in `contact` below are real, owner-supplied values.
 */
export const site = {
  name: "Synistic Media",
  legalName: "Synistic Media LTD.",
  url: "https://synisticmedia.com",
  tagline: "Enrollment growth for daycares & preschools",
  nav: [
    { label: "Home", to: "/" },
    { label: "Services", to: "/services" },
    { label: "How It Works", to: "/how-it-works" },
    { label: "About", to: "/about" },
    { label: "Contact", to: "/contact" },
  ],
  hero: {
    eyebrow: "Social media advertising — exclusively for daycares",
    lines: ["WE FILL", "DAYCARE", "CLASSROOMS."],
    accentWord: "CLASSROOMS.",
    subtitle:
      "Facebook & Instagram ads engineered to turn local parents into booked tours and enrolled families — not likes, not vanity metrics.",
    primaryCta: "Book a free strategy call",
    secondaryCta: "See how it works",
    note: "Free 30-minute call · No contracts · You own your ad account",
    scrollCue: "Scroll",
  },
  ladder: {
    eyebrow: "The Synistic ladder",
    heading: "We fill classrooms, not feeds.",
    body: "Most agencies sell impressions. We sell the only metric a daycare director cares about: families who book a tour, show up, and enroll. Every campaign is built backwards from that number.",
  },
  valueProps: [
    {
      icon: "users" as const,
      title: "Enrollment focused",
      body: "We don't chase likes. We optimize for booked tours and enrolled families — the numbers that keep your classrooms full.",
    },
    {
      icon: "chart" as const,
      title: "Data-driven strategy",
      body: "Campaigns are tested and reallocated weekly toward what actually lowers your cost per enrolled child.",
    },
    {
      icon: "shield" as const,
      title: "Transparent reporting",
      body: "You own the ad account and see exactly where every dollar goes — plus a plain-English weekly recap.",
    },
  ],
  // Sample metrics — replace with real client results before launch (CONTENT_TODO.md).
  metrics: [
    {
      value: 38,
      suffix: "%",
      prefix: "+",
      label: "tour bookings vs. previous quarter",
      sample: true,
    },
    { value: 14, suffix: "", prefix: "$", label: "average cost per qualified lead", sample: true },
    {
      value: 3.2,
      suffix: "×",
      prefix: "",
      label: "return on ad spend, blended",
      sample: true,
      decimals: 1,
    },
    {
      value: 21,
      suffix: "",
      prefix: "",
      label: "days from kickoff to first leads, median",
      sample: true,
    },
  ],
  metricsNote: "Sample results for illustration — replace with verified client numbers.",
  pageMeta: {
    home: {
      path: "/",
      title: "Synistic Media — Daycare Enrollment Marketing",
      description:
        "Facebook & Instagram advertising built exclusively for daycares and preschools. Booked tours and enrolled families — not likes.",
      ogImage: "/og/home.png",
    },
    services: {
      path: "/services",
      title: "Services — Synistic Media",
      description:
        "Lead generation, campaign management and reporting for childcare centers. See exactly what you get, week by week.",
      ogImage: "/og/services.png",
    },
    process: {
      path: "/how-it-works",
      title: "How It Works — Synistic Media",
      description:
        "Discovery to optimization in four steps. What we do, what we need from you, and when the first leads arrive.",
      ogImage: "/og/how-it-works.png",
    },
    about: {
      path: "/about",
      title: "About — Synistic Media",
      description:
        "A niche, founder-led agency that works only with daycares and preschools. Meet the person who runs your ads.",
      ogImage: "/og/about.png",
    },
    contact: {
      path: "/contact",
      title: "Contact — Book a Strategy Call | Synistic Media",
      description:
        "Book a free 30-minute strategy call or send us a message. We reply within one business day.",
      ogImage: "/og/contact.png",
    },
    privacy: {
      path: "/privacy",
      title: "Privacy Policy — Synistic Media",
      description: "How Synistic Media collects, uses and protects your personal data.",
      ogImage: "/og/home.png",
    },
    terms: {
      path: "/terms",
      title: "Terms of Service — Synistic Media",
      description: "The terms governing use of the Synistic Media website.",
      ogImage: "/og/home.png",
    },
    notFound: {
      path: "/404",
      title: "Page not found — Synistic Media",
      description: "The page you requested could not be found.",
      ogImage: "/og/home.png",
    },
  } as const,
  services: [
    {
      id: "lead-generation",
      index: "01",
      title: "Facebook & Instagram Lead Generation",
      outcome: "Parents in your catchment area see an offer worth clicking — and book a tour.",
      body: "We target families actively searching for childcare near you, then stop the scroll with creative built for one job: getting a tour booked.",
      deliverables: [
        "Custom ad creative designed for parents",
        "Precise geo + audience targeting",
        "Native lead forms tested on mobile",
        "Copy written to one tour-booking action",
      ],
      figure: "ad" as const,
      figureCaption: "Lead ad — mobile preview (sample)",
    },
    {
      id: "campaign-management",
      index: "02",
      title: "Campaign Setup & Management",
      outcome: "Everything technical handled — you run the center, we run the ads.",
      body: "From pixel installation to daily budget pacing and A/B testing, we manage the full engine so enrollment arrives while you focus on the kids.",
      deliverables: [
        "Pixel installation & conversion tracking",
        "Weekly creative A/B testing",
        "Budget management against tour goals",
        "CRM / email handoff for every lead",
      ],
      figure: "dashboard" as const,
      figureCaption: "Campaign dashboard — weekly view (sample)",
    },
    {
      id: "reporting",
      index: "03",
      title: "Weekly Reporting & Monitoring",
      outcome: "You always know what the money did this week — and what changes next.",
      body: "A plain-English recap every week: cost per lead, tours booked, enrollments tracked, and the next test we are running and why.",
      deliverables: [
        "Cost-per-lead & tour-rate analysis",
        "Enrollment tracking you can verify",
        "Weekly video recap, no jargon",
        "Strategy adjustment call each month",
      ],
      figure: "report" as const,
      figureCaption: "Weekly performance report (sample)",
    },
  ],
  process: [
    {
      id: 1,
      title: "Discovery & Strategy",
      timeline: "Days 1–3",
      description:
        "We learn your center's selling points, target age rooms, capacity gaps and the neighborhoods you actually want to fill.",
      youProvide: [
        "A 30-minute kickoff call",
        "Your center's key strengths & open seats",
        "Access to your current website/socials",
      ],
      deliverable: "A written enrollment plan with target cost-per-tour.",
    },
    {
      id: 2,
      title: "Campaign Setup",
      timeline: "Days 4–10",
      description:
        "We build the campaigns end to end: tracking pixel, ad creative, copy, audiences and the lead handoff into your inbox or CRM.",
      youProvide: [
        "Your ad account (you own it)",
        "3–5 photos of your center",
        "Logo & brand basics",
      ],
      deliverable: "Live campaigns with tracking verified on a test lead.",
    },
    {
      id: 3,
      title: "Lead Generation",
      timeline: "Week 2 onward",
      description:
        "Ads launch to local parents. Clicks become tour bookings; every lead lands with contact details and the ad that produced it.",
      youProvide: ["Fast follow-up within the hour", "Tour availability to share"],
      deliverable: "Qualified family leads, delivered daily.",
    },
    {
      id: 4,
      title: "Reporting & Optimization",
      timeline: "Every week",
      description:
        "We review results daily, reallocate budget toward what lowers cost per tour, and send your weekly recap every Monday.",
      youProvide: ["Enrollment outcomes (so we can optimize)", "Feedback on lead quality"],
      deliverable: "Weekly report + next test plan, in plain English.",
    },
  ],
  // Sample testimonials — replace with real, consented client quotes (CONTENT_TODO.md).
  testimonials: [
    {
      quote:
        "Our Tuesday tours went from empty to waitlisted in six weeks. The weekly report alone is worth it — I finally know what marketing does.",
      attribution: "Owner, Little Stars Academy",
      metric: "+38% tours booked",
      sample: true,
    },
    {
      quote:
        "I spent two years boosting posts and got likes. Synistic got us enrollments. The leads arrive with the parent's details and the exact ad they clicked.",
      attribution: "Director, Bright Beginnings Preschool",
      metric: "$14 cost per lead",
      sample: true,
    },
    {
      quote:
        "No contracts, no jargon, no disappearing account manager. I talk to the person actually running the ads every single week.",
      attribution: "Owner, Sunshine Daycare",
      metric: "3.2× return on ad spend",
      sample: true,
    },
  ],
  testimonialsNote: "Sample testimonials — replace with verified client quotes before launch.",
  faqs: [
    {
      q: "How fast will we see leads?",
      answer:
        "Campaigns typically launch within 10 days of kickoff, and the first qualified leads usually arrive within the first week of ads running. We set a target cost-per-tour during Discovery so you know exactly what success looks like before spending a dollar.",
    },
    {
      q: "Do you only work with daycares?",
      answer:
        "Yes — deliberately. Childcare enrollment has its own seasons, regulations and parent psychology. By working only with daycares and preschools, every creative test, audience and report is tuned to your world instead of generic local business.",
    },
    {
      q: "Who owns the ad account and data?",
      answer:
        "You do, always. Campaigns run in your own Facebook ad account, the pixel lives on your site, and every lead goes to your inbox or CRM. If we ever part ways, everything stays with you — no hostage assets, no exit fees.",
    },
    {
      q: "What does it cost to work with you?",
      answer:
        "Management is a flat monthly fee agreed on your strategy call, separate from your ad spend — and your ad budget stays in your account where you can see every cent. There are no setup fees and no long-term contracts; rolling monthly terms keep us accountable.",
    },
    {
      q: "How much ad budget do we need?",
      answer:
        "Most centers start between $750–$1,500 per month, scaled to how many classrooms you need to fill and your local cost per click. On your call we will model realistic lead volume for your exact catchment area before you commit.",
    },
    {
      q: "What do you need from us each week?",
      answer:
        "Two things: fast follow-up when a lead arrives (ideally within the hour), and a quick note on which tours became enrollments. That feedback loop is what lets us cut cost per enrolled child week after week.",
    },
  ],
  founder: {
    // TODO(owner): confirm display name and supply a real portrait (CONTENT_TODO.md).
    name: "Mehadi Hassan",
    role: "Founder & Ads Strategist",
    initials: "MH",
    quote:
      "I started Synistic because daycare owners deserve the same growth engine big brands get — without learning ads on the side.",
    body: [
      "Hi, I'm Mehadi. I run every campaign personally — no account-manager telephone game between you and the person spending your budget.",
      "Running a childcare center already means staffing, regulations and constant enrollment pressure. My job is to take the enrollment problem completely off your plate, and to show you the numbers every single week.",
    ],
    principles: [
      "Niche only — daycares & preschools, nothing else",
      "You own the ad account, pixel and lead data",
      "You talk directly to the strategist, every week",
    ],
  },
  contact: {
    email: "inquiry.synistic@gmail.com",
    phoneDisplay: "+880 1870-200163",
    phoneHref: "+8801870200163",
    hours: "Mon–Fri · 9:00 AM–5:00 PM Dhaka time",
    addressDisplay: "367, Khilgaon, Dhaka, Bangladesh",
    streetAddress: "367, Khilgaon",
    addressLocality: "Dhaka",
    addressCountry: "BD",
    responsePromise: "We reply within one business day — usually much faster.",
    timezone: "Asia/Dhaka",
  },
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/synisticmedia" },
    { label: "Facebook", href: "https://www.facebook.com/synisticmedia" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/synisticmedia" },
  ],
  footer: {
    blurb: "Helping daycare centers grow enrollment through social media advertising.",
    legal: "Synistic Media LTD. All rights reserved.",
  },
  comparison: {
    included: [
      "Ad account in your name, owned by you",
      "Weekly plain-English performance recap",
      "Direct access to the strategist running your ads",
      "Creative testing every single week",
      "Monthly rolling terms — no lock-in contract",
    ],
    never: [
      "No long-term contracts or exit fees",
      "No percentage-of-spend markups on your budget",
      "No vanity metrics reported as results",
      "No handing you off to a junior account manager",
      "No keeping your pixel, lists or creatives hostage",
    ],
  },
  booking: {
    // Overridden by VITE_BOOKING_URL when set. Empty = show mail/phone fallback.
    url: "",
    label: "Book your free strategy call",
    note: "30 minutes · No obligation · We review your current setup live",
  },
};

export type Site = typeof site;
