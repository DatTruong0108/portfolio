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
// TODO: SITE_URL is a placeholder; replace it before shipping.
// public/og.png prints this domain: after changing it, re-run `node tasks/og/render.mjs`.
// While it is a placeholder that script refuses to write the shipped image at all.
const SITE_URL = "https://example.com";
const GITHUB_URL = "https://github.com/DatTruong0108";
const LINKEDIN_URL = "https://linkedin.com/in/dat-tan-truong";

export const SITE = {
  url: SITE_URL,
  name: "Truong Tan Dat",
  handle: "truong-tan-dat",
  jobTitle: "Fullstack Developer",
  title: "Truong Tan Dat — Fullstack Developer",
  description:
    "Fullstack developer in Ho Chi Minh City. I build web products end to end — from Go and Node APIs to the last pixel of the interface.",
  locality: "Ho Chi Minh City",
  countryCode: "VN",
  email: "dattantruong.work@gmail.com",
  university: "University of Science, VNU-HCM",
  // public/og.png is rendered from tasks/og/og.html by `node tasks/og/render.mjs`; it prints
  // SITE_URL, so re-run it whenever SITE_URL changes.
  ogImage: { url: "/og.png", width: 1200, height: 630, alt: "Truong Tan Dat — Fullstack Developer" },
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
  eyebrow: "// fullstack developer — Ho Chi Minh City",
  name: "Truong Tan Dat",
  // U+00A0 (no-break space) before the dash, so text-wrap: balance never starts a line with "—".
  lead: "I build web products end to end\u00A0— from the API to the last pixel.",
  body: "Three years across frontend and backend: Go and Node services that move millions of records, React and Next.js interfaces that stay fast under them. Lately I ship AI-assisted features for a national news site — embeddable widgets, streaming answer pages, and the measurement stack that proves they work.",
  quote: "\"An engine moves a car. A reason moves a man.\"",
  quoteCaption: "after the Vietnamese saying — \"Xe hơn nhau ở động cơ, con người hơn nhau ở động lực\"",
  primaryCta: { label: "See the work", href: "#projects" },
  secondaryCta: { label: "Get in touch", href: "#contact" },
};

/* ============================================================
   About
   ============================================================ */
