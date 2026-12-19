import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  applyHandoffPackage,
  HandoffValidationError,
  validateHandoffPackage,
} from "./apply-content.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const baseContent = JSON.parse(
  readFileSync(path.join(repoRoot, "src", "content", "site.json"), "utf8"),
);
const sampleBytes = Buffer.from("fake-webp-image-bytes-for-tests");
const sampleUpload = {
  id: "up-test12345",
  fileName: "hero-photo.webp",
  mimeType: "image/webp",
  ext: "webp",
  width: 1200,
  height: 800,
  dataBase64: sampleBytes.toString("base64"),
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function makePackage() {
  const content = clone(baseContent);
  const about = content.sections.find((section) => section.type === "about");
  about.data.image = {
    src: "/images/uploads/up-test12345.webp",
    uploadId: "up-test12345",
    alt: "A photo of the mosque",
    decorative: false,
    focal: { x: 50, y: 60 },
  };
  return {
    format: "mah-content-handoff",
    version: 2,
    exportedAt: "2026-12-19T10:00:00.000Z",
    content,
    uploads: [clone(sampleUpload)],
  };
}

function makeTempRoot() {
  return mkdtempSync(path.join(os.tmpdir(), "mah-apply-test-"));
}

test("valid hand-off package passes validation", () => {
  const pkg = makePackage();
  assert.deepEqual(validateHandoffPackage(pkg), []);
});

test("dry run reports changes without writing anything", () => {
  const root = makeTempRoot();
  try {
    const pkg = makePackage();
    const summary = applyHandoffPackage(pkg, { root, dryRun: true });
    assert.equal(summary.contentChanged, true);
    assert.deepEqual(summary.imagesWritten, ["public/images/uploads/up-test12345.webp"]);
    assert.equal(existsSync(path.join(root, "src", "content", "site.json")), false);
    assert.equal(existsSync(path.join(root, "public", "images", "uploads", "up-test12345.webp")), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("apply writes content and image, and is idempotent", () => {
  const root = makeTempRoot();
  try {
    const pkg = makePackage();
    const first = applyHandoffPackage(pkg, { root });
    assert.equal(first.contentChanged, true);
    assert.deepEqual(first.imagesWritten, ["public/images/uploads/up-test12345.webp"]);

    const contentFile = path.join(root, "src", "content", "site.json");
    const imageFile = path.join(root, "public", "images", "uploads", "up-test12345.webp");
    assert.equal(existsSync(contentFile), true);
    assert.equal(existsSync(imageFile), true);
    assert.deepEqual(readFileSync(imageFile), sampleBytes);

    const written = JSON.parse(readFileSync(contentFile, "utf8"));
    const aboutWritten = written.sections.find((section) => section.type === "about");
    assert.equal(aboutWritten.data.image.src, "/images/uploads/up-test12345.webp");
    assert.equal("uploadId" in aboutWritten.data.image, false);

    const before = readFileSync(contentFile, "utf8");
    const second = applyHandoffPackage(pkg, { root });
    assert.equal(second.contentChanged, false);
    assert.deepEqual(second.imagesWritten, []);
    assert.deepEqual(second.imagesUnchanged, ["public/images/uploads/up-test12345.webp"]);
    assert.equal(readFileSync(contentFile, "utf8"), before);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("one uploaded image shared by two slots is written once", () => {
  const root = makeTempRoot();
  try {
    const pkg = makePackage();
    const artBand = pkg.content.sections.find((section) => section.type === "artBand");
    artBand.data.image = {
      src: "/images/uploads/up-test12345.webp",
      uploadId: "up-test12345",
      alt: "",
      decorative: true,
      focal: { x: 50, y: 50 },
    };
    const summary = applyHandoffPackage(pkg, { root });
    assert.deepEqual(summary.imagesWritten, ["public/images/uploads/up-test12345.webp"]);
    const written = JSON.parse(readFileSync(path.join(root, "src", "content", "site.json"), "utf8"));
    const aboutWritten = written.sections.find((section) => section.type === "about");
    const artBandWritten = written.sections.find((section) => section.type === "artBand");
    assert.equal(aboutWritten.data.image.src, "/images/uploads/up-test12345.webp");
    assert.equal(aboutWritten.data.image.uploadId, undefined);
    assert.equal(artBandWritten.data.image.src, "/images/uploads/up-test12345.webp");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("accepts and applies every prebuilt section type", () => {
  const root = makeTempRoot();
  try {
    const pkg = makePackage();
    const emptyImage = (decorative = false) => ({
      src: "",
      alt: "",
      decorative,
      focal: { x: 50, y: 50 },
    });
    pkg.content.sections.push(
      {
        id: "text-abc12345",
        type: "text",
        anchor: "text-abc12345",
        data: {
          eyebrow: "",
          heading: "A note from us",
          paragraphs: ["First paragraph.", "Second paragraph."],
          cta: {
            label: "Read more",
            action: "section",
            target: "about",
          },
        },
      },
      {
        id: "image-abc12345",
        type: "image",
        anchor: "image-abc12345",
        data: {
          image: emptyImage(),
          caption: "A quiet corner",
          layout: "band",
          height: "large",
          fade: true,
        },
      },
      {
        id: "gallery-abc12345",
        type: "gallery",
        anchor: "gallery-abc12345",
        data: {
          heading: "In pictures",
          intro: "A few moments.",
          columns: 3,
          items: [
            { id: "photo-1", image: emptyImage(), caption: "First photo" },
            { id: "photo-2", image: emptyImage(), caption: "Second photo" },
          ],
        },
      },
      {
        id: "quote-abc12345",
        type: "quote",
        anchor: "quote-abc12345",
        data: { quote: "A short quote.", name: "Aisyah", detail: "Volunteer" },
      },
      {
        id: "cta-abc12345",
        type: "cta",
        anchor: "cta-abc12345",
        data: {
          heading: "Come and join us",
          body: "Say hello.",
          primaryCta: {
            label: "Email the crew",
            action: "url",
            target: "mailto:hello@example.com",
            note: "We reply quickly.",
          },
          secondaryCta: {
            label: "See programmes",
            action: "section",
            target: "programmes",
          },
          tone: "blue",
        },
      },
      {
        id: "artband-abc12345",
        type: "artBand",
        anchor: "artband-abc12345",
        data: {
          image: emptyImage(true),
          caption: "",
          height: "medium",
          fade: false,
        },
      },
    );
    assert.deepEqual(validateHandoffPackage(pkg), []);
    const summary = applyHandoffPackage(pkg, { root });
    assert.equal(summary.contentChanged, true);
    assert.deepEqual(summary.imagesWritten, ["public/images/uploads/up-test12345.webp"]);
    const written = JSON.parse(readFileSync(path.join(root, "src", "content", "site.json"), "utf8"));
    assert.equal(written.sections.length, baseContent.sections.length + 6);
    assert.equal(written.sections[written.sections.length - 1].type, "artBand");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("invalid packages are rejected", () => {
  const root = makeTempRoot();
  try {
    const wrongFormat = makePackage();
    wrongFormat.format = "something-else";
    assert.ok(validateHandoffPackage(wrongFormat).some((error) => error.includes("format")));

    const missingUpload = makePackage();
    missingUpload.uploads = [];
    assert.ok(validateHandoffPackage(missingUpload).some((error) => error.includes("missing")));

    const badSectionType = makePackage();
    badSectionType.content.sections.push({
      id: "mystery",
      type: "carousel",
      anchor: "mystery",
      data: {},
    });
    assert.ok(validateHandoffPackage(badSectionType).some((error) => error.includes("unknown section type")));

    const duplicateAnchor = makePackage();
    duplicateAnchor.content.sections[1].anchor = "home";
    assert.ok(validateHandoffPackage(duplicateAnchor).some((error) => error.includes("duplicate anchor")));

    const missingAlt = makePackage();
    const about = missingAlt.content.sections.find((section) => section.type === "about");
    about.data.image.alt = "";
    about.data.image.decorative = false;
    assert.ok(validateHandoffPackage(missingAlt).some((error) => error.includes("image description")));

    const duplicateIds = makePackage();
    duplicateIds.content.sections.push(clone(duplicateIds.content.sections[1]));
    assert.ok(validateHandoffPackage(duplicateIds).some((error) => error.includes("duplicate section id")));

    assert.throws(() => applyHandoffPackage(wrongFormat, { root }), HandoffValidationError);
    assert.equal(existsSync(path.join(root, "src", "content", "site.json")), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("refuses to overwrite a different existing upload file", () => {
  const root = makeTempRoot();
  try {
    const uploadsDir = path.join(root, "public", "images", "uploads");
    mkdirSync(uploadsDir, { recursive: true });
    writeFileSync(path.join(uploadsDir, "up-test12345.webp"), Buffer.from("different bytes"));
    assert.throws(() => applyHandoffPackage(makePackage(), { root }), /Refusing to overwrite/);
    assert.equal(existsSync(path.join(root, "src", "content", "site.json")), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
