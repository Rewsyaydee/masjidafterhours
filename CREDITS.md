# Credits

Every image on this site is either public domain or openly licensed, and none of it is AI-generated. This file is the full attribution record; the same list is published at `/credits` (source: `src/content/credits.ts`).

If you swap an image, update both places.

---

## Drawings — pencil studies, Cairo 1829–1830

The three used are by **Friedrich Maximilian Hessemer** (1800–1860), held by the **Städel Museum, Frankfurt am Main**, and published under the Public Domain Mark (PDM-owner). They were cropped, level-adjusted and recoloured to a single blue ink in `design/bake.js`.

| File on the site | Original | Source |
| --- | --- | --- |
| `/art/ibn-tulun.jpg` | Die Ibn-Ṭūlūn-Moschee in Kairo, 3 January 1830 | [Städel / Commons](https://commons.wikimedia.org/wiki/File:Die_Ibn-%C8%9A%C5%ABl%C5%ABn-Moschee_in_Kairo_(SM_5114z).png) |
| `/art/bulaq.jpg` | Mosque in Bulaq, 7 January 1830 | [Städel / Commons](https://commons.wikimedia.org/wiki/File:Mosque_in_Bulaq_(SM_5119z).png) |
| `/art/cairo-panorama.jpg` | Mosques near Cairo, 1 January 1830 | [Städel / Commons](https://commons.wikimedia.org/wiki/File:Mosques_near_Cairo_(SM_5112z).png) |

## Lithograph — 1849

| File on the site | Original | Licence |
| --- | --- | --- |
| `/art/sultan-hassan-plate.jpg` | Mosque of Sultan Hassan, Cairo — David Roberts RA, lithographed by Louis Haghe, 1849. Wellcome Collection, V0049360. | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) — [source](https://commons.wikimedia.org/wiki/File:Coloured_lithograph_by_Louis_Haghe_after_David_Roberts,_1849_Wellcome_V0049360.jpg) |

Reversed to white ink on blue, cropped and resized.

## Photography — Malaysian mosques

All six were cropped and duotoned into the site's single ink. Adapted versions of the share-alike images remain under their original CC BY-SA licences.

| File on the site | Photograph | Photographer | Licence |
| --- | --- | --- | --- |
| `/photos/dome-symmetry.jpg` | Putra Mosque — dome | P. Hughes (2024) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) — [source](https://commons.wikimedia.org/wiki/File:Putra_Mosque_-_Dome.gif) |
| `/photos/dome-lattice.jpg` | Putra Mosque architecture | Iamsantanubose (2018) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) — [source](https://commons.wikimedia.org/wiki/File:PUTRA_MOSQUE_ARCHITECTURE.jpg) |
| `/photos/arch-stair.jpg` | Federal Territory Mosque, Kuala Lumpur | CEphoto, Uwe Aranas (2014) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) — [source](https://commons.wikimedia.org/wiki/File:Kuala_Lumpur_Malaysia_Federal-Territory-Mosque-06.jpg) |
| `/photos/arcade-pink.jpg` | Inside Putra Mosque | Ariyanto (2025) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) — [source](https://commons.wikimedia.org/wiki/File:Inside_Putrajaya_Masjid_Putra_mosque_2025_01.jpg) |
| `/photos/entrance-people.jpg` | Inside Putra Mosque | Ariyanto (2025) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) — [source](https://commons.wikimedia.org/wiki/File:Inside_Putrajaya_Masjid_Putra_mosque_2025_02.jpg) |
| `/photos/mosque-water.jpg` | Masjid Putra, Putrajaya | Muhammad Faqih | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) — [source](https://commons.wikimedia.org/wiki/File:Masjid_Putra,_Putrajaya.jpg) |

## Type

- **Newsreader** — display serif, SIL Open Font License 1.1, served by Google Fonts via `next/font`.
- **Inter** — body sans, SIL Open Font License 1.1, served by Google Fonts via `next/font`.
- **Geist Mono** — small labels in the admin console, SIL Open Font License 1.1.

## Software

Next.js, React, Tailwind CSS, Playwright (used only to bake the artwork — see `design/`). No paid services, no stock libraries, no AI generation.

## Re-baking the artwork

Source plates live in `design/engravings/`. To regenerate everything in `public/art` and `public/photos`:

```bash
node design/bake.js
```

The script needs Playwright installed outside the app (it is a dev tool, not a dependency). It reads the originals, applies the crop/duotone/level pipeline in a headless canvas, and writes the JPEGs the site ships.
