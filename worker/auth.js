// Login for The Games Room, modelled on The Collection's: PBKDF2-hashed passwords in KV, an HMAC-signed session cookie.
//  - Users live in the USERS KV namespace as "user:<name>" -> { salt, hash, iter, v, role, updated }. Never plaintext.
//  - The session signing key is made on first use and kept in KV ("cfg:session-secret"), so no Worker secret is needed.
//  - Only the app pages need a login. Phones joining a room (play.html), the room/score APIs and static files stay open.
//  - Admin: POST/GET/DELETE /api/admin/users with "Authorization: Bearer <setup token>"; the token's SHA-256 is SETUP_TOKEN_HASH.

import { apiFeedback, listFeedback } from "./feedback.js";
import { apiWallet, adminWallet } from "./wallet.js";
import { accountRoutes } from "./accounts.js";
import { membershipRoutes, adminMembership } from "./membership.js";
import { trophyRoutes } from "./trophies.js";
import { presenceRoutes, forgetPresence, isOwner } from "./presence.js";
import { rudeName } from "./names.js";

const PBKDF2_ITER = 100000;
const COOKIE = "gr_s";
const SESSION_DAYS = 30;
const TV_SESSION_DAYS = 365; // the TV app adds "TheGamesRoomTV" to its user agent
const enc = new TextEncoder();
const dec = new TextDecoder();

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const safeEq = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0;
};
const json = (obj, status = 200, headers = {}) => new Response(JSON.stringify(obj), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
});
export const normUser = (u) => String(u || "").trim().toLowerCase();
const isTv = (req) => /TheGamesRoomTV|TheGamesRoomPhone|TheCollectionTV|Android TV|SmartTV|webOS|BRAVIA/i.test(req.headers.get("user-agent") || "");

export async function hashPassword(password, saltB64, iter = PBKDF2_ITER) {
  const salt = saltB64 ? unb64u(saltB64) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, key, 256);
  return { salt: b64u(salt), hash: b64u(bits), iter };
}

const getUser = async (env, u) => { const v = await env.USERS.get("user:" + normUser(u)); return v ? JSON.parse(v) : null; };
async function putUser(env, username, password, role) {
  const u = normUser(username);
  if (!/^[a-z0-9._-]{2,32}$/.test(u)) throw new Error("Username must be 2-32 letters, numbers, dots, dashes or underscores");
  if (typeof password !== "string" || password.length < 8) throw new Error("Password must be at least 8 characters");
  const prev = await getUser(env, u);
  // Keep everything else on the record (email, Google link, sign-up details) when a password is set or changed.
  const rec = { ...(prev || {}), ...(await hashPassword(password)), role: role || prev?.role || "player", v: (prev?.v || 0) + 1, updated: new Date().toISOString() };
  await env.USERS.put("user:" + u, JSON.stringify(rec));
  return { username: u, role: rec.role };
}

let KEY = null;
async function hmacKey(env) {
  if (KEY) return KEY;
  let secret = await env.USERS.get("cfg:session-secret");
  if (!secret) { secret = b64u(crypto.getRandomValues(new Uint8Array(32))); await env.USERS.put("cfg:session-secret", secret); }
  KEY = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
  return KEY;
}
async function makeCookie(env, req, user, rec, forceDays) {
  const days = forceDays || (isTv(req) ? TV_SESSION_DAYS : SESSION_DAYS);
  const payload = b64u(enc.encode(JSON.stringify({ u: user, v: rec.v, exp: Date.now() + days * 864e5 })));
  const sig = b64u(await crypto.subtle.sign("HMAC", await hmacKey(env), enc.encode(payload)));
  // Max-Age only (no Expires): a TV with a wrong clock would read a bad Expires as already past.
  return `${COOKIE}=${payload}.${sig}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${days * 86400}`;
}
const clearCookie = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;

async function readSession(req, env, deep) {
  const m = (req.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + COOKIE + "=([^;]+)"));
  if (!m) return null;
  const [payload, sig] = m[1].split(".");
  if (!payload || !sig) return null;
  try {
    if (!(await crypto.subtle.verify("HMAC", await hmacKey(env), unb64u(sig), enc.encode(payload)))) return null;
    const s = JSON.parse(dec.decode(unb64u(payload)));
    if (!s.exp || s.exp < Date.now()) return null;
    if (deep) { // the user still exists and hasn't had their password changed since
      const rec = await getUser(env, s.u);
      if (!rec || rec.v !== s.v) return null;
    }
    return s;
  } catch { return null; }
}

