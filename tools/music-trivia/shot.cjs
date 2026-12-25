// node tools/music-trivia/shot.cjs <outdir> <scale> [game...]  (serve the repo root on :8790 first)
const { chromium } = require("playwright"); const [out, scale, ...only] = process.argv.slice(2);
const jobs = (only.length ? only : ["needle", "crate", "band", "hum", "encore", "juke"]).flatMap((s) => [[s, 0, 0], [s, 1, 0], [s, 0, 1]]);
(async () => { const b = await chromium.launch(); await Promise.all([0, 1, 2].map(async () => { for (let j; (j = jobs.shift());) { const [s, r, p] = j, g = await b.newPage({ viewport: p ? { width: 390, height: 844 } : { width: 1600, height: 900 }, deviceScaleFactor: +scale }); g.on("pageerror", (e) => console.log(s, e.message));
  await g.goto(`http://localhost:8790/tools/music-trivia/index.html?s=${s}&r=${r}&p=${p}`); await g.waitForSelector("body[data-ready]"); await g.waitForLoadState("networkidle"); await g.waitForTimeout(200); await g.screenshot({ path: `${out}/${s}-${p ? "phone" : r + 1}.png` }); await g.close(); } })); await b.close(); })();
