// Records the Spectrum intro film (lib/spfilm.js) as the video slower TVs get: site/brand/spectrum/film/intro.mp4.
// Redo it when the player characters or the film change. Needs ffmpeg, and the site running (npm run dev:nologin).
// Usage: node tools/spectrum/film.mjs <empty folder for the frames> [seconds,seconds,...]   with times: only those stills, no video
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [dir, times] = process.argv.slice(2), base = process.env.SITE || "http://127.0.0.1:8787", FPS = 30, N = 900, TABS = 4;
const site = new URL("../../site/", import.meta.url).pathname;
// a video can't know who is playing, so it stars eight of the characters under their own names
const CAST = [["--p1", "hammer"], ["--p3", "shield"], ["--p7", "slipper"], ["--p2", "fin"], ["--p4", "gauntlet"], ["--p5", "vader"], ["--p6", "hover"], ["--p8", "tricorn"]];
mkdirSync(dir, { recursive: true });
const jobs = times ? times.split(",").map((t) => [+t, "still-" + t.padStart(5, "0")]) : Array.from({ length: N }, (_, i) => [i / FPS, String(i).padStart(4, "0")]);
const browser = await chromium.launch();
await Promise.all(Array.from({ length: TABS }, async (_, w) => {
  const mine = jobs.slice(Math.ceil(jobs.length / TABS) * w, Math.ceil(jobs.length / TABS) * (w + 1));
  if (!mine.length) return;
  const page = await browser.newPage();
  page.on("pageerror", (e) => { console.error(e.message); process.exitCode = 1; });
  await page.goto(base + "/");
  await page.evaluate(async (cast) => {
    const { filmDrawer } = await import("/js/lib/spfilm.js"), { AVATAR_BY_ID } = await import("/js/data/avatars.js");
    Math.random = () => .3; // every tab picks the same winner
    const canvas = Object.assign(document.createElement("canvas"), { width: 1280, height: 720 });
    const draw = await filmDrawer(canvas, cast.map(([color, icon]) => ({ color, icon, name: AVATAR_BY_ID[icon].n })));
    window.grab = (t) => { draw(t); return canvas.toDataURL("image/jpeg", .95); };
  }, CAST);
  for (const [t, name] of mine) writeFileSync(`${dir}/${name}.jpg`, Buffer.from((await page.evaluate((t) => window.grab(t), t)).slice(23), "base64"));
}));
await browser.close();
if (!times) execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(FPS), "-i", `${dir}/%04d.jpg`, "-c:v", "libx264", "-profile:v", "main", "-pix_fmt", "yuv420p", "-preset", "slow", "-crf", "24", "-maxrate", "2500k", "-bufsize", "5000k", "-movflags", "+faststart", "-an", site + "brand/spectrum/film/intro.mp4"]);
console.log(`${jobs.length} frames`);
