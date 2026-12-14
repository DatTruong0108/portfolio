/* ============================================================
   Types
   ============================================================ */
export type ProjectKind = "company" | "personal" | "school";
export type SkillGroup = "language" | "frontend" | "backend" | "data" | "ops";
export type SectionId = "home" | "about" | "projects" | "experience" | "skills" | "contact";

// A project can have several repositories (a split frontend/backend, a separate service).
// `label` is what tells them apart in the modal, so it is required past the first one.
export interface ProjectRepo {
  label?: string; // omit for a project with a single repository
  href: string;
}

export interface Project {
  id: string;
  title: string;
  org: string;
  kind: ProjectKind; // "company" hides the repository links
  period: string;
  role: string;
  glyph: string; // cover fallback: shows while the image loads, or if it is missing or fails
  tagline: string;
  // Up to 3 short, sourced facts (a number or a verifiable claim from the docs, never invented).
  // Shown as a line on the card and a strip at the top of the modal.
  stats?: string[];
  // Headline outcomes first: the modal shows the first MODAL_UI.highlightsVisible, the rest sit
  // behind a native <details>.
  highlights: string[];
  // Authoritative, complete stack for the project. Values matching a Skill label
  // (or one of its `matches` aliases) link the project to that skill; anything
  // else renders as a plain tag with no bubble.
  tech: string[];
  links?: { repos?: ProjectRepo[]; live?: string };
  // Each project owns its cover (never a shared constant): screenshots replace them one by one.
  cover: { src: string; alt: string };
}

export interface Skill {
  id: string;
  label: string;
  group: SkillGroup;
  matches?: string[]; // extra `tech` values that count as this skill
  projectIds: string[]; // derived from Project["tech"], never written by hand
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  summary: string;
  bullets: string[];
  projectIds: string[];
  // "study" is context, not a job (the graduation project): drawn lighter in the timeline.
  // Periods may overlap; the list is shown in array order, never sorted or clipped by date.
  kind?: "work" | "study";
}

export interface AboutFact {
  term: string;
  primary: string;
  secondary?: string[];
}

export interface ContactLink {
  label: string;
  value: string;
  href: string;
}

/* ============================================================
   Site
   ============================================================ */
const SITE_URL = "https://dat-dev-portfolio-five.vercel.app";
const GITHUB_URL = "https://github.com/DatTruong0108";
const LINKEDIN_URL = "https://linkedin.com/in/dat-tan-truong";
// Shared Google Drive link to the CV PDF. If it is ever emptied, the CV button and card render
// as disabled placeholders (no href, aria-disabled) instead of a dead link. Typed `string` so the
// empty-link checks in CvButton / ContactSection are not narrowed away.
export const CV_URL: string = "https://drive.google.com/file/d/1V2H0Q6Qiq31PruTyHI6oUHpF7ChNG6Ll/view?usp=sharing";

