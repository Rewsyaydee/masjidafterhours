/**
 * Content model
 * ----------------------------------------------------------------------------
 * The public site and the admin console share these types. The canonical
 * published content lives in `site.json`; the admin console edits a draft of
 * the same shape in the browser and hands it to a developer for publishing.
 */

/** 0–100 percentages, used for CSS object-position. */
export type FocalPoint = { x: number; y: number };

export const DEFAULT_FOCAL: FocalPoint = { x: 50, y: 50 };

/**
 * Where an image comes from. On the published site `src` is a public path
 * such as `/art/ibn-tulun.jpg` or `/images/uploads/...`.
 *
 * In an admin draft a newly uploaded image carries an `uploadId` that points
 * at a blob in IndexedDB; `src` holds its future public path. The hand-off
 * package includes the blob and `content:apply` writes it to disk.
 */
export type ImageRef = {
  src: string;
  uploadId?: string;
  /** Describe the image for screen readers. Leave empty when decorative. */
  alt: string;
  decorative?: boolean;
  focal?: FocalPoint;
};

export type TitleLine = { text: string; accent?: boolean };

export type ButtonAction = "tally" | "section" | "url";

/**
 * A configurable button. `target` means:
 * - `tally`   → the sign-up form URL
 * - `section` → the id of a page section (resolved to its anchor)
 * - `url`     → a full URL, `mailto:` link, etc.
 */
export type Button = {
  label: string;
  action: ButtonAction;
  target: string;
  note?: string;
};

/** A button after section targets have been resolved for rendering. */
export type ResolvedCta = {
  label: string;
  href: string;
  tally?: boolean;
  note?: string;
};

export type NavItem = {
  id: string;
  label: string;
  action: "section" | "url";
  target: string;
};

export type Brand = {
  name: string;
  shortName: string;
  initials: string;
  tagline: string;
  /** Lines of the stacked text wordmark, used when no logo image is set. */
  wordmarkLines: string[];
  /** Optional uploaded/selected logo. Falls back to the text wordmark. */
  logo: ImageRef;
};

export type Seo = {
  title: string;
  description: string;
  /** Canonical site URL, e.g. https://masjid-after-hours.vercel.app */
  url: string;
  keywords: string[];
  /** Headline shown on the generated social share card. */
  ogHeadline: string;
};

export type HeaderContent = {
  cta: Button;
  primaryNavLabel: string;
  mobileNavLabel: string;
  openMenuLabel: string;
  closeMenuLabel: string;
  skipToContentLabel: string;
};

export type Contact = {
  email: string;
  location: string;
  note: string;
};

export type FooterContent = {
  tagline: string;
  note: string;
  legal: string;
  goToLabel: string;
  contactLabel: string;
  creditsLabel: string;
  art: ImageRef;
};

export type TickerItem = { text: string };

export type ImageHeight = "small" | "medium" | "large";

export type ArtBandData = {
  image: ImageRef;
  caption: string;
  height: ImageHeight;
  fade: boolean;
};

/* -------------------------------------------------------------------------- */
/* Core sections                                                              */
/* -------------------------------------------------------------------------- */

export type HeroData = {
  eyebrow: string;
  /** Headline lines, rendered one per line in the hero. */
  title: TitleLine[];
  /** Announcements repeated in the ticker bar at the bottom of the hero. */
  ticker: TickerItem[];
  /** Screen-reader label for the down-arrow link under the headline. */
  scrollAriaLabel: string;
};

export type AboutData = {
  eyebrow: string;
  title: string;
  lead: string;
  body: string[];
  image: ImageRef;
  imageCaption: string;
  tenets: Array<{ label: string; body: string }>;
};

export type ProgrammeCategory = "circles" | "service" | "community" | "ramadan";

export type ProgrammeFilter = {
  id: "all" | ProgrammeCategory;
  label: string;
};

export type Programme = {
  id: string;
  title: string;
  category: ProgrammeCategory;
  summary: string;
  detail: string;
  image: ImageRef;
  /** Honest status line — never invent dates or attendance figures. */
  status: string;
};

export type ProgrammesData = {
  eyebrow: string;
  title: string;
  lead: string;
  filterAriaLabel: string;
  filters: ProgrammeFilter[];
  items: Programme[];
  registerCta: Button;
  closeLabel: string;
};

export type JoinData = {
  eyebrow: string;
  title: TitleLine[];
  lead: string;
  primaryCta: Button;
  secondaryCta: Button;
  badge: string;
  formNote: string;
  steps: Array<{ title: string; body: string }>;
  image: ImageRef;
};

export type CrewMember = {
  name: string;
  role: string;
};

