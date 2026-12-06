// Re-export the street logos from the mock into the game: serve site/ (python3 -m http.server 8811 in site/),
// copy tools/capitalism/proplogos5.html to site/cap-logos5.html, then: node tools/capitalism/export-logos.cjs
// It rewrites the DATA line of site/js/lib/caplogos.js. Delete site/cap-logos5.html afterwards.
const { chromium } = require("playwright"); const fs = require("fs"); const path = require("path");
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.goto("http://localhost:8811/cap-logos5.html?s=anim&st=Ego%20Spire"); await p.waitForFunction(() => window.CAPLOGO_EXPORT, null, { timeout: 15000 });
  const d = await p.evaluate(() => window.CAPLOGO_EXPORT()); await b.close();
  const f = path.join(__dirname, "../../site/js/lib/caplogos.js"); let js = fs.readFileSync(f, "utf8");
  js = js.replace(/const DATA = [\s\S]*?;\nconst CSS/, () => `const DATA = ${JSON.stringify(d, null, 0)};\nconst CSS`); fs.writeFileSync(f, js); console.log("logos:", Object.keys(d).length); })();
