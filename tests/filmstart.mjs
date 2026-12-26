// What a TV shows before a game's film: a still from the film until the video is really moving, never an empty screen (Kevin 2026-12-26: "a horrible
// blank screen with a play button on it"). The video is held back for five seconds here. Also: every film has its still, a TV fetches the video and
// not the pictures the film is drawn with, the song starts with the picture, and the video element is emptied afterwards.
// Usage: serve the site, then: node tests/filmstart.mjs http://127.0.0.1:8787 [shots dir]     (needs ffmpeg if the browser has no H.264)
import { createRequire } from "node:module"; import { execFileSync } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright"), base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], bad = [];
const site = new URL("../site/", import.meta.url).pathname, HOLD = 5000, tmp = fs.mkdtempSync(path.join(os.tmpdir(), "films-"));

let films = 0;
for (const f of fs.readdirSync(site + "js/lib")) for (const m of fs.readFileSync(`${site}js/lib/${f}`, "utf8").matchAll(/video: ([^\n]*?\.mp4"\)?)/g)) {
  const dir = f === "sgfilm.js" ? "/brand/gods/film/" : /\b(?:DIR|F) = "([^"]+)"/.exec(fs.readFileSync(`${site}js/lib/${f}`, "utf8"))?.[1] || "";
  for (const s of m[1].matchAll(/"([^"]*\.mp4)"/g)) { const v = s[1].startsWith("/") ? s[1] : dir + s[1]; if (v.includes("/opening/")) continue; films++; if (!fs.existsSync(site + v.slice(1).replace(".mp4", "-still.webp"))) bad.push(`${v} has no still: run tools/films/stills.py`); }
}
if (films < 60) bad.push(`only found ${films} films`);

const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
async function run(id, video, drawnWith, label) {
  const c = await b.newContext({ viewport: { width: 1600, height: 900 } }), p = await c.newPage(), got = []; p.on("pageerror", (e) => bad.push(`${id}: ${e.message}`)); p.on("request", (r) => got.push(new URL(r.url()).pathname));
  const h264 = await p.evaluate(() => !!document.createElement("video").canPlayType('video/mp4; codecs="avc1.4d401f"')); let file = site + video, type = "video/mp4";
  if (!h264) { file = `${tmp}/${id}.webm`; type = "video/webm"; execFileSync("ffmpeg", ["-v", "error", "-y", "-t", "6", "-i", site + video, "-vf", "scale=640:-2", "-c:v", "libvpx", "-deadline", "realtime", "-cpu-used", "8", "-b:v", "1M", file]); }
  await p.route("**/*.mp4", async (r) => { await new Promise((d) => setTimeout(d, HOLD)); await r.fulfill({ path: file, contentType: type }).catch(() => {}); });
  await p.addInitScript(() => {
    HTMLMediaElement.prototype.canPlayType = () => "probably"; window.log = []; window.songs = [];
    const P = AudioBufferSourceNode.prototype, start = P.start; P.start = function (at = 0, off = 0, ...a) { if (document.querySelector(".film")) window.songs.push([performance.now(), off, this.buffer.duration]); return start.call(this, at, off, ...a); };
    const look = () => { const el = document.querySelector(".film"), v = el?.querySelector("video"); if (v) window.vid = v; if (el && !el.classList.contains("out")) { const s = el.querySelector(".film-still"); window.log.push({ at: performance.now(), still: !!s && s.naturalWidth > 0 && !s.classList.contains("gone"), t: v?.currentTime || 0, videos: document.querySelectorAll("video").length }); } requestAnimationFrame(look); }; requestAnimationFrame(look);
  });
  await p.goto(`${base}/?tv=1&nowelcome#/${id}`); await p.locator(".lobby-start").click(); const alone = p.getByRole("button", { name: "1", exact: true }); await alone.or(p.locator(".film")).first().waitFor({ timeout: 20000 }); if (await alone.isVisible()) await alone.click();
  await p.locator(".film").waitFor({ timeout: 20000 }); await p.waitForTimeout(4300); if (shots) await p.screenshot({ path: `${shots}/${id}-waiting.png` });
  await p.waitForFunction(() => window.log.at(-1)?.t > 1.5, null, { timeout: 20000 }).catch(() => bad.push(`${id}: the video never played`)); if (shots) await p.screenshot({ path: `${shots}/${id}-playing.png` });
  const { log, songs } = await p.evaluate(() => ({ log: window.log, songs: window.songs })), blank = log.filter((l) => !l.still && !(l.t > 0)).length, wait = log.find((l) => l.t > 0)?.at - log[0].at, first = log.find((l) => l.t > 0);
  if (blank) bad.push(`${id}: nothing to look at for ${blank} of ${log.length} frames`); if (log.some((l) => l.videos > 1)) bad.push(`${id}: more than one video at a time`); if (log.at(-1).still) bad.push(`${id}: the still never went`);
  const song = songs.filter((s) => s[0] > first?.at - 200); if (!song.length || Math.abs(song[0][0] - first.at - song[0][1] * 1000) > 400) bad.push(`${id}: the song isn't in time with the picture ${JSON.stringify(songs)}`);
  const art = got.filter((u) => drawnWith.test(u)); if (art.length) bad.push(`${id}: a TV fetched pictures it doesn't need: ${art.slice(0, 4)}`);
  if (await p.locator(".film").getAttribute("aria-label") !== label) bad.push(`${id}: wrong film`);
  await p.keyboard.press("Enter"); await p.locator(".film").waitFor({ state: "detached", timeout: 4000 }); await p.waitForTimeout(200); if (await p.evaluate(() => window.vid.hasAttribute("src") || window.vid.networkState !== 0)) bad.push(`${id}: the video still holds its film`);
  console.log(`${id}: the still covered ${Math.round(wait)} ms, ${got.filter((u) => u.includes("/film/")).length} film files fetched`); await c.close();
}
await Promise.all([run("one-take", "brand/one-take/film/intro.mp4", /one-take\/film\/(?!intro)/, "Live at Eight intro film"), run("spectrum", "brand/spectrum/film/intro.mp4", /spectrum\/film\/(balloon|curtain|drip)/, "Spectrum intro film"), run("last-card", "brand/last-card/film/intro.mp4", /last-card\/film\/(?!intro)/, "LAST CARD! intro film")]);
await b.close(); fs.rmSync(tmp, { recursive: true }); if (bad.length) { console.error(bad.join("\n")); process.exit(1); } console.log(`Film starts: all good (${films} films have a still)`);
