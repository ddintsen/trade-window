// Builds the site as plain files, for a host with no server (GitHub Pages).
// The published site reads mainnet; for the testnet set NEXT_PUBLIC_GNO_CHAIN_ID=onyx-1 and its two URLs.
//
//   PAGES_BASE_PATH=/trade-window SITE_URL=https://ddintsen.github.io/trade-window \
//     node scripts/pages.mjs [walkthrough.mp4]
//
// At a domain of its own: PAGES_BASE_PATH="" SITE_URL=https://tradewindow.xyz
// CNAME=tradewindow.xyz. The result is in .pages/out. The chat routes need a
// server, so they are left out and the chat says it is not switched on.

import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const web = fileURLToPath(new URL("..", import.meta.url));
const work = join(web, ".pages");
const out = join(work, "out");
const base = process.env.PAGES_BASE_PATH ?? "/trade-window";
const site = process.env.SITE_URL ?? `https://ddintsen.github.io${base}`;
const video = process.argv[2];

rmSync(work, { recursive: true, force: true });
mkdirSync(work);
const skip = new Set(["node_modules", ".next", ".pages", "test-results", "playwright-report"]);
for (const name of readdirSync(web)) {
  if (!skip.has(name) && !name.startsWith(".env")) cpSync(join(web, name), join(work, name), { recursive: true });
}
rmSync(join(work, "src", "app", "api"), { recursive: true, force: true });

const next = createRequire(join(web, "package.json")).resolve("next/dist/bin/next");
execFileSync(process.execPath, [next, "build", "--webpack"], {
  cwd: work,
  stdio: "inherit",
  env: {
    NEXT_PUBLIC_GNO_CHAIN_ID: "gnoland-1",
    NEXT_PUBLIC_GNO_RPC_URL: "https://rpc.gno.land:443",
    NEXT_PUBLIC_GNO_WEB_URL: "https://gno.land",
    NEXT_PUBLIC_GNO_ROOMS_PATH: "gno.land/r/nym-tradewindow001/rooms",
    NEXT_PUBLIC_GNO_BOARD_PATH: "gno.land/r/nym-tradewindow001/board",
    ...process.env,
    NEXT_PUBLIC_STATIC: "1",
    NEXT_PUBLIC_BASE_PATH: base,
    NEXT_PUBLIC_SITE_URL: site,
    NEXT_TELEMETRY_DISABLED: "1",
  },
});

// Without this the host would drop the folders that start with an underscore.
writeFileSync(join(out, ".nojekyll"), "");
if (process.env.CNAME) writeFileSync(join(out, "CNAME"), `${process.env.CNAME}\n`);
if (video) {
  mkdirSync(join(out, "media"), { recursive: true });
  copyFileSync(video, join(out, "media", "trade-window-walkthrough.mp4"));
  // The film's words as text (reel/compose.py writes them beside the film), for readers who cannot watch it.
  const words = video.replace(/\.mp4$/i, ".en.vtt");
  if (existsSync(words)) copyFileSync(words, join(out, "media", "trade-window-walkthrough.en.vtt"));
}

// The plain pages are written for the domain root.
for (const name of ["entry.html", "llms.txt", "robots.txt", "sitemap.xml"]) {
  const file = join(out, name);
  if (!existsSync(file)) continue;
  let text = readFileSync(file, "utf8");
  text = text.replaceAll("https://tradewindow.xyz", site).replace(/(href=")\/(?!\/)/g, `$1${base}/`);
  writeFileSync(file, text);
}
// A static host names a file's type by its extension, and the generated icon
// and social cards have none.
const pictures = ["apple-icon", "opengraph-image", "twitter-image"].filter((name) => existsSync(join(out, name)));
for (const name of pictures) copyFileSync(join(out, name), join(out, `${name}.png`));
for (const entry of readdirSync(out, { recursive: true })) {
  if (!/\.(html|txt)$/.test(entry)) continue;
  const file = join(out, entry);
  const text = readFileSync(file, "utf8");
  const fixed = pictures.reduce((t, name) => t.replaceAll(`/${name}?`, `/${name}.png?`), text);
  if (fixed !== text) writeFileSync(file, fixed);
}
// Built on Windows, Next writes the link prefetch files as folders, but the
// pages ask for them by one dotted name.
for (const entry of readdirSync(out, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const parts = relative(out, join(entry.parentPath, entry.name)).split(sep);
  const at = parts.findIndex((part, i) => part.startsWith("__next.") && i < parts.length - 1);
  if (at !== -1) copyFileSync(join(out, ...parts), join(out, ...parts.slice(0, at), parts.slice(at).join(".")));
}
console.log(`Static site in ${out} for ${site}`);
