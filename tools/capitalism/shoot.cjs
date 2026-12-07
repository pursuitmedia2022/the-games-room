// node tools/capitalism/shoot.cjs <outdir> [views...] — screenshots concept views (DSF=2 for final shots)
const { chromium } = require("playwright"); const path = require("path");
const out = process.argv[2] || "/tmp/cap"; const only = process.argv.slice(3);
const V = { logos: [1600, 700], logos2: [1600, 1262], logos3: [1600, 1432], logos4: [1600, 1464], type: [1600, 1100], logos5: [1600, 1322], logos6: [1600, 1268], logos7: [1600, 1270], logos8: [1600, 1270], logos9: [1600, 1270], logos10: [1600, 1270], logos11: [1600, 1100], logos12: [1600, 1100], logos13: [1600, 440], logos14: [1820, 1262], logos15: [1600, 1270], logos16: [1600, 1080], logos17: [1600, 940], logos18: [1600, 884], logos19: [1600, 454], tv: [1600, 900], phones: [1690, 888] };
(async () => { const b = await chromium.launch();
  for (const [v, [w, h]] of Object.entries(V)) { if (only.length && !only.includes(v)) continue;
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: Number(process.env.DSF || 1) });
    await p.goto("file://" + path.join(__dirname, "concepts.html") + "?v=" + v); await p.waitForSelector("body[data-ready]"); await p.waitForTimeout(600);
    await p.screenshot({ path: `${out}/${v}.png`, fullPage: true }); await p.close(); console.log(v); }
  await b.close(); })();
