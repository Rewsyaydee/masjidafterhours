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
| Hero | `#home` | Engraving band, headline, scroll cue, running ticker |
| About us | `#about` | Arch-framed plate, opening statement, mission / vision / purpose |
| Art break | — | Full-bleed 1849 lithograph, white ink on blue |
| Programmes | `#programmes` | The programme list; hover reveals a photograph, click opens the detail |
| Join us | `#join` | The one blue panel: how joining works, Tally CTA, contact |
| The crew | `#crew` | Who does what, set as a plain register |
| Voices | `#voices` | Three short quotes from people who kept coming back |
| Art break | — | Full-bleed duotone photograph, the stair to the roof |
| Updates | `#updates` | Dated notices; click opens the full note |
| Footer | — | Blue field, contact, navigation, credits, pencil strip |

Plus `/credits`, `/admin` (login) and `/admin/console` (content console).

---

## The design

One ink, one paper, hairlines, no cards.

| Token | Value | Used for |
| --- | --- | --- |
| `--color-blue` | `#2A2ECD` | All type, rules, the panel, the plates |
| `--color-paper` | `#FCFCFC` | Page ground |
| `--color-ink` | `#060B18` | Body copy (reads as black) |
| `--color-rule` | `rgba(42,46,205,0.24)` | Every hairline |

**Type** — Newsreader 300 for display (uppercase, `-0.055em` tracking), Inter for
body and labels, both served by `next/font`. Utility classes live in
`src/app/globals.css`: `.mast`, `.statement`, `.label`, `.rule`, `.pill`,
`.arch-crop`.

**Artwork** — the drawings and photographs are real 19th-century plates and
CC-licensed photographs of Malaysian mosques, baked to a single blue ink in
`design/bake.js` and shipped as JPEGs in `public/art` and `public/photos`. Every
one is credited on `/credits` and in [`CREDITS.md`](CREDITS.md).

