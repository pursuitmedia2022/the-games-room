// For cards.py: every picture on the menu cards and how wide it is shown (on the 1600-wide TV page), as JSON.
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright"), base = process.argv[2], out = {};
const b = await chromium.launch();
await Promise.all(["", "#/hub/party", "#/hub/classic", "#/hub/casino"].map(async (at) => {
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await p.goto(`${base}/?nowelcome&tv=1${at}`); await p.waitForTimeout(7000);
  for (const [src, w] of await p.evaluate(() => [...document.querySelectorAll(".pcard img")].map((i) => [new URL(i.src).pathname.replace(/^\/_tv\/card/, ""), i.offsetWidth]))) out[src] = Math.max(out[src] || 0, w);
}));
await b.close(); console.log(JSON.stringify(out));