export type CrewData = {
  eyebrow: string;
  title: string;
  lead: string;
  items: CrewMember[];
};

export type Voice = {
  quote: string;
  name: string;
  detail: string;
};

export type VoicesData = {
  eyebrow: string;
  lead: string;
  items: Voice[];
};

export type Post = {
  id: string;
  title: string;
  kind: string;
  /** ISO date, e.g. "2026-11-12". */
  date: string;
  excerpt: string;
  image: ImageRef;
  /** Sample posts show a small note in the pop-up. */
  sample?: boolean;
};

export type UpdatesData = {
  eyebrow: string;
  title: string;
  lead: string;
  items: Post[];
  cta: Button;
  sampleNote: string;
  closeLabel: string;
};

/* -------------------------------------------------------------------------- */
/* Prebuilt sections                                                          */
/* -------------------------------------------------------------------------- */

export type TextSectionData = {
  eyebrow: string;
  heading: string;
  paragraphs: string[];
  cta: Button | null;
};

export type ImageSectionData = {
  image: ImageRef;
  caption: string;
  layout: "band" | "framed";
  height: ImageHeight;
  fade: boolean;
};

export type GalleryItem = {
  id: string;
  image: ImageRef;
  caption: string;
};

export type GallerySectionData = {
  heading: string;
  intro: string;
  columns: 2 | 3;
  items: GalleryItem[];
};

export type QuoteSectionData = {
  quote: string;
  name: string;
  detail: string;
};

export type CtaSectionData = {
  heading: string;
  body: string;
  primaryCta: Button;
  secondaryCta: Button | null;
  tone: "paper" | "blue";
};

export type SectionType =
  | "hero"
  | "about"
  | "artBand"
  | "programmes"
  | "join"
  | "crew"
  | "voices"
  | "updates"
  | "text"
  | "image"
  | "gallery"
  | "quote"
  | "cta";

type SectionBase = {
  /** Stable internal id; also used by nav links and buttons. */
  id: string;
  /** DOM id / URL hash for this section. */
  anchor: string;
  hidden?: boolean;
};

export type HeroSection = SectionBase & { type: "hero"; data: HeroData };
export type AboutSection = SectionBase & { type: "about"; data: AboutData };
export type ArtBandSection = SectionBase & { type: "artBand"; data: ArtBandData };
export type ProgrammesSection = SectionBase & {
  type: "programmes";
  data: ProgrammesData;
};
export type JoinSection = SectionBase & { type: "join"; data: JoinData };
export type CrewSection = SectionBase & { type: "crew"; data: CrewData };
export type VoicesSection = SectionBase & { type: "voices"; data: VoicesData };
export type UpdatesSection = SectionBase & { type: "updates"; data: UpdatesData };
export type TextSection = SectionBase & { type: "text"; data: TextSectionData };
export type ImageSection = SectionBase & { type: "image"; data: ImageSectionData };
export type GallerySection = SectionBase & { type: "gallery"; data: GallerySectionData };
export type QuoteSection = SectionBase & { type: "quote"; data: QuoteSectionData };
export type CtaSection = SectionBase & { type: "cta"; data: CtaSectionData };

export type PageSection =
  | HeroSection
  | AboutSection
  | ArtBandSection
  | ProgrammesSection
  | JoinSection
  | CrewSection
  | VoicesSection
  | UpdatesSection
  | TextSection
  | ImageSection
  | GallerySection
  | QuoteSection
  | CtaSection;

/** Sections that come from the "Add a section" library. */
export type PrebuiltSectionType = "text" | "image" | "gallery" | "quote" | "cta" | "artBand";

/* -------------------------------------------------------------------------- */
/* Other public pages                                                         */
/* -------------------------------------------------------------------------- */

export type Credit = {
  id: string;
  title: string;
  maker: string;
  date: string;
  licence: string;
  licenceUrl?: string;
  source: string;
  sourceUrl: string;
  note?: string;
};

export type CreditsPageData = {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string;
  backLabel: string;
  licenceLinkLabel: string;
  entries: Credit[];
  colophon: string;
};

export type NotFoundPageData = {
  eyebrow: string;
  title: TitleLine[];
  body: string;
  homeCtaLabel: string;
  pillLabel: string;
};

/* -------------------------------------------------------------------------- */
/* Site                                                                       */
/* -------------------------------------------------------------------------- */

export type SiteContent = {
  version: 2;
  brand: Brand;
  seo: Seo;
  nav: NavItem[];
  header: HeaderContent;
  contact: Contact;
  footer: FooterContent;
  sections: PageSection[];
  creditsPage: CreditsPageData;
  notFoundPage: NotFoundPageData;
};
