import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/gr2/")("playwright");
const b = await chromium.launch(); const ctx = await b.newContext({ viewport:{width:1920,height:1080}, deviceScaleFactor: +(process.env.DSF||1) });
const list = process.argv.slice(2);
for (const v of list) { const p = await ctx.newPage(); p.on("pageerror", e=>console.log(v, e.message));
  await p.goto("http://127.0.0.1:8787/_ij/mock?"+v); await p.waitForSelector("body[data-ready]"); await p.waitForTimeout(900);
  await p.screenshot({ path: `/tmp/ij/c/${v.replace(/[=&]/g,"")}.png` }); await p.close(); }
await b.close();
