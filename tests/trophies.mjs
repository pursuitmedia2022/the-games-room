// The vault: what wins a trophy (the rules), that a login's record is kept on the server, and the wall itself: the door, the arrows, the way in and out,
// and the drinking games being put away. Usage: node tests/trophies.mjs <url> (npm run dev:nologin or a plain file server) | node tests/trophies.mjs <url> login (npm run dev)
import { createRequire } from "node:module";
import { blank, gameDone, GAMES } from "../site/js/data/trophyrules.js";
const [base = "http://127.0.0.1:8787", how] = process.argv.slice(2), errors = [], check = (ok, what) => { if (!ok) errors.push(what); };
const same = (a, b, what) => check(JSON.stringify(a) === JSON.stringify(b), `${what}: ${JSON.stringify(a)}, not ${JSON.stringify(b)}`);

const r = blank(), g = (o) => gameDone(r, o, 1);
same(g({ game: "odd-one-out", won: true, pct: 91, got: ["shark", "rex", "cup", "nonsense"] }), ["shark", "brain1", "brain2", "brain3"], "a page can only claim its own game's feat");
same(g({ game: "kings-cup", won: true, single: true }), [], "no trophies for the drinking games");
same(g({ game: "inside-job", won: true, marks: ["rat"] }), [], "one side only"); same(g({ game: "inside-job", marks: ["family"] }), ["spaghetti"], "both sides");
for (let i = 0; i < 4; i++) same(g({ game: "timeline", won: true, single: true }), [], "not five yet"); same(g({ game: "timeline", single: true }), [], "a loss"); for (let i = 0; i < 4; i++) same(g({ game: "timeline", won: true, single: true }), [], "the run starts again");
same(g({ game: "timeline", won: true, single: true }), ["campfire", "owl"], "five in a row"); same(g({ game: "chess", won: true, single: true }), ["robot"], "ten wins against computers"); same(g({ game: "chess", won: true, online: true }), ["globe"], "an online win");
same(GAMES.flatMap((x) => g({ game: x, won: true })), ["cup"], "every game won");

if (how === "login") {
  const up = async () => { const u = `tro${Math.random().toString(36).slice(2, 9)}`, x = await fetch(base + "/api/signup", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: u, email: `${u}@example.com`, password: "longenough1", adult: true }) }); check(x.ok, `sign-up ${x.status} ${await x.clone().text()}`); return (x.headers.get("set-cookie") || "").split(";")[0]; };
  const ask = async (cookie, body) => { const x = await fetch(base + "/api/trophies", { headers: { cookie, "content-type": "application/json" }, ...(body ? { method: "POST", body: JSON.stringify(body) } : {}) }); return [x.status, await x.json().catch(() => null)]; };
  const [a, b] = [await up(), await up()];
  same((await ask(""))[0], 401, "without a login"); same((await ask(a))[1], { ok: true, won: {} }, "a new login's vault");
  same((await ask(a, { game: "outrank", won: true, single: true, got: ["throne"] }))[1].fresh, ["throne"], "a win"); same((await ask(a, { game: "outrank", won: true, got: ["throne"] }))[1].fresh, [], "only new once");
  same(Object.keys((await ask(a))[1].won), ["throne"], "kept"); same((await ask(b))[1].won, {}, "somebody else's vault"); same((await ask(a, null))[0], 200, "read"); same((await ask(a, { game: 5, got: "x", pct: "lots", marks: [{}] }))[1].fresh, [], "nonsense");
} else {
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), p = await (await br.newContext({ viewport: { width: 1600, height: 900 } })).newPage(); p.on("pageerror", (e) => errors.push(e.message));
  await p.addInitScript(() => localStorage.setItem("gr.trophies", JSON.stringify({ won: { rex: 1, dragon: 1 } }))); await p.route("**/api/trophies", (x) => x.fulfill({ json: { ok: false, nologin: true } }));
  await p.goto(base + "/?nowelcome#/vault"); await p.waitForSelector(".tv-door video"); await p.waitForFunction(() => document.querySelector(".tv-slot") && document.querySelector(".tv-door video")?.currentTime > .2); await p.keyboard.press("Enter"); await p.waitForFunction(() => !document.querySelector(".tv-door"));
  const at = () => p.evaluate(() => [document.querySelector(".tv-sec.here").dataset.sec, document.activeElement?.dataset?.id].join()), go = async (k, want) => { await p.keyboard.press(k); same(await at(), want, k); };
  same(await at(), "party,rex", "the first spot"); same(await p.$$eval(".tv-slot.won", (e) => e.map((x) => x.dataset.id)), ["rex", "dragon"], "what is won"); same(await p.$$eval(".tv-slot", (e) => e.length), 36, "spots");
  for (const [k, w] of [["ArrowRight", "party,peak"], ["ArrowDown", "party,shark"], ["ArrowRight", "party,buzzer"], ["ArrowRight", "party,owl"], ["ArrowRight", "classic,spaghetti"], ["ArrowLeft", "party,owl"], ["ArrowUp", "party,hourglass"]]) await go(k, w);
  await p.keyboard.press("ArrowUp"); await p.keyboard.press("Enter"); await p.waitForSelector(".pcard"); same(await p.$$eval(".pcard", (e) => e.map((x) => x.dataset.id)), ["party", "classic", "casino", "vault"], "the home table"); check(!(await p.evaluate(() => document.body.classList.contains("vaultpage"))), "still dressed as the vault");
  for (const x of ["kings-cup", "hub/drinking"]) { await p.evaluate((y) => { location.hash = "#/" + y; }, x); await p.waitForTimeout(500); check(await p.locator('.pcard[data-id="vault"]').count() === 1, `${x} should lead home`); }
  await br.close();
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); } console.log("The vault: all good");
