#!/usr/bin/env node
/**
 * Applies a client hand-off file produced by the admin console.
 *
 *   npm run content:apply -- <path-to-file> [--dry-run] [--root <repo-root>]
 *
 * Writes `src/content/site.json` and any newly uploaded images into
 * `public/images/uploads/`. Safe to run twice with the same file.
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const HANDOFF_FORMAT = "mah-content-handoff";
export const HANDOFF_VERSION = 2;

const SECTION_TYPES = new Set([
  "hero",
  "about",
  "artBand",
  "programmes",
  "join",
  "crew",
  "voices",
  "updates",
  "text",
  "image",
  "gallery",
  "quote",
  "cta",
]);
const HEIGHTS = new Set(["small", "medium", "large"]);
const CATEGORIES = ["circles", "service", "community", "ramadan"];
const FILTER_IDS = new Set(["all", ...CATEGORIES]);
const BUTTON_ACTIONS = new Set(["tally", "section", "url"]);
const MIME_EXT = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};
const UPLOAD_ID_RE = /^[A-Za-z0-9_-]{6,80}$/;
const ANCHOR_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class HandoffValidationError extends Error {
  constructor(errors) {
    super(`Invalid hand-off file:\n- ${errors.join("\n- ")}`);
    this.name = "HandoffValidationError";
    this.errors = errors;
  }
}

function isRecord(value) {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isString(value) {
  return typeof value === "string";
}

function collectRefs(value, pathParts = "$", found = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => collectRefs(item, `${pathParts}[${index}]`, found));
    return found;
  }
  if (!isRecord(value)) return found;
  if (isString(value.src) && isString(value.alt)) {
    if (isString(value.uploadId) && value.uploadId) {
      found.push({ uploadId: value.uploadId, path: pathParts });
    }
    return found;
  }
  for (const [key, child] of Object.entries(value)) {
    collectRefs(child, `${pathParts}.${key}`, found);
  }
  return found;
}

function normalizeUploads(value, extById) {
  if (Array.isArray(value)) {
    return value.map((item) => normalizeUploads(item, extById));
  }
  if (!isRecord(value)) return value;
  if (isString(value.src) && isString(value.alt)) {
    if (isString(value.uploadId) && value.uploadId) {
      const ext = extById.get(value.uploadId) ?? "webp";
      const { uploadId, ...rest } = value;
      return { ...rest, src: `/images/uploads/${uploadId}.${ext}` };
    }
    return { ...value };
  }
  const output = {};
  for (const [key, child] of Object.entries(value)) {
    output[key] = normalizeUploads(child, extById);
  }
  return output;
}

/**
 * Validate a hand-off package. Returns an array of plain error strings
 * (empty means valid).
 */
