// Nobody's phone is left out: node tests/phoneback.mjs <url> [old git commit, to see what a phone from before an update did]
// Four phones in Beware of Greeks: one normal, one whose page is older than the TV's, one whose connection drops while the server can't be reached, one that slept through it.
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
import { execFileSync } from "node:child_process";
const base = process.argv[2] || "http://127.0.0.1:8787", old = process.argv[3], errors = [], check = (ok, t) => { if (!ok) errors.push(t); };
const browser = await chromium.launch(), slow = (c) => c.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
const tc = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await slow(tc); const tv = await tc.newPage(); await tv.goto(`${base}/app/?nobrief&nowelcome&sg=greeks`);
const code = await (await tv.waitForFunction(() => { const c = (Object.entries(localStorage).find(([k]) => /room$/.test(k))?.[1] || "").replace(/"/g, ""); return /^[A-Z]{4}$/.test(c) && c; }, null, { timeout: 15_000 })).jsonValue();
let id = "one", down = false;
const join = async (name, stale) => {
  const c = await browser.newContext({ ...devices["iPhone 13"] }); await slow(c);
  await c.addInitScript(() => { const W = WebSocket; window._ws = []; window.WebSocket = class extends W { constructor(...a) { super(...a); window._ws.push(this); this.addEventListener("message", (e) => (window._got ||= []).push(`${(performance.now()/1000).toFixed(1)} ${_ws.indexOf(this)} ${e.data.slice(0,70)}`)); this.addEventListener("close", (e) => (window._got ||= []).push(`${(performance.now()/1000).toFixed(1)} ${_ws.indexOf(this)} close ${e.code}`)); } }; });
  if (name === "Old") await c.route("**/api/version", (r) => r.fulfill({ json: { ok: true, id } }));
  if (name === "Drop") await c.route("**/api/rooms/*", (r) => (down ? r.abort() : r.continue()));
  if (stale) await c.route(/\/js\/(play|phone\/|lib\/sum|lib\/gods)[^?]*/, (r) => { const f = `site${new URL(r.request().url()).pathname}`; try { r.fulfill({ contentType: "text/javascript", body: execFileSync("git", ["show", `${old}:${f}`]) }); } catch { r.continue(); } });
  const p = await c.newPage(); p.on("pageerror", (e) => errors.push(`${name}: ${e.message}`)); await p.goto(`${base}/play`); await p.locator(".code-input").fill(code); await p.locator(".name-input").fill(name); await p.getByRole("button", { name: "Join" }).click(); await p.locator('.rm-view, .wait-text:has-text("You\'re in")').first().waitFor({ timeout: 10_000 }); return p;
};
const [ok, was, drop, nap] = await Promise.all([join("Fine"), join("Old", !!old), join("Drop"), join("Nap")]), all = { Fine: ok, Old: was, Drop: drop, Nap: nap };
await tv.evaluate(() => { location.hash = "#/sum-of-the-gods"; }); await tv.locator(".lobby-start").waitFor(); await tv.waitForTimeout(300); await tv.locator(".lobby-start").click(); await tv.locator(".film-skip").click({ timeout: 25_000 }); await tv.locator(".sg-title").waitFor({ timeout: 20_000 });
id = "two"; down = true; const cut = () => { const w = _ws.at(-1), bye = w.onclose; w.onclose = null; w.close(); bye({ code: 1006 }); }; await drop.evaluate(cut); await was.evaluate(cut); // the update goes out, and every connection drops
await nap.evaluate(() => { const w = _ws.at(-1); w.send = () => {}; w.onmessage = null; }); // asleep: the connection is dead, but the phone hasn't noticed
await tv.waitForTimeout(1800); check(!(await drop.locator(".code-input").count()), "a dropped phone is sent back to the join page"); down = false; await tv.keyboard.press("Enter");
await ok.locator(".sg-opt").first().waitFor({ timeout: 15_000 }); await nap.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
await Promise.all(Object.entries(all).map(async ([n, p]) => { const t = Date.now(); try { await p.locator(".sg-opt").first().click({ timeout: 9000 }); console.log(`${n}: answered after ${Date.now() - t} ms`); } catch { if (process.env.V) console.log(n, await p.evaluate(() => [performance.now(), ..._got, _ws.map((w) => w.readyState)])); check(false, `${n}: shut out, the phone says "${(await p.locator("#pad").innerText()).slice(0, 80).replace(/\n/g, " ")}"`); } }));
if (!errors.length) { await tv.locator(".sg-tag.good, .sg-tag.bad").first().waitFor({ timeout: 6000 }); check((await tv.locator(".sg-act .sg-tag").allTextContents()).filter((t) => /^[A-D]$/.test(t)).length === 4, "the TV didn't get four answers"); }
await browser.close(); if (errors.length) { console.error(errors.join("\n")); process.exit(1); } console.log("Phones that come back: all good");
