// Draws logo.html to a see-through PNG: node tools/holdem/logo.cjs out.png, save it as site/brand/hubs/games/holdem.webp, then run tools/logofx/build.py
const { chromium } = require("playwright"), path = require("path");
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 684, height: 604 } });
  await p.goto("file://" + path.join(__dirname, "logo.html")); if (!(await p.evaluate(async () => (await document.fonts.load('900 40px "Big Shoulders Display"')).length))) throw Error("no font");
  await p.screenshot({ path: process.argv[2], omitBackground: true }); await b.close(); })();
