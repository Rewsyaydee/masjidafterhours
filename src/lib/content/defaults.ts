import type {
  Button,
  Credit,
  GalleryItem,
  PageSection,
  Post,
  PrebuiltSectionType,
  Programme,
  SectionType,
} from "@/content";
import { emptyImage } from "./media";

export const TALLY_URL = "https://tally.so/r/VLd5WJ";

export function newId(prefix: string): string {
  let random = "";
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    random = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  } else {
    random = Math.random().toString(36).slice(2, 10);
  }
  const cleanPrefix = prefix.toLowerCase().replace(/[^a-z0-9-]+/g, "") || "section";
  return `${cleanPrefix}-${random}`;
}

export function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function makeUniqueId(prefix: string, used: Set<string>): string {
  let id = newId(prefix);
  while (used.has(id)) id = newId(prefix);
  used.add(id);
  return id;
}

export function defaultButton(overrides: Partial<Button> = {}): Button {
  return {
    label: "Find out more",
    action: "section",
    target: "about",
    ...overrides,
  };
}

export function emptyGalleryItem(): GalleryItem {
  return {
    id: newId("photo"),
    image: emptyImage(),
    caption: "",
  };
}

export function createNewProgramme(existing: Programme[]): Programme {
  return {
    id: makeUniqueId(
      "programme",
      new Set(existing.map((item) => item.id)),
    ),
    title: "New programme",
    category: "community",
    summary: "A short line about what this programme is.",
    detail: "More detail for the pop-up sheet.",
    image: emptyImage(),
    status: "Details coming soon",
  };
}

export function createNewPost(existing: Post[]): Post {
  return {
    id: makeUniqueId(
      "post",
      new Set(existing.map((item) => item.id)),
    ),
    title: "New update",
    kind: "Note",
    date: new Date().toISOString().slice(0, 10),
    excerpt: "A short summary shown in the pop-up.",
    image: emptyImage(),
  };
}

export function createNewCredit(existing: Credit[]): Credit {
  return {
    id: makeUniqueId(
      "credit",
      new Set(existing.map((item) => item.id)),
    ),
    title: "New credit",
    maker: "",
    date: "",
    licence: "",
    source: "",
    sourceUrl: "",
  };
}

function defaultDataFor(type: PrebuiltSectionType): PageSection["data"] {
  switch (type) {
    case "text":
      return {
        eyebrow: "",
        heading: "A new heading",
        paragraphs: ["Write your paragraph here."],
        cta: null,
      };
    case "image":
      return {
        image: emptyImage(),
        caption: "",
        layout: "framed",
        height: "medium",
        fade: false,
      };
    case "gallery":
      return {
        heading: "In pictures",
        intro: "",
        columns: 3,
        items: [emptyGalleryItem(), emptyGalleryItem()],
      };
    case "quote":
      return {
        quote: "A short quote goes here.",
        name: "Name",
        detail: "",
      };
    case "cta":
      return {
        heading: "Come and join us",
        body: "Add a sentence or two here.",
        primaryCta: defaultButton({
          label: "Get in touch",
          action: "url",
          target: "mailto:masjidafterhourscrew@gmail.com",
        }),
        secondaryCta: null,
        tone: "paper",
      };
    case "artBand":
      return {
        image: emptyImage({ decorative: true }),
        caption: "",
        height: "medium",
        fade: false,
      };
  }
}

export function createSection(
  type: PrebuiltSectionType,
  existing: PageSection[],
): PageSection {
  const usedIds = new Set(existing.map((section) => section.id));
  const usedAnchors = new Set(existing.map((section) => section.anchor));
  const id = makeUniqueId(type, usedIds);
  let anchor = id;
  let counter = 2;
  while (usedAnchors.has(anchor)) {
    anchor = `${id}-${counter}`;
    counter += 1;
  }
  return {
    id,
    type,
    anchor,
    data: defaultDataFor(type),
  } as PageSection;
}

/** Create a blank section shell for each core type if a section is missing. */
export function sectionAnchorDefaults(): Record<SectionType, string> {
  return {
    hero: "home",
    about: "about",
    artBand: "art-band",
    programmes: "programmes",
    join: "join",
    crew: "crew",
    voices: "voices",
    updates: "updates",
    text: "text",
    image: "image",
    gallery: "gallery",
    quote: "quote",
    cta: "cta",
  };
}
