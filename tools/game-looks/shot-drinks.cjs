// node tools/game-looks/shot-drinks.cjs <outdir> <scale> [query...]  e.g. never "kings&v=royal" (serve the repo root on :8790 first)
const { chromium } = require("playwright");
const [out, scale, ...only] = process.argv.slice(2);
const jobs = (only.length ? only : ["never", "likely", "truth", "kings", "bus", "orders"]).flatMap((s) => [0, 1].map((r) => [s, r]));
(async () => { const b = await chromium.launch();
  await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) { const [s, r] = j, p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +scale }); p.on("pageerror", (e) => console.log(s, e.message));
    await p.goto(`http://localhost:8790/tools/game-looks/drinks.html?s=${s}&r=${r}`); await p.waitForSelector("body[data-ready]"); await p.waitForLoadState("networkidle"); await p.waitForTimeout(300);
    await p.screenshot({ path: `${out}/${s.replace(/&\w=/g, "-")}-${r ? "2-answer" : "1-question"}.png` }); await p.close(); } }));
  await b.close(); })();
