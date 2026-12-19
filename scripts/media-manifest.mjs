/**
 * Builds the list of existing site images the admin image picker offers.
 * Run automatically before `dev` and `build` via package.json.
 */
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputFile = path.join(root, "src", "content", "media-library.json");
const allowed = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const groups = [
  { dir: "public/art", group: "Art & drawings" },
  { dir: "public/photos", group: "Photographs" },
  { dir: "public/images", group: "Uploaded & site images" },
];

function humanize(fileName) {
  const base = fileName.replace(/\.[^.]+$/, "");
  const words = base.replace(/[-_]+/g, " ").trim();
  return words ? words.charAt(0).toUpperCase() + words.slice(1) : fileName;
}

function walk(directory) {
  if (!existsSync(directory)) return [];
  const entries = readdirSync(directory).sort((a, b) => a.localeCompare(b));
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...walk(fullPath));
    } else if (allowed.has(path.extname(entry).toLowerCase())) {
      files.push(fullPath);
    }
  }
  return files;
}

const library = [];
for (const { dir, group } of groups) {
  const absolute = path.join(root, dir);
  for (const file of walk(absolute)) {
    const relative = path.relative(path.join(root, "public"), file).split(path.sep).join("/");
    library.push({
      src: `/${relative}`,
      label: humanize(path.basename(file)),
      group,
    });
  }
}

mkdirSync(path.dirname(outputFile), { recursive: true });
writeFileSync(outputFile, JSON.stringify(library, null, 2) + "\n", "utf8");
console.log(`Media library: ${library.length} image${library.length === 1 ? "" : "s"}`);
