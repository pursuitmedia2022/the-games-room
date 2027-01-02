// The Games Room server.
//  - Serves the static site from ./site (ASSETS).
//  - /api/scores/:game      GET top scores, POST { name, score, players } to add one.   (Leaderboard Durable Object, one per game)
//  - /api/rooms             POST creates a room and returns its 4-letter code.
//  - /api/online/:game/ws   WebSocket. Press Play: a table with people in other homes (worker/online.js)
//  - /api/rooms/:code/ws    WebSocket. ?role=host for the TV, ?role=player&name=..&pid=.. for phones. (Room Durable Object)
import { DurableObject } from "cloudflare:workers";
import { authGate, whoPlays } from "./auth.js";
import { ONLINE_GAMES } from "./online.js";
import { rudeName } from "./names.js";
import { TV_PICS } from "./tvpics.js"; // pictures with a smaller copy for TVs (tools/tv/shrink.py)
const LIGHT_LOGOS = new Set(["hubs/board-games", "hubs/drinking-games", "games/last-card", "games/phony", "games/spectrum"].map((n) => `/brand/${n}.svg`));
export { Member } from "./membership.js"; // Durable Object: one per login (free hour + membership)
export { Presence } from "./presence.js"; // Durable Object: who is on now and when each login was last on
export { Online } from "./online.js"; // Durable Object: one per game, finds people to play with and keeps their screens in step

const GAMES = new Set(["final-reel", "one-take", "double-bill", "mischief",
  "sound-check", "timeline", "odd-one-out", "last-million", "uphill-battle", "sum-of-the-gods",
  "five-dice", "chess", "broadside", "wordsmith", "capitalism", "outrank", "inside-job", "phony", "doodle-duel", "spectrum", "last-card", "mines-bigger", "chickens", "take-me-to-your-letter", "rich-pickings", "greedy-guts", "behind-the-wisteria"]);
// No vowels or look-alikes, so codes are easy to read across a room and never spell words.
const CODE_CHARS = "BCDFGHJKLMNPQRSTVWXZ";
const MAX_PLAYERS = 8;
const BOARD_SIZE = 20;

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});

