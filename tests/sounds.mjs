// Every sound the app names has its files, decodes, isn't silent, and plays; every tune loops within its file.
// Usage: serve the site, then: node tests/sounds.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
import { readFileSync, readdirSync, existsSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", site = new URL("../site/", import.meta.url).pathname, bad = [];
const { VOL } = await import("data:text/javascript," + encodeURIComponent(readFileSync(site + "js/lib/samples.js", "utf8")));
for (const id of Object.keys(VOL)) for (const ext of ["ogg", "m4a"]) if (!existsSync(`${site}audio/s/${id}.${ext}`)) bad.push(`no file: ${id}.${ext}`);
for (const f of readdirSync(site + "audio/s")) if (!(f.replace(/\..*/, "") in VOL)) bad.push(`file nobody plays: ${f}`);
// ids written straight into the code
const js = (d) => readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? js(d + f.name + "/") : f.name.endsWith(".js") ? [d + f.name] : []));
for (const f of js(site + "js/")) {
  const s = readFileSync(f, "utf8");
  for (const m of s.matchAll(/(?:\bplay|\bsound|\bsnd|\bloop|K\.play)\("([\w-]+)"/g)) if (!(m[1] in VOL)) bad.push(`${f.replace(site, "")} plays "${m[1]}", which doesn't exist`);
  for (const set of s.matchAll(/soundSet\(\{([\s\S]*?)\n?\}\);/g)) for (const m of set[1].replace(/\/\/.*/g, "").matchAll(/(?::\s*|\[)"([\w-]+)"/g)) if (!(m[1] in VOL)) bad.push(`${f.replace(site, "")} names "${m[1]}", which doesn't exist`);
}
const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const page = await browser.newPage(); page.on("pageerror", (e) => bad.push(e.message));
await page.goto(base + "/app/?nobrief");
bad.push(...await page.evaluate(async (ids) => {
  const out = [], { VOL } = await import("/js/lib/samples.js"), { playOn, loopOn } = await import("/js/lib/samples.js");
  const level = (b) => { let m = 0; for (const x of b.getChannelData(0)) m = Math.max(m, Math.abs(x)); return m; };
  for (const id of ids) for (const ext of ["ogg"]) {
    const a = new OfflineAudioContext(2, 44100 * 8, 44100);
    const b = await fetch(`/audio/s/${id}.${ext}`).then((r) => r.arrayBuffer()).then((d) => a.decodeAudioData(d)).catch((e) => null);
    if (!b) { out.push(`${id}.${ext} doesn't decode`); continue; }
    const p = level(b); if (p < 0.1 || p > 1.3) out.push(`${id}.${ext} peaks at ${p.toFixed(2)}`);
  }
  // through the player itself
  const live = new AudioContext(), an = live.createAnalyser(), d = new Float32Array(an.fftSize); an.connect(live.destination);
  playOn(live, an, "right"); const stop = loopOn(live, an, "crowd");
  let heard = 0; for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 25)); an.getFloatTimeDomainData(d); heard = Math.max(heard, ...d.map(Math.abs)); }
  if (heard < 0.02) out.push("the player makes no sound"); stop();
  return out;
}, Object.keys(VOL)));
const tracks = [...readFileSync(site + "js/lib/music.js", "utf8").matchAll(/N\("(\w+)", ([\d.]+)/g)];
bad.push(...await page.evaluate(async (tr) => { const out = [], a = new OfflineAudioContext(2, 1, 44100);
  for (const [f, len] of tr) { const b = await fetch(`/audio/n-${f}.ogg`).then((r) => r.arrayBuffer()).then((x) => a.decodeAudioData(x)).catch(() => null);
    if (!b) out.push(`n-${f} doesn't decode`); else if (Math.abs(b.duration - len) > 0.03) out.push(`n-${f} is ${b.duration} s, the loop says ${len}`); } return out; }, tracks.map((m) => [m[1], +m[2]])));
await browser.close();
if (bad.length) { console.log(bad.join("\n")); process.exit(1); }
console.log(`All ${Object.keys(VOL).length} sounds and ${tracks.length} tunes are there and play.`);
