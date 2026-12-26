// Who's on (Kevin 2026-12-26: "is anyone else logged into the game presently?"): who is online, what they are playing and
// when each login was last on. Only the owner's login can read it; the check is here on the server, not just in the page.
//
//   POST /api/here   { sid, game, phone, idle }  every signed-in page says "still here" once a minute (site/js/lib/here.js)
//   POST /api/here   { sid, bye: true }          the page was closed
//   GET  /api/whoson [?all=1]                    owner only -> { now, screens, seen, users? }   (users = every login)
//
// One Presence Durable Object for the whole app. Kept per login: the time it was last on. Kept per open page, until it goes
// quiet: the game on it. No history, no addresses, no devices. Guests who join from a phone without a login aren't known here.
import { DurableObject } from "cloudflare:workers";

const OWNERS = new Set(["kevin"]);
export const isOwner = (user) => OWNERS.has(user);
const ONLINE = 150e3; // two missed beats and a bit
const MAX_SCREENS = 10; // per login

export class Presence extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec("CREATE TABLE IF NOT EXISTS seen (user TEXT PRIMARY KEY, at INTEGER NOT NULL) WITHOUT ROWID");
    this.sql.exec(`CREATE TABLE IF NOT EXISTS screens (user TEXT NOT NULL, sid TEXT NOT NULL, at INTEGER NOT NULL, game TEXT NOT NULL,
      phone INTEGER NOT NULL, idle INTEGER NOT NULL, PRIMARY KEY (user, sid)) WITHOUT ROWID`);
  }
  beat(user, { sid, game, phone, idle }) {
    const now = Date.now();
    this.sql.exec("INSERT OR REPLACE INTO screens (user, sid, at, game, phone, idle) VALUES (?, ?, ?, ?, ?, ?)", user, sid, now, game, phone ? 1 : 0, idle ? 1 : 0);
    // A page left open with nobody touching it doesn't count as being on.
    if (!idle) this.sql.exec("INSERT OR REPLACE INTO seen (user, at) VALUES (?, ?)", user, now);
    this.sql.exec("DELETE FROM screens WHERE user = ? AND sid NOT IN (SELECT sid FROM screens WHERE user = ? ORDER BY at DESC LIMIT ?)", user, user, MAX_SCREENS);
  }
  bye(user, sid) { this.sql.exec("DELETE FROM screens WHERE user = ? AND sid = ?", user, sid); }
  list() {
    const now = Date.now();
    this.sql.exec("DELETE FROM screens WHERE at < ?", now - ONLINE);
    return {
      now,
      screens: this.sql.exec("SELECT user, at, game, phone, idle FROM screens ORDER BY user, at DESC").toArray(),
      seen: this.sql.exec("SELECT user, at FROM seen ORDER BY at DESC").toArray(),
    };
  }
  forget(user) {
    this.sql.exec("DELETE FROM screens WHERE user = ?", user);
    this.sql.exec("DELETE FROM seen WHERE user = ?", user);
  }
}

const stub = (env) => env.PRESENCE.get(env.PRESENCE.idFromName("all"));

/** Returns a Response for the routes above, or null. */
export async function presenceRoutes(req, env, url, H) {
  const p = url.pathname;
  if (p !== "/api/here" && p !== "/api/whoson") return null;
  const user = (await H.readSession(req, env, true))?.u;
  if (!user) return H.json({ ok: false }, 401);
  if (!env.PRESENCE) return H.json({ ok: false }, 503);

  if (p === "/api/whoson") {
    if (!isOwner(user)) return H.json({ ok: false, error: "Not found" }, 404);
    if (req.method !== "GET") return H.json({ ok: false }, 405);
    const out = { ok: true, me: user, ...(await stub(env).list()) };
    if (url.searchParams.has("all")) {
      out.users = [];
      let cursor;
      do {
        const l = await env.USERS.list({ prefix: "user:", cursor });
        for (const k of l.keys) out.users.push(k.name.slice(5));
        cursor = l.list_complete ? null : l.cursor;
      } while (cursor);
    }
    return H.json(out);
  }

  if (req.method !== "POST") return H.json({ ok: false }, 405);
  let b = {};
  try { b = (await req.json()) || {}; } catch { /* empty */ }
  const sid = String(b.sid || "");
  if (!/^[a-z0-9]{6,24}$/.test(sid)) return H.json({ ok: false }, 400);
  if (b.bye) await stub(env).bye(user, sid);
  else await stub(env).beat(user, { sid, game: /^[a-z0-9-]{1,32}$/.test(b.game) ? b.game : "", phone: b.phone === true, idle: b.idle === true });
  return H.json({ ok: true });
}

/** An account was deleted: forget when it was on. */
export async function forgetPresence(env, user) { if (env.PRESENCE) await stub(env).forget(user); }
