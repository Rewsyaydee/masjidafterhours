/**
 * Asset bake — turns source scans and photographs into the site's single
 * ink language: electric blue #2A2ECD on paper white.
 *
 * Sources (public domain, credited in CREDITS.md) live in design/engravings.
 * Output goes to public/art and public/photos as small JPEGs, so the browser
 * does no filtering at runtime.
 *
 * Run: node design/bake.js
 */
const { chromium } = require("/tmp/qa/node_modules/playwright");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(__dirname, "engravings");

// [source file, slug, mode]
// [source file, slug, mode, max width, jpeg quality]
const JOBS = [
  // 19th-century pencil studies of Cairo mosques — delicate line on paper
  ["dwg-ibn-tulun.jpg", "ibn-tulun", "line", 1700, 0.75],
  ["dwg-bulaq.jpg", "bulaq", "line", 1100, 0.74],
  ["dwg-cairo.jpg", "cairo-panorama", "line", 1100, 0.7],
  // lithograph, reversed to white ink for the full-bleed band
  ["sultan-hassan-1849.jpg", "sultan-hassan-plate", "plate", 1500, 0.78],
  // photography, duotoned into the same ink
  ["p14.jpg", "dome-symmetry", "photo", 1500, 0.78],
  ["p12.jpg", "dome-lattice", "photo", 1500, 0.78],
  ["p37.jpg", "arch-stair", "photo", 1500, 0.78],
  ["p02.jpg", "arcade-pink", "photo", 1500, 0.78],
  ["p01.jpg", "entrance-people", "photo", 1500, 0.78],
  ["p05.jpg", "mosque-water", "photo", 1500, 0.78],
];

const WORKERS = `
  const INK = [42, 46, 205];
  const WHITE = [252, 252, 252];
  const DEEP = [8, 13, 44];
  const HIGH = [247, 250, 255];

  function lerp(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function ramp(stops, t) {
    for (let i = 1; i < stops.length; i++) {
      if (t <= stops[i][0]) {
        const [p0, c0] = stops[i - 1], [p1, c1] = stops[i];
        return lerp(c0, c1, (t - p0) / (p1 - p0));
      }
    }
    return stops[stops.length - 1][1];
  }

  async function bake(img, mode) {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    // a touch of blur drops scan grain, which both looks calmer and halves the file
    if (mode !== "photo") ctx.filter = "blur(0.7px)";
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, c.width, c.height);
    const px = d.data;
    const n = c.width * c.height;

    // luminance pass
    const lum = new Float32Array(n);
    for (let i = 0, j = 0; i < px.length; i += 4, j++) {
      lum[j] = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
    }

    // auto-levels: stretch to the 1st..99th percentile so every plate reads
    // with the same density whether the scan is bright or dingy
    const sorted = Float32Array.from(lum).sort();
    const lo = sorted[Math.floor(n * 0.01)];
    const hi = sorted[Math.floor(n * 0.92)];
    const span = Math.max(0.02, hi - lo);

    for (let i = 0, j = 0; i < px.length; i += 4, j++) {
      const g = Math.min(1, Math.max(0, (lum[j] - lo) / span));
      let out;
      if (mode === "line") {
        // paper stays white, pencil becomes brand blue
        const t = Math.min(1, Math.max(0, (g - 0.42) / 0.5));
        out = lerp(INK, WHITE, Math.pow(t, 0.85));
      } else if (mode === "plate") {
        // reversed plate for the blue panel: white ink on blue
        const t = Math.min(1, Math.max(0, (g - 0.5) / 0.42));
        out = lerp(INK, WHITE, Math.pow(1 - t, 1.1));
      } else {
        out = ramp([[0, DEEP], [0.55, INK], [1, HIGH]], g);
      }
      px[i] = out[0]; px[i + 1] = out[1]; px[i + 2] = out[2]; px[i + 3] = 255;
    }
    ctx.putImageData(d, 0, 0);
    return c;
  }

  // trim the paper margin around a plate so the drawing fills its frame
  function autocrop(canvas) {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const { width: w, height: h } = canvas;
    const d = ctx.getImageData(0, 0, w, h).data;
    // skip the plate's own paper edge so full-bleed bands don't carry a frame
    const inset = Math.round(Math.min(w, h) * 0.018);
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let y = inset; y < h - inset; y++) {
      for (let x = inset; x < w - inset; x++) {
        const i = (y * w + x) * 4;
        if (d[i] < 240 || d[i + 1] < 240 || d[i + 2] < 240) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    if (x1 <= x0 || y1 <= y0) return canvas;
    const pad = 10;
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
    x1 = Math.min(w, x1 + pad); y1 = Math.min(h, y1 + pad);
    const out = document.createElement("canvas");
    out.width = x1 - x0;
    out.height = y1 - y0;
    out.getContext("2d").drawImage(canvas, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }
`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent("<body></body>");
  await page.addScriptTag({ content: WORKERS });

  for (const [file, slug, mode, maxW, quality] of JOBS) {
    const src = path.join(SRC, file);
    if (!fs.existsSync(src)) {
      console.log(`skip ${file} (missing)`);
      continue;
    }
    const b64 = fs.readFileSync(src).toString("base64");
    const mime = file.endsWith(".png") ? "image/png" : "image/jpeg";
    const out = await page.evaluate(async ({ b64, mime, mode, slug, maxW, quality }) => {
      const img = new Image();
      img.src = `data:${mime};base64,${b64}`;
      await img.decode();
      let canvas = await bake(img, mode);
      if (mode !== "photo") canvas = autocrop(canvas);

      if (canvas.width > maxW) {
        const scaled = document.createElement("canvas");
        scaled.width = maxW;
        scaled.height = Math.round((canvas.height / canvas.width) * maxW);
        scaled.getContext("2d").drawImage(canvas, 0, 0, scaled.width, scaled.height);
        canvas = scaled;
      }
      const jpeg = canvas.toDataURL("image/jpeg", quality);
      return { w: canvas.width, h: canvas.height, jpeg };
    }, { b64, mime, mode, slug, maxW, quality });

    const dir = mode === "photo" ? "public/photos" : "public/art";
    fs.mkdirSync(path.join(ROOT, dir), { recursive: true });
    const buf = Buffer.from(out.jpeg.split(",")[1], "base64");
    fs.writeFileSync(path.join(ROOT, dir, `${slug}.jpg`), buf);
    console.log(`${(dir + "/" + slug + ".jpg").padEnd(38)} ${(out.w + "x" + out.h).padEnd(11)} ${(buf.length / 1024).toFixed(0)} KB`);
  }
  await browser.close();
})();
