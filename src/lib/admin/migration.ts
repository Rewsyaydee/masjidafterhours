import type {
  AboutSection,
  Button,
  CrewSection,
  FooterContent,
  HeroSection,
  ImageRef,
  JoinSection,
  NavItem,
  PageSection,
  ProgrammesSection,
  SiteContent,
  TitleLine,
  UpdatesSection,
  VoicesSection,
} from "@/content";
import { cloneData } from "@/lib/content/defaults";

/**
 * Migrates an old `mah.content.v1` localStorage draft into the v2 content
 * shape. It overlays edits from the old flat structure onto the published
 * defaults so nothing the client changed is lost.
 */

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

function str(record: UnknownRecord | null, key: string, fallback: string): string {
  const value = record?.[key];
  return typeof value === "string" ? value : fallback;
}

function stringList(record: UnknownRecord | null, key: string): string[] | null {
  const value = record?.[key];
  if (!Array.isArray(value)) return null;
  return value.filter((item): item is string => typeof item === "string");
}

function focalFromLegacy(value: unknown): { x: number; y: number } | undefined {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const point = value as UnknownRecord;
    if (typeof point.x === "number" && typeof point.y === "number") {
      return { x: point.x, y: point.y };
    }
  }
  switch (value) {
    case "top":
      return { x: 50, y: 22 };
    case "bottom":
      return { x: 50, y: 78 };
    case "left":
      return { x: 22, y: 50 };
    case "right":
      return { x: 78, y: 50 };
    case "center":
      return { x: 50, y: 50 };
    default:
      return undefined;
  }
}

function readImage(value: unknown, fallback: ImageRef): ImageRef {
  const record = asRecord(value);
  if (!record) return fallback;
  const src = typeof record.src === "string" ? record.src : fallback.src;
  const alt = typeof record.alt === "string" ? record.alt : fallback.alt;
  const focal = focalFromLegacy(record.focal);
  return {
    ...fallback,
    src,
    alt,
    ...(focal ? { focal } : {}),
  };
}

function readButton(value: unknown, fallback: Button): Button {
  const record = asRecord(value);
  if (!record) return fallback;
  const label = str(record, "label", fallback.label);
  const href = str(record, "href", "");
  const note = typeof record.note === "string" ? record.note : fallback.note;
  if (!href) return { ...fallback, label, ...(note ? { note } : {}) };
  return {
    label,
    action: record.tally === true ? "tally" : href.startsWith("#") ? "section" : "url",
    target: href.startsWith("#") ? (href === "#home" ? "hero" : href.slice(1)) : href,
    ...(note ? { note } : {}),
  };
}

function readTitleLines(value: unknown, fallback: TitleLine[]): TitleLine[] {
  if (!Array.isArray(value)) return fallback;
  const lines = value
    .map((item) => {
      const record = asRecord(item);
      if (!record || typeof record.text !== "string") return null;
      return record.accent ? { text: record.text, accent: true } : { text: record.text };
    })
    .filter((item): item is TitleLine => Boolean(item));
  return lines.length ? lines : fallback;
}

function findSection<T extends PageSection["type"]>(
  sections: PageSection[],
  type: T,
): Extract<PageSection, { type: T }> | undefined {
  return sections.find((section): section is Extract<PageSection, { type: T }> => section.type === type);
}

