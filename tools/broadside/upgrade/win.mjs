// Looks at the winner's film of Broadside. usage: node win.mjs <out.jpg> <winner> <losers, a+b> <columns> <time> <time> ...   (needs a web server for site/ on 8790)
import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)("playwright");
const [out, id, lost, cols, ...times] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage(); p.on("pageerror", (e) => console.log(e.message)); p.on("console", (m) => m.type() === "error" && console.log(m.text()));
await p.goto("http://127.0.0.1:8790/?nobrief"); await p.setViewportSize({ width: 1920, height: 1080 });
const url = await p.evaluate(async ([id, lost, cols, times]) => {
  const { voyage, winPics, winMs, DOOR, GOLD, OPENS, SLAPS } = await import("/js/lib/bswin.js"), im = (n) => { const i = new Image(); i.src = "/brand/broadside/" + n + ".webp"; return i; }, P = {}, prop = {}; for (const n of ["isle", "chest", "limp", "slap"]) prop[n] = im(n);
  const T = { ready: (i) => i.complete && i.naturalWidth > 0, prop, pics: (i) => (P[i] ||= { bare: im("bare-" + i), hat: im("hat-" + i) }), foamy: (c, x, y, w, t) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(.72, "rgba(240,251,255,.7)"); g.addColorStop(1, "rgba(235,250,255,0)"); c.save(); c.translate(x, y); c.scale(w, 13); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); } };
  const L = lost.split("+"); [id, ...L].forEach(T.pics); await document.fonts.load('40px "IM Fell English SC"'); const I = await winPics(id), draw = voyage(T, I, id, L); await new Promise((r) => setTimeout(r, 900)); console.log("x");
  const w = cols == 1 ? 1920 : 1920 / cols, h = w * 9 / 16, o = document.createElement("canvas"); o.width = w * cols; o.height = h * Math.ceil(times.length / cols); const c = o.getContext("2d");
  times.forEach((t, i) => { c.save(); c.translate(i % cols * w, Math.floor(i / cols) * h); c.beginPath(); c.rect(0, 0, w - 2, h - 2); c.clip(); c.scale(w / 1600, w / 1600); draw(c, t); c.font = "40px sans-serif"; c.fillStyle = "#fff"; if (cols > 1) c.fillText(t, 20, 880); c.restore(); });
  window.info = JSON.stringify({ DOOR, GOLD, OPENS, SLAPS, ms: winMs(L.length) }); return o.toDataURL("image/jpeg", .9);
}, [id, lost, +cols, times.map(Number)]);
(await import("node:fs")).writeFileSync(out, Buffer.from(url.split(",")[1], "base64")); console.log(await p.evaluate(() => window.info)); await b.close();
