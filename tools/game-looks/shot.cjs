// node tools/game-looks/shot.cjs <outdir> <scale> [scene...]  (serve the repo root on :8790 first)
const { chromium } = require("playwright");
const [out, scale, ...only] = process.argv.slice(2);
const all = ["timeline", "one-take", "lie-detector", "double-bill", "odd-one-out", "close-call"];
(async () => { const b = await chromium.launch();
  await Promise.all((only.length ? only : all).map(async (s) => { const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +scale });
    p.on("pageerror", (e) => console.log(s, e.message));
    for (const r of [0, 1]) { await p.goto(`http://localhost:8790/tools/game-looks/mock.html?s=${s}&r=${r}`); await p.waitForTimeout(1800); await p.screenshot({ path: `${out}/${s}-${r ? "2-answer" : "1-question"}.png` }); } }));
  await b.close(); })();
