// node rec.cjs <view> <outname> [w h]
const { chromium } = require("playwright"); const fs = require("fs");
(async () => { const [v, name, w = 1600, hh = 900] = process.argv.slice(2);
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: +w, height: +hh }, recordVideo: { dir: "/tmp/bs/vid", size: { width: +w, height: +hh } } });
  const p = await ctx.newPage(); p.on("pageerror", e => console.log("ERR", e.message));
  await p.goto("http://127.0.0.1:8787/" + (process.env.PAGE || "_broadside-fx.html") + "?rec&v=" + v + (process.env.Q || "")); await p.waitForSelector("body[data-done]", { timeout: 60000 });
  const path = await p.video().path(); await ctx.close(); await b.close(); fs.renameSync(path, `/tmp/bs/${name}.webm`); console.log(name); })();
