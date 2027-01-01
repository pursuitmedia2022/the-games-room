// Weaker screens draw 30 times a second (site/js/lib/pace.js), at the same speed, and good ones are left alone. Usage: npm run dev:nologin, then: node tests/pace.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"), base = process.argv[2] || "http://127.0.0.1:8787", bad = [], b = await chromium.launch();
const UA = (name) => `Mozilla/5.0 (Linux; Android 11; ${name}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36 TheGamesRoomTV/1.0`;
async function page(ua, q = "", ram = 2) {
  const c = await b.newContext({ viewport: { width: 1280, height: 720 }, ...(ua && { userAgent: ua }) }), p = await c.newPage(); p.on("pageerror", (e) => bad.push(`${ua || "computer"}: ${e.message}`));
  await p.addInitScript((ram) => Object.defineProperty(Navigator.prototype, "deviceMemory", { get: () => ram }), ram);
  await p.goto(`${base}/app/?nowelcome${q}#/hub/casino`); await p.waitForTimeout(3000); return p;
}
const paced = (p) => p.evaluate(() => import("/js/lib/pace.js").then((m) => m.paced()));
const rate = (p) => p.evaluate(() => new Promise((r) => { let n = 0; const t0 = performance.now(), f = () => { n++; performance.now() - t0 < 2000 ? requestAnimationFrame(f) : r(n / 2); }; requestAnimationFrame(f); }));
const say = (ok, what) => { if (!ok) bad.push(what); };
let p = await page(UA("BOX")); say(await paced(p), "a small Android box isn't capped"); let n = await rate(p); say(n > 20 && n < 32, `a small box draws ${n} times a second`);
say(await p.evaluate(() => new Promise((r) => { let hit = 0; const a = requestAnimationFrame(() => { hit++; cancelAnimationFrame(z); }), z = requestAnimationFrame(() => { hit += 10; }), q = requestAnimationFrame(() => { hit += 100; }); cancelAnimationFrame(q); setTimeout(() => r(hit === 1 && a !== z), 200); })), "calling off a frame doesn't work");
// one of the endless movements still goes at its own speed
say(await p.evaluate(async () => { const { steady } = await import("/js/lib/cool.js"), e = document.body.appendChild(document.createElement("i")), a = steady(e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 9000, iterations: Infinity })); await new Promise((r) => setTimeout(r, 300)); const c = a.currentTime, t = performance.now(); await new Promise((r) => setTimeout(r, 2000)); const v = (a.currentTime - c) / (performance.now() - t); return v > .85 && v < 1.15; }), "an endless movement runs at the wrong speed");
await p.context().close();
p = await page(UA("BRAVIA 4K")); say(!(await paced(p)), "a good TV is capped from the start"); await p.context().close();
p = await page(UA("BOX"), "", 4); say(!(await paced(p)), "a box with 4 GB is capped from the start"); await p.context().close();
p = await page(""); say(!(await paced(p)), "a computer is capped"); await p.context().close();
// a TV that can't keep up: every frame takes 45 ms. It gets the cap, and still has it the next time.
p = await page(UA("BRAVIA 4K")); await p.evaluate(() => new Promise((r) => { const t0 = performance.now(), f = () => { const t = performance.now(); while (performance.now() - t < 45); performance.now() - t0 < 16_000 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }));
say(await paced(p), "a TV that can't keep up isn't capped"); await p.reload(); await p.waitForTimeout(1500); say(await paced(p), "a slow TV forgets"); await p.goto(`${base}/app/?nowelcome&fps=60`); await p.waitForTimeout(1000); say(!(await paced(p)), "?fps=60 doesn't work");
await b.close(); console.log(bad.length ? bad.join("\n") : "Pace: all good"); process.exit(bad.length ? 1 : 0);
