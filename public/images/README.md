# Images

Drop real photographs here, then point the matching `image.src` at them in
`src/content/site.ts`. Until then the site renders designed placeholders.

```
public/images/
├─ logo.svg                     ← the real logo (see brand.logoSrc)
├─ crew-after-hours.jpg         ← hero portrait (portrait crop, 4:5)
├─ about-the-crew.jpg           ← about section (portrait crop, 4:5)
├─ programmes/
│  ├─ after-isha-circles.jpg
│  ├─ masjid-clean-up-days.jpg
│  ├─ ramadan-nights.jpg
│  ├─ newcomer-welcome-nights.jpg
│  ├─ youth-qiyam.jpg
│  └─ food-and-company.jpg
└─ updates/
   ├─ why-we-started-staying-back.jpg
   ├─ what-a-clean-up-day-looks-like.jpg
   ├─ the-person-at-the-door.jpg
   └─ building-a-crew-not-a-committee.jpg
```

**Guidelines**

- At least 1600px on the long edge, under ~400KB each
- JPG or WebP, sRGB, no text burned into the image
- Landscape (4:3 or 16:9) for programme and article covers
- Portrait (4:5) for the hero and about arches — the top of the frame is
  rounded, so keep faces below the top third
- Write real alt text; it is required by the content types

Next.js optimises and serves these as AVIF/WebP; do not pre-compress to a
thumbnail.