async function apiLogin(req, env) {
  let body = {};
  try { body = await req.json(); } catch { /* empty */ }
  let u = normUser(body.username);
  const p = String(body.password || "");
  // Self sign-up accounts can log in with their email address too (KV "email:<address>" -> username).
  if (u.includes("@")) u = (await env.USERS.get("email:" + u)) || "";
  const rec = u ? await getUser(env, u) : null;
  // Hash even for unknown users so timing doesn't reveal which names exist.
  const check = await hashPassword(p, rec ? rec.salt : b64u(new Uint8Array(16)), rec ? rec.iter : PBKDF2_ITER);
  if (!rec || !rec.hash || !safeEq(check.hash, rec.hash)) { // Google-only accounts have no password
    await new Promise((r) => setTimeout(r, 400));
    return json({ ok: false, error: "That username or password isn’t right." }, 401);
  }
  return json({ ok: true, user: u }, 200, { "set-cookie": await makeCookie(env, req, u, rec) });
}

async function isAdmin(req, env) {
  const t = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  return !!(env.SETUP_TOKEN_HASH && t && safeEq(hex(await crypto.subtle.digest("SHA-256", enc.encode(t))), env.SETUP_TOKEN_HASH));
}

async function adminUsers(req, env, url) {
  if (!(await isAdmin(req, env))) return json({ ok: false, error: "Unauthorised" }, 401);
  try {
    if (req.method === "GET") {
      const users = [];
      let cursor;
      do {
        const l = await env.USERS.list({ prefix: "user:", cursor });
        for (const k of l.keys) users.push(k.name.slice(5));
        cursor = l.list_complete ? null : l.cursor;
      } while (cursor);
      return json({ ok: true, users });
    }
    if (req.method === "POST") { // { username, password, role } or { usernames: [...], password }
      const body = await req.json();
      const names = Array.isArray(body.usernames) ? body.usernames : [body.username];
      const saved = [];
      for (const n of names) saved.push(await putUser(env, n, body.password, body.role === "admin" ? "admin" : undefined));
      return json({ ok: true, saved });
    }
    if (req.method === "DELETE") {
      const u = normUser(url.searchParams.get("username"));
      await env.USERS.delete("user:" + u);
      await forgetPresence(env, u);
      return json({ ok: true, deleted: u });
    }
  } catch (e) { return json({ ok: false, error: String(e.message || e) }, 400); }
  return json({ ok: false, error: "Method not allowed" }, 405);
}

/* Chromecast (Kevin 2026-12-07): a logged-in phone or computer asks for a short-lived cast token and sends it to the
   TV's receiver page (site/cast.html) over the Cast channel; the receiver trades it for its own (TV-length) session.
   The token is HMAC-signed with the session key, carries the user's password version and lasts 5 minutes. */
const CAST_TTL = 5 * 60 * 1000;
async function castToken(req, env) {
  const s = await readSession(req, env, true);
  if (!s) return json({ ok: false, error: "Log in first" }, 401);
  const payload = b64u(enc.encode(JSON.stringify({ cast: 1, u: s.u, v: s.v, exp: Date.now() + CAST_TTL })));
  const sig = b64u(await crypto.subtle.sign("HMAC", await hmacKey(env), enc.encode(payload)));
  return json({ ok: true, token: `${payload}.${sig}` });
}
async function castLogin(req, env) {
  let body = {};
  try { body = await req.json(); } catch { /* empty */ }
  const [payload, sig] = String(body.token || "").split(".");
  try {
    if (!payload || !sig || !(await crypto.subtle.verify("HMAC", await hmacKey(env), unb64u(sig), enc.encode(payload)))) throw 0;
    const t = JSON.parse(dec.decode(unb64u(payload)));
    if (t.cast !== 1 || !t.exp || t.exp < Date.now()) throw 0;
    const rec = await getUser(env, t.u);
    if (!rec || rec.v !== t.v) throw 0;
    // The TV gets the long TV session, whatever its user agent says (Chromecast's is a plain Chrome/CrKey one).
    const days = TV_SESSION_DAYS;
    const sp = b64u(enc.encode(JSON.stringify({ u: t.u, v: rec.v, exp: Date.now() + days * 864e5 })));
    const ss = b64u(await crypto.subtle.sign("HMAC", await hmacKey(env), enc.encode(sp)));
    return json({ ok: true, user: t.u }, 200, { "set-cookie": `${COOKIE}=${sp}.${ss}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${days * 86400}` });
  } catch { return json({ ok: false, error: "Cast link expired. Cast again from your phone." }, 401); }
}

