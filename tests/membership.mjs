// The free hour, membership and the Cashier (worker/membership.js, lib/member.js, lib/cashierdesk.js).
//   npm run dev:cashier      then:  node tests/membership.mjs http://127.0.0.1:8787      (SHOTS=dir saves pictures)
// Stripe itself is faked: start with  --var STRIPE_SECRET:sk_test_x --var STRIPE_WEBHOOK_SECRET:whsec_x
//   --var STRIPE_API:http://127.0.0.1:8798 --var MEMBERSHIP:on  and run with STRIPE=1.   With the switch off: OFF=1.
import http from "node:http";
import { createHmac } from "node:crypto";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787", shots = process.env.SHOTS || "";
const ADMIN = process.env.ADMIN || ""; // the setup token, when the server was started with a matching SETUP_TOKEN_HASH
let failed = 0;
const ok = (c, m) => { if (c) console.log("ok  ", m); else { failed++; console.error("FAIL", m); } };
const rnd = () => Math.random().toString(36).slice(2, 8);
function client() {
  let cookie = "";
  const req = async (path, body, headers = {}) => {
    const r = await fetch(base + path, { method: body ? "POST" : "GET", redirect: "manual", headers: { cookie, ...(body ? { "content-type": "application/json" } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
    for (const c of r.headers.getSetCookie()) if (c.startsWith("gr_s=")) cookie = c.split(";")[0];
    const t = await r.text(); let j = {}; try { j = JSON.parse(t); } catch { /* html */ }
    return { status: r.status, j };
  };
  return { req, cookie: () => cookie };
}
async function join(name = "t" + rnd()) {
  const c = client(), r = await c.req("/api/signup", { username: name, email: name + "@example.com", password: "longenough1", adult: true });
  if (!r.j.ok) throw new Error("sign-up failed: " + JSON.stringify(r.j));
  await c.req("/api/intro", {});
  return { ...c, name };
}
const admin = (users, p) => client().req("/api/admin/membership", { users, ...p }, { authorization: "Bearer " + ADMIN });
const end = () => { console.log(failed ? `${failed} failed` : "all good"); process.exit(failed ? 1 : 0); };

if (process.env.OFF) { // the live site until Kevin says go: nothing may change
  const a = await join();
  ok((await a.req("/api/cashier")).j.on === false, "switch off: the server says so");
  ok((await a.req("/api/cashier/pretend", { plan: "monthly" })).j.on === false && !(await a.req("/api/cashier")).j.member, "switch off: nobody can join");
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await p.context().addCookies([{ name: "gr_s", value: a.cookie().slice(5), url: base }]);
  await p.goto(base + "/app/?nobrief&nowelcome"); await p.waitForTimeout(3000);
  ok(await p.locator(".pcard").count() === 4, "switch off: four tables");
  ok(await p.locator(".nb-tots").isVisible() && !(await p.locator(".nb-mem:visible").count()), "switch off: coins and chips, no Cashier button");
  await p.goto(base + "/app/?nobrief&nowelcome#/hub/casino"); await p.waitForTimeout(2500);
  ok(await p.locator(".pcard").count() === 3, "switch off: three card games");
  await b.close(); end();
}

if (process.env.EXTRA) { // the extra hour for logins that already existed: server started with --var EXTRA_BEFORE:2100-01-01
  const a = await join(), get = async () => (await a.req("/api/cashier")).j;
  let s = await get(); ok(s.free.total === 7200 && !s.blocked, "an existing login has two hours in all");
  await admin([a.name], { used: 3600 }); s = await get(); ok(s.free.used === 3600 && !s.blocked, "the first hour used up: still free to play");
  s = (await a.req("/api/play", { sec: 60 })).j; ok(s.free.used === 3660, "the second hour is counted too");
  await admin([a.name], { used: 9999 }); s = await get(); ok(s.free.used === 7200 && s.blocked, "both hours used up: the Cashier");
  console.log(failed ? failed + " failed" : "all good"); process.exit(failed ? 1 : 0);
}
if (process.env.STRIPE) {
  const subs = {}, sessions = {}, log = []; let n = 0;
  http.createServer((q, s) => { let d = ""; q.on("data", (x) => (d += x)); q.on("end", () => {
    const f = Object.fromEntries(new URLSearchParams(d)), path = q.url.split("?")[0].replace("/v1/", ""); let out = {}, m;
    log.push([q.method, path, f, q.headers["stripe-version"]]);
    if (path === "checkout/sessions") { const id = "cs_test_" + ++n; sessions[id] = { id, object: "checkout.session", client_reference_id: f.client_reference_id, f }; out = { id, url: "https://checkout.example/" + id }; }
    else if ((m = path.match(/^checkout\/sessions\/(\w+)$/))) out = sessions[m[1]];
    else if ((m = path.match(/^subscriptions\/(\w+)$/))) { const x = subs[m[1]];
      if (q.method === "DELETE") x.status = "canceled";
      if (f.cancel_at_period_end) x.cancel_at_period_end = f.cancel_at_period_end === "true";
      if (f["items[0][price_data][recurring][interval]"]) x.items.data[0].price.recurring.interval = f["items[0][price_data][recurring][interval]"];
      out = x; }
    else if (path === "invoices") out = { data: [{ created: 1.79e9, amount_paid: 399, hosted_invoice_url: "https://invoice.example/1" }] };
    s.writeHead(q.headers.authorization === "Bearer sk_test_x" ? 200 : 401, { "content-type": "application/json" }); s.end(JSON.stringify(out));
  }); }).listen(8798);
  const paid = (id) => { const f = sessions[id].f, sid = "sub_" + id.slice(8); subs[sid] = { id: sid, object: "subscription", status: "active", customer: "cus_1", start_date: Math.floor(Date.now() / 1000), cancel_at_period_end: false,
    metadata: { user: f["subscription_data[metadata][user]"], created: f["subscription_data[metadata][created]"] }, default_payment_method: { card: { brand: "visa", last4: "4242" } },
    items: { data: [{ id: "si_1", current_period_end: Math.floor(Date.now() / 1000) + 30 * 86400, price: { product: "prod_1", recurring: { interval: f["line_items[0][price_data][recurring][interval]"] } } }] } }; sessions[id].subscription = sid; return subs[sid]; };
  const hook = (ev, secret = "whsec_x", t = Math.floor(Date.now() / 1000)) => { const raw = JSON.stringify(ev); return fetch(base + "/api/stripe/webhook", { method: "POST", body: raw, headers: { "stripe-signature": `t=${t},v1=${createHmac("sha256", secret).update(`${t}.${raw}`).digest("hex")}` } }); };
  const a = await join(), other = await join();
  let r = await a.req("/api/cashier/pay", { plan: "monthly" });
  ok(/^https:\/\/checkout/.test(r.j.url), "pay opens Stripe's page");
  ok(!(await a.req("/api/cashier")).j.member && (await a.req("/api/cashier")).j.test === true && /^20\d\d-/.test(log[0][3]), "opening it isn't paying; a test key says so; the version is pinned");
  const f = sessions.cs_test_1.f;
  ok(f["line_items[0][price_data][unit_amount]"] === "399" && f["line_items[0][price_data][currency]"] === "aud" && f.mode === "subscription", "A$3.99 a month");
  await a.req("/api/cashier/pay", { plan: "monthly" });
  ok(log.some(([, p]) => p === "checkout/sessions/cs_test_1/expire"), "opening a second payment page closes the first");
  const sub = paid("cs_test_2");
  r = await other.req("/api/cashier/confirm", { session: "cs_test_2" }); ok(!r.j.member, "somebody else's payment isn't yours");
  r = await a.req("/api/cashier/confirm", { session: "cs_test_2" });
  ok(r.j.member && r.j.plan === "monthly" && r.j.card === "Visa ending 4242", "back from Stripe: a member straight away");
  ok((await a.req("/api/cashier/pretend", { plan: "yearly" })).status === 409, "no pretend payments once Stripe is in");
  ok((await a.req("/api/cashier/receipts")).j.receipts?.[0].amount === "$3.99", "receipts come from Stripe");
  r = await a.req("/api/cashier/plan", { plan: "yearly" }); ok(r.j.plan === "yearly", "change to yearly");
  r = await a.req("/api/cashier/cancel", {}); ok(r.j.ends && r.j.member, "cancel keeps the paid time");
  r = await a.req("/api/cashier/resume", {}); ok(!r.j.ends, "change your mind");
  ok((await hook({ type: "customer.subscription.updated", data: { object: sub } }, "wrong")).status === 400, "a forged message is refused");
  ok((await hook({ type: "customer.subscription.updated", data: { object: sub } }, "whsec_x", 1e9)).status === 400, "an old message is refused");
  sub.status = "canceled";
  ok((await hook({ type: "customer.subscription.deleted", data: { object: sub } })).status === 200 && !(await a.req("/api/cashier")).j.member, "Stripe says it ended: no longer a member");
  const e = await join(); await e.req("/api/cashier/pay", { plan: "monthly" });
  const last = Object.keys(sessions).pop(), es = paid(last); es.livemode = true; await e.req("/api/cashier/confirm", { session: last });
  ok(!(await e.req("/api/cashier")).j.member && (await e.req("/api/account/delete", { confirm: e.name, password: "longenough1" })).status >= 400, "a live membership isn't mixed up with test ones, and isn't forgotten while it could still charge");
  const c = await join(); await c.req("/api/cashier/pay", { plan: "yearly" });
  const s2 = paid("cs_test_4"); await hook({ type: "checkout.session.completed", data: { object: { ...sessions.cs_test_4, f: undefined } } });
  ok((await c.req("/api/cashier")).j.plan === "yearly", "a phone that never came back still joins, from Stripe's message");
  r = await c.req("/api/account/delete", { confirm: c.name, password: "longenough1" });
  ok(r.j.deleted && s2.status === "canceled", "deleting the account stops the payments");
  end();
}

/* ---------- the server ---------- */
ok((await client().req("/api/cashier")).status === 401, "signed out: no Cashier");
const a = await join();
let r = await a.req("/api/cashier");
ok(r.j.on && !r.j.member && !r.j.blocked && r.j.free.used === 0 && r.j.prices.monthly === "$3.99" && r.j.prices.yearly === "$29.99", "a new login has the whole hour");
r = await a.req("/api/play", { sec: 60 }); ok(r.j.free.used === 60, "a minute's play counts");
r = await a.req("/api/play", { sec: 9999 }); ok(r.j.free.used <= 64, "can't use it up faster than the clock");
r = await a.req("/api/play", { sec: -500 }); ok(r.j.free.used >= 60, "can't wind it back");
ok((await a.req("/api/admin/membership", { users: [a.name], gift: true })).status === 401, "players can't give themselves a membership");
r = await a.req("/api/cashier/link", {}); const k = r.j.k;
const phone = client();
ok((await phone.req("/api/cashier?k=" + k)).j.name && (await phone.req("/api/cashier?k=" + k.slice(0, -1) + (k.endsWith("A") ? "B" : "A"))).status === 401, "the QR link works, a changed one doesn't");
ok((await phone.req("/api/cashier/cancel", { k })).status === 401 && (await phone.req("/api/cashier/receipts?k=" + k)).status === 401, "the QR link can only pay");
ok((await a.req("/api/cashier/pretend", { plan: "weekly" })).status === 400 && (await a.req("/api/cashier/pretend", { plan: "constructor" })).status === 400, "only the two plans exist");
r = await phone.req("/api/cashier/pretend", { plan: "monthly", k }); ok(r.j.member && !("card" in r.j), "paid from the phone, which isn't told the card");
r = await a.req("/api/cashier"); ok(r.j.member && r.j.plan === "monthly" && r.j.until > Date.now() + 27 * 864e5, "the TV's login is a member");
ok((await a.req("/api/cashier/pretend", { plan: "yearly" })).status === 409, "can't pay twice");
r = await a.req("/api/cashier/cancel", {}); ok(r.j.ends && r.j.member, "cancel keeps the paid time");
r = await a.req("/api/cashier/resume", {}); ok(!r.j.ends, "change your mind");
r = await a.req("/api/cashier/plan", { plan: "yearly" }); ok(r.j.plan === "yearly", "change plan");
ok((await a.req("/api/cashier/receipts")).j.receipts.length === 2, "two receipts");
if (!ADMIN) { console.log("(no ADMIN token: skipping the pages)"); end(); }

/* ---------- the pages ---------- */
const b = await chromium.launch();
async function open(who, path, vp, extra = {}) {
  const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: shots ? 2 : 1, ...extra });
  if (who) await ctx.addCookies([{ name: "gr_s", value: who.cookie().slice(5), url: base }]);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => ok(false, "page error: " + e.message));
  await p.goto(base + path); await p.waitForTimeout(2500);
  return p;
}
const snap = async (p, n) => { if (shots) { await p.waitForTimeout(700); await p.screenshot({ path: `${shots}/${n}.png` }); } };
/** Nothing off the screen, nothing under the header, no two words on top of each other. */
const fits = (p, n) => p.evaluate(() => { const top = document.querySelector(".cs-top").getBoundingClientRect(); return [...document.querySelectorAll(".cs-panel > *")].filter((e) => e.offsetHeight).every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.top >= top.bottom - 2; }); }).then((x) => ok(x, n + " fits the screen"));
const TV = { width: 1600, height: 900 };
const u = await join();
await u.req("/api/profile", { name: "Kevin", icon: "nana", color: "--p2" });
const tv = await open(u, "/app/?nobrief&nowelcome", TV);
const AWAY = !!process.env.AWAY; // the server was started with --var HIDE_CASINO:on
ok(await tv.locator(".pcard").count() === (AWAY ? 3 : 4), AWAY ? "three tables: no Card & Dice" : "four tables: the casino games stay");
ok(!(await tv.locator(".nb-tots").isVisible()) && /60 free min/.test(await tv.locator(".nb-mem:visible").innerText()), "the free hour shows in place of coins and chips");
await snap(tv, "home");
if (AWAY) await tv.goto(base + "/app/?nobrief&nowelcome#/greedy-guts"); await tv.waitForTimeout(1500);
if (AWAY) ok(await tv.locator(".table-home").count() === 1, "an old Doghouse Poker link lands on the home table");
await tv.locator(".nb-mem:visible").click(); await tv.waitForTimeout(1500);
ok(/Your first hour is free/i.test(await tv.locator(".cs-panel").innerText()), "the Cashier opens from the bottom row"); await fits(tv, "TV, free hour");
await snap(tv, "tv-free");
await tv.keyboard.press("Escape"); ok(await tv.locator(".csh").count() === 0, "Back closes it");
await admin([u.name], { used: 3600 });
await tv.goto(base + "/app/?nobrief&nowelcome=2#/one-take"); await tv.waitForTimeout(6000);
await tv.locator("button.lobby-start").first().click(); await tv.waitForTimeout(1500);
ok(await tv.locator(".csh").count() === 1 && await tv.locator(".lobby-start").count() > 0, "hour gone: Start opens the Cashier and no game begins"); await fits(tv, "TV, hour's up");
await tv.waitForSelector(".cs-code svg"); await snap(tv, "tv-up");
await tv.keyboard.press("ArrowLeft"); ok(await tv.evaluate(() => !!document.activeElement.closest(".csh")), "the remote stays inside the Cashier");
// pay on the phone, watch the TV
const link = (await u.req("/api/cashier/link", {})).j.k;
const ph = await open(null, "/cashier?k=" + link, { width: 390, height: 844 }, { hasTouch: true, isMobile: true });
await fits(ph, "phone"); await snap(ph, "phone-up");
await ph.locator('[data-plan="monthly"]').click(); ok(/3\.99/.test(await ph.locator("[data-pay]").innerText()), "picking monthly changes the button");
await ph.locator("[data-pay]").click(); await ph.waitForTimeout(500); await fits(ph, "phone, practice payment"); await snap(ph, "phone-pay");
await ph.getByText("Pretend to pay").click(); await ph.waitForTimeout(900); await snap(ph, "phone-paid");
await ph.waitForTimeout(3000); ok(/Look at the TV/.test(await ph.locator(".cs-panel").innerText()), "the phone says look at the TV"); await fits(ph, "phone, done"); await snap(ph, "phone-done");
await tv.waitForSelector(".cs-paid, .cs-pic.crd", { timeout: 9000 }); if (shots) { await tv.waitForTimeout(500); await tv.screenshot({ path: shots + "/tv-paid.png" }); }
await tv.waitForSelector(".cs-pic.crd", { timeout: 9000 }); await tv.waitForTimeout(900);
ok(/Kevin/.test(await tv.locator(".cs-card").innerText().then((x) => x.replace("KEVIN", "Kevin"))), "the card carries the member's name"); await fits(tv, "TV, member"); await snap(tv, "tv-member");
for (const [t, n] of [["Change plan", "plan"], ["Receipts", "receipts"], ["Cancel", "cancel"]]) { await tv.locator(".cs-acts").getByText(t, { exact: true }).click(); await tv.waitForTimeout(700); await fits(tv, "TV, " + n); await snap(tv, "tv-" + n); await tv.keyboard.press("Escape"); await tv.waitForTimeout(200); }
await tv.keyboard.press("Escape"); await tv.locator("button.lobby-start").first().click(); await tv.waitForTimeout(1500);
ok(await tv.locator(".csh").count() === 0, "a member's Start starts the game");
// every shape of screen, both sides of the counter, and the longest name there is
await u.req("/api/profile", { name: "Wwwwwwwwwwwwwwww" });
const poor = await join(); await admin([poor.name], { used: 3600 });
await Promise.all([["laptop", { width: 1280, height: 720 }], ["square", { width: 1024, height: 768 }], ["wide", { width: 2560, height: 1080 }], ["sideways", { width: 844, height: 390 }], ["small-sideways", { width: 667, height: 375 }], ["small-phone", { width: 360, height: 640 }], ["phone", { width: 390, height: 844 }]].flatMap(([n, vp]) => [["member", u], ["join", poor]].map(async ([s, who]) => {
  const p = await open(who, "/cashier", vp); await p.waitForTimeout(800); await fits(p, `${n}, ${s}`); await snap(p, `${n}-${s}`); await p.context().close(); })));
await admin([poor.name], { gift: true }); ok((await poor.req("/api/cashier")).j.gift, "a gift membership"); 
const g = await open(poor, "/cashier", TV); await fits(g, "gift"); await snap(g, "gift");
await b.close(); end();