export function validateHandoffPackage(pkg) {
  const errors = [];
  const push = (message) => errors.push(message);

  if (!isRecord(pkg)) return ["The file must contain a JSON object."];
  if (pkg.format !== HANDOFF_FORMAT) {
    push(`Unexpected file format (expected “${HANDOFF_FORMAT}”).`);
  }
  if (pkg.version !== HANDOFF_VERSION) {
    push(`Unsupported hand-off version (expected ${HANDOFF_VERSION}).`);
  }
  if (!isString(pkg.exportedAt)) push("Missing export date.");

  // --- uploads -------------------------------------------------------------
  const uploadMap = new Map();
  if (!Array.isArray(pkg.uploads)) {
    push("The uploads list is missing.");
  } else {
    pkg.uploads.forEach((upload, index) => {
      const where = `uploads[${index}]`;
      if (!isRecord(upload)) {
        push(`${where}: must be an object.`);
        return;
      }
      if (!isString(upload.id) || !UPLOAD_ID_RE.test(upload.id)) {
        push(`${where}: invalid image id.`);
        return;
      }
      if (uploadMap.has(upload.id)) {
        push(`${where}: duplicate image id “${upload.id}”.`);
        return;
      }
      const ext = MIME_EXT[upload.mimeType];
      if (!ext) {
        push(`${where}: unsupported image type (${String(upload.mimeType)}).`);
        return;
      }
      if (upload.ext && upload.ext !== ext) {
        push(`${where}: file extension does not match its image type.`);
      }
      if (!isString(upload.dataBase64) || !upload.dataBase64.trim()) {
        push(`${where}: image data is missing.`);
        return;
      }
      const cleaned = upload.dataBase64.replace(/\s+/g, "");
      if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleaned) || cleaned.length % 4 !== 0) {
        push(`${where}: image data is not valid base64.`);
        return;
      }
      const buffer = Buffer.from(cleaned, "base64");
      if (!buffer.length) {
        push(`${where}: image data is empty.`);
        return;
      }
      if (buffer.length > 12 * 1024 * 1024) {
        push(`${where}: image is unexpectedly large.`);
        return;
      }
      uploadMap.set(upload.id, { id: upload.id, ext, mimeType: upload.mimeType, buffer });
    });
  }

  const content = pkg.content;
  if (!isRecord(content)) {
    push("The content section is missing.");
    return errors;
  }
  if (content.version !== 2) push("content.version must be 2.");

  const needString = (record, key, where, { allowEmpty = true, label = key } = {}) => {
    const value = record?.[key];
    if (!isString(value)) {
      push(`${where}.${key}: must be text.`);
      return "";
    }
    if (!allowEmpty && !value.trim()) {
      push(`${where}.${label}: cannot be empty.`);
    }
    return value;
  };

  const needBool = (record, key, where, optional = true) => {
    const value = record?.[key];
    if (value === undefined && optional) return;
    if (typeof value !== "boolean") push(`${where}.${key}: must be true or false.`);
  };

  const checkImage = (value, where, { allowDecorative = true, requireAlt = false } = {}) => {
    if (!isRecord(value)) {
      push(`${where}: image details are missing.`);
      return;
    }
    const src = needString(value, "src", where);
    needString(value, "alt", where);
    if (value.decorative !== undefined) needBool(value, "decorative", where, false);
    if (value.uploadId !== undefined) {
      if (!isString(value.uploadId) || !UPLOAD_ID_RE.test(value.uploadId)) {
        push(`${where}.uploadId: invalid image id.`);
      } else if (!uploadMap.has(value.uploadId)) {
        push(`${where}: uploaded image “${value.uploadId}” is missing from the file.`);
      }
    }
    if (value.focal !== undefined) {
      if (!isRecord(value.focal)) {
        push(`${where}.focal: must be an object with x and y.`);
      } else {
        for (const axis of ["x", "y"]) {
          const n = value.focal[axis];
          if (typeof n !== "number" || !Number.isFinite(n) || n < 0 || n > 100) {
            push(`${where}.focal.${axis}: must be a number between 0 and 100.`);
          }
        }
      }
    }
    const hasImage = Boolean(value.uploadId || (isString(src) && src.trim()));
    const decorative = Boolean(value.decorative) && allowDecorative;
    const alt = isString(value.alt) ? value.alt.trim() : "";
    if (hasImage && !decorative && !alt) {
      push(`${where}: add a short image description, or mark the image as decorative.`);
    }
    if (requireAlt && hasImage && !alt) {
      push(`${where}: add a short image description.`);
    }
  };

  const sectionIds = new Set();
  const sectionVisibility = new Map();

  const checkButton = (value, where, { optional = false } = {}) => {
    if (value === null && optional) return;
    if (!isRecord(value)) {
      push(`${where}: button details are missing.`);
      return;
    }
    needString(value, "label", where, { allowEmpty: false, label: "button text" });
    if (!BUTTON_ACTIONS.has(value.action)) {
      push(`${where}.action: must be “tally”, “section” or “url”.`);
      return;
    }
    const target = needString(value, "target", where, { allowEmpty: false, label: "button link" });
    if (value.action === "section" && !sectionIds.has(target)) {
      push(`${where}.target: button points to missing section “${target}”.`);
    }
    if (value.action === "tally" && !/^https?:\/\//i.test(target)) {
      push(`${where}.target: sign-up form link must start with http:// or https://.`);
    }
    if (value.note !== undefined && !isString(value.note)) {
      push(`${where}.note: must be text.`);
    }
  };

  const checkTitleLines = (value, where) => {
    if (!Array.isArray(value) || !value.length) {
      push(`${where}: add at least one headline line.`);
      return;
    }
    let textFound = false;
    value.forEach((line, i) => {
      if (!isRecord(line) || !isString(line.text)) {
        push(`${where}[${i}]: must have text.`);
        return;
      }
      if (line.text.trim()) textFound = true;
      if (line.accent !== undefined && typeof line.accent !== "boolean") {
        push(`${where}[${i}].accent: must be true or false.`);
      }
    });
    if (!textFound) push(`${where}: add text for at least one headline line.`);
  };

  const checkStringArray = (value, where) => {
    if (!Array.isArray(value) || value.some((item) => !isString(item))) {
      push(`${where}: must be a list of text items.`);
    }
  };

  const checkList = (value, where, validateItem, { min = 0 } = {}) => {
    if (!Array.isArray(value)) {
      push(`${where}: must be a list.`);
      return;
    }
    if (value.length < min) push(`${where}: needs at least ${min} item${min === 1 ? "" : "s"}.`);
    value.forEach((item, i) => {
      if (!isRecord(item)) {
        push(`${where}[${i}]: must be an object.`);
        return;
      }
      validateItem(item, `${where}[${i}]`);
    });
  };

  if (!Array.isArray(content.sections) || !content.sections.length) {
    push("content.sections must contain at least one section.");
  } else {
    content.sections.forEach((section, index) => {
      if (!isRecord(section)) {
        push(`sections[${index}]: must be an object.`);
        return;
      }
      const id = section.id;
      if (!isString(id) || !id.trim()) {
        push(`sections[${index}].id: missing section id.`);
      } else if (sectionIds.has(id)) {
        push(`sections[${index}].id: duplicate section id “${id}”.`);
      } else {
        sectionIds.add(id);
      }
      if (section.hidden !== undefined) needBool(section, "hidden", `sections[${index}]`, false);
      if (isString(id)) sectionVisibility.set(id, section.hidden === true);
      if (!isString(section.anchor) || !ANCHOR_RE.test(section.anchor)) {
        push(`sections[${index}].anchor: use lowercase letters, numbers and single hyphens.`);
      }
      if (!SECTION_TYPES.has(section.type)) {
        push(`sections[${index}].type: unknown section type “${String(section.type)}”.`);
      }
      if (!isRecord(section.data)) push(`sections[${index}].data: missing section data.`);
    });

    const anchorSeen = new Set();
    content.sections.forEach((section, index) => {
      if (isRecord(section) && isString(section.anchor)) {
        if (anchorSeen.has(section.anchor)) {
          push(`sections[${index}].anchor: duplicate anchor “${section.anchor}”.`);
        }
        anchorSeen.add(section.anchor);
      }
    });

    const visible = content.sections.filter((s) => isRecord(s) && s.hidden !== true);
    if (!visible.length) push("At least one section must stay visible.");
    const heroIndex = content.sections.findIndex((s) => isRecord(s) && s.type === "hero");
    if (heroIndex === -1) push("The Hero section is missing.");
    if (heroIndex > 0) push("The Hero section must be the first section.");

    content.sections.forEach((section, index) => {
      if (!isRecord(section) || !isRecord(section.data)) return;
      const where = `sections[${index}] (${String(section.type)})`;
      const data = section.data;

      switch (section.type) {
        case "hero":
          needString(data, "eyebrow", where);
          checkTitleLines(data.title, `${where}.title`);
          needString(data, "lead", where);
          checkButton(data.primaryCta, `${where}.primaryCta`);
          checkButton(data.secondaryCta, `${where}.secondaryCta`);
          checkStringArray(data.microPoints, `${where}.microPoints`);
          if (!isRecord(data.art)) push(`${where}.art: missing artwork details.`);
          else {
            checkImage(data.art.image, `${where}.art.image`, { allowDecorative: true });
            if (!HEIGHTS.has(data.art.height)) push(`${where}.art.height: invalid height.`);
            needBool(data.art, "fade", `${where}.art`, false);
          }
          checkList(data.ticker, `${where}.ticker`, (item, at) => needString(item, "text", at));
          needString(data, "scrollAriaLabel", where);
          break;
        case "about":
          needString(data, "eyebrow", where);
          needString(data, "title", where, { allowEmpty: false, label: "title" });
          needString(data, "lead", where);
          checkStringArray(data.body, `${where}.body`);
          checkImage(data.image, `${where}.image`);
          needString(data, "imageCaption", where);
          checkList(data.tenets, `${where}.tenets`, (item, at) => {
            needString(item, "label", at);
            needString(item, "body", at);
          });
          break;
        case "artBand":
          checkImage(data.image, `${where}.image`, { allowDecorative: true });
          needString(data, "caption", where);
          if (!HEIGHTS.has(data.height)) push(`${where}.height: invalid height.`);
          needBool(data, "fade", where, false);
          break;
        case "programmes": {
          needString(data, "eyebrow", where);
          needString(data, "title", where, { allowEmpty: false, label: "title" });
          needString(data, "lead", where);
          needString(data, "filterAriaLabel", where);
          checkList(
            data.filters,
            `${where}.filters`,
            (item, at) => {
              if (!FILTER_IDS.has(item.id)) push(`${at}.id: invalid filter id.`);
              needString(item, "label", at, { allowEmpty: false, label: "filter label" });
            },
            { min: 1 },
          );
          const itemIds = new Set();
          checkList(data.items, `${where}.items`, (item, at) => {
            if (!isString(item.id) || !item.id.trim()) push(`${at}.id: missing id.`);
            else if (itemIds.has(item.id)) push(`${at}.id: duplicate programme id “${item.id}”.`);
            else itemIds.add(item.id);
            needString(item, "title", at, { allowEmpty: false, label: "programme title" });
            if (!CATEGORIES.includes(item.category)) push(`${at}.category: invalid category.`);
            needString(item, "summary", at);
            needString(item, "detail", at);
            needString(item, "status", at);
            checkImage(item.image, `${at}.image`);
          });
          checkButton(data.registerCta, `${where}.registerCta`);
          needString(data, "closeLabel", where);
          break;
        }
        case "join":
          needString(data, "eyebrow", where);
          checkTitleLines(data.title, `${where}.title`);
          needString(data, "lead", where);
          checkButton(data.primaryCta, `${where}.primaryCta`);
          checkButton(data.secondaryCta, `${where}.secondaryCta`);
          needString(data, "badge", where);
          needString(data, "formNote", where);
          checkList(data.steps, `${where}.steps`, (item, at) => {
            needString(item, "title", at);
            needString(item, "body", at);
          });
          checkImage(data.image, `${where}.image`, { allowDecorative: true });
          break;
        case "crew":
          needString(data, "eyebrow", where);
          needString(data, "title", where, { allowEmpty: false, label: "title" });
          needString(data, "lead", where);
          checkList(data.items, `${where}.items`, (item, at) => {
            needString(item, "name", at, { allowEmpty: false, label: "name" });
            needString(item, "role", at);
          });
          break;
        case "voices":
          needString(data, "eyebrow", where);
          needString(data, "lead", where);
          checkList(data.items, `${where}.items`, (item, at) => {
            needString(item, "quote", at, { allowEmpty: false, label: "quote" });
            needString(item, "name", at, { allowEmpty: false, label: "name" });
            needString(item, "detail", at);
          });
          break;
        case "updates": {
          needString(data, "eyebrow", where);
          needString(data, "title", where, { allowEmpty: false, label: "title" });
          needString(data, "lead", where);
          const postIds = new Set();
          checkList(data.items, `${where}.items`, (item, at) => {
            if (!isString(item.id) || !item.id.trim()) push(`${at}.id: missing id.`);
            else if (postIds.has(item.id)) push(`${at}.id: duplicate update id “${item.id}”.`);
            else postIds.add(item.id);
            needString(item, "title", at, { allowEmpty: false, label: "update title" });
            needString(item, "kind", at);
            needString(item, "date", at);
            needString(item, "excerpt", at);
            checkImage(item.image, `${at}.image`);
            if (item.sample !== undefined) needBool(item, "sample", at, true);
          });
          checkButton(data.cta, `${where}.cta`);
          needString(data, "sampleNote", where);
          needString(data, "closeLabel", where);
          break;
        }
        case "text":
          needString(data, "eyebrow", where);
          needString(data, "heading", where);
          checkStringArray(data.paragraphs, `${where}.paragraphs`);
          if (data.cta !== null) checkButton(data.cta, `${where}.cta`);
          break;
        case "image":
          checkImage(data.image, `${where}.image`);
          needString(data, "caption", where);
          if (!["band", "framed"].includes(data.layout)) push(`${where}.layout: invalid layout.`);
          if (!HEIGHTS.has(data.height)) push(`${where}.height: invalid height.`);
          needBool(data, "fade", where, false);
          break;
        case "gallery": {
          needString(data, "heading", where);
          needString(data, "intro", where);
          if (data.columns !== 2 && data.columns !== 3) push(`${where}.columns: must be 2 or 3.`);
          const photoIds = new Set();
          checkList(data.items, `${where}.items`, (item, at) => {
            if (!isString(item.id) || !item.id.trim()) push(`${at}.id: missing id.`);
            else if (photoIds.has(item.id)) push(`${at}.id: duplicate photo id “${item.id}”.`);
            else photoIds.add(item.id);
            checkImage(item.image, `${at}.image`);
            needString(item, "caption", at);
          });
          break;
        }
        case "quote":
          needString(data, "quote", where, { allowEmpty: false, label: "quote" });
          needString(data, "name", where);
          needString(data, "detail", where);
          break;
        case "cta":
          needString(data, "heading", where);
          needString(data, "body", where);
          checkButton(data.primaryCta, `${where}.primaryCta`);
          if (data.secondaryCta !== null) checkButton(data.secondaryCta, `${where}.secondaryCta`);
          if (!["paper", "blue"].includes(data.tone)) push(`${where}.tone: invalid tone.`);
          break;
        default:
          break;
      }
    });

    // --- nav (after sections so targets can be checked) --------------------
    if (!Array.isArray(content.nav)) {
      push("content.nav must be a list.");
    } else {
      const navIds = new Set();
      content.nav.forEach((item, index) => {
        const at = `nav[${index}]`;
        if (!isRecord(item)) {
          push(`${at}: must be an object.`);
          return;
        }
        if (!isString(item.id) || !item.id.trim()) push(`${at}.id: missing id.`);
        else if (navIds.has(item.id)) push(`${at}.id: duplicate nav id “${item.id}”.`);
        else navIds.add(item.id);
        needString(item, "label", at, { allowEmpty: false, label: "menu link label" });
        if (item.action !== "section" && item.action !== "url") {
          push(`${at}.action: must be “section” or “url”.`);
          return;
        }
        const target = needString(item, "target", at, { allowEmpty: false, label: "menu link target" });
        if (item.action === "section" && !sectionIds.has(target)) {
          push(`${at}.target: menu link points to missing section “${target}”.`);
        }
      });
    }
  }

  // --- brand / seo / header / contact / footer -----------------------------
  if (!isRecord(content.brand)) {
    push("content.brand is missing.");
  } else {
    const b = content.brand;
    needString(b, "name", "brand", { allowEmpty: false, label: "site name" });
    needString(b, "shortName", "brand");
    needString(b, "initials", "brand");
    needString(b, "tagline", "brand");
    checkStringArray(b.wordmarkLines, "brand.wordmarkLines");
    checkImage(b.logo, "brand.logo", { allowDecorative: false, requireAlt: false });
    const hasLogo = isRecord(b.logo) && Boolean(b.logo.src || b.logo.uploadId);
    const hasLines = Array.isArray(b.wordmarkLines) && b.wordmarkLines.some((line) => line.trim());
    if (!hasLogo && !hasLines) push("brand: add a logo image or at least one line of logo text.");
  }

  if (!isRecord(content.seo)) {
    push("content.seo is missing.");
  } else {
    const s = content.seo;
    needString(s, "title", "seo", { allowEmpty: false, label: "browser tab title" });
    needString(s, "description", "seo", { allowEmpty: false, label: "description" });
    const url = needString(s, "url", "seo", { allowEmpty: false, label: "website address" });
    if (url && !/^https?:\/\/[^\s]+$/i.test(url)) {
      push("seo.url: website address must start with http:// or https://.");
    }
    needString(s, "ogHeadline", "seo");
    checkStringArray(s.keywords, "seo.keywords");
  }

  if (!isRecord(content.header)) {
    push("content.header is missing.");
  } else {
    const h = content.header;
    if (!isRecord(h.cta)) push("header.cta is missing.");
    else {
      const c = h.cta;
      const label = needString(c, "label", "header.cta", { allowEmpty: false, label: "button text" });
      if (!BUTTON_ACTIONS.has(c.action)) push("header.cta.action: invalid action.");
      const target = needString(c, "target", "header.cta", { allowEmpty: false, label: "button link" });
      if (c.action === "section" && !sectionIds.has(target)) {
        push(`header.cta.target: points to missing section “${target}” (${label}).`);
      }
    }
    for (const key of [
      "primaryNavLabel",
      "mobileNavLabel",
      "openMenuLabel",
      "closeMenuLabel",
      "skipToContentLabel",
    ]) {
      needString(h, key, "header");
    }
  }

  if (!isRecord(content.contact)) {
    push("content.contact is missing.");
  } else {
    needString(content.contact, "email", "contact", { allowEmpty: false, label: "email address" });
    needString(content.contact, "location", "contact");
    needString(content.contact, "note", "contact");
  }

  if (!isRecord(content.footer)) {
    push("content.footer is missing.");
  } else {
    const f = content.footer;
    for (const key of ["tagline", "note", "legal", "goToLabel", "contactLabel", "creditsLabel"]) {
      needString(f, key, "footer");
    }
    checkImage(f.art, "footer.art", { allowDecorative: true });
  }

  if (!isRecord(content.creditsPage)) {
    push("content.creditsPage is missing.");
  } else {
    const c = content.creditsPage;
    needString(c, "metaTitle", "creditsPage", { allowEmpty: false, label: "title" });
    needString(c, "metaDescription", "creditsPage");
    needString(c, "eyebrow", "creditsPage");
    needString(c, "title", "creditsPage", { allowEmpty: false, label: "heading" });
    needString(c, "intro", "creditsPage");
    needString(c, "backLabel", "creditsPage");
    needString(c, "licenceLinkLabel", "creditsPage");
    needString(c, "colophon", "creditsPage");
    if (!Array.isArray(c.entries)) {
      push("creditsPage.entries must be a list.");
    } else {
      const ids = new Set();
      c.entries.forEach((entry, index) => {
        const at = `creditsPage.entries[${index}]`;
        if (!isRecord(entry)) {
          push(`${at}: must be an object.`);
          return;
        }
        if (isString(entry.id) && entry.id.trim()) {
          if (ids.has(entry.id)) push(`${at}.id: duplicate credit id “${entry.id}”.`);
          ids.add(entry.id);
        }
        for (const key of ["title", "maker", "date", "licence", "source", "sourceUrl"]) {
          needString(entry, key, at, key === "title" ? { allowEmpty: false, label: "title" } : {});
        }
        for (const key of ["licenceUrl", "note"]) {
          if (entry[key] !== undefined && !isString(entry[key])) push(`${at}.${key}: must be text.`);
        }
      });
    }
  }

  if (!isRecord(content.notFoundPage)) {
    push("content.notFoundPage is missing.");
  } else {
    const n = content.notFoundPage;
    needString(n, "eyebrow", "notFoundPage");
    checkTitleLines(n.title, "notFoundPage.title");
    needString(n, "body", "notFoundPage");
    needString(n, "homeCtaLabel", "notFoundPage", { allowEmpty: false, label: "home link text" });
    needString(n, "pillLabel", "notFoundPage");
  }

  // --- upload references ----------------------------------------------------
  for (const ref of collectRefs(content)) {
    if (!uploadMap.has(ref.uploadId)) {
      push(`${ref.path}: uploaded image “${ref.uploadId}” is missing from the file.`);
    }
  }

  return errors;
}

