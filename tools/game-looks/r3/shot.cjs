// node tools/game-looks/r3/shot.cjs <outdir> <scale> [scene-variant...]  e.g. ladder-a (serve the repo root on :8790 first)
const { chromium } = require("playwright");
const [out, scale, ...only] = process.argv.slice(2);
const jobs = (only.length ? only : ["ladder", "dice", "words"].flatMap((s) => ["a", "b", "c"].map((v) => `${s}-${v}`))).flatMap((j) => [0, 1].map((r) => [...j.split("-"), r]));
(async () => { const b = await chromium.launch();
  await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) { const [s, v, r] = j, p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +scale }); p.on("pageerror", (e) => console.log(s, v, e.message)); p.on("console", (m) => m.type() === "error" && console.log(s, v, m.text()));
    await p.goto(`http://localhost:8790/tools/game-looks/r3/index.html?s=${s}&v=${v}&r=${r}`); await p.waitForSelector("body[data-ready]", { timeout: 15000 }); await p.waitForLoadState("networkidle"); await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/${s}-${v}-${r + 1}.png` }); await p.close(); } }));
  await b.close(); })();
