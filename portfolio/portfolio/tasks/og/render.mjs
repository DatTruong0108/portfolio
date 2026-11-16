// Renders tasks/og/og.html to public/og.png at exactly 1200x630.
// Usage: node tasks/og/render.mjs [output.png]
// Re-run whenever SITE_URL or the copy changes. Needs Edge or Chrome (headless).
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const WIDTH = 1200;
const HEIGHT = 630;
const MAX_BYTES = 300 * 1024;

// Placeholder hosts: the image prints the domain, so shipping one of these would put a
// fake URL in every link preview. Rendering to the shipped path with one is refused.
const PLACEHOLDER_HOSTS = ["example.com", "example.org", "example.net", "localhost", "127.0.0.1"];

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const shipped = join(root, "public/og.png");
const output = resolve(process.argv[2] ?? shipped);
// An explicit output path is a preview: the placeholder is allowed, with a warning.
const isShipped = output === resolve(shipped);

const BROWSERS = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const browser = BROWSERS.find((path) => existsSync(path));
if (!browser) throw new Error("No Edge/Chrome found; set BROWSER to its executable path.");

// The URL printed on the image comes from SITE_URL, so the two cannot drift.
const data = readFileSync(join(root, "src/data/portfolio.ts"), "utf8");
const siteUrl = data.match(/const SITE_URL = "([^"]+)"/)?.[1];
if (!siteUrl) throw new Error("SITE_URL not found in src/data/portfolio.ts");
const displayUrl = siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");

const isPlaceholder = PLACEHOLDER_HOSTS.some(
  (host) => displayUrl === host || displayUrl.startsWith(`${host}/`) || displayUrl.startsWith(`${host}:`),
);
if (isPlaceholder && isShipped) {
  console.error(
    `Refusing to write public/og.png: SITE_URL is still the placeholder "${siteUrl}".\n` +
      "The domain is printed on the image, so this would ship a fake URL in every link\n" +
      "preview. Set SITE_URL in src/data/portfolio.ts and re-run, or pass an output path\n" +
      "to render a preview elsewhere.",
  );
  process.exit(1);
}
if (isPlaceholder) {
  console.warn(`Warning: rendering a preview with the placeholder URL "${displayUrl}".`);
}

const page = pathToFileURL(join(here, "og.html"));
page.searchParams.set("url", displayUrl);

// Every path handed to the browser is absolute. Headless Chromium resolves a relative
// --screenshot path inside its own sandbox rather than against the shell's working
// directory, and dies with "Access is denied (0x5)" — asynchronously, so the console stays
// empty and it looks like the browser simply did nothing.
const profile = mkdtempSync(join(tmpdir(), "og-render-"));
const raw = resolve(profile, "raw.png");
try {
  execFileSync(browser, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    `--window-size=${WIDTH},${HEIGHT}`,
    // Lets the web font load before the capture.
    "--virtual-time-budget=4000",
    `--user-data-dir=${profile}`,
    `--screenshot=${raw}`,
    page.href,
  ], { stdio: "ignore" });

  // Headless Chromium exits 0 having written nothing when it cannot write the file. Say so
  // instead of failing inside sharp with a confusing "input file is missing".
  if (!existsSync(raw)) {
    throw new Error(
      `${browser} exited 0 without writing ${raw}.\n` +
        "It reports this kind of failure asynchronously, so its console output is empty;\n" +
        "the browser itself is almost certainly fine. Usually the path is not writable.\n" +
        "Note --screenshot must be absolute (it already is here): given a relative path,\n" +
        'headless Chromium resolves it inside its own sandbox and fails with "Access is\n' +
        'denied (0x5)". To check this browser, use an absolute path of your own:\n' +
        `  "${browser}" --headless --screenshot="${resolve(root, "probe.png")}" https://example.com`,
    );
  }

  const { width, height } = await sharp(raw).metadata();
  if (width !== WIDTH || height !== HEIGHT) {
    throw new Error(`Screenshot is ${width}x${height}, expected ${WIDTH}x${HEIGHT}`);
  }

  await sharp(raw).png({ compressionLevel: 9, adaptiveFiltering: true }).toFile(output);
} finally {
  rmSync(profile, { recursive: true, force: true });
}

const bytes = statSync(output).size;
console.log(`${output}: ${WIDTH}x${HEIGHT}, ${(bytes / 1024).toFixed(1)} KB, url "${displayUrl}"`);
if (bytes > MAX_BYTES) {
  console.error(`Over the ${MAX_BYTES / 1024} KB budget.`);
  process.exitCode = 1;
}
