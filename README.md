# Masjid After Hours Crew — website

A single-page site for a volunteer-run masjid collective, plus a small content
console behind a demo login.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4** and no
runtime dependencies beyond React. Everything is static — there is no database,
no CMS and no server to maintain.

---

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
```

Node 20+ is required.

---

## What is on the site

| Section | Anchor | What it does |
| --- | --- | --- |
| Home / Hero | `#home` | Headline, introduction, volunteer CTA, arch portrait, values marquee |
| About us | `#about` | Story, three principles, mission / vision / purpose panel |
| Programmes | `#programmes` | Filterable programme cards, one featured card |
| Updates | `#updates` | Editorial blog preview with a readable sample-post dialog |
| Join us / Contact | `#join` | Registration preview, Tally popup CTA, contact details |

Plus `/admin` (login) and `/admin/console` (content console).

---

## Editing content

**All copy lives in one file: [`src/content/site.ts`](src/content/site.ts).**

Nothing is hard-coded in components. Change a string, save, and the section
updates. The file is grouped in the same order as the page:

```
brand      → name, initials, tagline, logo path
seo        → page title, description, canonical URL
nav        → navigation labels + anchors
hero       → eyebrow, headline lines, intro, buttons, chips
about      → story, principles, mission / vision / purpose, values
programmes → section copy + the programme cards
updates    → section copy + the sample posts
join       → registration copy, preview fields, steps
contact    → email, location, note
footer     → tagline, note, legal line
```

Types for every field are in [`src/content/types.ts`](src/content/types.ts), so
the editor underlines a mistake before it reaches production.

### Headline lines

```ts
title: [
  { text: "The masjid is still" },
  { text: "awake.", accent: true },   // accent = serif italic blue
  { text: "So are we." },
],
```

### Adding a programme

Copy an object inside `programmes.items`, give it a unique `id`, and it appears
in the grid automatically. `featured: true` moves one card into the large
featured slot (only the first featured item is used).

Categories are limited to `circles`, `service`, `community` and `ramadan`; the
filter pills are generated from `programmes.filters`.

> Please keep `status` honest — the site should not claim dates, attendance
> figures or outcomes that did not happen.

---

## Adding photographs

1. Save the image in `public/images/…`, e.g.
   `public/images/programmes/after-isha-circles.jpg`
2. Set the path on the matching image:

```ts
image: {
  src: "/images/programmes/after-isha-circles.jpg",
  alt: "Crew members setting up mats before an After Isha circle",
  focal: "center",
},
```

Leave `src` empty and the site renders a designed placeholder instead — no
broken-image icons, ever.

**Guidelines:** at least 1600px wide, under ~400KB, JPG or WebP, no text burned
into the image. Next.js converts and serves AVIF/WebP automatically.

`focal` controls which part of the photo survives cropping: `center` (default),
`top`, `bottom`, `left`, `right`.

### Replacing the logo

The real mark is still being designed, so the site ships a monogram tile.

1. Drop the file in `public/images/logo.svg`
2. In `src/content/site.ts`, set `logoSrc: "/images/logo.svg"`

The placeholder disappears; nothing else changes.

---

## The volunteer form (Tally)

Registration is on hold, so the site uses the Tally form as a popup:

- URL: `https://tally.so/r/VLd5WJ`
- Configured in `src/content/site.ts` as `hero.primaryCta` / `join.primaryCta`
- `src/lib/tally.ts` loads the Tally embed script on first click and calls
  `Tally.openPopup()`
- The button is still a real `<a href>`, so if the script is blocked or slow the
  form opens in a new tab instead

Swap the URL in one place when the real registration form is ready.

---

## Admin console (demo)

- `/admin` — login
- `/admin/console` — copy, programmes, updates, media and export

**Credentials**

```
username: admin123
password: buildwebsitewithsyedi
```

### ⚠️ This is not secure authentication

The credentials are compiled into the client bundle and are readable by anyone
who opens developer tools. The gate exists so the client can see and demonstrate
the console — it must never protect confidential data.

Before this becomes a real CMS:

1. Move the check to a server route or use a real provider (NextAuth, Clerk,
   Supabase Auth, …).
2. Replace `src/lib/admin/session.ts` with real session cookies.
3. Implement the `ContentAdapter` interface in
   [`src/lib/admin/content-store.ts`](src/lib/admin/content-store.ts) against an
   API. The console UI does not need to change.

### How the console works

- Edits are held in React state and mirrored to `localStorage`
  (`mah.content.v1`), **in that browser only**.
- Nothing is published. There is no backend and no live preview of the public
  page.
- The Export tab downloads `masjid-after-hours-content.json`. A developer applies
  the values to `src/content/site.ts` and redeploys.
- Logging out clears the session flag; the draft stays until **Reset** is used.
- Stored drafts are merged over the shipped content, so an older draft can never
  break a newer site.

---

## Project structure

```
src/
├─ app/
│  ├─ layout.tsx            fonts, metadata, global styles
│  ├─ page.tsx              the public single page
│  ├─ globals.css           design tokens + utility classes
│  ├─ not-found.tsx
│  ├─ icon.svg
│  └─ admin/
│     ├─ layout.tsx         noindex metadata
│     ├─ page.tsx           login
│     └─ console/           guard + console shell + tabs
├─ components/
│  ├─ sections/             hero, about, programmes, updates, join
│  ├─ site/                 header, footer, logo, marquee, reveal, CTA
│  ├─ media/                <Media> + designed placeholder artwork
│  └─ admin/                fields, image slot, tab nav, tab panels
├─ content/                 all copy and content (start here)
└─ lib/
   ├─ tally.ts              popup loader with fallback
   ├─ cn.ts
   └─ admin/                credentials, session, content store
```

### Design tokens

Colours, fonts, radii and shadows are declared once at the top of
`src/app/globals.css` in the `@theme` block:

```css
--color-ink: #060b18;
--color-blue: #1b39e0;
--color-ice: #f1f5ff;
--font-serif: Instrument Serif;
--font-sans: Instrument Sans;
```

Change them there and the whole site follows.

---

## Deployment (Vercel)

The project is a standard Next.js app and needs no configuration.

**From the dashboard:** import the repository on vercel.com, keep the detected
settings, deploy.

**From the CLI:**

```bash
npx vercel          # preview deployment
npx vercel --prod   # production
```

After the first deploy, update `seo.url` in `src/content/site.ts` to the real
domain so canonical and Open Graph links are correct.

---

## Accessibility & performance notes

- Semantic landmarks, one `h1`, visible focus rings, skip link
- `aria-expanded` / `aria-controls` on the mobile menu; Escape closes overlays
- Reveal animations are CSS-only and disabled under
  `prefers-reduced-motion`; a `<noscript>` rule keeps content visible without JS
- Images go through `next/image` (AVIF/WebP, lazy by default, hero prioritised)
- Fonts are self-hosted through `next/font` — no third-party request, no layout
  shift
- No icon library, no animation library, no UI kit

---

## Scope

Included: one-page responsive site, static programme gallery, static blog
previews, contact links, demo admin console, Vercel deployment.

Not included: database, real authentication, CMS, dynamic blog publishing,
member records, payments, custom domain. Registration is intentionally a
placeholder that opens the Tally form.
