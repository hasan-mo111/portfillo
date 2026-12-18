# Hasan Mohamad — Portfolio

**حسن محمد | مهندس روبوتات ومطور برمجيات شامل**

Portfolio of **Hasan Mohamad** — Robotics & Intelligent Systems engineer and Full-Stack developer.  
Live site: **https://portfillo-hasan.vercel.app/**

Bilingual (English / العربية with full RTL), dark/light themes, interactive CLI terminal, project showcase, and a one-page A4 CV (live preview, print, and downloadable EN/AR PDFs).

---

## Tech Stack

- **React 19** + **TypeScript** + **Vite 6**
- **Tailwind CSS v4** (class-based dark mode via `@custom-variant dark`)
- **Motion** (framer-motion) for subtle animations
- **lucide-react** icons
- **Build-time pre-rendering** (Vite SSR + `react-dom/server` + `hydrateRoot`) — the production HTML ships with all content already in the DOM for SEO and fast first paint
- **Vercel Serverless Function** (`api/contact.ts`) for the contact form via [Resend](https://resend.com)

## Features

- **3D point-cloud portrait**: the hero renders a real-time 3D point cloud generated from the real portrait photo on Canvas 2D. The photo is flood-masked and progressively downscaled, then edge-preserving bilateral smoothing + an adaptive k-means palette keep the real face colours clean and recognisable; each dot is a crisp graded sprite over a gentle head/torso depth relief with soft form shading, additive rim light, subtle sparkles, orbit ring, ambient dust, scan beam and a particle-dissolve base. Supports idle sway, cursor parallax, drag-to-rotate (mouse/touch), arrow-key rotation, respects `prefers-reduced-motion`, pauses off-screen, and falls back to the photo when JS/canvas is unavailable.
- **3D & immersive web skills**: flagship skills card for 3D web / WebGL / motion capabilities with a rotating CSS wireframe cube, plus compact 3D/motion capability bars in the hero card.
- **SEO / Social**: canonical URL, Open Graph + Twitter cards with generated 1200×630 OG images (EN/AR), JSON-LD `Person` schema, `robots.txt`, `sitemap.xml`, favicons, Apple touch icon, and web manifest.
- **i18n + RTL**: complete EN/AR translations for every section (including projects, skills, contact form and terminal). Switching language updates `<html lang dir>`, page title/meta description, and persists in `localStorage` (`portfolio-lang`). Layout uses logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `border-s-*`, `start/end`).
- **Theme**: dark/light toggle persisted in `localStorage` (`portfolio-theme`), restored before first paint to avoid flashing.
- **Interactive terminal**: quick commands, Arabic command aliases (`مساعدة`, `مشاريع`, `طامورة`, …), and scrolling restricted to the terminal viewport.
- **Contact form**: name/email/subject/message with honeypot anti-spam. Sends through `/api/contact` (Resend); if email is not configured it gracefully falls back to opening the visitor's mail client.
- **CV**: on-screen A4 preview modal + print stylesheet + one-page PDF downloads (`/cv/Hasan-Mohamad-CV-EN.pdf`, `/cv/Hasan-Mohamad-CV-AR.pdf`).

## Getting Started

```bash
npm install
npm run dev        # http://localhost:3000
```

### Production build

```bash
npm run build
```

This runs three steps:

1. `vite build` — builds the client bundle into `dist/`
2. `vite build --ssr src/entry-server.tsx --outDir .ssr` — builds the SSR bundle
3. `node scripts/prerender.mjs` — renders the app and injects static HTML into `dist/index.html`; the client hydrates it with `hydrateRoot`

Preview locally:

```bash
npm run preview
```

Other scripts: `npm run build:client`, `npm run prerender`, `npm run lint` (`tsc --noEmit`), `npm run clean`.

## Contact Form Email (optional but recommended)

The form works immediately via `mailto:` fallback. To deliver submissions straight to your inbox:

1. Create a free API key at <https://resend.com/api-keys>.
2. In **Vercel → Project → Settings → Environment Variables**, add:

| Variable | Description |
| --- | --- |
| `RESEND_API_KEY` | Resend API key (`re_...`) |
| `CONTACT_TO_EMAIL` | Destination inbox (defaults to `hassan0980490620@gmail.com`) |
| `CONTACT_FROM_EMAIL` | Verified sender; defaults to `Portfolio Contact <onboarding@resend.dev>` (can only send to your own Resend account email until you verify a custom domain) |

3. Redeploy. Without `RESEND_API_KEY`, `POST /api/contact` returns `503` and the client falls back to `mailto:`.

See `.env.example`.

## Regenerating the CV PDFs

With the site built and `npm run preview` running on port `4173`:

```bash
chromium --headless=new --no-sandbox --disable-gpu --no-pdf-header-footer \
  --virtual-time-budget=6000 --print-to-pdf=public/cv/Hasan-Mohamad-CV-EN.pdf \
  "http://localhost:4173/?lang=en"

chromium --headless=new --no-sandbox --disable-gpu --no-pdf-header-footer \
  --virtual-time-budget=6000 --print-to-pdf=public/cv/Hasan-Mohamad-CV-AR.pdf \
  "http://localhost:4173/?lang=ar"
```

`?lang=ar` is supported by the app and also sets the document direction for printing.

## Project Structure

```
api/contact.ts              Vercel serverless contact endpoint (Resend)
public/                     Static assets: icons, OG images, web manifest, CV PDFs
  cv/                       Hasan-Mohamad-CV-EN.pdf, Hasan-Mohamad-CV-AR.pdf
scripts/prerender.mjs       Injects SSR HTML into dist/index.html
src/
  entry-server.tsx          SSR entry (renderToString)
  main.tsx                  Client entry (hydrateRoot / createRoot)
  page.tsx                  Main page: theme/language state, meta sync, layout
  data/
    portfolioData.ts        Personal info, experience, education, projects, skills
    translations.ts         EN/AR dictionaries
  components/
    Navbar, HeroSection, ExperienceSection, EducationSection,
    ProjectsGallery, SkillsSection, InteractiveTerminal,
    ContactSection, PrintableCV, CVPreviewModal
  index.css                 Tailwind, theme tokens, glass cards, print styles
index.html                  Meta tags, JSON-LD, theme/lang pre-paint script
vercel.json                 Cache + security headers
```

## Custom Domain

Updates to `index.html` (canonical, Open Graph URLs), `public/robots.txt`, `public/sitemap.xml` and the JSON-LD block currently point to `https://portfillo-hasan.vercel.app/`. When a custom domain is connected, replace that origin in those four files (and the JSON-LD `sameAs` if desired), then redeploy.
