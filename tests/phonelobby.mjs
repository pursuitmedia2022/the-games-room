// The lobby on a sideways phone (js/lib/phonelobby.js): logo and buttons left, tiles right, in every game.
// Usage: serve the site, then: node tests/phonelobby.mjs http://127.0.0.1:8787 [shots-dir or -] [game,game]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.argv[3] && process.argv[3] !== "-" ? process.argv[3] : "", bad = [];
const { GAMES } = await import("../site/js/games/index.js");
const only = process.argv[4]?.split(","), ids = GAMES.map((g) => g.id).filter((id) => !only || only.includes(id));
const SIZES = [[728, 336], [640, 290], [667, 375], [844, 390], [951, 543]];
const b = await chromium.launch(), check = (ok, m) => { if (!ok) { bad.push(m); console.log("  FAIL", m); } };
async function page(id, [width, height]) {
  const c = await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true }), p = await c.newPage();
  p.on("pageerror", (e) => check(false, `${id}: ${e.message}`));
  await p.addInitScript((id) => { localStorage.setItem("gamesroom:adult", "1"); localStorage.setItem("gamesroom:board:" + id, JSON.stringify(["Maria", "Player 2", "Player 1", "Kev", "Jo"].map((name, i) => ({ name, score: 900 - i * 110, at: i })))); }, id);
  await p.goto(`${base}/?drinks&nobrief&nowelcome#/${id}`); await p.locator(".pl-stack").waitFor({ timeout: 30000 });
  return p;
}
const shot = (p, n) => shots && p.screenshot({ path: `${shots}/${n}.png` });
async function fits(id) {
  const p = await page(id, SIZES[0]);
  for (const [width, height] of SIZES) {
    await p.setViewportSize({ width, height }); await p.waitForTimeout(width === 728 ? 1500 : 700);
    const r = await p.evaluate(() => { const R = (s) => document.querySelector(s).getBoundingClientRect(), st = R(".pl-stack"), s = R(".pl-left .lobby-start"), l = R(".pl-logo > *"), box = R(".pl-logo");
      return { top: st.top, bottom: st.bottom, start: s.bottom, startTall: s.height, right: st.right, logo: l.top >= box.top - 2 && l.bottom <= box.bottom + 2, cut: [...document.querySelectorAll(".pl-val, .pl-say")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent), dia: [...document.querySelectorAll(".lobby-start > i")].some((e) => e.offsetWidth) }; });
    const at = `${id} ${width}x${height}: `;
    check(r.top >= 0 && r.bottom <= height && r.right <= width, at + `the tiles run off the screen (${Math.round(r.top)} to ${Math.round(r.bottom)})`); check(r.start <= height && r.startTall >= 40, at + "Start is off the screen or small");
    check(r.logo, at + "the logo doesn't fit"); check(!r.cut.length, at + "cut off: " + r.cut); check(!r.dia, at + "diamonds in the buttons");
    await shot(p, `${id}-${width}`);
  }
  await p.setViewportSize({ width: 728, height: 336 }); await p.waitForTimeout(200);
  // every tile goes through all its answers and comes back to the first
  const tiles = p.locator("button.pl-tile:not(.pl-who):not(.pl-scores)");
  for (let i = 0; i < await tiles.count(); i++) {
    const val = () => tiles.nth(i).locator(".pl-val").textContent(), first = await val(); let n = 0;
    do { await tiles.nth(i).tap(); await p.waitForTimeout(60); n++; } while (await val() !== first && n < 6);
    check(n > 1 && n < 6, `${id}: tile ${i + 1} doesn't change (${first})`);
  }
  const picks = p.locator(".pl-pick .subj-pick"); if (await picks.count()) { await picks.nth(2).tap(); check(await p.locator(".pl-pick .pl-val").textContent() === await picks.nth(2).getAttribute("aria-label"), id + ": the subject's name doesn't follow"); }
  if (await p.locator(".pl-scores:not(:disabled)").count()) { await p.locator(".pl-scores").tap(); check(await p.locator(".pl-list .pl-row").count() === 5, id + ": all the scores"); await p.locator(".pl-shut").tap(); }
  await p.locator(".pl-left .lobby-howto").tap(); check(await p.locator(".howto").isVisible() && !await p.locator(".pl").isVisible(), id + ": how to play"); if (id === "final-reel") await shot(p, "howto"); await p.locator(".howto .lobby-back-i").tap();
  check(await p.locator(".pl-stack").isVisible(), id + ": back from how to play");
  await p.locator(".pl-left .lobby-start").tap();
  if (await p.locator(".finding").count()) { await p.waitForTimeout(700); await shot(p, "finding-" + id); check(await p.locator(".finding .lobby-start").isVisible(), id + ": finding players"); const [y, t] = await p.locator(".finding .lobby-start").evaluate((e) => [e.getBoundingClientRect().bottom, innerHeight]); check(y <= t, id + ": Start is off the screen while finding players"); await p.locator(".finding .lobby-howto").tap(); await p.waitForTimeout(300); check(await p.locator(".pl-stack").isVisible(), id + ": the tiles come back after Cancel"); await p.locator(".pl-left .lobby-start").tap(); }
  else await p.locator("html.curtained, .curtain").first().waitFor({ state: "attached", timeout: 9000 }).catch(() => check(false, id + ": Start doesn't start"));
  await p.context().close();
}
async function reel() { // Final Reel's players
  const p = await page("final-reel", SIZES[0]), n = () => p.locator(".pl-page .fr-pchip").count();
  await p.locator(".pl-who").tap(); check(await n() === 1, "one player to begin with"); await shot(p, "players-1"); // one alone meets people online; more are added here
  for (let i = 2; i <= 8; i++) { await p.locator(".pl-page .fr-padd").tap(); await p.waitForTimeout(120); if (i === 4) { await p.locator(".fr-name").fill("Granny"); await p.waitForTimeout(600); await shot(p, "naming"); await p.setViewportSize({ width: 728, height: 172 }); await p.waitForTimeout(400); await shot(p, "naming-keyboard");
      const off = await p.evaluate(() => [...document.querySelectorAll(".fr-picon, .fr-name, .fr-kid, .fr-ib")].filter((e) => { const r = e.getBoundingClientRect(); return r.top < 0 || r.bottom > innerHeight || r.right > innerWidth || r.left < 0; }).map((e) => e.className)); check(!off.length, "hidden by the keyboard: " + off); await p.setViewportSize({ width: 728, height: 336 }); await p.waitForTimeout(300); }
    await p.locator('.fr-ib.ok').tap(); await p.waitForTimeout(120); check(await n() === i, `${i} players`); }
  await shot(p, "players-8"); check((await p.locator(".pl-page").textContent()).includes("Granny"), "the new name is on the list");
  check(await p.locator(".pl-page .fr-lwho").evaluate((e) => e.scrollHeight <= e.clientHeight + 1), "eight players fit without scrolling");
  await p.locator(".pl-page .fr-pchip").nth(7).tap(); await p.locator(".fr-ib.rm").tap(); await p.waitForTimeout(150); check(await n() === 7, "a player can be removed");
  await p.locator(".pl-shut").tap(); await p.waitForTimeout(200); await shot(p, "seven"); check(await p.locator(".pl-faces .pchip").count() === 7, "seven faces on the tile"); await p.context().close();
}
const jobs = [...ids.map((id) => () => fits(id)), ...(ids.includes("final-reel") ? [reel] : [])];
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); await j().catch((e) => check(false, e.message.split("\n").slice(0, 3).join(" "))); } }));
await b.close(); console.log(bad.length ? `${bad.length} problems` : `phone lobbies fine (${ids.length} games)`); process.exit(bad.length ? 1 : 0);