/**
 * Apply a hand-off package to a copy of the site on disk.
 * Returns a summary; never uses network access.
 */
export function applyHandoffPackage(pkg, { root, dryRun = false }) {
  const errors = validateHandoffPackage(pkg);
  if (errors.length) throw new HandoffValidationError(errors);

  const uploadsById = new Map(pkg.uploads.map((u) => [u.id, u]));
  const extById = new Map();
  for (const [id, data] of uploadsById) extById.set(id, MIME_EXT[data.mimeType]);

  const referenced = Array.from(collectRefs(pkg.content).map((ref) => ref.uploadId));
  const uniqueIds = Array.from(new Set(referenced)).sort();

  const contentDir = path.join(root, "src", "content");
  const contentFile = path.join(contentDir, "site.json");
  const uploadsDir = path.join(root, "public", "images", "uploads");

  const normalized = normalizeUploads(pkg.content, extById);
  const contentText = `${JSON.stringify(normalized, null, 2)}\n`;
  const existingContent = existsSync(contentFile) ? readFileSync(contentFile, "utf8") : null;
  const contentChanged = existingContent !== contentText;

  const imageWrites = [];
  const imageUnchanged = [];
  const buffers = new Map();
  for (const id of uniqueIds) {
    const upload = uploadsById.get(id);
    const ext = extById.get(id);
    if (!upload || !ext) throw new Error(`Missing upload data for “${id}”.`);
    const buffer = Buffer.from(upload.dataBase64.replace(/\s+/g, ""), "base64");
    buffers.set(id, buffer);
    const dest = path.join(uploadsDir, `${id}.${ext}`);
    const resolved = path.resolve(dest);
    if (!resolved.startsWith(path.resolve(uploadsDir) + path.sep)) {
      throw new Error(`Unsafe upload id “${id}”.`);
    }
    if (existsSync(dest)) {
      const existing = readFileSync(dest);
      if (!existing.equals(buffer)) {
        throw new Error(
          `Refusing to overwrite public/images/uploads/${id}.${ext}: a different file with that name already exists.`,
        );
      }
      imageUnchanged.push(`public/images/uploads/${id}.${ext}`);
    } else {
      imageWrites.push({ dest, rel: `public/images/uploads/${id}.${ext}`, buffer });
    }
  }

  if (!dryRun) {
    if (imageWrites.length) mkdirSync(uploadsDir, { recursive: true });
    for (const item of imageWrites) writeFileSync(item.dest, item.buffer);
    if (contentChanged) {
      mkdirSync(contentDir, { recursive: true });
      writeFileSync(contentFile, contentText, "utf8");
    }
  }

  return {
    dryRun,
    contentChanged,
    contentFile: "src/content/site.json",
    imagesWritten: imageWrites.map((item) => item.rel),
    imagesUnchanged: imageUnchanged,
    uploadsReferenced: uniqueIds.length,
  };
}

