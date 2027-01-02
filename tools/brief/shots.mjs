// Pictures of the "how to play" pages, without playing up to them. node tools/brief/shots.mjs <folder> [size, such as 1600x900] [games, comma separated] [scale] [phones] (npm run dev:nologin first)
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const [out, size = "1600x900", which = "", scale = "1", party = ""] = process.argv.slice(2), [width, height] = size.split("x").map(Number), base = "http://127.0.0.1:8787";
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: Number(scale) }), bad = [];
const work = async (ids) => {
  const p = await ctx.newPage(); p.on("pageerror", (e) => bad.push(e.message)); await p.goto(`${base}/?nowelcome#/`); await p.waitForTimeout(800);
  for (const id of ids) {
    await p.evaluate(async ([id, party]) => {
      document.querySelector(".brf")?.remove(); document.body.classList.add("ingame"); document.body.classList.remove("home", "menu", "globby"); document.querySelector("#app").replaceChildren(); delete document.body.dataset.felt;
      const { brief } = await import("/js/lib/brief.js"), P = await import("/js/lib/party.js");
      if (party) P.party.room = { roster: [1, 2, 3].map((n) => ({ pid: "x" + n, name: "P" + n, slot: n, online: true })), to() {}, all() {}, addEventListener() {}, removeEventListener() {} };
      const page = id === "broadside" ? (await import("/js/lib/bsorders.js")).ordersPage : null; // the games with their own page
      brief({ id, name: id }, undefined, { page });
    }, [id, party]);
    await p.locator(".brf").waitFor(); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1900);
    const spill = await p.evaluate(() => { const top = document.querySelector(".topbar").getBoundingClientRect().bottom; return [...document.querySelectorAll(".brf :is(.br-title, .br-say, li, .br-go, .br-host img, .br-card, .br-bub, .br-who)")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth || r.top < top - 2 || r.bottom > innerHeight - 4); }).map((e) => e.className || e.tagName); });
    if (spill.length) bad.push(`${id} pokes out: ${spill}`);
    await p.screenshot({ path: `${out}/${id}.jpg`, type: "jpeg", quality: 90 });
    await p.evaluate(() => { dispatchEvent(new Event("gamesroom:leave")); });
  }
};
const p0 = await ctx.newPage(); await p0.goto(`${base}/?nowelcome#/`); const all = which ? which.split(",") : Object.keys(await p0.evaluate(async () => (await import("/js/data/briefs.js")).BRIEFS)); await p0.close();
await Promise.all([0, 1, 2].map((k) => work(all.filter((_, i) => i % 3 === k)))); await b.close();
console.log(bad.length ? bad.join("\n") : `${all.length} pages, all inside the screen`);
