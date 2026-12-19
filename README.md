# Masjid After Hours Crew — website

A single-page site for a volunteer-run masjid collective, plus a plain-language
content console for the crew and a developer hand-off script.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4** and
no runtime dependencies beyond React, GSAP and Lenis. Everything is static —
there is no database, no CMS and no server to maintain.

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
| Hero | `#home` | Artwork band, headline, buttons, scroll cue, scrolling ticker |
| About us | `#about` | Arch-framed plate, opening statement, mission / vision / purpose |
| Art bands | — | Full-bleed artwork or photography strips with optional captions |
| Programmes | `#programmes` | Programme list; hover reveals a photograph, click opens the detail |
| Join us | `#join` | The blue panel: how joining works, sign-up CTA, contact, ghosted background photo |
| The crew | `#crew` | Who does what, set as a plain register |
| Voices | `#voices` | Short quotes from people who kept coming back |
| Updates | `#updates` | Dated notices; click opens the full note |
| Footer | — | Blue field, contact, navigation, credits, bottom artwork strip |

Plus `/credits`, `/admin` (login), `/admin/console` (content console),
`/admin/preview` (draft preview, noindex), the 404 page, sitemap, robots and a
generated Open Graph image.

The home page order, hidden sections and extra sections are all driven by
`src/content/site.json`. Every public page — home, credits, 404, header and
footer — reads its words and images from that same file.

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
`.arch-crop`, `.cta`, `.art-fade`.

**Artwork** — the drawings and photographs are real 19th-century plates and
CC-licensed photographs of Malaysian mosques, baked to a single blue ink in
`design/bake.js` and shipped as JPEGs in `public/art` and `public/photos`. Every
one is credited on `/credits` and in [`CREDITS.md`](CREDITS.md).

