import type {
  PageSection,
  PrebuiltSectionType,
  SiteContent,
} from "@/content";
import { cloneData, createSection } from "./defaults";
import { canDeleteSection, canDuplicateSection } from "./page";

/** Index of the earliest slot a non-hero section may occupy. */
function minMovableIndex(sections: PageSection[]): number {
  return sections[0]?.type === "hero" ? 1 : 0;
}

export function updateSection(
  content: SiteContent,
  sectionId: string,
  updater: (section: PageSection) => PageSection,
): SiteContent {
  return {
    ...content,
    sections: content.sections.map((section) =>
      section.id === sectionId ? updater(section) : section,
    ),
  };
}

export function patchSectionData<T extends PageSection>(
  content: SiteContent,
  sectionId: string,
  patcher: (data: T["data"]) => T["data"],
): SiteContent {
  return updateSection(content, sectionId, (section) => ({
    ...section,
    data: patcher(section.data as T["data"]),
  }) as PageSection);
}

export function setSectionHidden(
  content: SiteContent,
  sectionId: string,
  hidden: boolean,
): SiteContent {
  return updateSection(content, sectionId, (section) => ({ ...section, hidden }));
}

export function reorderSection(
  content: SiteContent,
  sectionId: string,
  direction: "up" | "down",
): SiteContent {
  const sections = [...content.sections];
  const index = sections.findIndex((section) => section.id === sectionId);
  if (index === -1) return content;
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  const floor = minMovableIndex(sections);
  if (targetIndex < floor || targetIndex >= sections.length) return content;
  if (sections[targetIndex]?.type === "hero") return content;
  [sections[index], sections[targetIndex]] = [sections[targetIndex], sections[index]];
  return { ...content, sections };
}

function uniqueAnchor(base: string, sections: PageSection[]): string {
  const used = new Set(sections.map((section) => section.anchor));
  const usedIds = new Set(sections.map((section) => section.id));
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate) || usedIds.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export function addSection(
  content: SiteContent,
  type: PrebuiltSectionType,
): { content: SiteContent; sectionId: string } {
  const section = createSection(type, content.sections);
  return {
    content: { ...content, sections: [...content.sections, section] },
    sectionId: section.id,
  };
}

export function duplicateSection(
  content: SiteContent,
  sectionId: string,
): { content: SiteContent; sectionId: string } | null {
  const index = content.sections.findIndex((section) => section.id === sectionId);
  if (index === -1) return null;
  const original = content.sections[index];
  if (!canDuplicateSection(original)) return null;

  const usedIds = new Set(content.sections.map((section) => section.id));
  const clone = createSection(original.type as PrebuiltSectionType, content.sections);
  const id = clone.id;
  usedIds.add(id);
  const anchor = uniqueAnchor(clone.anchor, content.sections);
  const data = cloneData(original.data) as Record<string, unknown>;

  // Give repeated inner items fresh ids so lists remain stable.
  if (Array.isArray(data.items)) {
    data.items = data.items.map((item) => {
      if (item && typeof item === "object" && "id" in item) {
        return { ...(item as Record<string, unknown>), id: `${id}-${Math.random().toString(36).slice(2, 8)}` };
      }
      return item;
    });
  }

  const duplicated = { ...clone, id, anchor, data } as PageSection;
  const sections = [...content.sections];
  sections.splice(index + 1, 0, duplicated);
  return { content: { ...content, sections }, sectionId: id };
}

export function removeSection(content: SiteContent, sectionId: string): SiteContent {
  const section = content.sections.find((item) => item.id === sectionId);
  if (!section || !canDeleteSection(section)) return content;
  if (content.sections.filter((item) => !item.hidden).length <= 1 && !section.hidden) {
    return content;
  }
  return {
    ...content,
    sections: content.sections.filter((item) => item.id !== sectionId),
  };
}
