// Draws each piece of logo.html to a see-through PNG: node tools/chess/medieval/logo.cjs <folder> (logo.py runs it)
const { chromium } = require("playwright"), path = require("path");
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 800 } });
  for (const n of ["word", "red", "red-lance", "blue", "blue-lance"]) {
    await p.goto("file://" + path.join(__dirname, "logo.html") + "?p=" + n); await p.evaluate(() => window.ready); await p.waitForTimeout(150);
    await p.screenshot({ path: path.join(process.argv[2], n + ".png"), omitBackground: true });
  } await b.close(); })();