// The contact cards show the profile URLs without the scheme.
const displayUrl = (url: string) => url.replace(/^https?:\/\//, "");

export const SITE = {
  url: SITE_URL,
  name: "Truong Tan Dat",
  handle: "truong-tan-dat",
  jobTitle: "Fullstack Developer",
  title: "Truong Tan Dat | Fullstack Developer",
  description:
    "Fullstack developer in Ho Chi Minh City. I build web products end to end, from Go and Node APIs, data pipelines and real-time features to the last pixel of the interface.",
  locality: "Ho Chi Minh City",
  countryCode: "VN",
  email: "dattantruong.work@gmail.com",
  university: "University of Science, VNU-HCM",
  // public/og.png is rendered from tasks/og/og.html by `node tasks/og/render.mjs`; it prints
  // SITE_URL, so re-run it whenever SITE_URL changes.
  ogImage: { url: "/og.png", width: 1200, height: 630, alt: "Truong Tan Dat | Fullstack Developer" },
  sameAs: [GITHUB_URL, LINKEDIN_URL],
} as const;

export const SECTIONS: { id: SectionId; label: string }[] = [
  { id: "home", label: "home" },
  { id: "about", label: "about" },
  { id: "projects", label: "projects" },
  { id: "experience", label: "experience" },
  { id: "skills", label: "skills" },
  { id: "contact", label: "contact" },
];

/* ============================================================
   Hero
   ============================================================ */
export const HERO = {
  eyebrow: "// fullstack developer · Ho Chi Minh City",
  name: "Truong Tan Dat",
  // U+00A0 (no-break space) before the dash, so text-wrap: balance never starts a line with "—".
  lead: "I build web products end to end\u00A0— from the API to the last pixel.",
  body: "Go and Node services that move millions of records, React and Next.js interfaces that stay fast under them, and lately AI-assisted features: embeddable widgets, streaming answer pages, and the measurement stack that proves they work.",
  // Right column, in this order. The first three are evidence; `status` is availability, so it is
  // set apart from them in HeroSection. Keep all four short: they must not repeat `body`.
  proof: [
    "Two years\u00A0· fullstack, frontend-leaning\u00A0· Ho Chi Minh City",
    "AI Q&A widget live on 100+ articles of a national news site",
    "Two internal platforms built solo, both in production",
  ],
  status: "Open to remote (GMT+7) and on-site roles in Vietnam",
  primaryCta: { label: "See the work", href: "#projects" },
  secondaryCta: { label: "Get in touch", href: "#contact" },
};

/* ============================================================
   About
   ============================================================ */
export const ABOUT: { quote: string; quoteCaption: string; paragraphs: string[]; facts: AboutFact[] } = {
  quote: "\"An engine moves a car. A reason moves a man.\"",
  quoteCaption: "after the Vietnamese saying — \"Xe hơn nhau ở động cơ, con người hơn nhau ở động lực\"",
  paragraphs: [
    "Fullstack developer with a Software Engineering background, happiest building web applications that stay fast and pleasant to use as they grow. Most of my work is React, Next.js and TypeScript sitting right against the API, and increasingly writing that API as well.",
    "On the backend I work in Node.js and NestJS over PostgreSQL, and in Go over MySQL with Kafka when the pipeline gets heavy. Data and real-time work is a thread through it: Cassandra and Elasticsearch behind dashboards that read millions of records, a Supabase and Postgres platform that turns Google Sheets into daily dashboards, and a live duty roster kept consistent with row-level security and realtime updates. I have also set up CI/CD on GitHub Actions for both university and production projects.",
    "AI is part of how I build now, in both directions. Claude and Gemini are in my daily loop for refactors, tests and finding my way around unfamiliar code. And I ship AI features for end users: an LLM enrichment layer over patent search, an OpenAI assistant service, and an embeddable question widget now running on a national news site.",
    "I value clean code, reusable components and the habits that keep a codebase honest: code review, GitFlow, small pull requests. Looking to keep growing in product-driven teams, especially around AI or fintech.",
  ],
  facts: [
    {
      term: "education",
      primary: "University of Science, VNU-HCM",
      secondary: [
        "B.Sc. Information Technology, Software Engineering",
        "Aug 2021 – Nov 2025 · GPA 8.54/10 (≈ 3.4/4.0)",
      ],
    },
    {
      term: "languages",
      primary: "Vietnamese, native",
      secondary: ["English — professional working proficiency; technical documentation and this site written in English"],
    },
    { term: "based in", primary: "Ho Chi Minh City, Vietnam" },
    {
      term: "recognition",
      primary: "Top 25, RMIT Accessibility Design 2023",
    { term: "availability", primary: "Open to remote (GMT+7) and on-site roles in Vietnam" },
    },
  ],
};

/* ============================================================
   Projects — order is the display order
   ============================================================ */
export const PROJECTS: Project[] = [
  {
    id: "voh-ai-widget",
    title: "VOH AI Q&A Widget",
    org: "Nam Viet · VOH",
    kind: "company",
    period: "Jul 2026 – Present",
    role: "Fullstack Developer",
    glyph: "{?}",
    tagline: "An embeddable AI question block that turns the end of a news article into a conversation.",
    stats: [
      "Live on 100+ articles, national news site",
      "Shadow DOM embed, isolated from host CSS",
      "Sports feed synced every 20 minutes",
    ],
    highlights: [
      "I built an embeddable AI question block that turns the end of a news article into a conversation. It is live on 100+ articles of a national news site, wrapped in Shadow DOM so the host's CSS can't collide with it and the page loads no slower.",
      "Answers stream in with a 9-second ceiling, and a 'show all' button skips the wait. Revisited answers appear instantly from local history.",
      "Measurement runs through GTM: 5 GA4 events (impression, question click, answer view, read depth, back-to-article) and 4 custom dimensions, with a cross-check routine to catch data loss.",
      "Behind the widget: a CDN-cached read API with server-side domain allow-listing, token-protected ingestion with de-duplication, an editor console with company-email-only login, and a GitHub Actions cron that pulls the sports feed every 20 minutes through an RSS parser.",
      "The block hides itself when a piece has no questions or the API fails.",
      "The block re-renders as readers move between articles, with no full reload.",
    ],
    tech: ["Next.js", "TypeScript", "Shadow DOM", "REST API", "CDN Cache", "GitHub Actions", "GA4", "GTM", "RSS", "JavaScript"],
    cover: { src: "/images/voh-ai-widget.webp", alt: "AI question block under a sports news article: suggested reader questions and a streaming answer box with a show-all button" },
  },
  {
    id: "backlinks-duty-platform",
    title: "Backlink Dashboard & Duty Roster",
    org: "Nam Viet · internal platform",
    kind: "company",
    period: "Oct 2026 – Present",
    role: "Solo Fullstack Developer & Technical Owner",
    glyph: "⇄",
    tagline: "An internal platform that turns hand-kept Google Sheets into a daily SEO backlink dashboard, plus a real-time roster for a 24/7 on-call team.",
    stats: [
      "10,000+ rows synced daily",
      "5 Google Sheets → 10 dashboards",
      "Solo build, live in production",
    ],
    highlights: [
      "The SEO team tracked backlinks in five inconsistent Google Sheets. With a product owner supplying the business rules, I built a platform, solo and end to end, that reads them as they are, so nobody changes how they work, and turns 10,000+ rows synced daily into ten read-only dashboards. It also runs a real-time duty roster for a three-region 24/7 rotation. Both modules are live in production.",
      "GitHub's own cron ran 5 to 9 hours late, so the primary trigger became Supabase pg_cron calling workflow_dispatch through pg_net, with the token in Vault. GitHub's schedule stays as a backup that skips itself if the primary already succeeded, and a concurrency group plus a database lock with a staleness timeout block overlap.",
      "Swaps lock from 15:30:00 to 19:00:00 Vietnam time. The Postgres clock inside the transaction, after row locks are taken, decides the boundary, never the client or the app server. The browser estimates the server clock NTP-style and discards samples it can't trust, such as after the device sleeps. Every state-changing action carries an idempotency key, so a retry replays the first result instead of duplicating a swap.",
      "The parser finds columns by header text, not column letter, so it copes with merged two-tier headers, floating month groups and #REF! cells. Every problem becomes a typed warning or error, so one broken block degrades the sync instead of failing it.",
      "Row-level security is default-deny, and roles are enforced in Postgres.",
      "Integration tests on real Postgres cover concurrency and roles; unit tests enforce architecture rules.",
    ],
    tech: [
      "Next.js",
      "React",
      "TypeScript",
      "Node.js",
      "PostgreSQL",
      "SQL",
      "Supabase",
      "GitHub Actions",
      "REST API",
      "Google Sheets API",
      "Row-Level Security",
      "Realtime",
      "pg_cron",
      "Vitest",
    ],
    // Internal product: no live URL. The repository is a public architecture write-up, not the source.
    links: {
      repos: [{ label: "Architecture showcase", href: "https://github.com/DatTruong0108/backlinks-and-duty-roster-architecture-showcase" }],
    },
    cover: { src: "/images/backlinks-duty-platform.webp", alt: "Backlink analytics dashboard with daily metrics, acquisition chart and employee output table, next to a 24/7 on-call shift roster" },
  },
  {
    id: "analyrics",
    title: "Analyrics: AI Lyrics Analysis",
    org: "Personal project",
    kind: "personal",
    period: "Jan 2026 – Present",
    role: "Fullstack Developer",
    glyph: "♪",
    tagline: "Search any song and get an AI reading of its lyrics: the vibe, each section in turn, and every metaphor and slang term decoded.",
    stats: [
      "Public code — frontend and backend",
      "Live demo",
      "Runs entirely on free-tier Gemini quota",
    ],
    highlights: [
      "I built Analyrics, a fullstack app where you search any Spotify track and get an AI reading of its lyrics in Vietnamese: the vibe, each section in turn, and every metaphor and slang term decoded. It is live, with public frontend and backend repos, and runs entirely on free-tier Gemini quota.",
      "I chained free-tier Gemini models in priority order. A 429 parks a model until its quota refills (the server's retry delay for per-minute limits, Google's midnight-Pacific reset for daily ones), and a 500 or 503 moves straight to the next. When every model is parked, the request fails fast instead of falling through to billed usage.",
      "Lyrics come from an exact LrcLib match first, then a scored fuzzy search that cleans Spotify titles ('feat.', 'Remastered') and requires an artist match, because Vietnamese music has many songs sharing a title. If LrcLib has nothing, Gemini looks them up with Google Search grounding. The analysis then runs as a separate JSON-mode call, because Gemini rejects tools and JSON output in one request.",
      "Every analysis is cached in PostgreSQL per song, and concurrent requests for the same uncached song share one generation with a 90-second ceiling. Each cache miss spends AI quota, so the endpoint is throttled per client, and an Origin-allowlist CSRF check stops another site spending it with a visitor's cookies.",
      "Cookie auth with rotating refresh tokens; reuse revokes the whole token family.",
      "Song pages are server-rendered, so Facebook and Zalo crawlers get a preview card.",
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "NestJS", "Node.js", "PostgreSQL", "Prisma", "SQL", "REST API", "LLM", "Gemini", "JWT", "Jest"],
    cover: { src: "/images/analyrics.webp", alt: "Analyrics song page: album cover, vibe keywords, favourite and share buttons, and the core message of the lyrics" },
    links: {
      repos: [
        { label: "Frontend", href: "https://github.com/DatTruong0108/analyrics-fe" },
        { label: "Backend", href: "https://github.com/DatTruong0108/analyrics-be" },
      ],
      live: "https://analyrics-tora.vercel.app/",
    },
  },
  /* HIDDEN for now (to be restored): the whole `metrics-work-logger` project. Un-comment this block,
     the Nam Viet bullet and its id in EXPERIENCE[].projectIds to bring it back.
  {
    id: "metrics-work-logger",
    title: "Daily Metrics Work Logger",
    org: "Nam Viet — internal tool", // TODO: confirm the organisation name shown here.
    kind: "company",
    period: "Dec 2026",
    role: "Solo Fullstack Developer",
    glyph: "◔",
    tagline: "An internal app where a QC team logs daily metrics work against an auto-started timer, and the lead reviews workload, assigns tasks and audits every edit.",
    // Sourced from the repository history and ADRs. The "3 working days" and team-size figures in the
    // docs are still marked "verify before publishing", so they are deliberately not used here.
    stats: [
      "Solo build, 118 commits · 9 PRs",
      "12 recorded architecture decisions",
      "~60 Vitest files + SQL tests",
    ],
    highlights: [
      "Replaced spreadsheet tracking — no record of who did what, how long it took, or what changed afterwards — with one log entry per person, task and working day, captured by a timer that starts when a task is picked. Built solo, end to end, from the spec to production.",
      "Server-authoritative time: the browser sends only the start time and elapsed seconds, and the server stamps the end time, clamps clock skew and derives paused time. Elapsed time is recomputed from timestamps rather than accumulated per tick, so background-tab throttling cannot drift it, and the timer survives reloads and multiple tabs.",
      "Concurrency handled at three layers: a partial unique index as the final arbiter for one log per person, task and day, optimistic locking on updated_at for edits, and a transaction-scoped Postgres advisory lock for checklist-template version bumps.",
      "Defense in depth: row-level security is on for every table with no policies, so the public key shipped to browsers can read nothing. The privileged key lives in a single server-only module, and a post-build scanner inspects client assets and prerendered payloads and fails the deploy if any secret reaches them.",
      "Architecture enforced by tests: source-scanning tests fail the build if a Server Action calls anything before its role guard other than fetching the current user, or if a query bypasses the soft-delete helpers.",
      "Audit trail: an append-only log of every manual edit, delete, proxy entry and assignment change. The business write happens first, and a failed audit write returns a warning instead of rolling back the user's data.",
      "Role-based access (staff, lead, admin) behind a domain-plus-roster allow-list: Google sign-in restricted to a corporate domain and to pre-provisioned accounts, with sign-up disabled. Identity is re-resolved against the users table on every request, so a deactivated account loses access immediately.",
      "Versioned checklist templates per person and task: every saved log points at the exact template version it used, and unsaved drafts are bound to that version and working day.",
      "Latency-aware writes and resilient UI: independent reads run in parallel, since the app host and the database sit in different regions and serial round trips add up; the duplicate check is left to the unique index instead of an extra read, each table has its own Suspense and error boundary, and out-of-range pagination clamps to the last page.",
      "Sign-in hardening against open redirects and spoofed forwarded-host headers, and PR-only, path-filtered GitHub Actions that skip heavy jobs for docs-only changes.",
      "AI-assisted workflow: a phased plan with numbered tasks, each trade-off recorded as an ADR with the rejected options, custom Claude Code subagents and safety hooks, and a reviewer agent on every diff. For a production redirect bug it helped rule out the framework with a minimal reproduction, so the fix went into the proxy layer; it also showed that 98% of hosting credits came from deploys, not traffic, which led to a deploy-cadence policy.",
    ],
    tech: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "PostgreSQL",
      "SQL",
      "Supabase",
      "Google OAuth",
      "Row-Level Security",
      "PL/pgSQL",
      "Server Actions",
      "Netlify",
      "GitHub Actions",
      "Vitest",
    ],
    // Internal product: no live URL. The repository is a public architecture write-up, not the source.
    links: {
      repos: [{ label: "Architecture showcase", href: "https://github.com/DatTruong0108/tracking-insight-architecture-showcase" }],
    },
    // TODO: no screenshot yet (glyph shows until the file exists). Supply a 920×460 WebP at this path.
    cover: { src: "/images/metrics-work-logger.webp", alt: "Daily metrics work logger: task picker with a running timer, a paginated history table and an audit trail of edits" },
  },
  */
  {
    id: "multishare-landing",
    title: "Multishare Landing Site",
    org: "Nam Viet · Multishare",
    kind: "company",
    period: "Jul 2026 – Sep 2026",
    role: "Frontend Developer",
    glyph: "</>",
    tagline: "A bilingual multi-page marketing site, built section by section against a moving brief.",
    stats: [
      "5 page groups, bilingual",
      "Handed over, still in use",
    ],
    highlights: [
      "Multishare needed a bilingual, multi-page marketing site. I delivered all five page groups as the frontend developer and handed the site to the Multishare team, where it is still in use.",
      "On the homepage I built the hero typography with its flipping logo animation, the desktop navbar with section routing, and the colour pass from the business section down to the footer.",
      "Services has a filter across solutions, product search inside a solution, a product list and a detail page. Insights has Blog and Case Studies tabs, with articles filterable by their linked case study.",
      "The brief kept moving, so I built section by section and took typography, colour and layout fixes from each review round.",
      "Bilingual content works across the whole site, with one standard button system.",
      "Products has a mock-data list and detail page; Our Company has a page template.",
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "i18n", "JavaScript"],
    cover: { src: "/images/multishare.webp", alt: "Multishare homepage hero: headline on data and AI business models, language switch and the Explore Solutions button" },
    links: { live: "https://ms-website-prod.vercel.app/" },
  },
  {
    id: "acamar-patent-api",
    title: "Patent & IP Search API",
    org: "Acamar AI (Anygen AI)",
    kind: "company",
    period: "Feb 2026 – Jun 2026",
    role: "API Engineer",
    glyph: "§",
    tagline: "Core Go services for a legal-tech platform that searches patent and copyright records.",
    stats: [
      "4 patent sources: USPTO, EPO, Lens.org, SerpAPI",
      "Kafka consumer-group pipelines",
      "Gemini insight layer over search results",
    ],
    highlights: [
      "The platform serves companies, legal professionals and courts that need to search patent and copyright records. As API engineer I built the Go sync pipelines on Kafka consumer groups, with parallel processing, that pull patent data from USPTO, EPO, Lens.org and SerpAPI.",
      "Under high-load ingestion I found memory leaks and data race conditions, and fixed them to protect data integrity.",
      "An API service joins product metadata from UPCitemdb with IP metadata from USPTO, and the Gemini LLM adds analytic insight to the results.",
      "Rate limiting absorbs external API constraints without downtime.",
      "I tuned MySQL for complex intellectual-property searches.",
    ],
    tech: ["Golang", "MySQL", "Kafka", "Goroutines", "REST API", "LLM", "SQL"],
    cover: { src: "/images/acamar-patent-api.webp", alt: "Patent intelligence dashboard linking USPTO and EPO records to product metadata and AI-generated insights" },
  },
  {
    id: "space1",
    title: "Space1: KOL Management Platform",
    org: "MCV Complex",
    kind: "company",
    period: "Mar 2024 – Mar 2025",
    role: "Fullstack Developer (Intern → Fresher)",
    glyph: "◷",
    tagline: "An all-in-one platform where social media creators track revenue, operations and channel performance.",
    stats: [
      "Reporting over 5M+ records",
      "Node.js on Cassandra and Elasticsearch",
    ],
    highlights: [
      "Creators use Space1 to track revenue, operations and channel performance, and its reports run over 5M+ records. I engineered the data-fetching strategy that keeps them responsive: React Query for server state, a cache policy and server-side pagination.",
      "I architected and maintained the Node.js REST APIs over Cassandra and Elasticsearch behind the real-time feeds and high-concurrency reporting dashboards.",
      "I built a reusable component library, with data grids and multi-level filters, that shortened delivery of later features.",
      "I reworked the post data lifecycle for reliability and retention.",
      "I fixed 10+ critical UI/UX defects.",
      "I built UIs for Meta Threads, a TikTok Shop prototype and an AI chatbot.",
    ],
    tech: ["React", "Node.js", "Cassandra", "Elasticsearch", "REST API", "JavaScript"],
    cover: { src: "/images/space1.webp", alt: "Space1 dashboard: creator totals, multi-channel revenue chart, creator performance table and AI assistant chat" },
  },
  {
    id: "evebox",
    title: "EveBox: Event Ticketing Platform",
    org: "Graduation project · 6 people",
    kind: "school",
    period: "Sep 2024 – Aug 2025",
    role: "Frontend, Backend & Code Reviewer",
    glyph: "▣",
    tagline: "An event management and ticketing platform with an AI assistant, personalised suggestions and organiser analytics.",
    stats: [
      "Under 150ms per call (internal testing)",
      "Bug reports down ~30% vs prior 2 months (Jira)",
      "Team of 6",
    ],
    highlights: [
      "Six of us built EveBox, an event ticketing platform. I set the ESLint and review standard and led reviews on component reuse and API integration, and bug reports fell about 30% against the prior two months (Jira).",
      "Using gRPC and file caching, I brought response latency under 150ms per call (internal testing).",
      "I co-designed a multi-database backend inspired by microservices principles, with dependency injection throughout NestJS.",
      "I co-developed a Python service in front of the OpenAI API that gives the frontend one error shape to handle.",
      "I put JWT authentication and role-based authorisation on every endpoint.",
      "I introduced GitHub Actions CI: automated checks, tests and one standard pipeline.",
    ],
    tech: ["Next.js", "NestJS", "PostgreSQL", "TypeScript", "Tailwind CSS", "Python", "gRPC", "GitHub Actions", "SQL", "React", "Microservices", "REST API"],
    cover: { src: "/images/evebox.webp", alt: "EveBox event page with ticket tiers, organiser analytics cards and an AI event assistant chat" },
    // TODO: real repository URLs, and a third entry if the Python AI service has its own repo.
    links: {
      repos: [
        { label: "Frontend", href: "https://github.com/tabuhcoding/EveboxFE" },
        { label: "Backend", href: "https://github.com/tabuhcoding/EveboxBE" },
        { label: "Utils", href: "https://github.com/tabuhcoding/EveboxUtils" }
      ],
    },
  },
  {
    id: "discovery-app",
    title: "Movie & Book Discovery",
    org: "Advanced Web Development · 3 people",
    kind: "school",
    period: "Sep 2024 – Jan 2025",
    role: "Frontend, Backend & Code Reviewer",
    glyph: "✦",
    tagline: "A recommendation platform that answers natural-language queries across TMDb, Google Books and OpenAI.",
    stats: [
      "3 API sources: TMDb, Google Books, OpenAI",
      "Team of 3",
      "Natural-language search",
    ],
    highlights: [
      "Three of us built a recommendation platform that answers natural-language queries across TMDb, Google Books and OpenAI. I built the filtering and sorting for movie collections, tuning Next.js state and using React Query to cache and synchronise data from the three API sources.",
      "I architected the user profile and movie detail modules, with ratings, watchlists and AI-driven search results.",
      "Auth covers email activation and password recovery, validated on both ends.",
      "I led the refactor of frontend logic into reusable atomic components, cutting duplication.",
    ],
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "NestJS", "PostgreSQL", "React Query", "SQL", "React"],
    cover: { src: "/images/discovery-app.webp", alt: "Movie and book discovery grid with a natural-language AI search bar and a pairing suggestion card" },
    // TODO: real repository URLs. Drop to a single unlabelled entry if there is only one repo.
    links: {
      repos: [
        { label: "GitHub", href: "https://github.com/tabuhcoding/MovieGarden" }
      ],
    },
  },
];

