import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/gr2/")("playwright");
const b = await chromium.launch();
const ctx = await b.newContext({ viewport:{width:1920,height:1080}, recordVideo:{dir:"/tmp/ij/vid", size:{width:1920,height:1080}} });
const p = await ctx.newPage();
await p.goto("http://127.0.0.1:8787/_ij/mock?c=A&s=vote&seat="+(process.argv[2]||4)); await p.waitForSelector("body[data-ready]"); await p.waitForTimeout(500);
await p.evaluate(()=>window.ijxPlay()); await p.waitForTimeout(9000);
const v = p.video(); await ctx.close(); console.log(await v.path()); await b.close();