**Motion** — GSAP with Lenis smooth scrolling, modelled on the scroll behaviour
of the reference site the design follows. See [Motion](#motion) below.

---

## Editing content — the client console

Open `/admin` and sign in with the demo credentials in
[`src/lib/admin/credentials.ts`](src/lib/admin/credentials.ts). The console
lives at `/admin/console`.

The client can edit, in plain language:

- **Every section on the page:** hero words, buttons, artwork and scrolling
  messages; About photo, caption, story and mission points; Programmes and
  their pop-up sheets; Join us panel, steps, buttons and background photo;
  Crew, Voices, Updates and every Art band.
- **Every image and media slot:** upload a new image (JPG, PNG or WebP up to
  20MB) or pick an existing website image, then describe it for screen readers
  or mark it as decoration. The browser automatically resizes and compresses
  uploads (roughly 2000px on the long edge, aiming for under 500KB), so the
  client never has to think about pixel sizes. A visual crop control sets the
  focal point; simple presets (Centre, Top, Bottom, Left, Right) work without a
  mouse drag.
- **Hero artwork specifically:** it is its own band above the headline, never
  behind the text. Replace it with any photo, choose Small / Medium / Large,
  and optionally turn on a soft fade-to-paper edge. No hard-coded file path or
  blend mode is involved.
- **Sections:** the **Page sections** screen lists every block in page order.
  Main sections can be shown/hidden and reordered. Art bands and any added
  sections can also be duplicated or removed. The **Add a section** library
  offers Text, Photo gallery, Image, Quote, Call to action and Art band. Every
  added section has sensible fields, accessible output and the site's design
  and motion.
- **Shared parts:** Header menu links and button, Footer words and artwork,
  Site details (brand, logo, browser/Google/social text, contact details),
  the Credits page and the 404 page.

Working rules:

- Edits save automatically on this device: the content draft lives in
  IndexedDB (`mah-admin`), uploaded image blobs live in the same database, and
  a small preview cache lives in `localStorage`. Nothing is written to the live
  website from the console.
- **Preview website** opens `/admin/preview` in the same tab and renders the
  real public components with the current draft, including new, hidden and
  uploaded images. Use **Back to editor** to return. It is marked “Preview only
  — not live yet”, is noindex, and is not in the sitemap.
- **Download changes for developer** validates the draft and downloads one
  self-contained hand-off file,
  `masjid-after-hours-changes-YYYY-MM-DD.json`, containing the content and
  every uploaded image still in use. Send that file to the developer to publish.
- **Start over from live site** clears the device's draft and uploads after a
  confirmation, restoring the published content.
- Old drafts saved under `mah.content.v1` (the earlier copy-only console) are
  migrated automatically on first load, keeping edits and clearing the legacy
  copy after a successful migration.

### Image picker library

`src/content/media-library.json` lists the existing files under `public/art`,
`public/photos` and `public/images` so the client can pick them visually
instead of typing a path. It is regenerated automatically before `npm run dev`
and `npm run build` by `scripts/media-manifest.mjs`, and can also be run
directly with `npm run media:manifest`.

---

## Publishing changes — the developer

The client sends the downloaded `masjid-after-hours-changes-*.json` file.

```bash
# 1. Check the file and see what would change (writes nothing)
npm run content:apply -- path/to/masjid-after-hours-changes-2026-12-19.json --dry-run

# 2. Apply it to the repo
npm run content:apply -- path/to/masjid-after-hours-changes-2026-12-19.json

# 3. Review, verify, then commit and push as usual (Vercel deploys on push)
git diff
npm run test:content
npm run lint
npm run build
git add src/content/site.json public/images/uploads
git commit -m "content: publish client updates"
git push
```

What `content:apply` does:

- Validates the hand-off format, content shape, section IDs/anchors, button and
  nav targets, image descriptions and embedded image data. Invalid files are
  rejected with a list of plain errors and nothing is written.
- Writes the canonical content to `src/content/site.json`.
- Saves referenced uploaded images to `public/images/uploads/<uploadId>.<ext>`
  and rewrites those image references to their public paths.
- Ignores unreferenced uploads, is safe to run twice with the same file
  (idempotent), supports `--root <folder>` for applying to another copy, and
  refuses to overwrite an existing upload file with different bytes.
- Never talks to the network and never publishes automatically. The developer
  remains the one who commits and pushes.

If credits or attributions changed, also update [`CREDITS.md`](CREDITS.md) and
the `design/engravings/` originals as appropriate. Run
`npm run media:manifest` or any dev/build command to refresh the image library
with newly applied uploads.

Tests for the apply tool live in `scripts/apply-content.test.mjs` and use
Node's built-in test runner:

```bash
npm run test:content
```

They cover valid packages, dry runs, idempotent re-runs, shared uploads,
corrupt packages, duplicate IDs/anchors, missing descriptions and refusal to
overwrite different files.

### Content model

- Canonical published data: [`src/content/site.json`](src/content/site.json).
  [`src/content/site.ts`](src/content/site.ts) imports it and gives components a
  typed `site` object; [`src/content/types.ts`](src/content/types.ts) is the
  source of truth for the shape.
- Top-level fields: `version`, `brand`, `seo`, `nav`, `header`, `contact`,
  `footer`, `sections[]`, `creditsPage`, `notFoundPage`.
- `sections` is an ordered list. Each section has `id` (internal, used by
  buttons and nav), `anchor` (DOM id / URL hash), optional `hidden`, `type` and
  `data`.
- Core section types (unique, hide/reorder only): `hero`, `about`,
  `programmes`, `join`, `crew`, `voices`, `updates`. Hero must stay first.
- Prebuilt library (add/duplicate/reorder/hide/delete): `artBand`, `text`,
  `image`, `gallery`, `quote`, `cta`.
- Buttons store `{ label, action, target, note? }`. `action` is `tally` (opens
  the sign-up form at `target`), `section` (`target` is a section id, resolved
  to its anchor) or `url`. Nav items use the same idea with `section` or `url`.
- Images store `{ src, alt, decorative?, focal?: { x, y }, uploadId? }`.
  `uploadId` exists only in admin drafts/hand-off files; `content:apply`
  rewrites it to a public `src` path.

The old flat `site.ts` data shape is gone. The default `site.json` reproduces
the previous published page, section order, anchors and copy.

---

## Images and artwork

- Existing artwork and photographs: `public/art/` and `public/photos/`.
- Client uploads after applying a hand-off file: `public/images/uploads/`.
  These files are committed alongside `src/content/site.json`.
- The admin references uploaded images by a draft `uploadId`; previews resolve
  that id to a browser blob URL, while the published site uses the optimized
  public path. Uploaded images are automatically stored and exported only when
  still referenced.
- `focal` is a percentage point (0–100) mapped to CSS `object-position`.
- Leave an image empty to show the designed placeholder (no broken image
  icons). Existing core sections ship with real images as defaults.

### Replacing baked artwork at the source

The baked plates are generated, not hand-edited. Originals live in
`design/engravings/`; the pipeline is `design/bake.js`:

```bash
node design/bake.js
```

It runs the originals through a headless canvas (Playwright) applying the
crop → duotone → level → JPEG-steps, and writes `public/art/*.jpg` and
`public/photos/*.jpg`. Playwright is a dev tool only — it is not a dependency of
the app and nothing in the build needs it.

Most day-to-day changes should go through the admin console's image picker
instead. The bake pipeline remains for creating new baked plates from source
originals.

### Logo

The site ships with a stacked text wordmark (three lines from
`brand.wordmarkLines`). Uploading or choosing a logo in **Site details** sets
`brand.logo` and replaces the text wordmark in the header, footer, credits page
and 404 page. Clearing the logo falls back to the text wordmark automatically.

---

## The volunteer form (Tally)

Registration is on hold, so the site uses the Tally form as a popup:

- URL: `https://tally.so/r/VLd5WJ` (stored as the target of buttons whose
  action is “Opens the sign-up form”)
- `src/lib/tally.ts` loads the Tally embed script on first click and calls
  `Tally.openPopup()`
- The button is still a real `<a href>`, so if the script is blocked or slow the
  form opens in a new tab instead

To change the form link, edit it on the relevant button(s) in the admin console
(Header, Hero, Join us, Programmes pop-up) or in `src/content/site.json`.

---

## Admin console security (demo only)

> **⚠️ This is not secure authentication.** The demo credentials are compiled
> into the client bundle and the session is a `sessionStorage` flag. It keeps a
> visitor out of the console; it does not protect anything. Do not put
> confidential information behind it. The console has no backend, so it cannot
> write to the live site or read other people's data. Before this is used for
> real authentication, replace the gate with a real provider (Vercel password
> protection, Auth0, Clerk, or server-side sessions).

`/admin` (and `/admin/preview`) are disallowed in `robots.txt` and carry
`noindex`. The preview route is also guarded by the same demo session check.
The hand-off flow is intentionally developer-published: the client's browser
never holds deployment or repository credentials.

---

## Project structure

```
src/
├─ app/
│  ├─ layout.tsx              fonts, metadata from site.json, global styles
│  ├─ page.tsx                home page: header, section renderer, footer, motion
│  ├─ globals.css             design tokens, utility classes, artwork fade
│  ├─ not-found.tsx           editable 404 page
│  ├─ credits/page.tsx        editable credits page
│  ├─ icon.svg
│  ├─ robots.ts / sitemap.ts / opengraph-image.tsx
│  └─ admin/
│     ├─ layout.tsx           noindex metadata
│     ├─ page.tsx             login
│     ├─ console/             content console (session guarded)
│     └─ preview/             draft preview using the public components
├─ components/
│  ├─ site/                   header, footer, wordmark, ticker, plate, modal, CTA
│  ├─ motion/                 GSAP + Lenis scroll layer and text split
│  ├─ sections/               core sections + prebuilt editable sections
│  ├─ page/section-renderer.tsx  shared ordered renderer for public + preview
│  ├─ media/                  AppImage (blob-safe next/image), Media, placeholder art
│  └─ admin/                  console shell, editors, field controls, image picker
├─ content/
│  ├─ types.ts                typed content model
│  ├─ site.json               canonical published content
│  ├─ site.ts                 typed `site` export
│  ├─ index.ts                content entry point
│  └─ media-library.json      generated list of existing images for the picker
├─ lib/
│  ├─ admin/                  IndexedDB stores, image processing, migration,
│  │                          hand-off builder, draft validation, draft hook
│  ├─ content/                link/button resolvers, media helpers, defaults, mutations
│  ├─ tally.ts                Tally popup loader
│  └─ cn.ts
scripts/
├─ apply-content.mjs          developer hand-off apply command
├─ apply-content.test.mjs     Node test suite for the apply tool
└─ media-manifest.mjs         regenerates media-library.json from public/
design/
├─ engravings/                original drawings and photographs
└─ bake.js                    artwork pipeline (dev only)
public/
├─ art/                       baked plates
├─ photos/                    baked duotone photographs
└─ images/uploads/            created by content:apply for client uploads
```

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
| Paragraphs, lists, rows rise in | about, programmes, crew, updates, prebuilt sections, footer | `y` + `opacity`, reversing on the way back up |
| Artwork bands close like a curtain | art bands, band-layout image sections, footer plate | two clipped halves sliding from ±18 %, then a slow parallax |
| Blue panels arrive | join us, blue call-to-action | scale `0.965` → `1` |
| Header leaves, then returns | sticky header | `yPercent` −120 on the way down, 0 on the way up |

**Declaring motion in markup.** Sections stay server components; they opt in with
a data attribute and the motion layer does the rest.

| Attribute | Effect |
| --- | --- |
| `data-mo="headline"` | splits the element into words and scrubs them to full ink |
| `data-mo="rise"` | fades and lifts one block |
| `data-mo="stagger"` | lifts the element's children, one after another |
| `data-mo="rows"` | the same, tuned for long registers |
| `data-mo="plate"` | curtain + parallax for an artwork band |
| `data-mo="cta"` | the arrival scale for blue panels |

The hero is the exception: it uses `.hero-line` for the characters and
`data-mo="hero-plate"` / `data-mo="hero-fade"` for the artwork and copy. The
layer tolerates hidden sections (for example a hidden hero or no art bands).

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
- Images carry an editable description or are explicitly marked decorative;
  audit the live content from the admin validation before downloading changes
- All motion is disabled under `prefers-reduced-motion`, and the page is legible
  without JavaScript at all
- Images go through `next/image` (AVIF/WebP, lazy by default, hero prioritised);
  admin blob previews render unoptimised through the shared `AppImage` wrapper
- Fonts are self-hosted through `next/font` — no third-party request, no layout
  shift
- Two motion dependencies only (GSAP, Lenis) — no UI kit, no icon library
- The admin console is keyboard-operable, labelled and usable from 375px up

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

Keep `seo.url` in `src/content/site.json` aligned with the domain that is
actually live, so canonical and Open Graph links stay correct. The client can
edit it under **Site details**; the admin validation checks it starts with
`https://`.

**Branches:** `main` is the current site and what production builds.

---

## Scope

Included: one-page responsive site with editable ordered sections and prebuilt
section library, programme and notice pop-ups, contact links, editable credits
and 404 pages, plain-language admin console with browser-local drafts, image
upload/resize/compression/crop, draft preview, single-file hand-off, developer
apply command with tests, accessibility, reduced-motion support, Vercel
deployment.

Not included: database, real authentication, live publishing from the browser,
rich-text/HTML page builder, new arbitrary pages, member records, payments,
custom domain. Registration intentionally opens the Tally form.
