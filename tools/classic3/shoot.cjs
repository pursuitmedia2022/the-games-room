// node tools/classic3/shoot.cjs <outdir>  — screenshots every concept view
const { chromium } = require("playwright"); const path = require("path");
const out = process.argv[2] || "/tmp/c3";
const V = { logos: [1600, 1700], logos2: [1600, 1900], logos3: [1600, 1900], "sea-tv": [1600, 900], "sea-phone": [390, 844], "sea-phone2": [390, 844], "mys-tv": [1600, 900], "mys-phone": [390, 844], "mys-phone2": [390, 844], "word-tv": [1600, 900], "word-phone": [390, 844] };
(async () => { const b = await chromium.launch();
  for (const [v, [w, h]] of Object.entries(V)) { const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await p.goto("file://" + path.join(__dirname, "concepts.html") + "?v=" + v); await p.waitForSelector("body[data-ready]"); await p.waitForTimeout(500);
    await p.screenshot({ path: `${out}/${v}.png`, fullPage: true }); await p.close(); console.log(v); }
  await b.close(); })();