// Pages and paths anyone can open without logging in.
/* Profile (Kevin 2026-12-07): each user's display name, character and favourite chip colour, kept in KV as
   "profile:<user>" -> { name, icon, color, updated }. GET returns it (name defaults to the username); PUT saves it. */
const titleCase = (u) => u.charAt(0).toUpperCase() + u.slice(1);
async function apiProfile(req, env) {
  const s = await readSession(req, env, true);
  if (!s) return json({ ok: false }, 401);
  const key = "profile:" + s.u;
  const saved = JSON.parse((await env.USERS.get(key)) || "null") || {};
  if (req.method === "GET") return json({ ok: true, user: s.u, name: saved.name || titleCase(s.u), icon: saved.icon || "", color: saved.color || "", saved: !!saved.updated, ...(isOwner(s.u) ? { owner: true } : {}) });
  if (req.method !== "PUT" && req.method !== "POST") return json({ ok: false }, 405);
  let body = {};
  try { body = await req.json(); } catch { /* empty */ }
  const name = String(body.name ?? saved.name ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 16);
  const icon = String(body.icon ?? saved.icon ?? "");
  const color = String(body.color ?? saved.color ?? "");
  if (!name) return json({ ok: false, error: "Please enter a name." }, 400);
  if (rudeName(name)) return json({ ok: false, error: "Please pick a different name." }, 400);
  if (icon && !/^[a-z0-9-]{1,32}$/.test(icon)) return json({ ok: false, error: "Unknown character." }, 400);
  if (color && !/^--p[1-8]$/.test(color)) return json({ ok: false, error: "Unknown colour." }, 400);
  const rec = { name, icon, color, updated: Date.now() };
  await env.USERS.put(key, JSON.stringify(rec));
  return json({ ok: true, user: s.u, ...rec, saved: true });
}

/** Who is at this screen, as other homes will see them: { name, icon, color }. The name comes from the saved profile and never from the page. Null without a login. */
export async function whoPlays(req, env) {
  const q = new URL(req.url).searchParams;
  if (!env.USERS || env.LOGIN === "off") { // the game tests: no logins, so the page says who it is
    const name = String(q.get("name") || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 16);
    return { name: name && !rudeName(name) ? name : "Player", icon: q.get("icon") || "", color: q.get("color") || "" };
  }
  const s = await readSession(req, env, true);
  if (!s) return null;
  const saved = JSON.parse((await env.USERS.get("profile:" + s.u)) || "null") || {}, name = saved.name || titleCase(s.u).slice(0, 16);
  return { name: rudeName(name) ? "Player" : name, icon: saved.icon || q.get("icon") || "", color: saved.color || q.get("color") || "" };
}

const OPEN_PAGES = new Set([
  "/", "/index.html",
  "/login", "/login.html", "/play", "/play.html", "/cast", "/cast.html", "/cashier", "/cashier.html",
  "/pricing", "/pricing.html", "/privacy", "/privacy.html", "/terms", "/terms.html",
  "/support", "/support.html", "/delete-account", "/delete-account.html",
  "/community-guidelines", "/community-guidelines.html", "/responsible-play", "/responsible-play.html",
  "/cookies", "/cookies.html",
]);
const PUBLIC_PREFIXES = ["/games/", "/marketing/", "/css/marketing.css", "/js/marketing/"];

// Everything worker/accounts.js needs from here (sign-up, Google sign-in, account settings, TV sign-in with a phone).
const H = { json, normUser, getUser, putUser, hashPassword, b64u, unb64u, safeEq, hmacKey, makeCookie, readSession, clearCookie, enc, dec, titleCase, TV_SESSION_DAYS, PBKDF2_ITER };
const needsLogin = (p, req) => {
  if (OPEN_PAGES.has(p) || OPEN_PAGES.has(p.replace(/\.html$/, ""))) return false;
  if (PUBLIC_PREFIXES.some((pre) => p === pre || p.startsWith(pre))) return false;
  if (p === "/app" || p === "/app.html" || p.endsWith(".html")) return true;
  return !/\.[a-z0-9]+$/i.test(p) && (req.headers.get("accept") || "").includes("text/html"); // other page-like paths
};