export function getProject(id: string): Project | undefined {
  return PROJECTS.find((project) => project.id === id);
}

/* ============================================================
   Experience
   ============================================================ */
// The current role is the one whose period runs to the present (drives the timeline node).
export const isCurrentRole = (entry: Experience) => entry.period.endsWith("Present");

export const EXPERIENCE: Experience[] = [
  {
    id: "nam-viet",
    company: "Nam Viet Media",
    role: "Fullstack Developer",
    period: "Jul 2026 – Present",
    summary: "Joined the Dev team and own production products.",
    bullets: [
      "Own the VOH AI question widget end to end: embed script, answer page, editor console, API, automation and the GA4/GTM measurement stack.",
      "Built and run, solo, an internal platform for the SEO and media teams: a daily backlink-tracking dashboard fed from Google Sheets, and a real-time duty roster for a 24/7 on-call rotation.",
      // HIDDEN with the metrics-work-logger project (to be restored):
      // "Built, solo, an internal daily metrics work logger for a QC team: a server-authoritative timer, one entry per person, task and day, and a full audit trail, with deny-all row-level security as a backstop.",
      "Built the Multishare marketing site across five page groups, bilingual, and handed it to the owning team.",
    ],
    projectIds: ["voh-ai-widget", "backlinks-duty-platform", /* "metrics-work-logger", */ "multishare-landing"],
  },
  {
    id: "acamar-ai",
    company: "Acamar AI (Anygen AI)",
    role: "API Engineer",
    period: "Feb 2026 – Jun 2026",
    summary: "Core Go APIs for a legal-tech platform serving companies, legal professionals and courts. Role ended when the company closed out its stealth-phase build.",
    bullets: [
      "Kafka-based synchronisation pipelines against four international patent providers.",
      "MySQL tuning, rate-limit handling, and fixes for memory leaks and race conditions under load.",
    ],
    projectIds: ["acamar-patent-api"],
  },
  {
    id: "mcv-complex",
    company: "MCV Complex",
    role: "Fullstack Developer",
    period: "Mar 2024 – Mar 2025",
    summary: "Worked across the stack on Space1, a management platform for social media creators.",
    bullets: [
      "Reporting modules over millions of records, with React Query and server-side pagination.",
      "Node.js REST APIs on Cassandra and Elasticsearch for real-time, high-concurrency dashboards.",
    ],
  {
    // Deliberately overlaps MCV Complex (Mar 2024 – Mar 2025): I studied in my final year while working.
    id: "vnu-hcm",
    company: "University of Science, VNU-HCM",
    role: "Final year & graduation project",
    period: "Aug 2024 – Nov 2025",
    kind: "study",
    summary:
      "Final year of the B.Sc. in Software Engineering, centred on the EveBox graduation project with a team of six, partly alongside my role at MCV Complex.",
    bullets: [],
    projectIds: ["evebox"],
  },
    projectIds: ["space1"],
  },
];

