const { chromium } = require("playwright");
(async () => { const [v, look, name, ...times] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  p.on("pageerror", e => console.log("ERR", e.message));
  await p.goto(`http://127.0.0.1:8787/_broadside-fx.html?v=${v}&look=${look}`); let last = 0;
  for (const t of times.map(Number)) { await p.waitForTimeout(t - last); last = t; await p.screenshot({ path: `/tmp/bs/${name}-${t}.png` }); }
  await b.close(); })();
