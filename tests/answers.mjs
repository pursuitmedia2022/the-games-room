// The right and wrong answer scenes (site/js/lib/answers.js), through the real Worker (`npm run dev:nologin` first).
// Usage: node tests/answers.mjs http://127.0.0.1:8787 [shots-dir] [live|look|all]
//   live: they play, end, skip, can't pile up, and stay quiet when asked (about 40 seconds)
//   look: every scene, one player and eight, painted at set times on a TV, an upright phone and a sideways one; a sheet of each goes in shots-dir
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3], only = process.argv[4] || "all", errors = [], check = (ok, what) => { if (!ok) errors.push(what); };
const browser = await chromium.launch();
const open = async (width, height, scale = 1) => {
  const p = await (await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale })).newPage();
  p.on("pageerror", (e) => errors.push(e.message)); p.on("console", (m) => /answer scene/.test(m.text()) && errors.push(m.text()));
  await p.goto(`${base}/app/?nobrief&nowelcome`); await p.waitForSelector(".pcard"); return p;
};
async function live() {
  const p = await open(1280, 720), n = () => p.locator(".gs-moment:not(.out)").count();
  const go = (kind, o) => p.evaluate(async ([k, q]) => { const { fx, momentOver } = await import("/js/lib/fx.js"), t = performance.now(); window.over = 0; fx[k](q); momentOver().then(() => { window.over = performance.now() - t; }); }, [kind, o]);
  const ids = await p.evaluate(async () => { const { fx } = await import("/js/lib/fx.js"); return { right: fx.RIGHT, wrong: fx.WRONG }; });
  check(ids.right.length === 8 && ids.wrong.length === 8, `eight of each: ${JSON.stringify(ids)}`);
  await go("right", { variant: "dice", sound: false }); await p.waitForTimeout(1500); check(await n() === 1, "a right answer shows its scene");
  await p.waitForFunction(() => window.over, null, { timeout: 9000 }); const ms = await p.evaluate(() => window.over); check(ms > 4300 && ms < 7500, `it lasts under five seconds and a bit of loading: ${ms}`);
  await p.waitForTimeout(500); check(await p.locator(".gs-moment").count() === 0, "it cleans up");
  await go("wrong", { nobody: true }); await p.waitForTimeout(1300); await p.keyboard.press("Enter"); await p.waitForTimeout(500); check(await p.evaluate(() => window.over) > 0 && await p.locator(".gs-moment").count() === 0, "a key ends it");
  await go("right", { won: [{ icon: "tony" }, { icon: "ring" }], sub: "Tony · Flo" }); await p.waitForTimeout(1300); await p.mouse.click(640, 400); await p.waitForTimeout(500); check(await p.locator(".gs-moment").count() === 0, "a tap ends it");
  const seen = await p.evaluate(async () => { const { fx } = await import("/js/lib/fx.js"), out = []; for (let i = 0; i < 8; i++) { fx.wrong({ sound: false }); await new Promise((r) => setTimeout(r, 560)); out.push(document.querySelector(".gs-moment:not(.out)")?.dataset.scene); window.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", cancelable: true })); await new Promise((r) => setTimeout(r, 60)); } return out; });
  check(new Set(seen).size >= 7, `no repeats until all have been seen: ${seen}`);
  await p.evaluate(async () => { const { fx } = await import("/js/lib/fx.js"); fx.right({ quick: true, sound: false }); }); await p.waitForTimeout(800); check(await p.locator(".gs-hop canvas").count() === 1 && await n() === 0, "the quick one leaves the game free"); if (shots) await p.screenshot({ path: `${shots}/quick.png` }); await p.waitForTimeout(1600); check(await p.locator(".gs-hop").count() === 0, "the quick one cleans up");
  await p.close();
}
async function look(name, w, h, many, k) {
  const p = await open(w, h);
  for (const good of [true, false]) {
    const url = await p.evaluate(async ([good, many, w, h, k]) => {
      const { RIGHT, WRONG, ready, stage } = await import("/js/lib/answers.js"), { AVATARS } = await import("/js/data/avatars.js"), list = good ? RIGHT : WRONG, cw = Math.round(w * k), ch = Math.round(h * k), times = [.9, 1.7, 2.35, 0], sheet = document.createElement("canvas"); await document.fonts.load('50px "Alfa Slab One"');
      sheet.width = cw * 4 * 2; sheet.height = ch * 4; const x = sheet.getContext("2d");
      for (let i = 0; i < 8; i++) {
        const m = list[i], group = Array.from({ length: many }, (_, j) => ({ icon: AVATARS[(i * 5 + j * 3 + (good ? 0 : 10)) % 20].id })), cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
        const s = await stage(m, cv, good ? { won: group, sub: many > 1 ? "Everyone got it!" : "Hat trick! 3 in a row" } : { lost: group, sub: "Nobody got it" }, await ready(m)); if (!s) throw new Error(`${m.id} has no pictures`);
        for (let t = 0; t < s.T; t += .1) s.paint(t); // nothing may break on the way
        times.forEach((t, j) => { s.paint(t || s.T - .5); const X = (Math.floor(i / 4) * 4 + j) * cw, Y = (i % 4) * ch; x.fillStyle = "#1d3d33"; x.fillRect(X, Y, cw, ch); x.drawImage(cv, X, Y); x.strokeStyle = "#fff"; x.strokeRect(X, Y, cw, ch); }); s.drop();
      }
      return sheet.toDataURL("image/jpeg", .85);
    }, [good, many, w, h, k]);
    if (shots) (await import("node:fs")).writeFileSync(`${shots}/${name}-${many}-${good ? "right" : "wrong"}.jpg`, Buffer.from(url.split(",")[1], "base64"));
  }
  await p.close();
}
const jobs = []; if (only !== "look") jobs.push(live()); if (only !== "live") jobs.push(look("tv", 1920, 1080, 1, .25).then(() => look("tv", 1920, 1080, 8, .25)), look("tall", 390, 844, 1, .5).then(() => look("tall", 390, 844, 8, .5)).then(() => look("side", 844, 390, 3, .5)));
await Promise.all(jobs.map((j) => j.catch((e) => errors.push(e.message)))); await browser.close();
if (errors.length) { console.error("FAILED\n" + [...new Set(errors)].join("\n")); process.exit(1); } console.log("ok: answers");
