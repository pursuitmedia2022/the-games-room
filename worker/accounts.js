// Self sign-up and Sign in with Google (Kevin 2026-12-12; age requirement is now 13+).
//
// Accounts stay keyed by username, as before, so a player's wallet ("wallet:<user>"), profile and intro all hang off it.
// New KV keys in USERS:
//   "email:<address>"  -> username   (one account per email; lets people log in with their email)
//   "google:<sub>"     -> username   (the Google account linked to it)
//   "rl:signup:<ip>"   -> count      (sign-ups per IP per hour)
// The user record ("user:<name>") gains: email, google { sub, email }, adult (ISO time they ticked 18+), created, via.
// A Google-only account has no password hash until the player sets one in Settings.
//
// Routes (all JSON unless noted):
//   GET  /api/auth/config                      -> { google, turnstile, signup }  (what the login page should show)
//   GET  /api/signup/check?username=           -> { ok, error? }
//   POST /api/signup  { username, email, password, adult, turnstile }
//   GET  /api/auth/google?mode=login|link&next=   -> 302 to Google
//   GET  /api/auth/google/callback             -> 302 back into the site
//   POST /api/signup/google  { username, adult }  (finishes a first Google sign-in; needs the gr_gn cookie)
//   GET  /api/account                          -> { user, email, google, hasPassword }
//   POST /api/account/password  { current?, password }
//   POST /api/account/email     { email }
//   POST /api/account/unlink-google
//   POST /api/account/delete    { confirm, password? }
//   POST /api/tvlink/start                     -> { code, secret }      TV / Windows app shows a QR + code
//   POST /api/tvlink/poll  { code, secret }    -> sets the TV's cookie once a phone approves
//   POST /api/tvlink/approve { code }          (signed-in phone, from /link)
import { usernameProblem, rudeName } from "./names.js";
import { endMembership } from "./membership.js";
import { forgetPresence } from "./presence.js";

const GOOGLE_AUTH = "https://accounts.google.com/o/oauth2/v2/auth";
const GOOGLE_TOKEN = "https://oauth2.googleapis.com/token";
const FLOW_COOKIE = "gr_go"; // short-lived Google round trip (state, PKCE verifier, nonce)
const NEW_COOKIE = "gr_gn"; // a first-time Google sign-in waiting for its username
const SIGNUPS_PER_HOUR = 5;
const TV_CHARS = "BCDFGHJKLMNPQRSTVWXZ";
// Public values (safe in code). Kept here, not in wrangler.toml [vars], so they can't clash with a dashboard secret.
const PUBLIC = { GOOGLE_CLIENT_ID: "1075323367921-302jnr9ugvt63np4sap991g00c466c4i.apps.googleusercontent.com", TURNSTILE_SITE_KEY: "0x4AAAAAAHB-_hARTBArp2HB" };