/* ============================================================
   Skills — projectIds are derived from Project["tech"]
   ============================================================ */
export const SKILL_GROUPS: { id: SkillGroup; label: string }[] = [
  { id: "language", label: "languages" },
  { id: "frontend", label: "frontend" },
  { id: "backend", label: "backend & architecture" },
  { id: "data", label: "databases" },
  { id: "ops", label: "ops, tooling & measurement" },
];

// "Git / GitFlow" and "CI/CD" are practices, not stack, so no project lists them
// in `tech` and they have no bubble, so they are the only skills with no count. Every other
// skill must be used by at least one project's `tech`.
const SKILL_DEFINITIONS: Omit<Skill, "projectIds">[] = [
  { id: "typescript", label: "TypeScript", group: "language" },
  { id: "javascript", label: "JavaScript", group: "language" },
  { id: "golang", label: "Golang", group: "language" },
  { id: "python", label: "Python", group: "language" },
  { id: "sql", label: "SQL", group: "language" },
  { id: "react", label: "React", group: "frontend" },
  { id: "nextjs", label: "Next.js", group: "frontend" },
  { id: "react-query", label: "React Query", group: "frontend" },
  { id: "tailwind-css", label: "Tailwind CSS", group: "frontend" },
  { id: "shadow-dom", label: "Shadow DOM", group: "frontend" },
  { id: "i18n", label: "i18n", group: "frontend" },
  // Label mismatches are solved with `matches`; the projects keep their own tech tags.
  { id: "llm-gemini", label: "LLM & Gemini", group: "backend", matches: ["LLM", "Gemini"] },
  { id: "nodejs", label: "Node.js", group: "backend" },
  { id: "nestjs", label: "NestJS", group: "backend" },
  { id: "rest-api", label: "REST API", group: "backend" },
  { id: "grpc", label: "gRPC", group: "backend" },
  { id: "kafka", label: "Kafka", group: "backend" },
  { id: "microservices", label: "Microservices", group: "backend" },
  { id: "postgresql", label: "PostgreSQL", group: "data" },
  { id: "supabase", label: "Supabase", group: "data" },
  { id: "mysql", label: "MySQL", group: "data" },
  { id: "cassandra", label: "Cassandra", group: "data" },
  { id: "elasticsearch", label: "Elasticsearch", group: "data" },
  { id: "git-gitflow", label: "Git / GitFlow", group: "ops" },
  { id: "github-actions", label: "GitHub Actions", group: "ops" },
  { id: "ci-cd", label: "CI/CD", group: "ops" },
  { id: "jest-vitest", label: "Jest / Vitest", group: "ops", matches: ["Jest", "Vitest"] },
  { id: "ga4-gtm", label: "GA4 & GTM", group: "ops", matches: ["GA4", "GTM"] },
];

