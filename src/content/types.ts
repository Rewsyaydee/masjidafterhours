/**
 * Content model
 * ----------------------------------------------------------------------------
 * Every word, image and programme on the public site comes from this folder.
 * These types exist so that a mistake in the content files shows up as a
 * red squiggle in the editor — not as a broken section in production.
 */

/** Where a photograph lives. Leave `src` empty to show a designed placeholder. */
export type ImageRef = {
  /**
   * Public path or remote URL of the real photograph, e.g.
   * "/images/programmes/after-isha-circles.jpg".
   * Empty string = placeholder artwork is rendered instead.
   */
  src?: string;
  /** Describe the photo for screen readers. Required, even for placeholders. */
  alt: string;
  /** Which part of the photo to keep when it is cropped. Default: "center". */
  focal?: "center" | "top" | "bottom" | "left" | "right";
};

export type NavItem = {
  label: string;
  href: string;
};

/**
 * A call to action. `tally: true` makes the button open the Tally registration
 * popup instead of navigating — see src/lib/tally.ts.
 */
export type Cta = {
  label: string;
  href: string;
  tally?: boolean;
  /** Optional short line shown under the button. */
  note?: string;
};

export type Brand = {
  name: string;
  shortName: string;
  /** Shown in the placeholder logo mark. Kept short — two or three letters. */
  initials: string;
  tagline: string;
  /** Drop a finished logo at /public/images/logo.svg and set `logoSrc`. */
  logoSrc?: string;
};

export type Seo = {
  title: string;
  description: string;
  /** Canonical site URL. Update after the Vercel preview URL is known. */
  url: string;
};

export type Hero = {
  eyebrow: string;
  /** Headline lines. `accent: true` renders the line in serif italic blue. */
  title: Array<{ text: string; accent?: boolean }>;
  lead: string;
  primaryCta: Cta;
  secondaryCta: Cta;
  /** Short facts that sit under the buttons. */
  microPoints: string[];
  /** Small floating labels around the hero artwork. */
  chips: string[];
  image: ImageRef;
  caption: string;
};

export type About = {
  eyebrow: string;
  title: string;
  /** Lead paragraph, rendered larger. */
  lead: string;
  body: string[];
  pillars: Array<{ title: string; body: string }>;
  mission: string;
  vision: string;
  purpose: string;
  values: string[];
  image: ImageRef;
};

export type ProgrammeCategory = "circles" | "service" | "community" | "ramadan";

export type Programme = {
  id: string;
  title: string;
  category: ProgrammeCategory;
  summary: string;
  detail: string;
  image: ImageRef;
  /** Honest status line — we never invent dates or attendance figures. */
  status: string;
  featured?: boolean;
};

export type ProgrammeSection = {
  eyebrow: string;
  title: string;
  lead: string;
  filters: Array<{ id: "all" | ProgrammeCategory; label: string }>;
  items: Programme[];
};

export type Post = {
  id: string;
  title: string;
  kind: string;
  /** ISO date, e.g. "2026-11-12". */
  date: string;
  excerpt: string;
  image: ImageRef;
  /** Sample posts show a "sample" note in the article dialog. */
  sample?: boolean;
};

export type UpdatesSection = {
  eyebrow: string;
  title: string;
  lead: string;
  items: Post[];
  cta: Cta;
};

export type Join = {
  eyebrow: string;
  title: Array<{ text: string; accent?: boolean }>;
  lead: string;
  primaryCta: Cta;
  secondaryCta: Cta;
  /** Fields the real registration form will collect. Preview only. */
  fields: Array<{ label: string; hint: string }>;
  badge: string;
  formNote: string;
  steps: Array<{ title: string; body: string }>;
};

export type Contact = {
  email: string;
  location: string;
  note: string;
  links: Array<{ label: string; value: string; href: string }>;
};

export type Footer = {
  tagline: string;
  note: string;
  legal: string;
};

export type CrewMember = {
  name: string;
  role: string;
};

export type Voice = {
  quote: string;
  name: string;
  detail: string;
};

export type TickerItem = {
  text: string;
  href?: string;
};

export type SiteContent = {
  brand: Brand;
  seo: Seo;
  nav: NavItem[];
  hero: Hero;
  about: About;
  programmes: ProgrammeSection;
  updates: UpdatesSection;
  join: Join;
  crew: CrewMember[];
  voices: Voice[];
  ticker: TickerItem[];
  contact: Contact;
  footer: Footer;
};
