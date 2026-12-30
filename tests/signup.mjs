// Sign-up, Sign in with Google (faked), Settings > Account and TV sign-in, against `npm run dev` with login on.
// Start the dev server like this (the fake Google answers on port 8799):
//   npx wrangler dev --port 8787 --var GOOGLE_CLIENT_ID:test-client --var GOOGLE_CLIENT_SECRET:x \
//     --var GOOGLE_TOKEN_URL:http://127.0.0.1:8799/token --var SIGNUPS_PER_HOUR:1000
// then: node tests/signup.mjs http://127.0.0.1:8787
import http from "node:http";
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] || "http://127.0.0.1:8787";
const shots = process.env.SHOTS || "";
let failed = 0;
const ok = (cond, msg) => { if (cond) console.log("ok  ", msg); else { failed++; console.error("FAIL", msg); } };
const rnd = () => Math.random().toString(36).slice(2, 8);

// A tiny cookie jar per "device".
function client() {
  const jar = new Map();
  const take = (r) => { for (const c of r.headers.getSetCookie()) { const [kv] = c.split(";"); const i = kv.indexOf("="); const k = kv.slice(0, i), v = kv.slice(i + 1); if (/Max-Age=0/.test(c)) jar.delete(k); else jar.set(k, v); } };
  const req = async (path, { method = "GET", body, redirect = "manual" } = {}) => {
    const r = await fetch(base + path, { method, redirect, headers: { cookie: [...jar].map(([k, v]) => k + "=" + v).join("; "), ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
    take(r);
    const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch { /* html */ }
    return { status: r.status, j: j || {}, loc: r.headers.get("location") || "" };
  };
  return { req, jar };
}

// Fake Google token endpoint: answers with an ID token carrying whatever claims the test queued.
let nextClaims = null;
const fake = http.createServer((q, s) => {
  let b = ""; q.on("data", (d) => (b += d)); q.on("end", () => {
    const p = new URLSearchParams(b);
    const okReq = p.get("client_id") === "test-client" && p.get("client_secret") === "x" && p.get("code") === "good-code" && p.get("code_verifier");
    const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
    s.writeHead(okReq ? 200 : 400, { "content-type": "application/json" });
    s.end(JSON.stringify(okReq ? { id_token: enc({ alg: "none" }) + "." + enc(nextClaims) + ".sig" } : { error: "invalid_grant" }));
  });
}).listen(8799);

// ---------- password sign-up ----------
const a = client();
const user = "t" + rnd(), email = user + "@example.com";
let r = await a.req("/api/signup", { method: "POST", body: { username: user, email, password: "longenough1" } });
ok(r.status === 400 && r.j.field === "adult", "sign-up needs the 18+ tick");
r = await a.req("/api/signup", { method: "POST", body: { username: "a!", email, password: "longenough1", adult: true } });
ok(r.j.field === "username", "bad username refused");
r = await a.req("/api/signup", { method: "POST", body: { username: "fuckface" + rnd(), email, password: "longenough1", adult: true } });
ok(r.j.field === "username", "rude username refused");
r = await a.req("/api/signup", { method: "POST", body: { username: "admin", email, password: "longenough1", adult: true } });
ok(r.j.field === "username", "reserved username refused");
r = await a.req("/api/signup", { method: "POST", body: { username: user, email, password: "short", adult: true } });
ok(r.j.field === "password", "short password refused");
r = await a.req("/api/signup/check?username=" + user);
ok(r.j.ok, "name shows as available before sign-up");
r = await a.req("/api/signup", { method: "POST", body: { username: user.toUpperCase(), email: email.toUpperCase(), password: "longenough1", adult: true } });
ok(r.j.ok && r.j.user === user && a.jar.has("gr_s"), "sign-up works and logs you in");
r = await a.req("/api/me"); ok(r.j.user === user, "/api/me after sign-up");
r = await a.req("/api/wallet"); ok(r.j.coins === 50 && r.j.chips === 2000, "new account starts with 50 coins + 2,000 chips");
r = await a.req("/api/signup/check?username=" + user); ok(!r.j.ok, "name shows as taken after sign-up");
r = await client().req("/api/signup", { method: "POST", body: { username: user, email: "x" + email, password: "longenough1", adult: true } });
ok(r.j.field === "username", "duplicate username refused");
r = await client().req("/api/signup", { method: "POST", body: { username: user + "x", email, password: "longenough1", adult: true } });
ok(r.j.field === "email", "duplicate email refused");

// ---------- login by email ----------
const a2 = client();
r = await a2.req("/api/login", { method: "POST", body: { username: email, password: "longenough1" } });
ok(r.j.ok && r.j.user === user, "log in with email address");
r = await a2.req("/api/login", { method: "POST", body: { username: user, password: "wrongwrong" } });
ok(r.status === 401, "wrong password still refused");

// ---------- Settings > Account ----------
r = await a.req("/api/account"); ok(r.j.email === email && r.j.hasPassword && !r.j.google, "account view");
r = await a.req("/api/account/password", { method: "POST", body: { current: "nope", password: "newpassword1" } }); ok(r.j.field === "current", "change password needs current one");
r = await a.req("/api/account/password", { method: "POST", body: { current: "longenough1", password: "newpassword1" } }); ok(r.j.ok, "change password");
r = await a2.req("/api/me"); ok(r.status === 401, "other devices are logged out after a password change");
r = await a.req("/api/me"); ok(r.j.user === user, "this device stays logged in after a password change");
const email2 = "new" + email;
r = await a.req("/api/account/email", { method: "POST", body: { email: email2 } }); ok(r.j.email === email2, "change email");
r = await client().req("/api/login", { method: "POST", body: { username: email, password: "newpassword1" } }); ok(r.status === 401, "old email no longer logs in");
r = await client().req("/api/login", { method: "POST", body: { username: email2, password: "newpassword1" } }); ok(r.j.ok, "new email logs in");

// ---------- Google (faked) ----------
async function googleRound(c, mode, claims, code = "good-code") {
  const s = await c.req("/api/auth/google?" + (mode === "link" ? "mode=link" : "next=%2F%3Fhub%3Dparty"));
  const u = new URL(s.loc);
  nextClaims = { iss: "https://accounts.google.com", aud: "test-client", exp: Math.floor(Date.now() / 1000) + 300, nonce: u.searchParams.get("nonce"), ...claims };
  return { start: s, back: await c.req("/api/auth/google/callback?code=" + code + "&state=" + u.searchParams.get("state")) };
}
const g = client();
r = await g.req("/api/auth/google");
const gu = new URL(r.loc);
ok(gu.host === "accounts.google.com" && gu.searchParams.get("client_id") === "test-client" && gu.searchParams.get("code_challenge_method") === "S256"
  && gu.searchParams.get("redirect_uri").endsWith("/api/auth/google/callback"), "Google start sends you to Google with PKCE");
r = await g.req("/api/auth/google/callback?code=good-code&state=wrong"); ok(r.loc.includes("gerr=expired"), "wrong state refused");
const sub = "g" + rnd(), gmail = sub + "@gmail.com";
let gr = await googleRound(g, "login", { sub, email: gmail, email_verified: true, given_name: "Gina" });
ok(gr.back.loc.startsWith("/login?google=new") && g.jar.has("gr_gn") && !g.jar.has("gr_s"), "first Google sign-in asks for a username");
r = await g.req("/api/signup/google", { method: "POST", body: { username: "g" + user } }); ok(r.j.field === "adult", "Google sign-up needs the 18+ tick");
r = await g.req("/api/signup/google", { method: "POST", body: { username: "g" + user, adult: true } });
ok(r.j.ok && r.j.next === "/?hub=party" && g.jar.has("gr_s"), "Google sign-up finishes and logs in");
r = await g.req("/api/profile"); ok(r.j.name === "Gina", "Google first name becomes the display name");
r = await g.req("/api/account"); ok(r.j.google?.email === gmail && !r.j.hasPassword && r.j.email === gmail, "Google account has no password, email filled in");
r = await g.req("/api/account/unlink-google", { method: "POST", body: {} }); ok(!r.j.ok, "can't unlink Google with no password");
const g2 = client();
gr = await googleRound(g2, "login", { sub, email: gmail, email_verified: true });
ok(gr.back.loc === "/?hub=party" && g2.jar.has("gr_s"), "returning Google player logs straight in");
gr = await googleRound(client(), "login", { sub: "x" + sub, email: email2, email_verified: true });
ok(gr.back.loc.includes("gerr=email-used"), "Google email matching a password account isn't joined automatically");
gr = await googleRound(client(), "login", { sub, email: gmail, email_verified: true, aud: "someone-else" });
ok(gr.back.loc.includes("gerr=failed"), "token for another app refused");
gr = await googleRound(a, "link", { sub: "L" + sub, email: "l" + gmail, email_verified: true });
ok(gr.back.loc === "/?account=google-linked", "link Google from Settings");
r = await a.req("/api/account"); ok(r.j.google?.email === "l" + gmail, "linked Google shows in account");
gr = await googleRound(client(), "login", { sub: "L" + sub, email: "l" + gmail, email_verified: true });
ok(gr.back.loc === "/?hub=party", "linked Google logs into the old account");
gr = await googleRound(a, "link", { sub, email: gmail, email_verified: true });
ok(gr.back.loc === "/?account=google-taken", "can't link a Google account another user has");
r = await a.req("/api/account/unlink-google", { method: "POST", body: {} }); ok(r.j.ok && !r.j.google, "unlink Google");
r = await g.req("/api/account/password", { method: "POST", body: { password: "googlerpass1" } }); ok(r.j.ok && r.j.hasPassword, "Google player sets a password");

// ---------- TV sign-in with a phone ----------
const tv = client();
r = await tv.req("/api/tvlink/start", { method: "POST", body: {} });
const { code, secret } = r.j;
ok(/^[A-Z]{6}$/.test(code || ""), "TV gets a 6-letter code");
r = await tv.req("/api/tvlink/poll", { method: "POST", body: { code, secret } }); ok(r.j.status === "pending", "TV waits");
r = await client().req("/api/tvlink/approve", { method: "POST", body: { code } }); ok(r.status === 401, "approving needs a signed-in phone");
r = await a.req("/api/tvlink/poll", { method: "POST", body: { code, secret: "guess" } }); ok(r.j.status === "expired", "wrong secret can't collect the login");
r = await a.req("/api/tvlink/approve", { method: "POST", body: { code: code.toLowerCase() } }); ok(r.j.ok, "phone approves the code");
r = await tv.req("/api/tvlink/poll", { method: "POST", body: { code, secret } }); ok(r.j.status === "approved" && tv.jar.has("gr_s"), "TV is signed in");
r = await tv.req("/api/me"); ok(r.j.user === user, "TV signed in as the phone's user");
r = await tv.req("/api/tvlink/poll", { method: "POST", body: { code, secret } }); ok(r.j.status === "expired", "code is one use only");

// ---------- names on scores ----------
r = await client().req("/api/scores/one-take", { method: "POST", body: { name: "B1tch", score: 100 } }); ok(r.status === 400, "rude high-score name refused");

// ---------- delete ----------
r = await a.req("/api/account/delete", { method: "POST", body: { confirm: "nope", password: "newpassword1" } }); ok(r.j.field === "confirm", "delete needs the username typed");
r = await a.req("/api/account/delete", { method: "POST", body: { confirm: user, password: "wrong" } }); ok(r.j.field === "password", "delete needs the password");
await a.req("/api/wallet", { method: "POST", body: { coins: -10 } });
r = await a.req("/api/account/delete", { method: "POST", body: { confirm: user, password: "newpassword1" } }); ok(r.j.ok && !a.jar.has("gr_s"), "delete account");
r = await tv.req("/api/me"); ok(r.status === 401, "deleted account's TV session ends");
r = await client().req("/api/login", { method: "POST", body: { username: email2, password: "newpassword1" } }); ok(r.status === 401, "deleted account can't log in");
const a3 = client();
r = await a3.req("/api/signup", { method: "POST", body: { username: user, email: email2, password: "longenough1", adult: true } }); ok(r.j.ok, "username + email free again after delete");
r = await a3.req("/api/wallet"); ok(r.j.coins === 50, "re-made account gets a fresh wallet");

// ---------- pages in a browser ----------
const browser = await chromium.launch();
const shot = async (pg, name) => { if (shots) await pg.screenshot({ path: `${shots}/${name}.png` }); };
const pc = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await pc.goto(base + "/login");
await pc.waitForSelector(".gwrap:not([hidden]) .gbtn");
ok(await pc.isVisible("text=Continue with Google"), "login page shows Continue with Google");
await shot(pc, "1-login");
await pc.click("text=Create an account");
await pc.fill("#s-user", "b" + user); await pc.fill("#s-email", "b" + email); await pc.fill("#s-pass", "longenough1");
await pc.waitForSelector("#s-uhint.good");
await shot(pc, "2-signup");
const noScroll = await pc.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1);
ok(noScroll, "sign-up fits the computer screen without scrolling");
await pc.click("#s-submit");
ok(await pc.isVisible("#s-error"), "browser sign-up without the 18+ tick shows an error");
await pc.check("#s-adult"); await pc.click("#s-submit");
await pc.waitForURL((u) => !u.pathname.startsWith("/login"));
await pc.waitForSelector("#app", { state: "attached", timeout: 15000 });
ok(true, "browser sign-up lands on the home page");
await pc.goto(base + "/login?google=new"); // signed in: /login sends you home, so check the view on a fresh page below
const fresh = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await fresh.goto(base + "/login?google=new"); await fresh.waitForSelector("#v-gname:not([hidden])");
await shot(fresh, "3-google-username");
await fresh.goto(base + "/login?gerr=email-used"); await fresh.waitForSelector("#error:not([hidden])"); await shot(fresh, "4-google-error");
const tvp = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await tvp.goto(base + "/login?tv=1");
await tvp.waitForSelector("#tvcard:not([hidden]) #tvqr img");
ok(!(await tvp.isVisible(".gbtn")), "TV login hides Google and shows the phone QR");
await shot(tvp, "5-tv-login");
// Phone scans the QR: /link sends it to log in first, then back to /link.
const phone = await (await browser.newContext({ ...devices["iPhone 13"] })).newPage();
const tvCode = (await tvp.textContent("#tvcode")).trim();
await phone.goto(base + "/link?code=" + tvCode);
ok(phone.url().includes("/login"), "phone is asked to log in first");
await shot(phone, "6-phone-login");
await phone.click("text=Create an account"); await shot(phone, "7-phone-signup");
await phone.click("[data-go=login]");
await phone.fill("#user", "g" + user); await phone.fill("#pass", "googlerpass1"); await phone.click("#submit");
await phone.waitForURL((u) => u.pathname === "/link");
await shot(phone, "8-phone-link");
await phone.click("#go"); await phone.waitForSelector("text=The TV is signing in now.");
await tvp.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 15000 });
ok(true, "TV logs in after the phone approves");
// Settings > Account on the computer
await pc.goto(base + "/app/?account=google-linked");
await pc.waitForSelector(".set-acct .set-row >> text=Link Google account", { timeout: 15000 });
ok(await pc.isVisible("text=Google account linked."), "Settings opens on Account after linking Google");
await shot(pc, "9-settings-account");
await pc.click("text=Change password"); await shot(pc, "10-settings-password");
const pp = await browser.newPage({ viewport: { width: 1400, height: 900 } });
await pp.goto(base + "/privacy"); ok(pp.url().endsWith("/privacy") && (await pp.isVisible("text=Privacy policy")), "privacy page open without login");
await shot(pp, "11-privacy");
await browser.close();
fake.close();
console.log(failed ? `${failed} FAILED` : "all sign-up checks passed");
process.exit(failed ? 1 : 0);