export const SKILLS: Skill[] = SKILL_DEFINITIONS.map((skill) => {
  const labels = [skill.label, ...(skill.matches ?? [])];
  return {
    ...skill,
    projectIds: PROJECTS.filter((project) => project.tech.some((tech) => labels.includes(tech))).map(
      (project) => project.id,
    ),
  };
});

/* ============================================================
   Contact & footer
   ============================================================ */
// Copy for the CV button (hero) and the CV contact card. `soon` shows while CV_URL is empty.
export const CV_UI = {
  label: "View my CV",
  value: "Open on Google Drive",
  soon: "CV link coming soon",
  newTab: "(opens in a new tab)",
};

export const CONTACT: { eyebrow: string; message: string; links: ContactLink[] } = {
  eyebrow: "// end of page",
  message:
    "Thanks for reading this far. I work best when a feature runs the whole way — the schema, the API, and the screen someone actually uses. AI and fintech interest me most, though a good problem is a good problem. If your team has one, I'd be glad to talk.",
  links: [
    { label: "email", value: SITE.email, href: `mailto:${SITE.email}` },
    { label: "github", value: displayUrl(GITHUB_URL), href: GITHUB_URL },
    { label: "linkedin", value: displayUrl(LINKEDIN_URL), href: LINKEDIN_URL },
    // href is CV_URL: empty until the Drive link is set (see CV_URL), when the card is inert.
    { label: "cv", value: CV_UI.value, href: CV_URL },
  ],
};

