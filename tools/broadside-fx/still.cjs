const { chromium } = require("playwright");
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on("pageerror", e => console.log("ERR", e.message)); p.on("console", m => m.type()==="error" && console.log("CE", m.text()));
  await p.goto("http://127.0.0.1:8787/_bsfx.html?v=" + process.argv[2]); 
  const times = process.argv.slice(3).map(Number); let last = 0;
  for (const t of times) { await p.waitForTimeout(t - last); last = t; await p.screenshot({ path: `/tmp/bs/${process.argv[2]}-${t}.png` }); }
  await b.close(); })();
