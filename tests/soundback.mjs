// Turning the sound off lasts for one play (Kevin 2026-12-28): it comes back when a game is left, when a game is played again and
// when the app is opened again. Turned off on a menu or a start screen, it stays off for the game that follows.
// Usage: serve the site, then: node tests/soundback.mjs http://127.0.0.1:8787
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", bad = [];
const b = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const open = async (id) => {
  const p = await b.newPage(); p.on("pageerror", (e) => bad.push(`${id}: ${e.message}`));
  await p.goto(`${base}/app/?nobrief&nowelcome#/${id}`);
  const on = () => p.evaluate(async () => (await import("/js/lib/fx.js")).soundOn());
  const button = () => p.evaluate(() => document.querySelector(".sound-btn").getAttribute("aria-pressed") === "true");
  const is = async (want, when) => { if (await on() !== want || await button() !== want) bad.push(`${id || "home"}, ${when}: the sound should be ${want ? "on" : "off"}`); };
  const press = () => p.evaluate(() => document.querySelector(".sound-btn").click());
  const go = async (hash, sel) => { await p.evaluate((h) => { location.hash = h; }, hash); await p.locator(sel).first().waitFor({ timeout: 20000 }); };
  return { p, is, press, go };
};
async function quiz() {
  const { p, is, press, go } = await open("phony"); await p.locator(".lobby-start").waitFor(); await is(true, "opened");
  await press(); await is(false, "muted on the start screen"); await p.locator(".lobby-start").click(); await p.waitForTimeout(1500); await is(false, "still muted once it starts");
  await go("#/", "body.home .pcard"); await is(true, "left for the menu");
  await press(); await go("#/uphill-battle", "body.ingame .lobby-start"); await is(false, "muted on the menu, then a game picked");
  await go("#/phony", "body.ingame .lobby-start"); await p.waitForTimeout(500); await is(true, "straight into another game");
  await press(); await p.reload(); await p.locator(".lobby-start").waitFor(); await is(true, "app opened again");
  // the end page's Play again
  await press(); const during = await p.evaluate(async () => {
    const { finish } = await import("/js/lib/ui.js"), { soundOn } = await import("/js/lib/fx.js"), body = document.createElement("div"); let heard = "never pressed";
    document.querySelector("#app").append(body); finish(body, { id: "phony", name: "Phony" }, [{ id: "a", name: "Jo", score: 9 }, { id: "b", name: "Bea", score: 4 }], { onAgain: () => { heard = soundOn(); } });
    const before = soundOn(); body.querySelector(".cs-again").click(); return { before, heard };
  });
  if (during.before !== false || during.heard !== true) bad.push(`play again: ${JSON.stringify(during)}`);
  await p.close();
}
async function reel() { // Final Reel has a Sound switch of its own on the start screen
  const { p, is, go } = await open("final-reel"); const sw = (v) => p.locator(`[data-a="opt"][data-k="sound"][data-v="${v}"]`);
  await sw(0).waitFor(); await sw(0).click(); if (!/\bon\b/.test(await sw(0).getAttribute("class"))) bad.push("final-reel: its switch does not turn off");
  await p.locator('[data-a="add"]').click(); await p.locator('.fr-prow.editing [data-a="pdone"]').click(); // two at this screen: one alone would look for people online, and that game isn't saved
  await p.locator('[data-a="start"]').click(); await p.waitForTimeout(1000);
  if (await p.evaluate(() => JSON.parse(localStorage.getItem("gamesroom:reel:game"))?.opts.sound) !== false) bad.push("final-reel: started with sound after it was turned off");
  await go("#/", "body.home .pcard"); await go("#/final-reel", '[data-k="sound"]');
  if (!/\bon\b/.test(await sw(1).getAttribute("class"))) bad.push("final-reel: its switch was remembered"); await is(true, "back again"); await p.close();
}
await Promise.all([quiz(), reel()]); await b.close();
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log("Sound comes back between plays: all good");
