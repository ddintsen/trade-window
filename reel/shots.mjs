// Takes the README's screens from a served build of the site: the start page
// and the contract page on a desktop, the start page and a practice room on a
// phone. The film's own stills (capture.mjs with DRY=1 SNAP=1) cover the trade.
//   node reel/shots.mjs <out-dir> [base-url]        REEL_BROWSER=chrome uses the installed Chrome and its graphics card
//   SHOTS_ONLY=screen-home takes one of them
import { mkdirSync } from "node:fs";
import { chromium } from "../apps/web/node_modules/playwright/index.mjs";

const OUT = process.argv[2] ?? "docs/media";
const BASE = (process.argv[3] ?? "http://127.0.0.1:3000").replace(/\/$/, "");
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(process.env.REEL_BROWSER === "chrome"
  ? { channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--hide-scrollbars"] }
  : { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });

const DESKTOP = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

async function shot(name, path, device, prepare) {
  const context = await browser.newContext({ ...device, reducedMotion: "no-preference" });
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text().slice(0, 140)); });
  await page.goto(`${BASE}${path}`, { waitUntil: "load" });
  await prepare(page);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log(`${name}.png  ${device.viewport.width} x ${device.viewport.height}${errors.length ? `  console errors: ${errors.join(" | ")}` : ""}`);
  await context.close();
}
// The start page's scene has drawn and the gnome across the bridge is ready.
const hero = async (page) => {
  await page.locator("section.hero-trade div[aria-hidden].opacity-100").waitFor({ timeout: 60_000 }).catch(() => {});
  await page.waitForTimeout(4500);
};
// A page that reads the chain: wait while it still says it is reading (the node can take a while).
const read = async (page) => {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.getByText(/^Reading/).first().waitFor({ state: "hidden", timeout: 60_000 }).catch(() => {});
  await page.waitForTimeout(1500);
};
const room = async (page) => {
  // On a phone the form opens as a sheet from "New room".
  const sheet = page.getByRole("button", { name: "New room" });
  await page.waitForTimeout(1500);
  if (await sheet.isVisible().catch(() => false)) await sheet.click();
  await page.getByRole("button", { name: "Open practice room" }).click();
  await page.getByRole("heading", { level: 1, name: /Room 1/ }).waitFor({ timeout: 30_000 });
  await page.waitForTimeout(5000);
};

const only = process.env.SHOTS_ONLY;
const shots = [
  ["screen-home", "/", DESKTOP, hero],
  ["screen-contract", "/contract/", DESKTOP, read],
  ["screen-phone-home", "/", PHONE, hero],
  ["screen-phone-room", "/practice/", PHONE, room],
];
for (const s of shots) if (!only || only === s[0]) await shot(...s);
await browser.close();
