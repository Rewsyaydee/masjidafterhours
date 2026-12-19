import type { Button, ImageRef, PageSection, SiteContent } from "@/content";
import { findSection, getSectionLabel } from "@/lib/content/page";

export type DraftIssue = {
  message: string;
  sectionId?: string;
  /** Blocking issues must be fixed before the hand-off file can be made. */
  blocking: boolean;
};

class IssueCollector {
  issues: DraftIssue[] = [];

  error(message: string, sectionId?: string) {
    this.issues.push({ message, sectionId, blocking: true });
  }

  warn(message: string, sectionId?: string) {
    this.issues.push({ message, sectionId, blocking: false });
  }
}

function imageLabel(context: string): string {
  return `“${context}”`;
}

function checkImage(
  image: ImageRef | undefined,
  context: string,
  sectionId: string,
  collector: IssueCollector,
  options: { allowDecorative?: boolean; requiredAlt?: boolean } = {},
) {
  if (!image) return;
  const hasImage = Boolean(image.src || image.uploadId);
  if (!hasImage) return;
  const allowDecorative = options.allowDecorative ?? true;
  const decorative = Boolean(image.decorative) && allowDecorative;
  if (!decorative && !image.alt.trim()) {
    collector.error(
      `Add a short description for the image in ${imageLabel(context)}, or mark it as “only decorative”.`,
      sectionId,
    );
  }
  if (image.focal) {
    for (const value of [image.focal.x, image.focal.y]) {
      if (!Number.isFinite(value) || value < 0 || value > 100) {
        collector.error(`The crop position for the image in ${imageLabel(context)} is not valid.`, sectionId);
        break;
      }
    }
  }
}

function checkButton(
  button: Button | null | undefined,
  context: string,
  sectionId: string,
  content: SiteContent,
  collector: IssueCollector,
  required = true,
) {
  if (!button) {
    if (required) collector.error(`Add a button for ${imageLabel(context)}.`, sectionId);
    return;
  }
  const name = button.label.trim() || "this button";
  if (!button.label.trim()) {
    collector.error(`Add text for the button in ${imageLabel(context)}.`, sectionId);
  }
  if (button.action === "section") {
    const section = findSection(content.sections, button.target);
    if (!section) {
      collector.error(`The button “${name}” points to a section that no longer exists. Choose another destination.`, sectionId);
    } else if (section.hidden) {
      collector.warn(`The button “${name}” points to “${getSectionLabel(section)}”, which is hidden right now.`, sectionId);
    }
  } else if (!button.target.trim()) {
    collector.error(`Add a link for the button “${name}” in ${imageLabel(context)}.`, sectionId);
  } else if (button.action === "tally" && !/^https?:\/\//i.test(button.target.trim())) {
    collector.error(`The sign-up form link for “${name}” should start with https://`, sectionId);
  }
}

function checkSectionCommon(section: PageSection, collector: IssueCollector) {
  const label = getSectionLabel(section);
  if (!section.anchor.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(section.anchor)) {
    collector.error(`The web anchor for “${label}” is not valid.`, section.id);
  }
}