export function cleanName(raw) {
  return String(raw || "").normalize("NFC").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 16);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;

    // The bare domain sends everyone to www (one address, one login cookie).
    if (url.hostname === "thegamesroom.online") {
      url.hostname = "www.thegamesroom.online";
      return Response.redirect(url.toString(), 301);
    }
    // Old address: send web browsers (e.g. The Collection's Games button, ?from=collection kept) to the
    // new domain. The API and the older TV/Windows apps (their own user agents) keep using it as before.
    if (url.hostname === "the-games-room.thecollection.workers.dev" && req.method === "GET" && !p.startsWith("/api/")
        && !/TheGamesRoom(TV|Desktop)/.test(req.headers.get("user-agent") || "")) {
      url.hostname = "www.thegamesroom.online";
      return Response.redirect(url.toString(), 302);
    }

    if (p === "/api/health") return json({ ok: true });
    if (p === "/api/version") return json({ ok: true, id: env.VERSION?.id || "" }); // changes with every update (site/js/lib/newest.js)
    if (p === "/api/trace") { // how far a game got on a TV that then gave up (site/js/lib/trace.js): no names, the last 200 lines
      const stub = env.BOARDS.get(env.BOARDS.idFromName("tv-trace"));
      if (req.method !== "POST") return json(await stub.traces());
      const b = await req.json().catch(() => null); if (!b || typeof b !== "object" || !/TheGamesRoomTV|Web0S|SMART-TV|BRAVIA|Android/i.test(req.headers.get("user-agent") || "")) return json({ ok: false }, 400);
      const cut = (v, n) => String(v ?? "").slice(0, n), num = (v) => (Number.isFinite(+v) ? Math.round(+v) : 0);
      await stub.trace(JSON.stringify({ what: cut(b.what, 10), game: cut(b.game, 30), step: cut(b.step, 320), text: cut(b.text, 400), s: num(b.s), mb: num(b.mb), ram: num(b.ram), ua: cut(req.headers.get("user-agent"), 220) }));
      return json({ ok: true });
    }

    // Installed TV and phone apps still open "/", which is now the public marketing page.
    // Send those apps on to the game hub so existing installs keep working.
    if ((p === "/" || p === "/index.html") && /TheGamesRoom(TV|Phone|Desktop)|TheCollectionTV/i.test(req.headers.get("user-agent") || "")) {
      url.pathname = "/app";
      return Response.redirect(url.toString(), 302);
    }

    const gate = await authGate(req, env); // login screen + login check on the app pages (worker/auth.js)
    if (gate) return gate;

    if (p.startsWith("/games/") && !p.endsWith(".html") && !/\.[a-z0-9]+$/i.test(p)) {
      const file = p.replace(/\/$/, "") + ".html";
      const hit = await env.ASSETS.fetch(new Request(new URL(file, url), req));
      if (hit.ok) return hit;
    }

    let m = p.match(/^\/api\/scores\/([a-z-]+)$/);
    if (m) {
      if (!GAMES.has(m[1])) return json({ ok: false, error: "Unknown game" }, 404);
      const stub = env.BOARDS.get(env.BOARDS.idFromName(m[1] === "mines-bigger" ? "mines-bigger-metres" : m[1])); // counts metres since the stones got real weight: a new board, the old ones are kept
      if (req.method === "GET" && url.searchParams.has("vault")) return json(await stub.standing(cleanName(url.searchParams.get("me"))));
      if (req.method === "GET") return json(await stub.top(BOARD_SIZE));
      if (req.method === "POST") {
        let body;
        try { body = await req.json(); } catch { return json({ ok: false, error: "Bad JSON" }, 400); }
        const name = cleanName(body.name);
        const score = Number(body.score);
        if (!name) return json({ ok: false, error: "Name needed" }, 400);
        if (rudeName(name)) return json({ ok: false, error: "Please pick a different name." }, 400);
        if (!Number.isInteger(score) || score < 0 || score > (m[1] === "last-million" ? 400_000_000 : m[1] === "chickens" ? 1_000_000 : 100_000)) return json({ ok: false, error: "Bad score" }, 400);
        const mode = body.mode === "party" ? "party" : "solo";
        return json(await stub.add(name, score, mode, BOARD_SIZE));
      }
      return json({ ok: false, error: "Method not allowed" }, 405);
    }

    if (p === "/api/rooms" && req.method === "POST") {
      for (let i = 0; i < 12; i++) {
        let code = "";
        const r = crypto.getRandomValues(new Uint8Array(4));
        for (const b of r) code += CODE_CHARS[b % CODE_CHARS.length];
        const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
        if (await stub.claim()) return json({ ok: true, code });
      }
      return json({ ok: false, error: "No free room codes, try again" }, 503);
    }

    m = p.match(/^\/api\/rooms\/([A-Za-z]{4})(\/ws)?$/);
    if (m) {
      const code = m[1].toUpperCase();
      const stub = env.ROOMS.get(env.ROOMS.idFromName(code));
      if (m[2]) {
        if (req.headers.get("Upgrade") !== "websocket") return json({ ok: false, error: "Expected a WebSocket" }, 426);
        return stub.fetch(req);
      }
      return json(await stub.info());
    }

    m = p.match(/^\/api\/online\/([a-z-]+)\/ws$/);
    if (m && ONLINE_GAMES.has(m[1])) {
      if (req.headers.get("Upgrade") !== "websocket") return json({ ok: false, error: "Expected a WebSocket" }, 426);
      const who = await whoPlays(req, env);
      if (!who) return json({ ok: false, error: "Please log in again." }, 401);
      const headers = new Headers(req.headers);
      headers.set("x-player", encodeURIComponent(JSON.stringify(who)));
      return env.ONLINE.get(env.ONLINE.idFromName(m[1])).fetch(new Request(req, { headers }));
    }

    if (p.startsWith("/api/")) return json({ ok: false, error: "Not found" }, 404);
    // A TV has little memory, so its biggest pictures are swapped for smaller copies (Kevin 2026-12-26: the TV kept crashing).
    // index.html sets the grtv cookie in TV mode; the user agents cover the first visit.
    // Everyone gets the light copies of the moving SVG logos: they look the same, and a shadow worked out again 60 times a second kept computers hot (2026-12-28).
    if (TV_PICS.has(p) && (LIGHT_LOGOS.has(p) || /TheGamesRoomTV|TheCollectionTV|Web0S|webOS/i.test(req.headers.get("user-agent") || "") || /(^|;\s*)grtv=1/.test(req.headers.get("cookie") || ""))) {
      const small = await env.ASSETS.fetch(new Request(new URL("/_tv" + p, url), req));
      if (small.ok || small.status === 304) return small;
    }
    return env.ASSETS.fetch(req);
  },
};

