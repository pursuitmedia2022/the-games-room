// node shot.cjs <ideas.html> <out.png>: the sheet with every idea, at double size
const { chromium } = require("playwright");
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1920, height: 1180 }, deviceScaleFactor: Number(process.env.DSF) || 2 }); await p.goto("file://" + require("path").resolve(process.argv[2])); await p.waitForTimeout(300); await p.screenshot({ path: process.argv[3], ...(process.argv[3].endsWith("jpg") ? { quality: 92 } : {}) }); await b.close(); })();