function printUsage() {
  console.log(`Usage: npm run content:apply -- <hand-off-file> [--dry-run] [--root <folder>]

  <hand-off-file>  The JSON file downloaded from the admin console.
  --dry-run        Check the file and show what would change without writing anything.
  --root <folder>  Apply to a different copy of the site (defaults to this repo).`);
}

async function main() {
  const args = process.argv.slice(2);
  let file = null;
  let dryRun = false;
  let root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "--dry-run") dryRun = true;
    else if (arg === "--root") {
      const next = args[i + 1];
      if (!next) {
        console.error("Missing folder after --root.");
        process.exitCode = 1;
        return;
      }
      root = path.resolve(next);
      i += 1;
    } else if (arg === "--help" || arg === "-h") {
      printUsage();
      return;
    } else if (arg.startsWith("--")) {
      console.error(`Unknown option: ${arg}`);
      printUsage();
      process.exitCode = 1;
      return;
    } else if (!file) {
      file = arg;
    } else {
      console.error(`Unexpected extra argument: ${arg}`);
      process.exitCode = 1;
      return;
    }
  }

  if (!file) {
    printUsage();
    process.exitCode = 1;
    return;
  }

  let pkg;
  try {
    const raw = readFileSync(path.resolve(file), "utf8");
    pkg = JSON.parse(raw);
  } catch (error) {
    console.error(
      error instanceof SyntaxError
        ? "Could not read that file: it is not valid JSON."
        : `Could not open that file: ${error instanceof Error ? error.message : String(error)}`,
    );
    process.exitCode = 1;
    return;
  }

  try {
    const summary = applyHandoffPackage(pkg, { root, dryRun });
    if (dryRun) console.log("Dry run — checking only, nothing will be written.");
    console.log(
      summary.contentChanged
        ? `Content: ${dryRun ? "would update" : "updated"} ${summary.contentFile}`
        : `Content: already up to date (${summary.contentFile})`,
    );
    for (const rel of summary.imagesWritten) {
      console.log(`Image: ${dryRun ? "would add" : "added"} ${rel}`);
    }
    for (const rel of summary.imagesUnchanged) {
      console.log(`Image: already up to date (${rel})`);
    }
    if (!summary.imagesWritten.length && !summary.imagesUnchanged.length) {
      console.log("Images: no uploaded images in this file");
    }
    if (dryRun) {
      console.log("Dry run complete. Nothing was written.");
    } else {
      console.log("Done. Review the changes with git diff, then commit and push to publish.");
    }
  } catch (error) {
    if (error instanceof HandoffValidationError) {
      console.error("Could not apply this file:");
      for (const item of error.errors) console.error(`- ${item}`);
    } else {
      console.error(error instanceof Error ? error.message : String(error));
    }
    process.exitCode = 1;
  }
}

const isDirectRun =
  process.argv[1] &&
  pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url;

if (isDirectRun) {
  await main();
}