export function migrateLegacyDraft(input: unknown, defaults: SiteContent): SiteContent {
  const legacy = asRecord(input);
  const base = cloneData(defaults);
  if (!legacy) return base;

  const oldBrand = asRecord(legacy.brand);
  if (oldBrand) {
    base.brand = {
      ...base.brand,
      name: str(oldBrand, "name", base.brand.name),
      shortName: str(oldBrand, "shortName", base.brand.shortName),
      initials: str(oldBrand, "initials", base.brand.initials),
      tagline: str(oldBrand, "tagline", base.brand.tagline),
    };
  }

  const oldSeo = asRecord(legacy.seo);
  if (oldSeo) {
    base.seo = {
      ...base.seo,
      title: str(oldSeo, "title", base.seo.title),
      description: str(oldSeo, "description", base.seo.description),
      url: str(oldSeo, "url", base.seo.url),
    };
  }

  const oldContact = asRecord(legacy.contact);
  if (oldContact) {
    base.contact = {
      ...base.contact,
      email: str(oldContact, "email", base.contact.email),
      location: str(oldContact, "location", base.contact.location),
      note: str(oldContact, "note", base.contact.note),
    };
  }

  const oldFooter = asRecord(legacy.footer);
  if (oldFooter) {
    base.footer = {
      ...base.footer,
      tagline: str(oldFooter, "tagline", base.footer.tagline),
      note: str(oldFooter, "note", base.footer.note),
      legal: str(oldFooter, "legal", base.footer.legal),
    } satisfies FooterContent;
  }

  if (Array.isArray(legacy.nav)) {
    const nav: NavItem[] = [];
    for (const item of legacy.nav) {
      const record = asRecord(item);
      if (!record) continue;
      const href = str(record, "href", "#home");
      nav.push({
        id: `nav-${nav.length + 1}`,
        label: str(record, "label", "Link"),
        action: href.startsWith("#") ? "section" : "url",
        target: href.startsWith("#") ? (href === "#home" ? "hero" : href.slice(1)) : href,
      });
    }
    if (nav.length) base.nav = nav;
  }

  const oldHero = asRecord(legacy.hero);
  const oldHeroPrimary = oldHero ? asRecord(oldHero.primaryCta) : null;

  const heroSection = findSection(base.sections, "hero");
  if (heroSection && oldHero) {
    const data = heroSection.data;
    heroSection.data = {
      ...data,
      eyebrow: str(oldHero, "eyebrow", data.eyebrow),
      title: readTitleLines(oldHero.title, data.title),
      lead: str(oldHero, "lead", data.lead),
      primaryCta: readButton(oldHero.primaryCta, data.primaryCta),
      secondaryCta: readButton(oldHero.secondaryCta, data.secondaryCta),
      microPoints: stringList(oldHero, "microPoints") ?? data.microPoints,
    } satisfies HeroSection["data"];
  }

  if (Array.isArray(legacy.ticker) && heroSection) {
    const ticker = legacy.ticker
      .map((item) => asRecord(item))
      .filter((item): item is UnknownRecord => Boolean(item))
      .map((item) => ({ text: str(item, "text", "") }))
      .filter((item) => item.text.trim());
    if (ticker.length) heroSection.data = { ...heroSection.data, ticker };
  }

  const oldAbout = asRecord(legacy.about);
  const aboutSection = findSection(base.sections, "about");
  if (oldAbout && aboutSection) {
    const data = aboutSection.data;
    const tenets = Array.isArray(oldAbout.tenets)
      ? oldAbout.tenets
      : [
          { label: "01 — Mission", body: oldAbout.mission },
          { label: "02 — Vision", body: oldAbout.vision },
          { label: "03 — Purpose", body: oldAbout.purpose },
        ];
    const parsedTenets = tenets
      .map((item) => asRecord(item))
      .filter((item): item is UnknownRecord => Boolean(item))
      .map((item) => ({
        label: str(item, "label", ""),
        body: str(item, "body", ""),
      }))
      .filter((item) => item.label || item.body);
    aboutSection.data = {
      ...data,
      eyebrow: str(oldAbout, "eyebrow", data.eyebrow),
      title: str(oldAbout, "title", data.title),
      lead: str(oldAbout, "lead", data.lead),
      body: stringList(oldAbout, "body") ?? data.body,
      image: readImage(oldAbout.image, data.image),
      tenets: parsedTenets.length ? parsedTenets : data.tenets,
    } satisfies AboutSection["data"];
  }

  const oldProgrammes = asRecord(legacy.programmes);
  const programmesSection = findSection(base.sections, "programmes");
  if (oldProgrammes && programmesSection) {
    const data = programmesSection.data;
    const filters = Array.isArray(oldProgrammes.filters)
      ? oldProgrammes.filters
          .map((item) => asRecord(item))
          .filter((item): item is UnknownRecord => Boolean(item))
          .map((item) => ({
            id: str(item, "id", "all") as (typeof data.filters)[number]["id"],
            label: str(item, "label", ""),
          }))
          .filter((item) => item.label)
      : data.filters;
    const items = Array.isArray(oldProgrammes.items)
      ? oldProgrammes.items
          .map((item, index) => {
            const record = asRecord(item);
            if (!record) return null;
            const fallback = data.items[index] ?? data.items[0];
            return {
              id: str(record, "id", `programme-${index + 1}`),
              title: str(record, "title", "Programme"),
              category: ["circles", "service", "community", "ramadan"].includes(
                str(record, "category", ""),
              )
                ? (str(record, "category", "community") as (typeof data.items)[number]["category"])
                : "community",
              summary: str(record, "summary", ""),
              detail: str(record, "detail", ""),
              image: fallback
                ? readImage(record.image, fallback.image)
                : readImage(record.image, { src: "", alt: "", focal: { x: 50, y: 50 } }),
              status: str(record, "status", ""),
            };
          })
          .filter((item): item is NonNullable<typeof item> => Boolean(item))
      : data.items;
    const oldHeroCtaHref = str(oldHeroPrimary, "href", data.registerCta.target);
    programmesSection.data = {
      ...data,
      eyebrow: str(oldProgrammes, "eyebrow", data.eyebrow),
      title: str(oldProgrammes, "title", data.title),
      lead: str(oldProgrammes, "lead", data.lead),
      filters: filters.length ? filters : data.filters,
      items: items.length ? items : data.items,
      registerCta: { ...data.registerCta, target: oldHeroCtaHref },
    } satisfies ProgrammesSection["data"];
  }

  const oldJoin = asRecord(legacy.join);
  const joinSection = findSection(base.sections, "join");
  if (oldJoin && joinSection) {
    const data = joinSection.data;
    joinSection.data = {
      ...data,
      eyebrow: str(oldJoin, "eyebrow", data.eyebrow),
      title: readTitleLines(oldJoin.title, data.title),
      lead: str(oldJoin, "lead", data.lead),
      primaryCta: readButton(oldJoin.primaryCta, data.primaryCta),
      secondaryCta: readButton(oldJoin.secondaryCta, data.secondaryCta),
      badge: str(oldJoin, "badge", data.badge),
      formNote: str(oldJoin, "formNote", data.formNote),
      steps: Array.isArray(oldJoin.steps)
        ? oldJoin.steps
            .map((item) => asRecord(item))
            .filter((item): item is UnknownRecord => Boolean(item))
            .map((item) => ({
              title: str(item, "title", ""),
              body: str(item, "body", ""),
            }))
        : data.steps,
    } satisfies JoinSection["data"];
  }

  // In the old console the "Hero portrait" slot actually changed the Join
  // panel image (it borrowed site.hero.image). Carry any edit over there.
  const oldHeroImage = oldHero ? asRecord(oldHero.image) : null;
  if (oldHeroImage && joinSection) {
    const nextImage = readImage(oldHeroImage, joinSection.data.image);
    const sameSource = nextImage.src === joinSection.data.image.src;
    joinSection.data = {
      ...joinSection.data,
      image: {
        ...nextImage,
        decorative: true,
        alt: "",
        focal: sameSource ? joinSection.data.image.focal : nextImage.focal,
      },
    };
  }

  if (Array.isArray(legacy.crew)) {
    const crewSection = findSection(base.sections, "crew");
    if (crewSection) {
      const items = legacy.crew
        .map((item) => asRecord(item))
        .filter((item): item is UnknownRecord => Boolean(item))
        .map((item) => ({ name: str(item, "name", ""), role: str(item, "role", "") }));
      if (items.length) {
        crewSection.data = { ...crewSection.data, items } satisfies CrewSection["data"];
      }
    }
  }

  if (Array.isArray(legacy.voices)) {
    const voicesSection = findSection(base.sections, "voices");
    if (voicesSection) {
      const items = legacy.voices
        .map((item) => asRecord(item))
        .filter((item): item is UnknownRecord => Boolean(item))
        .map((item) => ({
          quote: str(item, "quote", ""),
          name: str(item, "name", ""),
          detail: str(item, "detail", ""),
        }));
      if (items.length) {
        voicesSection.data = { ...voicesSection.data, items } satisfies VoicesSection["data"];
      }
    }
  }

  const oldUpdates = asRecord(legacy.updates);
  const updatesSection = findSection(base.sections, "updates");
  if (oldUpdates && updatesSection) {
    const data = updatesSection.data;
    const items = Array.isArray(oldUpdates.items)
      ? oldUpdates.items
          .map((item, index) => {
            const record = asRecord(item);
            if (!record) return null;
            const fallback = data.items[index] ?? data.items[0];
            return {
              id: str(record, "id", `post-${index + 1}`),
              title: str(record, "title", "Update"),
              kind: str(record, "kind", "Note"),
              date: str(record, "date", new Date().toISOString().slice(0, 10)),
              excerpt: str(record, "excerpt", ""),
              image: fallback
                ? readImage(record.image, fallback.image)
                : readImage(record.image, { src: "", alt: "", focal: { x: 50, y: 50 } }),
              ...(record.sample === true ? { sample: true } : {}),
            };
          })
          .filter((item): item is NonNullable<typeof item> => Boolean(item))
      : data.items;
    updatesSection.data = {
      ...data,
      eyebrow: str(oldUpdates, "eyebrow", data.eyebrow),
      title: str(oldUpdates, "title", data.title),
      lead: str(oldUpdates, "lead", data.lead),
      items: items.length ? items : data.items,
      cta: readButton(oldUpdates.cta, data.cta),
    } satisfies UpdatesSection["data"];
  }

  return base;
}