export const FOOTER = {
  credit: "Truong Tan Dat | Fullstack Developer",
  builtWith: "Built with Next.js, Tailwind CSS and Framer Motion",
};

/* ============================================================
   Interface copy for the projects carousel and modal
   ============================================================ */
export const PROJECTS_UI = {
  hint: "Drag to browse, or use the arrow keys. Open a card for the full story.",
  openDetails: "open details",
  railLabel: "Projects",
  previous: "Previous project",
  next: "Next project",
  dotsLabel: "Choose a project",
  goTo: "Show",
};

export const MODAL_UI = {
  highlightsHeading: "// what I did",
  highlightsVisible: 4, // the rest sit behind a native <details>
  moreDetails: "more details", // `more details (7)`
  lessDetails: "fewer details",
  statsLabel: "Key facts",
  stackHeading: "// stack",
  privateSource:
    "Company project: source code is private, so there is no repository link. Happy to walk through the architecture in a conversation.",
  // A company project with a repo link: it is documentation, not the source.
  privateSourceDocs:
    "Company project: the source code is private. The repository above is a public architecture write-up, not the code itself. Happy to walk through the details in a conversation.",
  github: "View on GitHub", // a project with one repository
  githubPrefix: "GitHub", // one of several: `GitHub · Frontend`
  live: "Live demo",
  close: "Close project details",
};

export type ModalCopy = typeof MODAL_UI;

export const SKILLS_UI = {
  hint: "Point at anything below and the projects it was used on float up. Click one to open it.",
  bubblesLabel: "Projects using",
};

export const THEME_UI = {
  toLight: "Switch to light theme",
  toDark: "Switch to dark theme",
};
