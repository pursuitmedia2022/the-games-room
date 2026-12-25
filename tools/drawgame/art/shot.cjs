const { chromium } = require("playwright");
(async () => { const [out, ...sc] = process.argv.slice(2); const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: +(process.env.DSF || 1) });
  for (const s of sc) { await p.goto(`http://127.0.0.1:8766/${process.env.PAGE || "mock.html"}?s=${s}`); await p.waitForSelector("body[data-ready]"); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${s}.png` }); }
  await b.close(); })();