const emailOk = (e) => /^[^\s@<>()",;:]{1,64}@[^\s@<>()",;:]{1,190}\.[a-z]{2,24}$/i.test(e) && e.length <= 254;
const normEmail = (e) => String(e || "").trim().toLowerCase();
const cookieVal = (req, name) => (req.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"))?.[1] || "";
const safeNext = (n) => (typeof n === "string" && /^\/(?![\/\\])/.test(n) ? n.slice(0, 300) : "/app");
const ipOf = (req) => req.headers.get("cf-connecting-ip") || "local";
async function body(req) { try { return await req.json(); } catch { return {}; } }

/* Signed little cookies for the Google round trip (same HMAC key as the session). */
async function seal(H, env, obj) {
  const payload = H.b64u(H.enc.encode(JSON.stringify(obj)));
  const sig = H.b64u(await crypto.subtle.sign("HMAC", await H.hmacKey(env), H.enc.encode("g." + payload)));
  return payload + "." + sig;
}
async function unseal(H, env, raw) {
  const [payload, sig] = String(raw || "").split(".");
  if (!payload || !sig) return null;
  try {
    if (!(await crypto.subtle.verify("HMAC", await H.hmacKey(env), H.unb64u(sig), H.enc.encode("g." + payload)))) return null;
    const o = JSON.parse(H.dec.decode(H.unb64u(payload)));
    return o.exp > Date.now() ? o : null;
  } catch { return null; }
}
const cookie = (name, val, path, maxAge) => `${name}=${val}; Path=${path}; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
const redirect = (to, cookies = []) => {
  const h = new Headers({ location: to, "cache-control": "no-store" });
  for (const c of cookies) h.append("set-cookie", c);
  return new Response(null, { status: 302, headers: h });
};

async function turnstileOk(env, req, token) {
  if (!env.TURNSTILE_SECRET) return true; // not set up yet: rely on the per-IP limit
  const f = new FormData();
  f.append("secret", env.TURNSTILE_SECRET); f.append("response", String(token || "")); f.append("remoteip", ipOf(req));
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: f });
    return !!(await r.json()).success;
  } catch { return false; }
}

async function underLimit(env, req) {
  const key = "rl:signup:" + ipOf(req);
  const n = Number(await env.USERS.get(key)) || 0;
  if (n >= (Number(env.SIGNUPS_PER_HOUR) || SIGNUPS_PER_HOUR)) return false; // the var is only for local tests
  await env.USERS.put(key, String(n + 1), { expirationTtl: 3600 });
  return true;
}

async function nameFree(H, env, u) {
  const err = usernameProblem(u);
  if (err) return err;
  if (await H.getUser(env, u)) return "That username is taken.";
  return "";
}

/* Makes the account. pass = password (or null for Google-only), extra = { email, google, name } */
async function createAccount(H, env, req, u, pass, extra) {
  const now = new Date().toISOString();
  const rec = { role: "player", v: 1, created: now, updated: now, adult: now, via: extra.google ? "google" : "password" };
  if (pass) Object.assign(rec, await H.hashPassword(pass));
  if (extra.email) rec.email = extra.email;
  if (extra.google) rec.google = extra.google;
  await env.USERS.put("user:" + u, JSON.stringify(rec));
  if (extra.email) await env.USERS.put("email:" + extra.email, u);
  if (extra.google) await env.USERS.put("google:" + extra.google.sub, u);
  // Fresh profile, so old saved data under a deleted name can't carry over. Google players start with their first name.
  const name = String(extra.name || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 16);
  await env.USERS.put("profile:" + u, JSON.stringify(name && !rudeName(name) ? { name, icon: "", color: "", updated: 0 } : {}));
  await env.USERS.delete("wallet:" + u); // the wallet starts at 50 coins / 2,000 chips (worker/wallet.js START)
  await env.USERS.delete("intro:" + u);
  return { "set-cookie": await H.makeCookie(env, req, u, rec) };
}

async function signup(req, env, H) {
  const b = await body(req);
  const u = H.normUser(b.username), email = normEmail(b.email), pass = String(b.password || "");
  if (b.adult !== true) return H.json({ ok: false, field: "adult", error: "You need to be 13 or over to join The Games Room." }, 400);
  const nameErr = await nameFree(H, env, u);
  if (nameErr) return H.json({ ok: false, field: "username", error: nameErr }, 400);
  if (!emailOk(email)) return H.json({ ok: false, field: "email", error: "Please enter your email address." }, 400);
  if (pass.length < 8) return H.json({ ok: false, field: "password", error: "Passwords need at least 8 characters." }, 400);
  if (pass.length > 200) return H.json({ ok: false, field: "password", error: "That password is too long." }, 400);
  if (await env.USERS.get("email:" + email)) return H.json({ ok: false, field: "email", error: "That email already has an account. Log in instead." }, 400);
  if (!(await turnstileOk(env, req, b.turnstile))) return H.json({ ok: false, field: "turnstile", error: "Please tick the box to show you're not a robot." }, 400);
  if (!(await underLimit(env, req))) return H.json({ ok: false, error: "Too many new accounts from here. Try again in an hour." }, 429);
  const headers = await createAccount(H, env, req, u, pass, { email });
  return H.json({ ok: true, user: u }, 200, headers);
}

/* ---------- Google ---------- */
const redirectUri = (url) => url.origin + "/api/auth/google/callback";

async function googleStart(req, env, H, url) {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) return redirect("/login?gerr=off");
  const mode = url.searchParams.get("mode") === "link" ? "link" : "login";
  const rnd = (n) => H.b64u(crypto.getRandomValues(new Uint8Array(n)));
  const flow = { state: rnd(16), verifier: rnd(32), nonce: rnd(16), mode, next: safeNext(url.searchParams.get("next")), exp: Date.now() + 10 * 60e3 };
  const challenge = H.b64u(await crypto.subtle.digest("SHA-256", H.enc.encode(flow.verifier)));
  const q = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID, redirect_uri: redirectUri(url), response_type: "code", scope: "openid email profile",
    state: flow.state, nonce: flow.nonce, code_challenge: challenge, code_challenge_method: "S256", prompt: "select_account",
  });
  return redirect(GOOGLE_AUTH + "?" + q, [cookie(FLOW_COOKIE, await seal(H, env, flow), "/api/auth/google", 600)]);
}

async function googleCallback(req, env, H, url) {
  const done = cookie(FLOW_COOKIE, "", "/api/auth/google", 0);
  const flow = await unseal(H, env, cookieVal(req, FLOW_COOKIE));
  const back = (q) => redirect((flow?.mode === "link" ? "/app?account=" : "/login?gerr=") + q, [done]);
  if (!flow || url.searchParams.get("state") !== flow.state) return back("expired");
  if (url.searchParams.get("error") || !url.searchParams.get("code")) return back("cancelled");
  let claims;
  try {
    // GOOGLE_TOKEN_URL only exists in local tests (tests/signup.mjs fakes Google); production always uses Google's.
    const r = await fetch(env.GOOGLE_TOKEN_URL || GOOGLE_TOKEN, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code: url.searchParams.get("code"), client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri(url), grant_type: "authorization_code", code_verifier: flow.verifier }) });
    const t = await r.json();
    if (!r.ok || !t.id_token) throw new Error("token");
    // The ID token came straight from Google over TLS, so its claims can be read without checking the signature
    // (Google's OpenID Connect docs); we still check who it's for, who made it, its age and our nonce.
    claims = JSON.parse(H.dec.decode(H.unb64u(t.id_token.split(".")[1])));
    if (!["accounts.google.com", "https://accounts.google.com"].includes(claims.iss) || claims.aud !== env.GOOGLE_CLIENT_ID
      || !(claims.exp * 1000 > Date.now()) || claims.nonce !== flow.nonce || !claims.sub) throw new Error("claims");
  } catch { return back("failed"); }
  const email = claims.email_verified ? normEmail(claims.email) : "";
  const g = { sub: String(claims.sub), email };
  const owner = await env.USERS.get("google:" + g.sub);

  if (flow.mode === "link") { // Settings > Account > Link Google account
    const s = await H.readSession(req, env, true);
    if (!s) return redirect("/login", [done]);
    if (owner && owner !== s.u) return back("google-taken");
    const rec = await H.getUser(env, s.u);
    if (rec.google && rec.google.sub !== g.sub) await env.USERS.delete("google:" + rec.google.sub);
    rec.google = g;
    if (!rec.email && email && !(await env.USERS.get("email:" + email))) { rec.email = email; await env.USERS.put("email:" + email, s.u); }
    await env.USERS.put("user:" + s.u, JSON.stringify(rec));
    await env.USERS.put("google:" + g.sub, s.u);
    return back("google-linked");
  }

  if (owner) { // a returning Google player
    const rec = await H.getUser(env, owner);
    if (rec) return redirect(flow.next, [done, await H.makeCookie(env, req, owner, rec)]);
    await env.USERS.delete("google:" + g.sub); // account was deleted; start again as new
  }
  // Same email as a password account: don't join them automatically (anyone can type any email at sign-up).
  if (email && (await env.USERS.get("email:" + email))) return back("email-used");
  const pending = { sub: g.sub, email, name: String(claims.given_name || claims.name || ""), next: flow.next, exp: Date.now() + 15 * 60e3 };
  return redirect("/login?google=new&next=" + encodeURIComponent(flow.next), [done, cookie(NEW_COOKIE, await seal(H, env, pending), "/", 900)]);
}

async function googleSignup(req, env, H) {
  const pend = await unseal(H, env, cookieVal(req, NEW_COOKIE));
  if (!pend) return H.json({ ok: false, error: "That took too long. Press Continue with Google again." }, 400);
  const b = await body(req);
  const u = H.normUser(b.username);
  if (b.adult !== true) return H.json({ ok: false, field: "adult", error: "You need to be 13 or over to join The Games Room." }, 400);
  const nameErr = await nameFree(H, env, u);
  if (nameErr) return H.json({ ok: false, field: "username", error: nameErr }, 400);
  if (await env.USERS.get("google:" + pend.sub)) return H.json({ ok: false, error: "This Google account already has a username. Press Continue with Google again." }, 400);
  if (!(await underLimit(env, req))) return H.json({ ok: false, error: "Too many new accounts from here. Try again in an hour." }, 429);
  const email = pend.email && !(await env.USERS.get("email:" + pend.email)) ? pend.email : "";
  const h = await createAccount(H, env, req, u, null, { email, google: { sub: pend.sub, email: pend.email }, name: pend.name });
  const headers = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  headers.append("set-cookie", h["set-cookie"]);
  headers.append("set-cookie", cookie(NEW_COOKIE, "", "/", 0));
  return new Response(JSON.stringify({ ok: true, user: u, next: safeNext(pend.next) }), { headers });
}

/* ---------- Settings > Account ---------- */
async function account(req, env, H, p) {
  const s = await H.readSession(req, env, true);
  if (!s) return H.json({ ok: false, error: "Please log in again." }, 401);
  const rec = await H.getUser(env, s.u);
  const view = (r) => ({ ok: true, user: s.u, email: r.email || "", google: r.google ? { email: r.google.email || "" } : null, hasPassword: !!r.hash });
  if (p === "/api/account") return H.json(view(rec));
  if (req.method !== "POST") return H.json({ ok: false }, 405);
  const b = await body(req);
  const checkPass = async () => !rec.hash || H.safeEq((await H.hashPassword(String(b.current ?? b.password ?? ""), rec.salt, rec.iter)).hash, rec.hash);

  if (p === "/api/account/password") {
    const np = String(b.password || "");
    if (rec.hash && !H.safeEq((await H.hashPassword(String(b.current || ""), rec.salt, rec.iter)).hash, rec.hash))
      return H.json({ ok: false, field: "current", error: "Your current password isn't right." }, 400);
    if (np.length < 8 || np.length > 200) return H.json({ ok: false, field: "password", error: "Passwords need at least 8 characters." }, 400);
    const saved = await H.putUser(env, s.u, np); // bumps v, so other devices are logged out
    const fresh = await H.getUser(env, saved.username);
    return H.json({ ...view(fresh) }, 200, { "set-cookie": await H.makeCookie(env, req, s.u, fresh) });
  }
  if (p === "/api/account/email") {
    const email = normEmail(b.email);
    if (!emailOk(email)) return H.json({ ok: false, field: "email", error: "Please enter your email address." }, 400);
    if (email !== rec.email) {
      const other = await env.USERS.get("email:" + email);
      if (other && other !== s.u) return H.json({ ok: false, field: "email", error: "That email is on another account." }, 400);
      if (rec.email) await env.USERS.delete("email:" + rec.email);
      rec.email = email;
      await env.USERS.put("email:" + email, s.u);
      await env.USERS.put("user:" + s.u, JSON.stringify(rec));
    }
    return H.json(view(rec));
  }
  if (p === "/api/account/unlink-google") {
    if (!rec.hash) return H.json({ ok: false, error: "Set a password first, or you'd have no way to log in." }, 400);
    if (rec.google) { await env.USERS.delete("google:" + rec.google.sub); delete rec.google; await env.USERS.put("user:" + s.u, JSON.stringify(rec)); }
    return H.json(view(rec));
  }
  if (p === "/api/account/delete") {
    if (H.normUser(b.confirm) !== s.u) return H.json({ ok: false, field: "confirm", error: "Type your username to confirm." }, 400);
    if (!(await checkPass())) return H.json({ ok: false, field: "password", error: "That password isn't right." }, 400);
    try { await endMembership(env, s.u); } // stops any payments first; no account goes while its card could still be charged
    catch { return H.json({ ok: false, error: "Couldn't stop your membership just now, so nothing was deleted. Try again in a minute." }, 502); }
    if (rec.email) await env.USERS.delete("email:" + rec.email);
    if (rec.google) await env.USERS.delete("google:" + rec.google.sub);
    for (const k of ["user:", "wallet:", "profile:", "intro:"]) await env.USERS.delete(k + s.u);
    await forgetPresence(env, s.u);
    return H.json({ ok: true, deleted: true }, 200, { "set-cookie": H.clearCookie });
  }
  return H.json({ ok: false, error: "Not found" }, 404);
}

/* ---------- TV / Windows app: sign in by scanning a QR code with a signed-in phone ---------- */
const tvStub = (env, code) => env.TVLINKS.get(env.TVLINKS.idFromName("tv:" + code));
async function tvlink(req, env, H, p) {
  if (!env.TVLINKS) return H.json({ ok: false, error: "Not available" }, 404);
  const b = await body(req);
  if (p === "/api/tvlink/start") {
    for (let i = 0; i < 8; i++) {
      let code = "";
      for (const x of crypto.getRandomValues(new Uint8Array(6))) code += TV_CHARS[x % TV_CHARS.length];
      const secret = H.b64u(crypto.getRandomValues(new Uint8Array(18)));
      if (await tvStub(env, code).create(secret)) return H.json({ ok: true, code, secret, ttl: 600 });
    }
    return H.json({ ok: false, error: "Try again" }, 503);
  }
  const code = String(b.code || "").toUpperCase().replace(/[^A-Z]/g, "");
  if (code.length !== 6) return H.json({ ok: false, error: "That code isn't right. Check the TV." }, 400);
  if (p === "/api/tvlink/approve") {
    const s = await H.readSession(req, env, true);
    if (!s) return H.json({ ok: false, error: "Please log in again." }, 401);
    const r = await tvStub(env, code).approve(s.u);
    return H.json(r.ok ? { ok: true } : { ok: false, error: "That code has run out or isn't right. Check the TV for a new one." }, r.ok ? 200 : 400);
  }
  if (p === "/api/tvlink/poll") {
    const r = await tvStub(env, code).poll(String(b.secret || ""));
    if (r.status !== "approved") return H.json({ ok: true, status: r.status });
    const rec = await H.getUser(env, r.user);
    if (!rec) return H.json({ ok: true, status: "expired" });
    return H.json({ ok: true, status: "approved", user: r.user }, 200, { "set-cookie": await H.makeCookie(env, req, r.user, rec, H.TV_SESSION_DAYS) });
  }
  return null;
}

/** Returns a Response for the routes above, or null. */
export async function accountRoutes(req, env0, url, H) {
  const env = Object.create(env0); // env with the public defaults filled in
  for (const k in PUBLIC) if (!env0[k] && !env0.GOOGLE_TOKEN_URL) env[k] = PUBLIC[k];
  const p = url.pathname;
  if (p === "/api/auth/config") return H.json({ ok: true, signup: true, google: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET), turnstile: env.TURNSTILE_SITE_KEY || null, tvlink: !!env.TVLINKS });
  if (p === "/api/signup/check") {
    const u = H.normUser(url.searchParams.get("username"));
    const err = await nameFree(H, env, u);
    return H.json(err ? { ok: false, error: err } : { ok: true });
  }
  if (p === "/api/signup" && req.method === "POST") return signup(req, env, H);
  if (p === "/api/signup/google" && req.method === "POST") return googleSignup(req, env, H);
  if (p === "/api/auth/google") return googleStart(req, env, H, url);
  if (p === "/api/auth/google/callback") return googleCallback(req, env, H, url);
  if (p === "/api/account" || p.startsWith("/api/account/")) return account(req, env, H, p);
  if (p.startsWith("/api/tvlink/") && req.method === "POST") return tvlink(req, env, H, p);
  return null;
}