// Returns a Response when the request is a login route or is blocked; null to carry on as normal.
export async function authGate(req, env) {
  if (!env.USERS || env.LOGIN === "off") { // no logins: profiles stay on each device (lib/profile.js)
    if (["/api/profile", "/api/wallet", "/api/cashier", "/api/intro", "/api/auth/config", "/api/account", "/api/whoson", "/api/trophies"].includes(new URL(req.url).pathname)) return json({ ok: false, nologin: true });
    if (new URL(req.url).pathname === "/api/feedback") return apiFeedback(req, env, null);
    return null;
  } // no user store, or `npm run dev:nologin` for the game tests
  const url = new URL(req.url);
  const p = url.pathname;
  if (p === "/api/login" && req.method === "POST") return apiLogin(req, env);
  if (p === "/api/logout") return json({ ok: true }, 200, { "set-cookie": clearCookie });
  if (p === "/api/admin/users") return adminUsers(req, env, url);
  const acct = await accountRoutes(req, env, url, H); // sign-up, Google, account settings, TV link (worker/accounts.js)
  if (acct) return acct;
  const mem = await membershipRoutes(req, env, url, H); // free hour, membership, the Cashier (worker/membership.js)
  if (mem) return mem;
  const vault = await trophyRoutes(req, env, url, H); // the trophies this login has won (worker/trophies.js)
  if (vault) return vault;
  const here = await presenceRoutes(req, env, url, H); // who is on now, for the owner only (worker/presence.js)
  if (here) return here;
  if (p === "/api/admin/membership") return (await isAdmin(req, env)) ? adminMembership(req, env, H, url) : json({ ok: false, error: "Unauthorised" }, 401);
  if (p === "/api/cast/token" && req.method === "POST") return castToken(req, env);
  if (p === "/api/cast/login" && req.method === "POST") return castLogin(req, env);
  if (p === "/api/profile") return apiProfile(req, env);
  if (p === "/api/wallet") { // arcade coins + poker chips (worker/wallet.js)
    const s = await readSession(req, env, true);
    return s ? apiWallet(req, env, s.u) : json({ ok: false }, 401);
  }
  if (p === "/api/feedback") { // Feedback button (worker/feedback.js): signed-in users only, emailed to Kevin
    const s = await readSession(req, env, true);
    return s ? apiFeedback(req, env, s.u) : json({ ok: false, error: "Please log in again." }, 401);
  }
  if (p === "/api/admin/wallet") return (await isAdmin(req, env)) ? adminWallet(req, env) : json({ ok: false, error: "Unauthorised" }, 401);
  if (p === "/api/admin/feedback") return (await isAdmin(req, env)) ? json({ ok: true, feedback: await listFeedback(env) }) : json({ ok: false, error: "Unauthorised" }, 401);
  if (p === "/api/intro") { // first-login Banker intro (site/js/lib/intro.js): GET {seen}, POST marks it seen
    const s = await readSession(req, env, true);
    if (!s) return json({ ok: false }, 401);
    if (req.method === "POST") { await env.USERS.put("intro:" + s.u, String(Date.now())); return json({ ok: true, seen: true }); }
    return json({ ok: true, seen: !!(await env.USERS.get("intro:" + s.u)) });
  }
  if (p === "/api/me") { const s = await readSession(req, env, true); return s ? json({ ok: true, user: s.u }) : json({ ok: false }, 401); }
  if (p === "/login" || p === "/login.html") {
    if (await readSession(req, env, false)) return Response.redirect(url.origin + "/app", 302);
    return null;
  }
  if (!needsLogin(p, req)) return null;
  if (await readSession(req, env, true)) return null;
  const dest = p + url.search;
  const next = dest === "/app" || dest === "/app.html" ? "" : "?next=" + encodeURIComponent(dest === "/" ? "/app" : dest);
  return new Response(null, { status: 302, headers: { location: url.origin + "/login" + next, "cache-control": "no-store" } });
}