**Motion** — GSAP with Lenis smooth scrolling, modelled on the scroll behaviour
of the reference site the design follows. See [Motion](#motion) below.

---

## Editing content

**All copy lives in one file: [`src/content/site.ts`](src/content/site.ts).**

Nothing is hard-coded in components. Change a string, save, and the section
updates. The file is grouped in the same order as the page:

```
brand      → name, initials, tagline, logo path
seo        → page title, description, canonical URL
nav        → navigation labels + anchors
hero       → eyebrow, headline lines, intro, buttons, image
about      → story, mission / vision / purpose, plate
programmes → section copy + the programme entries
updates    → section copy + the notices
join       → the blue panel: copy, steps, CTAs
crew       → names and roles (sample data — replace it)
voices     → the three quotes
ticker     → the running line under the hero
contact    → email, location, note
footer     → tagline, note, legal line
```

Types for every field are in [`src/content/types.ts`](src/content/types.ts), so
the editor underlines a mistake before it reaches production.

### Headline lines

`hero.title` and `join.title` are arrays — one entry per line:

```ts
title: [
  { text: "The masjid is still" },
  { text: "awake.", accent: true },   // accent = italic
  { text: "So are we." },
],
```

### Adding a programme

Copy an entry in `programmes.items` and change the values:

```ts
{
  id: "friday-tea",                  // unique, used as the React key
  title: "Friday Tea",
  category: "community",             // circles | service | community | ramadan
  summary: "One line, shown in the list.",
  detail: "The longer note, shown when the row is opened.",
  image: { src: "/photos/mosque-water.jpg", alt: "Describe the photo" },
  status: "Every other Friday",      // honest status — no invented dates
}
```

---

## Images

Photographs are referenced by public path:

```ts
image: {
  src: "/photos/arcade-pink.jpg",
  alt: "A run of pointed arches along a mosque arcade",
  focal: "center",
},
```

Leave `src` empty and a designed placeholder is rendered instead — no broken
image icons, ever.

**Guidelines:** at least 1500px wide, under ~600KB, JPG. Next.js serves AVIF/WebP
and handles sizing.

### Replacing the artwork

The baked plates are generated, not hand-edited. Originals live in
`design/engravings/`; the pipeline is `design/bake.js`:

```bash
node design/bake.js
```

It runs the originals through a headless canvas (Playwright) applying the
crop → duotone → level → JPEG-steps, and writes `public/art/*.jpg` and
`public/photos/*.jpg`. Playwright is a dev tool only — it is not a dependency of
the app and nothing in the build needs it.

To use a different drawing or photograph, drop the new original into
`design/engravings/`, add a line to the `JOBS` table at the top of `bake.js`, and
re-run it.

### Replacing the logo

The real mark is still being designed, so the site ships a text wordmark set in
Newsreader — three lines, defined once in
[`src/components/site/wordmark.tsx`](src/components/site/wordmark.tsx) and used
in the header, footer and 404 page.

Replace that component with an `<Image>` of the real logo and every instance
changes with it. `brand.logoSrc` is kept in the content file for a future
file-based logo.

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

**Credentials:** `admin123` / `buildwebsitewithsyedi`

### ⚠️ This is not secure authentication

The credentials are compiled into the client bundle and the session is a
`sessionStorage` flag. It keeps a visitor out of the console; it does not protect
anything. Do not put confidential information behind it. Before this is used for
real, replace the gate with a real provider (Vercel password protection, Auth0,
Clerk, or Next.js middleware with server-side sessions).

`/admin` is disallowed in `robots.txt` and carries `noindex`.

### How the console works

- Edits are held in `localStorage` (key `mah.content.draft`) — a draft, never a
  live write
- "Published copy" discards the draft; "Reset" clears everything
- **Export** downloads `masjid-after-hours-content.json`
- A developer pastes those values into `src/content/site.ts` and redeploys

The console is intentionally modular: `src/components/admin/tabs/*` is one file
per tab, and every field is described in `src/components/admin/field.tsx`.

---

## Project structure

```
src/
├─ app/
│  ├─ layout.tsx            fonts, metadata, global styles
│  ├─ page.tsx              the public single page
│  ├─ globals.css           design tokens + utility classes
│  ├─ not-found.tsx
│  ├─ credits/page.tsx      image and type attribution
│  ├─ icon.svg
│  ├─ robots.ts / sitemap.ts / opengraph-image.tsx
│  └─ admin/
│     ├─ layout.tsx         noindex metadata
│     ├─ page.tsx           login
│     └─ console/           the content console
├─ components/
│  ├─ site/                 header, footer, wordmark, ticker, plate
│  ├─ motion/               the GSAP + Lenis scroll layer
│  ├─ sections/             hero, about, art-band, programmes, join-cta, crew,
│  │                        voices, updates
│  ├─ media/                next/image wrapper + designed placeholder art
│  └─ admin/                console UI, one file per tab
├─ content/                 all copy, typed — site.ts, types.ts, credits.ts
└─ lib/                     cn, tally, admin helpers
design/
├─ engravings/              original drawings and photographs
└─ bake.js                  artwork pipeline (dev only)
public/
├─ art/                     baked plates
└─ photos/                  baked duotone photographs
```

---

## Deployment (Vercel)

The project is connected to the GitHub repo, so **Vercel deploys on push** — no
CLI needed for everyday work:

| Push to | Result |
| --- | --- |
| `main` | production — `https://masjid-after-hours.vercel.app` |
| any other branch | a preview deployment for that branch |

```bash
npx vercel          # manual preview deployment, if ever needed
npx vercel --prod   # manual production deployment
```

The project link is cached in `.vercel/project.json`; the live connection lives in
the Vercel dashboard (project → Settings → Git). Keep `seo.url` in
`src/content/site.ts` aligned with the domain that is actually live, so canonical
and Open Graph links stay correct.

**Branches:** `main` is the current site (v2) and what production builds.
`redesign/v2` is the same commit, kept as the name the redesign was reviewed
under. The original v1 site is not on a branch — it is still redeployable from
Vercel's deployment list if anything should ever be rolled back.

---

## Motion

The scroll behaviour is modelled on the reference site the design follows, and
lives in one file: `src/components/motion/motion-layer.tsx`. It is mounted once
at the end of the page and returns nothing.

**The stack** is GSAP 3 with Lenis for smooth scrolling. The reference uses
GreenSock's paid `ScrollSmoother`; Lenis does the same job with the same feel and
is MIT licensed, which keeps the project free of recurring costs.

**What it does**

| Move | Where | How |
| --- | --- | --- |
| Smooth scroll, gliding anchors | whole page | Lenis, driven by `gsap.ticker` |
| Band settles, headline assembles | hero | one intro timeline, characters at `stagger 0.022` |
| Headings fill in from pale ink | every section title | words scrubbed from `opacity .14` to `1` |
| Paragraphs, lists, rows rise in | about, programmes, crew, updates, footer | `y` + `opacity`, reversing on the way back up |
| Engraving bands close like a curtain | the two art breaks | two clipped halves sliding from ±18 %, then a slow parallax |
| Blue panel arrives | join us | scale `0.965` → `1` |
| Header leaves, then returns | sticky header | `yPercent` −120 on the way down, 0 on the way up |

**Declaring motion in markup.** Sections stay server components; they opt in with
a data attribute and the motion layer does the rest.

| Attribute | Effect |
| --- | --- |
| `data-mo="headline"` | splits the element into words and scrubs them to full ink |
| `data-mo="rise"` | fades and lifts one block |
| `data-mo="stagger"` | lifts the element's children, one after another |
| `data-mo="rows"` | the same, tuned for long registers |
| `data-mo="plate"` | curtain + parallax for an engraving band |
| `data-mo="cta"` | the arrival scale for the blue panel |

The hero is the exception: it uses `.hero-line` for the characters and
`data-mo="hero-plate"` / `hero-fade` for the plate and eyebrow.

**Two rules to keep**

- Everything must be legible without motion. Nothing in the CSS hides content
  until JS runs: the page at rest is the finished design, and the motion only
  re-arranges how it arrives.
- Every timeline is created inside a `gsap.context`, and the split text is
  restored on unmount, so React's strict-mode double mount cannot leave the page
  half-animated.

**Reduced motion.** With `prefers-reduced-motion: reduce` the layer returns before
doing anything: no Lenis, no split text, no timelines. The page is static and
complete. The same is true if JavaScript never arrives.

---

## Accessibility & performance notes

- Semantic landmarks, one `h1`, visible focus rings, skip link
- `aria-expanded` / `aria-controls` on the mobile menu; Escape closes overlays
- All motion is disabled under `prefers-reduced-motion`, and the page is legible
  without JavaScript at all
- Images go through `next/image` (AVIF/WebP, lazy by default, hero prioritised)
- Fonts are self-hosted through `next/font` — no third-party request, no layout
  shift
- Two motion dependencies only (GSAP, Lenis) — no UI kit, no icon library

---

## Scope

Included: one-page responsive site, programme list with detail sheets, notice
list with readable notes, contact links, a credits page, demo admin console,
Vercel deployment.

Not included: database, real authentication, CMS, dynamic publishing, member
records, payments, custom domain. Registration is intentionally a placeholder
that opens the Tally form.