/* ---------------- Leaderboard: one per game ---------------- */
export class Leaderboard extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, score INTEGER NOT NULL, mode TEXT NOT NULL, at INTEGER NOT NULL)`);
    this.sql.exec("CREATE INDEX IF NOT EXISTS scores_rank ON scores (score DESC, at ASC)");
  }
  async trace(line) {
    this.sql.exec("CREATE TABLE IF NOT EXISTS traces (id INTEGER PRIMARY KEY AUTOINCREMENT, line TEXT NOT NULL, at INTEGER NOT NULL)");
    this.sql.exec("INSERT INTO traces (line, at) VALUES (?, ?)", line, Date.now());
    this.sql.exec("DELETE FROM traces WHERE id <= (SELECT MAX(id) FROM traces) - 200");
  }
  async traces() {
    this.sql.exec("CREATE TABLE IF NOT EXISTS traces (id INTEGER PRIMARY KEY AUTOINCREMENT, line TEXT NOT NULL, at INTEGER NOT NULL)");
    return { ok: true, lines: this.sql.exec("SELECT line, at FROM traces ORDER BY id DESC").toArray().map((r) => ({ at: r.at, ...JSON.parse(r.line) })) };
  }
  async top(n) {
    const rows = this.sql.exec("SELECT name, score, mode, at FROM scores ORDER BY score DESC, at ASC LIMIT ?", n).toArray();
    return { ok: true, scores: rows };
  }
  /** Everybody's place on the board, one each by their best score. */
  places() {
    return this.sql.exec("SELECT name, MAX(score) AS score, MIN(at) AS at FROM scores GROUP BY LOWER(name) ORDER BY score DESC, at ASC").toArray().map((r, i) => ({ name: r.name, score: r.score, rank: i + 1 }));
  }
  /** The places as they were when the month started (the first time anybody looks or scores in it), so the vault can show who went up and down. */
  month() {
    const ym = new Date().toISOString().slice(0, 7);
    this.sql.exec("CREATE TABLE IF NOT EXISTS months (ym TEXT NOT NULL, name TEXT NOT NULL, rank INTEGER NOT NULL)");
    if (!this.sql.exec("SELECT 1 FROM months WHERE ym = ? LIMIT 1", ym).toArray().length) {
      const now = this.places(); if (!now.length) return new Map();
      this.sql.exec("DELETE FROM months"); for (const r of now) this.sql.exec("INSERT INTO months (ym, name, rank) VALUES (?, ?, ?)", ym, r.name.toLowerCase(), r.rank);
    }
    return new Map(this.sql.exec("SELECT name, rank FROM months WHERE ym = ?", ym).toArray().map((r) => [r.name, r.rank]));
  }
  /** For the vault: the ten best people, and one person's own place and scores. move: places gained since the month started, null for somebody new. */
  async standing(me) {
    const was = this.month(), key = me.toLowerCase(), all = this.places().map((r) => ({ ...r, move: was.has(r.name.toLowerCase()) ? was.get(r.name.toLowerCase()) - r.rank : null })), mine = (key && all.find((r) => r.name.toLowerCase() === key)) || null;
    return { ok: true, top: all.slice(0, 10), players: all.length, me: mine, next: (mine ? all[mine.rank - 2] : all[Math.min(9, all.length - 1)])?.score ?? null, below: mine ? all[mine.rank]?.score ?? null : null,
      scores: key ? this.sql.exec("SELECT score, at FROM scores WHERE LOWER(name) = ? ORDER BY score DESC, at ASC LIMIT 10", key).toArray().map((r) => [r.score, r.at]) : [] };
  }
  async add(name, score, mode, n) {
    this.month();
    const at = Date.now();
    this.sql.exec("INSERT INTO scores (name, score, mode, at) VALUES (?, ?, ?, ?)", name, score, mode, at);
    // Rank among all scores (1 = top). Equal scores: the earlier one ranks higher.
    const rank = this.sql.exec("SELECT COUNT(*) AS c FROM scores WHERE score > ? OR (score = ? AND at < ?)", score, score, at).one().c + 1;
    // Keep the table small: only the top 500 matter.
    this.sql.exec("DELETE FROM scores WHERE id NOT IN (SELECT id FROM scores ORDER BY score DESC, at ASC LIMIT 500)");
    return { ok: true, rank, ...(await this.top(n)) };
  }
}

/* ---------------- Room: one TV (host) and up to 8 phones ---------------- */
// Messages (JSON):
//   host -> room:   { t: "to", pid: "<id>" | "*", msg, keep? }   keep: remember it so a phone that reconnects gets it again
//                   { t: "kick", pid }
//   room -> host:   { t: "roster", players: [{ pid, name, icon, slot, online }] }   whenever anyone joins, leaves or reconnects
//                   { t: "from", pid, msg }
//   phone -> room:  any JSON object; forwarded to the host as { t: "from", pid, msg }
//   room -> phone:  { t: "welcome", pid, name, code } then whatever the host sends; { t: "host-gone" }, { t: "full" }
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
  }

  async claim() {
    // A code is free if nobody has used it in the last 12 hours.
    const last = (await this.ctx.storage.get("touched")) || 0;
    if (Date.now() - last < 12 * 3600_000) return false;
    await this.ctx.storage.deleteAll();
    await this.ctx.storage.put("touched", Date.now());
    return true;
  }

  async info() {
    const touched = (await this.ctx.storage.get("touched")) || 0;
    const host = this.ctx.getWebSockets("host").length > 0;
    await this.load();
    return { ok: true, open: host || Date.now() - touched < 12 * 3600_000, host, players: this.players.size };
  }

  async load() {
    if (!this.players) this.players = new Map(Object.entries((await this.ctx.storage.get("players")) || {}));
    return this.players;
  }
  async save() {
    await this.ctx.storage.put("players", Object.fromEntries(this.players));
    await this.ctx.storage.put("touched", Date.now());
  }

  // A socket that is closing is still listed while webSocketClose runs, so only open ones count (and never `gone`).
  online(pid, gone) { return this.ctx.getWebSockets("p:" + pid).some((s) => s !== gone && s.readyState === 1); }

  async sendRoster(gone) {
    await this.load();
    const msg = JSON.stringify({ t: "roster", players: [...this.players.values()].map((p) => ({ ...p, online: this.online(p.pid, gone) })) });
    for (const ws of this.ctx.getWebSockets("host")) try { ws.send(msg); } catch {}
  }

  async fetch(req) {
    const url = new URL(req.url);
    const role = url.searchParams.get("role");
    const code = url.pathname.split("/")[3].toUpperCase();
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    await this.load();

    if (role === "host") {
      // A new TV takes over the room; the old one is closed.
      for (const old of this.ctx.getWebSockets("host")) try { old.close(4000, "Another screen took over"); } catch {}
      this.ctx.acceptWebSocket(server, ["host"]);
      server.serializeAttachment({ role: "host" });
      await this.ctx.storage.put("touched", Date.now());
      server.send(JSON.stringify({ t: "hello", code }));
      await this.sendRoster();
      return new Response(null, { status: 101, webSocket: client });
    }

    // Player
    let pid = (url.searchParams.get("pid") || "").replace(/[^a-z0-9]/gi, "").slice(0, 24);
    const name = cleanName(url.searchParams.get("name")) || "Player";
    const icon = (url.searchParams.get("icon") || "").replace(/[^a-z0-9]/gi, "").slice(0, 16);
    if (!pid || !this.players.has(pid)) {
      // The TV keeps the same room code for days, so phones from earlier nights pile up here. When the room is
      // full, let a newcomer take the seat of whoever has been gone longest; only refuse when 8 are really here.
      if (this.players.size >= MAX_PLAYERS) {
        const gone = [...this.players.values()].filter((p) => !this.online(p.pid)).sort((a, b) => (a.seen || 0) - (b.seen || 0))[0];
        if (gone) {
          this.players.delete(gone.pid);
          await this.ctx.storage.delete("kept:" + gone.pid);
        }
      }
      if (this.players.size >= MAX_PLAYERS) {
        this.ctx.acceptWebSocket(server, ["full"]);
        server.send(JSON.stringify({ t: "full" }));
        server.close(4001, "Room full");
        return new Response(null, { status: 101, webSocket: client });
      }
      pid = pid || crypto.randomUUID().replace(/-/g, "").slice(0, 12);
      this.players.set(pid, { pid, name, icon, slot: this.freeSlot() });
    } else {
      this.players.get(pid).name = name;
      if (icon) this.players.get(pid).icon = icon;
    }
    for (const old of this.ctx.getWebSockets("p:" + pid)) try { old.close(4002, "Reconnected elsewhere"); } catch {}
    this.ctx.acceptWebSocket(server, ["p:" + pid, "player"]);
    server.serializeAttachment({ role: "player", pid });
    await this.save();
    const me = this.players.get(pid);
    server.send(JSON.stringify({ t: "welcome", pid, name: me.name, icon: me.icon || "", slot: me.slot, code, host: this.ctx.getWebSockets("host").length > 0 }));
    // Replay what the host last told this phone (or everyone), so a reconnecting phone picks up where it was.
    const kept = (await this.ctx.storage.get("kept:" + pid)) || (await this.ctx.storage.get("kept:*"));
    if (kept) server.send(kept);
    await this.sendRoster();
    return new Response(null, { status: 101, webSocket: client });
  }

  freeSlot() {
    const used = new Set([...this.players.values()].map((p) => p.slot));
    for (let i = 0; i < MAX_PLAYERS; i++) if (!used.has(i)) return i;
    return 0;
  }

  async webSocketMessage(ws, raw) {
    const who = ws.deserializeAttachment() || {};
    let msg;
    try { msg = JSON.parse(typeof raw === "string" ? raw : new TextDecoder().decode(raw)); } catch { return; }
    if (!msg || typeof msg !== "object") return;
    await this.load();

    if (who.role === "host") {
      if (msg.t === "to") {
        const out = JSON.stringify(msg.msg);
        const targets = msg.pid === "*" ? this.ctx.getWebSockets("player") : this.ctx.getWebSockets("p:" + msg.pid);
        for (const s of targets) try { s.send(out); } catch {}
        if (msg.keep) {
          if (msg.pid === "*") {
            // A broadcast replaces every per-phone memory.
            const keys = [...(await this.ctx.storage.list({ prefix: "kept:" })).keys()];
            if (keys.length) await this.ctx.storage.delete(keys);
          }
          await this.ctx.storage.put("kept:" + msg.pid, out);
        }
      } else if (msg.t === "kick" && this.players.has(msg.pid)) {
        for (const s of this.ctx.getWebSockets("p:" + msg.pid)) try { s.send('{"t":"kicked"}'); s.close(4003, "Removed"); } catch {}
        this.players.delete(msg.pid);
        await this.ctx.storage.delete("kept:" + msg.pid);
        await this.save();
        await this.sendRoster();
      } else if (msg.t === "close") {
        for (const s of this.ctx.getWebSockets("player")) try { s.send('{"t":"host-gone"}'); s.close(4004, "Room closed"); } catch {}
        await this.ctx.storage.deleteAll();
        this.players = new Map();
      }
      return;
    }

    if (who.role === "player" && this.players.has(who.pid) && msg.t === "profile") {
      // A phone changed its name or character.
      const p = this.players.get(who.pid);
      const name = cleanName(msg.name);
      const icon = String(msg.icon || "").replace(/[^a-z0-9]/gi, "").slice(0, 16);
      if (name) p.name = name;
      if (icon) p.icon = icon;
      await this.save();
      try { ws.send(JSON.stringify({ t: "profile", name: p.name, icon: p.icon || "" })); } catch {}
      await this.sendRoster();
      return;
    }
    if (who.role === "player" && this.players.has(who.pid)) {
      const out = JSON.stringify({ t: "from", pid: who.pid, msg });
      for (const h of this.ctx.getWebSockets("host")) try { h.send(out); } catch {}
    }
  }

  async webSocketClose(ws) {
    const who = ws.deserializeAttachment() || {};
    if (who.role === "host") {
      // Let phones know the TV dropped; they'll wait for it to come back.
      if (!this.ctx.getWebSockets("host").some((s) => s !== ws)) {
        for (const s of this.ctx.getWebSockets("player")) try { s.send('{"t":"host-away"}'); } catch {}
      }
    } else if (who.role === "player") {
      await this.load();
      const p = this.players.get(who.pid);
      if (p && !this.ctx.getWebSockets("p:" + who.pid).some((s) => s !== ws)) { p.seen = Date.now(); await this.save(); }
      await this.sendRoster(ws);
    }
  }

  async webSocketError(ws) { return this.webSocketClose(ws); }
}

/* ---------------- TvLink: sign a TV in by scanning its QR code with a signed-in phone (worker/accounts.js) ---------------- */
// One per 6-letter code, lives 10 minutes. The TV holds a secret so only it can collect the login.
export class TvLink extends DurableObject {
  async create(secret) {
    const cur = await this.ctx.storage.get("s");
    if (cur && cur.exp > Date.now()) return false;
    await this.ctx.storage.put("s", { secret, status: "pending", user: "", exp: Date.now() + 10 * 60e3 });
    await this.ctx.storage.setAlarm(Date.now() + 11 * 60e3);
    return true;
  }
  async approve(user) {
    const s = await this.ctx.storage.get("s");
    if (!s || s.exp < Date.now() || s.status !== "pending") return { ok: false };
    s.status = "approved"; s.user = user;
    await this.ctx.storage.put("s", s);
    return { ok: true };
  }
  async poll(secret) {
    const s = await this.ctx.storage.get("s");
    if (!s || s.exp < Date.now() || s.secret !== secret) return { status: "expired" };
    if (s.status !== "approved") return { status: "pending" };
    await this.ctx.storage.deleteAll(); // one use
    return { status: "approved", user: s.user };
  }
  async alarm() { await this.ctx.storage.deleteAll(); }
}
