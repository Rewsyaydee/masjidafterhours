import type {
  Button,
  ImageHeight,
  NavItem,
  PageSection,
  PrebuiltSectionType,
  ResolvedCta,
  SectionType,
  SiteContent,
} from "@/content";

/** Unique sections that are part of the site's core layout. */
export const CORE_SECTION_TYPES: SectionType[] = [
  "hero",
  "about",
  "programmes",
  "join",
  "crew",
  "voices",
  "updates",
];

/** Sections the client may add, duplicate and delete. */
export const PREBUILT_SECTION_TYPES: PrebuiltSectionType[] = [
  "text",
  "image",
  "gallery",
  "quote",
  "cta",
  "artBand",
];

export const PREBUILT_SECTION_META: Record<
  PrebuiltSectionType,
  { name: string; description: string; icon: string }
> = {
  text: {
    name: "Text",
    description: "A heading, a few paragraphs and an optional button.",
    icon: "¶",
  },
  image: {
    name: "Image",
    description: "One photo, either as a full-width band or framed in the page.",
    icon: "▭",
  },
  gallery: {
    name: "Photo gallery",
    description: "A grid of two or three photos with captions.",
    icon: "▦",
  },
  quote: {
    name: "Quote",
    description: "A short quote with a name and a small detail.",
    icon: "“",
  },
  cta: {
    name: "Call to action",
    description: "A heading, short text and up to two buttons.",
    icon: "→",
  },
  artBand: {
    name: "Art band",
    description: "A full-width strip of artwork or photography with an optional caption.",
    icon: "▬",
  },
};

export const SECTION_TYPE_LABELS: Record<SectionType, string> = {
  hero: "Hero",
  about: "About",
  artBand: "Art band",
  programmes: "Programmes",
  join: "Join us",
  crew: "Crew",
  voices: "Voices",
  updates: "Updates",
  text: "Text",
  image: "Image",
  gallery: "Photo gallery",
  quote: "Quote",
  cta: "Call to action",
};

export function isCoreSectionType(type: SectionType): boolean {
  return (CORE_SECTION_TYPES as SectionType[]).includes(type);
}

export function canDeleteSection(section: PageSection): boolean {
  return (PREBUILT_SECTION_TYPES as string[]).includes(section.type);
}

export function canDuplicateSection(section: PageSection): boolean {
  return (PREBUILT_SECTION_TYPES as string[]).includes(section.type);
}

export function truncate(value: string, max = 34): string {
  const clean = value.trim().replace(/\s+/g, " ");
  if (!clean) return "";
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

export function getSectionLabel(section: PageSection): string {
  switch (section.type) {
    case "hero":
      return "Top of page (Hero)";
    case "about":
      return "About us";
    case "programmes":
      return "Programmes";
    case "join":
      return "Join us";
    case "crew":
      return "The crew";
    case "voices":
      return "Voices";
    case "updates":
      return "Updates";
    case "artBand": {
      const caption = truncate(section.data.caption);
      return caption ? `Art band — ${caption}` : "Art band";
    }
    case "text":
      return truncate(section.data.heading) || "Text section";
    case "image":
      return truncate(section.data.caption) || "Image section";
    case "gallery":
      return truncate(section.data.heading) || "Photo gallery";
    case "quote":
      return section.data.name ? `Quote — ${truncate(section.data.name)}` : "Quote";
    case "cta":
      return truncate(section.data.heading) || "Call to action";
  }
}

export function getSectionTypeLabel(section: PageSection): string {
  return SECTION_TYPE_LABELS[section.type] ?? "Section";
}

export function findSection(
  sections: PageSection[],
  sectionId: string,
): PageSection | undefined {
  return sections.find((section) => section.id === sectionId);
}

export function getVisibleSections(sections: PageSection[]): PageSection[] {
  return sections.filter((section) => !section.hidden);
}

/** Section options for the admin pickers. */
export function sectionOptions(
  sections: PageSection[],
): Array<{ value: string; label: string }> {
  return sections.map((section) => ({
    value: section.id,
    label: `${getSectionLabel(section)}${section.hidden ? " (hidden)" : ""}`,
  }));
}

/** Anchor of the next visible section after `currentId`, for the hero scroll cue. */
export function getNextVisibleAnchor(
  sections: PageSection[],
  currentId: string,
): string | undefined {
  const visible = getVisibleSections(sections);
  const index = visible.findIndex((section) => section.id === currentId);
  if (index === -1) return undefined;
  return visible[index + 1]?.anchor;
}

export function resolveNavHref(
  item: NavItem,
  sections: PageSection[],
): string | undefined {
  if (item.action === "section") {
    const section = findSection(sections, item.target);
    if (!section || section.hidden) return undefined;
    return `#${section.anchor}`;
  }
  const target = item.target.trim();
  return target || undefined;
}

export function resolveButton(button: Button, sections: PageSection[]): ResolvedCta {
  if (button.action === "section") {
    const section = findSection(sections, button.target);
    const href = section && !section.hidden ? `#${section.anchor}` : "#";
    return { label: button.label, href, note: button.note };
  }
  if (button.action === "tally") {
    return {
      label: button.label,
      href: button.target.trim() || "#",
      tally: true,
      note: button.note,
    };
  }
  return { label: button.label, href: button.target.trim() || "#", note: button.note };
}

/** Plain-language warning shown in the admin when a nav item points nowhere. */
export function navTargetWarning(item: NavItem, sections: PageSection[]): string | null {
  if (item.action === "section") {
    const section = findSection(sections, item.target);
    if (!section) return "This menu link points to a section that no longer exists.";
    if (section.hidden) {
      return `This menu link points to “${getSectionLabel(section)}”, which is hidden right now.`;
    }
    return null;
  }
  return item.target.trim() ? null : "Add a web address for this menu link.";
}

/** Plain-language warning shown in the admin when a button points nowhere. */
export function buttonTargetWarning(button: Button, sections: PageSection[]): string | null {
  if (button.action === "section") {
    const section = findSection(sections, button.target);
    if (!section) return "This button points to a section that no longer exists.";
    if (section.hidden) {
      return `This button points to “${getSectionLabel(section)}”, which is hidden right now.`;
    }
    return null;
  }
  return button.target.trim() ? null : "Add a link for this button.";
}

export const HERO_ART_HEIGHT: Record<ImageHeight, string> = {
  small: "h-[clamp(88px,13vw,184px)]",
  medium: "h-[clamp(140px,20vw,280px)]",
  large: "h-[clamp(200px,30vw,420px)]",
};

export const ART_BAND_HEIGHT: Record<ImageHeight, string> = {
  small: "h-[clamp(160px,22vw,300px)]",
  medium: "h-[clamp(240px,34vw,440px)]",
  large: "h-[clamp(300px,44vw,580px)]",
};

export const HEIGHT_OPTIONS: Array<{ value: ImageHeight; label: string }> = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
];

export function sectionSummary(content: SiteContent): {
  visible: number;
  total: number;
} {
  return {
    visible: content.sections.filter((section) => !section.hidden).length,
    total: content.sections.length,
  };
}