export const ABOUT: { paragraphs: string[]; facts: AboutFact[] } = {
  paragraphs: [
    "Fullstack developer with a Software Engineering background, happiest building web applications that stay fast and pleasant to use as they grow. Most of my work is React, Next.js and TypeScript sitting right against the API — and increasingly, writing that API as well.",
    "On the backend I work in Node.js and NestJS over PostgreSQL, and in Go over MySQL with Kafka when the pipeline gets heavy. I have shipped data layers on Cassandra and Elasticsearch for dashboards reading millions of records, and set up CI/CD on GitHub Actions for both university and production projects.",
    "AI is part of how I build now, in both directions. Cursor and Claude CLI are in my daily loop for refactors, tests and finding my way around unfamiliar code. And I ship AI features for end users: an LLM enrichment layer over patent search, an OpenAI assistant service, and an embeddable question widget now running on a national news site.",
    "I value clean code, reusable components and the habits that keep a codebase honest — code review, GitFlow, small pull requests. Looking to keep growing in product-driven teams, especially around AI or fintech.",
  ],
  facts: [
    {
      term: "education",
      primary: "University of Science, VNU-HCM",
      secondary: [
        "B.Sc. Information Technology — Software Engineering",
        "Aug 2021 – Nov 2025 · GPA 8.54 / 10",
      ],
    },
    {
      term: "languages",
      primary: "Vietnamese — native",
      secondary: ["English — VSTEP B1, working proficiency"],
    },
    { term: "based in", primary: "Ho Chi Minh City, Vietnam" },
    {
      term: "recognition",
      primary: "Top 25 — RMIT Accessibility Design 2023",
      secondary: ["Top 100 — Shopee Contest 2022"],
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
    org: "Nam Viet — VOH",
    kind: "company",
    period: "Jul 2026 – Present",
    role: "Fullstack Developer",
    glyph: "{?}",
    tagline: "An embeddable AI question block that turns the end of a news article into a conversation.",
    highlights: [
      "Shipped a self-contained embed script wrapped in Shadow DOM, so the widget can never collide with the host site's CSS and never costs the article page load time.",
      "Auto-detects the article id from several sources, and hides itself silently when a piece has no questions or the API fails — no broken gap left in the layout.",
      "Survives client-side navigation on the host Next.js SPA: readers move between articles and the block re-renders without a full reload.",
      "Built the answer page with a timed streaming reveal (9s ceiling) plus a 'show all' escape hatch, and local history so a revisited answer appears instantly.",
      "Fixed-size ad slots and 308 redirects on edited titles keep the page stable and old links alive; internal pages are kept out of search indexes.",
      "Editor console: company-email-only login, article list with sync-now and add-by-URL, question editor with publish/draft toggle, and a sortable view-count table.",
      "Backend: schema for articles, questions, link table and view counters; CDN-cached read API; server-side domain allow-listing; token-protected ingestion with de-duplication.",
      "Automation: a GitHub Actions cron pulls the sports feed every 20 minutes through a fault-tolerant RSS parser.",
      "Measurement: 5 GA4 events via GTM — impression, question click, answer view, read depth, back-to-article — with 4 custom dimensions and a cross-check routine to catch data loss.",
      "Wrote the embed guide, the editor handbook and the technical report.",
    ],
    tech: ["Next.js", "TypeScript", "Shadow DOM", "REST API", "CDN Cache", "GitHub Actions", "GA4", "GTM", "RSS", "JavaScript"],
    // TODO: placeholder image; replace with this project's own screenshot.
    cover: { src: "/images/test.png", alt: "VOH AI question widget at the end of a news article, with suggested questions" },
  },
  {
    id: "backlinks-duty-platform",
    title: "Backlink Dashboard & Duty Roster",
    org: "Nam Viet — internal platform",
    kind: "company",
    // TODO: confirm the real start date; the source notes only say it is live in production.
    period: "2026 – Present",
    role: "Solo Fullstack Developer & Technical Owner",
    glyph: "⇄",
    tagline: "An internal platform that turns hand-kept Google Sheets into a daily SEO backlink dashboard, plus a real-time roster for a 24/7 on-call team.",
    highlights: [
      "Designed and built it solo, end to end — data pipeline, Postgres schema and migrations, backend logic and frontend — in a pnpm/TypeScript monorepo of four packages, with a product owner supplying the business rules. Both modules are live in production.",
      "Backlinks module: a scheduled sync reads five inconsistent Google Sheets as they are, so the SEO team changes nothing about how they work, and computes the daily metrics behind about ten read-only dashboards — per-employee output, keyword targets, GSC and Ahrefs data, domain-pool health and data quality.",
      "Header-anchor spreadsheet parser: columns are found by header text, not column letter, so it copes with merged two-tier headers, floating month groups and #REF! cells. Every problem becomes a typed warning or error, so one broken block degrades the sync instead of failing it.",
      "All calculation lives in a pure core library with no I/O — normalisation, work-calendar math and metric functions — which keeps it fully unit-tested and keeps the UI to precomputed snapshots.",
      "Dual-redundant scheduling: GitHub's own cron was running 5–9 hours late, so the primary trigger became Supabase pg_cron calling workflow_dispatch through pg_net, with the token in Vault. GitHub's schedule stays as a backup that skips itself if the primary already succeeded; overlap is blocked by a concurrency group and a database lock with a staleness timeout.",
      "Duty module: a real-time shift roster for a three-region 24/7 rotation, with instant swaps and full history, on-air status derived from server time, structured error logging and a dev-only audit log. Realtime updates fall back to 5-second polling, with a visible connection indicator.",
      "Swaps lock from 15:30:00 to 19:00:00 Vietnam time, and the boundary is decided by the Postgres clock inside the transaction after row locks are taken — never by client or app-server time. The browser runs an NTP-style clock estimator that discards samples it cannot trust, such as after the device sleeps.",
      "Every state-changing duty action carries an idempotency key, so a double-click or a retry on a flaky connection replays the first result instead of creating a duplicate swap.",
      "Security as code: row-level security is default-deny with default privileges revoked at schema level, denied access raises a real permission error, roles (staff, PO, admin, dev) are enforced in Postgres, and the realtime channel carries only short-lived 'refetch' signals, never data.",
      "A fail-closed maintenance job archives old action-log rows to a Google Sheet and deletes only the rows it has read back and confirmed saved, while watching database size against plan limits.",
      "Backed by 28 migrations and about 280 test files, including a duty integration suite that calls Postgres functions on a real database to cover concurrency and role-by-role access, and architecture rules enforced as unit tests.",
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
    // TODO: placeholder image; replace with this project's own screenshot.
    cover: { src: "/images/test.png", alt: "Backlink dashboard overview with per-employee output, next to the duty roster" },
  },
  {
    id: "multishare-landing",
    title: "Multishare Landing Site",
    org: "Nam Viet — Multishare",
    kind: "company",
    period: "Jul 2026 – Sep 2026",
    role: "Frontend Developer",
    glyph: "</>",
    tagline: "A bilingual multi-page marketing site, built section by section against a moving brief.",
    highlights: [
      "Homepage: hero typography with a flipping logo animation, desktop navbar and its section routing, and the full colour pass from the business section through to the footer.",
      "Services: hero layout, a filter across solutions, in-solution product search, the product list and the product detail page.",
      "Products: hero layout, the main product list wired to mock data, and the detail page.",
      "Insights: tabs for Blog and Case Studies, filtering articles by their linked case study, the article list and the article detail page.",
      "Our Company: hero layout and the page template.",
      "Cross-cutting: bilingual content handling across the whole site, a standardised button system, and the typography, colour and layout fixes that came with each review round.",
      "Handed over to the Multishare team and still in use.",
    ],
    // TODO: stack is an assumption; confirm against the real repo (see CLAUDE.md).
    tech: ["Next.js", "React", "React Query", "TypeScript", "Tailwind CSS", "i18n", "JavaScript"],
    // TODO: placeholder image; replace with this project's own screenshot.
    cover: { src: "/images/test.png", alt: "Multishare product detail page" },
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
    highlights: [
      "Built data synchronisation pipelines on Kafka consumer groups with parallel processing, pulling patent data from USPTO, EPO, Lens.org and SerpAPI.",
      "Developed an API service that joins product metadata (UPCitemdb) with IP metadata (USPTO) and uses the Gemini LLM to add higher-level analytic insight to results.",
      "Optimised MySQL for complex intellectual-property searches and implemented rate-limiting strategies that absorb external API constraints without downtime.",
      "Diagnosed and fixed critical bottlenecks under high-load ingestion — memory leaks and data race conditions — protecting data integrity.",
    ],
    tech: ["Golang", "MySQL", "Kafka", "Goroutines", "REST API", "LLM", "SQL"],
    // TODO: placeholder image; replace with this project's own screenshot.
    cover: { src: "/images/test.png", alt: "Patent and IP search results combining product and USPTO metadata" },
  },
  {
    id: "space1",
    title: "Space1 — KOL Management Platform",
    org: "MCV Complex",
    kind: "company",
    period: "Mar 2024 – Mar 2025",
    role: "Fullstack Developer (Intern → Fresher)",
    glyph: "◷",
    tagline: "An all-in-one platform where social media creators track revenue, operations and channel performance.",
    highlights: [
      "Engineered the data-fetching strategy for reporting modules handling millions of records: React Query for server state, cache policy, and server-side pagination to keep the UI responsive.",
      "Built the UI for Meta Threads integration, a TikTok Shop prototype and an interactive AI chatbot.",
      "Created a reusable component library — data grids, multi-level filters — that shortened delivery time for later features.",
      "Architected and maintained REST APIs in Node.js over Cassandra and Elasticsearch for real-time feeds and high-concurrency reporting dashboards.",
      "Resolved 10+ critical UI/UX defects and reworked the post data lifecycle, improving reliability and retention.",
    ],
    tech: ["React", "Node.js", "Cassandra", "Elasticsearch", "REST API", "JavaScript"],
    // TODO: placeholder image; replace with this project's own screenshot.
    cover: { src: "/images/test.png", alt: "Space1 reporting dashboard with channel revenue and performance data" },
  },
  {
    id: "analyrics",
    title: "Analyrics — AI Lyrics Analysis",
    org: "Personal project",
    kind: "personal",
    period: "Jan 2026 – Present",
    role: "Fullstack Developer",
    glyph: "♪",
    tagline: "Search any song and get an AI reading of its lyrics — the vibe, each section in turn, and every metaphor and slang term decoded.",
    highlights: [
      "Search the Spotify catalogue, pick a track, and get a structured analysis in Vietnamese: vibe keywords, overview, a section-by-section reading quoting the lyrics, a metaphor and slang decoder, and the core message.",
      "Lyrics pipeline: exact LrcLib match first, then a scored fuzzy search that cleans Spotify titles ('feat.', 'Remastered') and requires an artist match — Vietnamese music has many songs sharing a title.",
      "When LrcLib has nothing, Gemini looks the lyrics up with Google Search grounding; the analysis then runs as a separate JSON-mode call with a response schema, because Gemini rejects tools and JSON output in one request.",
      "Model fallback across free-tier Gemini models in priority order: a 429 parks a model until its quota refills — the server's retry delay for per-minute limits, Google's midnight-Pacific reset for daily ones — and 500/503 moves straight to the next. When every model is parked the request fails fast instead of falling through to billed usage.",
      "Genre-aware prompt — wordplay and flow for rap, narrative for ballads, classical allusions for cải lương, cultural context for international songs. The stored lyrics are always the source text, never the model's retyped copy, and blocked, RECITATION, SAFETY and truncated responses each map to their own message.",
      "Every analysis is cached in PostgreSQL per song, and concurrent requests for the same uncached song share one in-flight generation with a 90s ceiling. Since each cache miss spends AI quota, the analyse endpoint is throttled per client and an Origin-allowlist CSRF check, sharing one list with CORS, stops another site spending it with a visitor's cookies.",
      "Shareable song pages: /song/[id] server-renders the title, cover and summary into Open Graph and Twitter metadata, rendered blocking so preview crawlers that run no JavaScript (Facebook, Zalo) still get a card. The page only reads cached analyses, so a crawler can never spend AI quota, and an unknown song is a real 404.",
      "Cookie-based auth with rotating refresh tokens: hashed tokens grouped into families, reuse of a rotated token revokes the whole family, and a one-time grace window covers tabs racing the same rotation. The client coalesces concurrent refreshes, retries 5xx to ride out a cold-starting database, and after a lost race re-reads the session rather than re-sending the old cookie, which the server would treat as theft.",
      "Profile page with an editable display name, paginated listening history with per-item delete, and a favourites tab. The favourite toggle is optimistic and rolls back if the server refuses; a signed-out tap opens login and completes the favourite afterwards.",
      "Song page over a blurred cover backdrop with a 30-second Deezer preview, a Spotify embed player and a native share sheet (clipboard fallback); trending grid with load-more; Framer Motion transitions throughout.",
    ],
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "NestJS", "Node.js", "PostgreSQL", "Prisma", "SQL", "REST API", "LLM", "Gemini", "JWT", "Jest"],
    // TODO: placeholder image; replace with this project's own screenshot.
    cover: { src: "/images/test.png", alt: "Analyrics song page with vibe keywords and a section-by-section lyrics analysis" },
    links: {
      repos: [
        { label: "Frontend", href: "https://github.com/DatTruong0108/analyrics-fe" },
        { label: "Backend", href: "https://github.com/DatTruong0108/analyrics-be" },
      ],
    },
  },
  {
    id: "evebox",
    title: "EveBox — Event Ticketing Platform",
    org: "Graduation project · 6 people",
    kind: "school",
    period: "Sep 2024 – Aug 2025",
    role: "Frontend, Backend & Code Reviewer",
    glyph: "▣",
    tagline: "An event management and ticketing platform with an AI assistant, personalised suggestions and organiser analytics.",
    highlights: [
      "Co-designed a multi-database backend inspired by microservices principles, applying dependency injection throughout NestJS.",
      "Co-developed a Python service in front of the OpenAI API that normalises responses so the frontend has one error shape to handle.",
      "Brought response latency under 150ms per call using gRPC and file caching.",
      "Implemented JWT authentication and role-based authorisation on every endpoint.",
      "Set the ESLint and review standard for the team — bugs down 30% measured over Jira logs — and led reviews focused on component reuse and API integration.",
      "Introduced GitHub Actions for CI: automated checks, tests and a standardised pipeline.",
    ],
    tech: ["Next.js", "NestJS", "PostgreSQL", "TypeScript", "Tailwind CSS", "Python", "gRPC", "GitHub Actions", "SQL", "React", "Microservices", "REST API"],
    // TODO: placeholder image; replace with this project's own screenshot.
    cover: { src: "/images/test.png", alt: "EveBox event page with ticket selection" },
    // TODO: real repository URLs, and a third entry if the Python AI service has its own repo.
    links: {
      repos: [
        { label: "Frontend", href: "#" },
        { label: "Backend", href: "#" },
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
    highlights: [
      "Built the full authentication flow — email activation, password recovery and validation on both ends — for secure onboarding.",
      "Developed the filtering and sorting system for movie collections, tuning Next.js state and using React Query to cache and synchronise data from three API sources.",
      "Architected the user profile and movie detail modules, including rating, watchlists and AI-driven search results.",
      "Led the refactor of frontend logic into reusable atomic components, cutting duplication across large feature updates.",
    ],
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "NestJS", "PostgreSQL", "React Query", "SQL", "React"],
    // TODO: placeholder image; replace with this project's own screenshot.
    cover: { src: "/images/test.png", alt: "Movie and book discovery results for a natural-language query" },
    // TODO: real repository URLs. Drop to a single unlabelled entry if there is only one repo.
    links: {
      repos: [
        { label: "Frontend", href: "#" },
        { label: "Backend", href: "#" },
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
    summary: "Joined the Dev team and shipped four products through probation.",
    bullets: [
      "Own the VOH AI question widget end to end — embed script, answer page, editor console, API, automation and the GA4/GTM measurement stack.",
      "Built and run, solo, an internal platform for the SEO and media teams: a daily backlink-tracking dashboard fed from Google Sheets, and a real-time duty roster for a 24/7 on-call rotation.",
      "Built the Multishare marketing site across five page groups, bilingual, and handed it to the owning team.",
    ],
    projectIds: ["voh-ai-widget", "backlinks-duty-platform", "multishare-landing"],
  },
  {
    id: "acamar-ai",
    company: "Acamar AI (Anygen AI)",
    role: "API Engineer",
    period: "Feb 2026 – Jun 2026",
    summary: "Core Go APIs for a legal-tech platform serving companies, legal professionals and courts.",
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
// in `tech` and they have no bubble — same as Redis, Cursor, etc.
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
  { id: "nodejs", label: "Node.js", group: "backend" },
  { id: "nestjs", label: "NestJS", group: "backend" },
  { id: "expressjs", label: "ExpressJS", group: "backend" },
  { id: "rest-api", label: "REST API", group: "backend" },
  { id: "grpc", label: "gRPC", group: "backend" },
  { id: "kafka", label: "Kafka", group: "backend" },
  { id: "microservices", label: "Microservices", group: "backend" },
  { id: "redis", label: "Redis", group: "backend" },
  { id: "postgresql", label: "PostgreSQL", group: "data" },
  { id: "mysql", label: "MySQL", group: "data" },
  { id: "sql-server", label: "SQL Server", group: "data" },
  { id: "mongodb", label: "MongoDB", group: "data" },
  { id: "cassandra", label: "Cassandra", group: "data" },
  { id: "elasticsearch", label: "Elasticsearch", group: "data" },
  { id: "git-gitflow", label: "Git / GitFlow", group: "ops" },
  { id: "github-actions", label: "GitHub Actions", group: "ops" },
  { id: "ci-cd", label: "CI/CD", group: "ops" },
  { id: "ga4-gtm", label: "GA4 & GTM", group: "ops", matches: ["GA4", "GTM"] },
  { id: "cursor", label: "Cursor", group: "ops" },
  { id: "claude-cli", label: "Claude CLI", group: "ops" },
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
export const CONTACT: { eyebrow: string; message: string; links: ContactLink[] } = {
  eyebrow: "// end of page",
  message:
    "Thanks for scrolling all the way down. If any of this looks like the kind of work your team needs, I would be glad to talk — I take every opportunity seriously, and I would enjoy building something with you.",
  links: [
    { label: "email", value: "dattantruong.work@gmail.com", href: "mailto:dattantruong.work@gmail.com" },
    { label: "phone", value: "0902 4747 61", href: "tel:+84902474761" },
    // TODO: hrefs are placeholders ("#") until the profile URLs are confirmed.
    { label: "github", value: "https://github.com/DatTruong0108", href: "https://github.com/DatTruong0108" },
    { label: "linkedin", value: "https://linkedin.com/in/dat-tan-truong", href: "https://linkedin.com/in/dat-tan-truong" },
  ],
};

export const FOOTER = {
  credit: "Truong Tan Dat — Fullstack Developer",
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
  stackHeading: "// stack",
  privateSource:
    "Company project — source code is private, so there is no repository link. Happy to walk through the architecture in a conversation.",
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
