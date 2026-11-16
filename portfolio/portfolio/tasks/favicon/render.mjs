// Rasterises src/app/icon.svg into the two PNG icons App Router serves beside it:
//   src/app/icon.png        96x96  — raster fallback: Safari 25 and older take no SVG
//                                    favicon, and Google Search lists no SVG support and
//                                    recommends larger than 48px. Browsers downscale it.
//   src/app/apple-icon.png  180x180 — iOS home screen
// Usage: node tasks/favicon/render.mjs
// The SVG is the only source; re-run this after any edit to it.
import { readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const appDir = join(root, "src/app");

const svg = readFileSync(join(appDir, "icon.svg"), "utf8");

// A favicon cannot read CSS custom properties, so the two colours are literals in the SVG.
// Fail loudly if the palette moves and the icon is left behind.
const css = readFileSync(join(appDir, "globals.css"), "utf8");
const token = (name) => css.match(new RegExp(`${name}:\\s*(#[0-9a-f]{6})`, "i"))?.[1];
for (const [name, role] of [["--bg-base", "tile"], ["--sea", "tilde"]]) {
  const value = token(name);
  if (!value) throw new Error(`${name} not found in globals.css`);
  if (!svg.toLowerCase().includes(value.toLowerCase())) {
    throw new Error(`icon.svg ${role} colour is out of date: ${name} is now ${value}`);
  }
}

const render = async (source, size, file) => {
  // librsvg rasterises at the SVG's own size, so scale it up before resizing down.
  await sharp(Buffer.from(source), { density: 384 })
    .resize(size, size, { fit: "contain" })
    .png({ compressionLevel: 9 })
    .toFile(join(appDir, file));
  console.log(`src/app/${file}: ${size}x${size}, ${(statSync(join(appDir, file)).size / 1024).toFixed(1)} KB`);
};

await render(svg, 96, "icon.png");

// iOS masks the icon with its own squircle and composites transparency onto white or black,
// so the apple icon is full-bleed: our rounded corners would be cut twice.
const squared = svg.replace(/ rx="6"/, "");
if (squared === svg) throw new Error('icon.svg no longer has rx="6"; the apple icon transform is stale');
await render(squared, 180, "apple-icon.png");
