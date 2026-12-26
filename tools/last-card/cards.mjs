// The real Last Card cards as one strip of pictures for the films (site/js/lib/lcfilm.js): node cards.mjs <site url>   -> site/brand/last-card/film/cards.webp
import { createRequire } from "node:module"; import fs from "node:fs"; import { execFileSync } from "node:child_process";
const { chromium } = createRequire(import.meta.url)("playwright"), url = process.argv[2] || "http://127.0.0.1:8787", W = 300;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2300, height: 500 } }); await p.goto(url + "/?nobrief&nowelcome#/last-card"); await p.waitForSelector(".lobby-start");
await p.evaluate(async (W) => {
  const { cardHTML } = await import("/js/lib/lastcard.js"), d = document.createElement("div"); d.style.cssText = "display:flex;gap:20px;padding:10px;width:max-content";
  d.innerHTML = [["splash", "block"], ["boom", "plus2"], ["wild", "plus4"], ["slime", "boomerang"], ["zap", 7], ["splash", 3], ["slime", "switch"]].map(([c, v]) => cardHTML({ c, v }, W)).join("");
  document.body.replaceChildren(d); document.documentElement.style.background = document.body.style.cssText = "background:none;padding:0;margin:0"; d.querySelectorAll(".lc-card").forEach((c) => { c.style.boxShadow = "none"; }); await document.fonts.ready;
}, W);
fs.writeFileSync("/tmp/lc-cards.png", await p.screenshot({ clip: { x: 0, y: 0, width: 7 * 320, height: 440 }, omitBackground: true })); await b.close();
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "/tmp/lc-cards.png", "-c:v", "libwebp", "-quality", "86", new URL("../../site/brand/last-card/film/cards.webp", import.meta.url).pathname]);