export function validateDraftForExport(content: SiteContent): DraftIssue[] {
  const collector = new IssueCollector();

  if (!content.brand.name.trim()) collector.error("Add the site name in Site details.");
  if (!content.brand.logo.src && !content.brand.wordmarkLines.some((line) => line.trim())) {
    collector.error("Add at least one line of text for your logo, or upload a logo image in Site details.");
  }
  if (content.brand.logo.src) {
    checkImage(content.brand.logo, "Site details logo", "site", collector, { allowDecorative: false });
  }

  if (!content.seo.title.trim()) collector.error("Add the browser tab title in Site details.");
  if (!content.seo.description.trim()) collector.error("Add the Google description in Site details.");
  if (!/^https?:\/\/[^\s]+$/i.test(content.seo.url.trim())) {
    collector.error("Add the full website address in Site details, starting with https://");
  }

  const visibleSections = content.sections.filter((section) => !section.hidden);
  if (!visibleSections.length) {
    collector.error("Keep at least one section visible on the website.");
  }
  if (content.sections[0]?.type !== "hero" && content.sections.some((section) => section.type === "hero")) {
    collector.error("The Hero section must stay first on the page. Use “Page sections” to move it back to the top.");
  }

  const seenIds = new Set<string>();
  const seenAnchors = new Set<string>();
  for (const section of content.sections) {
    if (seenIds.has(section.id)) collector.error(`Two sections share the same internal id (${section.id}).`);
    seenIds.add(section.id);
    if (seenAnchors.has(section.anchor)) {
      collector.error(`Two sections share the same web anchor (#${section.anchor}). Change one of them.`, section.id);
    }
    seenAnchors.add(section.anchor);
  }

  for (const item of content.nav) {
    const name = item.label.trim() || "an untitled link";
    if (!item.label.trim()) collector.error("Give every menu link a label in Header.");
    if (item.action === "section") {
      const section = findSection(content.sections, item.target);
      if (!section) {
        collector.error(`The menu link “${name}” points to a section that no longer exists.`, "header");
      } else if (section.hidden) {
        collector.warn(`The menu link “${name}” points to “${getSectionLabel(section)}”, which is hidden right now.`, "header");
      }
    } else if (!item.target.trim()) {
      collector.error(`Add a web address for the menu link “${name}” in Header.`, "header");
    }
  }
  checkButton(content.header.cta, "Header button", "header", content, collector);

  checkImage(content.footer.art, "Footer artwork", "footer", collector, { allowDecorative: true });

  for (const section of content.sections) {
    if (!section.anchor.trim() && !section.hidden) {
      collector.error(`Add a web anchor for “${getSectionLabel(section)}”.`, section.id);
    }
    checkSectionCommon(section, collector);

    switch (section.type) {
      case "hero": {
        const data = section.data;
        if (!data.title.some((line) => line.text.trim())) {
          collector.error("Add a headline in Top of page (Hero).", section.id);
        }
        checkImage(data.art.image, "Hero artwork", section.id, collector, { allowDecorative: true });
        checkButton(data.primaryCta, "Hero primary button", section.id, content, collector);
        checkButton(data.secondaryCta, "Hero secondary button", section.id, content, collector);
        break;
      }
      case "about": {
        const data = section.data;
        if (!data.title.trim()) collector.error("Add a title in About us.", section.id);
        checkImage(data.image, "About us image", section.id, collector);
        break;
      }
      case "artBand": {
        checkImage(section.data.image, "Art band", section.id, collector, { allowDecorative: true });
        break;
      }
      case "programmes": {
        const data = section.data;
        if (!data.title.trim()) collector.error("Add a title in Programmes.", section.id);
        for (const filter of data.filters) {
          if (!filter.label.trim()) collector.error("Give every programme filter a label.", section.id);
        }
        data.items.forEach((item, index) => {
          const name = item.title.trim() || `programme ${index + 1}`;
          if (!item.title.trim()) collector.error(`Add a title for programme ${index + 1}.`, section.id);
          checkImage(item.image, `Programme “${name}”`, section.id, collector);
        });
        checkButton(data.registerCta, "Programmes pop-up button", section.id, content, collector);
        break;
      }
      case "join": {
        const data = section.data;
        if (!data.title.some((line) => line.text.trim())) collector.error("Add a headline in Join us.", section.id);
        checkImage(data.image, "Join us background photo", section.id, collector, { allowDecorative: true });
        checkButton(data.primaryCta, "Join us primary button", section.id, content, collector);
        checkButton(data.secondaryCta, "Join us secondary button", section.id, content, collector);
        break;
      }
      case "crew": {
        const data = section.data;
        if (!data.title.trim()) collector.error("Add a title in The crew.", section.id);
        data.items.forEach((item, index) => {
          if (!item.name.trim()) collector.error(`Add a name for crew member ${index + 1}.`, section.id);
        });
        break;
      }
      case "voices": {
        const data = section.data;
        data.items.forEach((item, index) => {
          if (!item.quote.trim()) collector.error(`Add the quote text for voice ${index + 1}.`, section.id);
          if (!item.name.trim()) collector.error(`Add a name for voice ${index + 1}.`, section.id);
        });
        break;
      }
      case "updates": {
        const data = section.data;
        if (!data.title.trim()) collector.error("Add a title in Updates.", section.id);
        data.items.forEach((item, index) => {
          const name = item.title.trim() || `update ${index + 1}`;
          if (!item.title.trim()) collector.error(`Add a title for update ${index + 1}.`, section.id);
          checkImage(item.image, `Update “${name}”`, section.id, collector);
        });
        checkButton(data.cta, "Updates button", section.id, content, collector);
        break;
      }
      case "text": {
        const data = section.data;
        if (!data.heading.trim() && !data.paragraphs.some((paragraph) => paragraph.trim())) {
          collector.error("Add a heading or a paragraph for a text section.", section.id);
        }
        if (data.cta) checkButton(data.cta, "Text section button", section.id, content, collector);
        break;
      }
      case "image": {
        const data = section.data;
        checkImage(data.image, "Image section", section.id, collector);
        break;
      }
      case "gallery": {
        const data = section.data;
        data.items.forEach((item, index) => {
          checkImage(item.image, `Gallery photo ${index + 1}`, section.id, collector);
        });
        break;
      }
      case "quote": {
        if (!section.data.quote.trim()) collector.error("Add the quote text.", section.id);
        break;
      }
      case "cta": {
        const data = section.data;
        if (!data.heading.trim() && !data.body.trim()) {
          collector.error("Add a heading or text for the call to action.", section.id);
        }
        checkButton(data.primaryCta, "Call to action primary button", section.id, content, collector);
        if (data.secondaryCta) {
          checkButton(data.secondaryCta, "Call to action secondary button", section.id, content, collector);
        }
        break;
      }
    }
  }

  const credits = content.creditsPage;
  if (!credits.metaTitle.trim()) collector.error("Add the Credits page browser title in Credits page.");
  if (!credits.title.trim()) collector.error("Add the Credits page heading in Credits page.");
  if (!credits.licenceLinkLabel.trim()) {
    collector.error("Add the word for the licence link in Credits page.", "credits");
  }
  credits.entries.forEach((entry, index) => {
    if (!entry.title.trim()) collector.error(`Add a title for credit ${index + 1} in Credits page.`, "credits");
  });

  const notFound = content.notFoundPage;
  if (!notFound.title.some((line) => line.text.trim())) {
    collector.error("Add a heading for the 404 page in 404 page.");
  }
  if (!notFound.homeCtaLabel.trim()) collector.error("Add the home link text in 404 page.", "notfound");

  return collector.issues;
}

export function blockingIssues(issues: DraftIssue[]): DraftIssue[] {
  return issues.filter((issue) => issue.blocking);
}
