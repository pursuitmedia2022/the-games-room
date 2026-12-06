// node tools/inside-job/shoot.cjs <outdir> — screenshots each concept view
const { chromium } = require("playwright"); const path = require("path");
const out = process.argv[2] || "/tmp/ij";
const V = { logos: [1600, 600], logos2: [1600, 600], tv: [1600, 900], phones: [2200, 900] };
(async () => { const b = await chromium.launch();
  for (const [v, [w, h]] of Object.entries(V)) { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto("file://" + path.join(__dirname, "concepts.html") + "?v=" + v); await p.waitForSelector("body[data-ready]"); await p.waitForTimeout(600);
    await p.screenshot({ path: `${out}/${v}.png`, fullPage: true }); await p.close(); console.log(v); }
  await b.close(); })();
