// Draws logo.html to a see-through PNG: node tools/chess/medieval/logo.cjs out.png, save it as site/brand/hubs/games/chess.webp, then run tools/logofx/build.py
const { chromium } = require("playwright"), path = require("path");
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 684, height: 528 } });
  await p.goto("file://" + path.join(__dirname, "logo.html")); if (!(await p.evaluate(async () => (await document.fonts.load('40px "Pirata One"')).length))) throw Error("no font");
  await p.screenshot({ path: process.argv[2], omitBackground: true }); await b.close(); })();
