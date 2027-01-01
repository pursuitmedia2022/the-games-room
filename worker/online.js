// Online tables (Kevin 2026-12-27: "simply press play, if you are playing solo it searches for people to play against, if it takes
// longer than 15 seconds some computer players are added"; 2026-12-29: ten regulars turn up while it looks, REGULARS in data/seats.js). One Online Durable Object per game: it finds the table and keeps its
// screens in step. It knows nothing about the game's rules, so any game can use it (site/js/lib/online.js is the other end).
//
//   GET /api/online/<game>/ws?v=<version>     WebSocket, signed-in screens only. Only screens with the same v (same questions,
//                                             same rules) meet. &table=..&key=.. comes back to a seat after a lost connection.
//
// screen -> table: { t: "now" }              start without waiting any longer
//                  { t: "s", k, v, w }       "I have finished step k, and this is my part of it"; w = the longest to wait for the others
//                  { t: "say", m }           passed on to the other screens straight away
//                  { t: "bye" }              left for good
// table -> screen: { t: "table", you, left, seats }        while looking: who is here (the regulars too, cpu: true) and how many ms are left
//                  { t: "go", you, seats, seed, table, key }   everybody is seated, the gaps filled by computer players
//                  { t: "in", k, s }         seat s has finished step k (what they answered stays secret until everybody has)
//                  { t: "r", k, vals, gone } step k is over: everybody's part by seat, and the seats a computer has taken over
//                  { t: "say", s, m }
//                  { t: "gone", s }          seat s has left for good (it is in the next step's gone as well)
//                  { t: "lost" }             that seat is not yours any more
//
// Every screen works out the game for itself from the same seed and the same results, so nothing else needs to be sent.
import { DurableObject } from "cloudflare:workers";
import { TABLES, WAIT, fillSeats, arrivals } from "../site/js/data/seats.js";

export const ONLINE_GAMES = new Set(Object.keys(TABLES)); // how many seats, and how long everything may take: data/seats.js
const MAX_STEPS = 5000, KEPT = 40, // KEPT: how many finished steps are written down, for screens that were away for a moment
  MAX_BYTES = 4000;
const id = () => crypto.randomUUID().replace(/-/g, "");

export class Online extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.waiting = new Map(); // version -> the table still looking for people
    this.tables = new Map();
    this.old = false; // tables written down long ago have been thrown away
  }

  async fetch(req) {
    const url = new URL(req.url), [client, ws] = Object.values(new WebSocketPair());
    this.rules ||= TABLES[url.pathname.split("/")[3]];
    ws.accept();
    const back = url.searchParams.get("table");
    if (back) this.comeBack(ws, this.tables.get(back) || await this.restore(back), url.searchParams.get("key"));
    else this.join(ws, (url.searchParams.get("v") || "").slice(0, 40), JSON.parse(decodeURIComponent(req.headers.get("x-player"))));
    return new Response(null, { status: 101, webSocket: client });
  }

  /* ---------- finding a table ---------- */
  join(ws, v, person) {
    let t = this.waiting.get(v);
    if (!t) {
      t = { id: id(), v, seed: id().slice(0, 12), came: 0, people: [], ends: Date.now() + WAIT, on: false, steps: new Map(), done: new Map() };
      t.timer = setTimeout(() => this.start(t), WAIT);
      t.coming = arrivals(t.seed, this.rules.seats).map((ms) => setTimeout(() => { t.came++; this.looking(t); }, ms));
      this.waiting.set(v, t);
    }
    const p = { ...person, ws, key: id(), gone: false, slow: 0, said: 0, late: null };
    t.people.push(p);
    this.listen(ws, t, p);
    this.looking(t);
    if (t.people.length >= this.rules.seats) this.start(t);
  }
  looking(t) {
    if (t.on || !t.people.length) return;
    const all = this.rules.seats, seats = fillSeats(t.people, t.seed, Math.min(all, t.people.length + t.came)); // somebody real always gets the seat of the last regular
    if (seats.length === all && t.people.length < all && t.ends - Date.now() > 2000) { t.ends = Date.now() + 2000; clearTimeout(t.timer); t.timer = setTimeout(() => this.start(t), 2000); }
    t.people.forEach((p, you) => this.send(p, { t: "table", you, left: Math.max(0, t.ends - Date.now()), seats }));
  }
  start(t) {
    if (t.on || !t.people.length) return;
    t.on = true;
    this.still(t);
    this.tables.set(t.id, t);
    t.over = Date.now() + this.rules.longest;
    t.timer = setTimeout(() => this.end(t), this.rules.longest);
    const { seed } = t, seats = fillSeats(t.people, seed, this.rules.seats);
    this.write(t);
    t.people.forEach((p, you) => this.send(p, { t: "go", you, seats, seed, table: t.id, key: p.key }));
  }

  /** It isn't looking for anybody any more. */
  still(t) { clearTimeout(t.timer); t.coming.forEach(clearTimeout); if (this.waiting.get(t.v) === t) this.waiting.delete(t.v); }

  /* ---------- a table that survives the server starting again ---------- */
  write(t) {
    if (!this.rules.keep || t.people.length < 2) return;
    if (!this.old) { this.old = true; this.tidy(); }
    this.ctx.storage.put(`t:${t.id}`, { over: t.over, people: t.people.map(({ key, gone, slow }) => ({ key, gone, slow })), done: [...t.done].slice(-KEPT) });
  }
  async tidy() { for (const [k, t] of await this.ctx.storage.list({ prefix: "t:" })) if (t.over < Date.now()) this.ctx.storage.delete(k); }
  async restore(tid) {
    const was = this.rules.keep && await this.ctx.storage.get(`t:${tid}`);
    if (this.tables.has(tid)) return this.tables.get(tid); // the other screen got here first
    if (!was || was.over < Date.now()) return null;
    const t = { id: tid, on: true, over: was.over, steps: new Map(), done: new Map(was.done), people: was.people.map((p) => ({ ...p, ws: null, said: 0, late: null })) };
    this.tables.set(tid, t);
    t.timer = setTimeout(() => this.end(t), was.over - Date.now());
    for (const p of t.people) if (!p.gone) p.late = setTimeout(() => this.leave(t, p), this.rules.back);
    return t;
  }

  /* ---------- a screen comes and goes ---------- */
  send(p, msg) { try { p.ws?.send(JSON.stringify(msg)); } catch { /* it is closing; the close event deals with it */ } }
  all(t, msg, but = null) { t.people.forEach((p) => p !== but && !p.gone && this.send(p, msg)); }
  listen(ws, t, p) {
    ws.addEventListener("message", (e) => { if (p.ws === ws) this.hear(t, p, e.data); });
    const shut = () => { if (p.ws === ws) this.dropped(t, p); };
    ws.addEventListener("close", shut);
    ws.addEventListener("error", shut);
  }
  dropped(t, p) {
    p.ws = null;
    if (t.on) { p.late = setTimeout(() => this.leave(t, p), this.rules.back); return; }
    t.people = t.people.filter((x) => x !== p);
    if (t.people.length) return this.looking(t);
    this.still(t);
  }
  comeBack(ws, t, key) {
    const p = t?.people.find((x) => x.key === key);
    if (!p || p.gone) { ws.send('{"t":"lost"}'); ws.close(4005, "Seat taken"); return; }
    clearTimeout(p.late);
    const old = p.ws;
    p.ws = ws;
    try { old?.close(4002, "Reconnected"); } catch { /* already shut */ }
    this.listen(ws, t, p);
    for (const r of t.done.values()) ws.send(r); // whatever it missed
  }
  leave(t, p) {
    if (p.gone) return;
    p.gone = true;
    clearTimeout(p.late);
    try { p.ws?.close(4006, "Left"); } catch { /* already shut */ }
    p.ws = null;
    if (t.people.every((x) => x.gone)) return this.end(t);
    this.write(t);
    this.all(t, { t: "gone", s: t.people.indexOf(p) });
    for (const k of [...t.steps.keys()]) this.check(t, k);
  }
  end(t) {
    clearTimeout(t.timer);
    for (const s of t.steps.values()) clearTimeout(s.timer);
    this.tables.delete(t.id);
    if (this.rules.keep) this.ctx.storage.delete(`t:${t.id}`);
    for (const p of t.people) { p.gone = true; clearTimeout(p.late); try { p.ws?.close(4007, "Table closed"); } catch { /* already shut */ } }
  }

  /* ---------- the game ---------- */
  hear(t, p, raw) {
    if (raw === '{"t":"ping"}') return p.ws.send('{"t":"pong"}');
    if (typeof raw !== "string" || raw.length > MAX_BYTES) return;
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    if (!m || typeof m !== "object") return;
    if (!t.on) { if (m.t === "now") this.start(t); return; }
    if (m.t === "s" && typeof m.k === "string" && m.k.length < 24) this.finished(t, p, m);
    else if (m.t === "say" && ++p.said < 400) this.all(t, { t: "say", s: t.people.indexOf(p), m: m.m }, p);
    else if (m.t === "bye") this.leave(t, p);
  }
  finished(t, p, { k, v = null, w }) {
    if (t.done.has(k)) return; // this screen has been sent the result already
    let s = t.steps.get(k);
    if (!s) {
      if (t.done.size + t.steps.size >= MAX_STEPS) return;
      s = { vals: new Map(), timer: setTimeout(() => this.over(t, k), Math.min(this.rules.step, Math.max(1000, +w || 8000))) };
      t.steps.set(k, s);
    }
    if (s.vals.has(p)) return;
    s.vals.set(p, v);
    p.slow = 0;
    this.all(t, { t: "in", k, s: t.people.indexOf(p) }, p);
    this.check(t, k);
  }
  check(t, k) { const s = t.steps.get(k); if (s && t.people.every((p) => p.gone || s.vals.has(p))) this.over(t, k); }
  over(t, k) {
    const s = t.steps.get(k);
    if (!s) return;
    clearTimeout(s.timer);
    t.steps.delete(k);
    for (const p of t.people) if (!p.gone && !s.vals.has(p) && ++p.slow >= 2) { p.gone = true; clearTimeout(p.late); p.out = true; } // twice too late: nobody is there
    const vals = {}, gone = [];
    t.people.forEach((p, i) => { if (s.vals.has(p)) vals[i] = s.vals.get(p); if (p.gone) gone.push(i); });
    const r = JSON.stringify({ t: "r", k, vals, gone });
    t.done.set(k, r);
    this.write(t);
    for (const p of t.people) {
      if (p.gone && !p.out) continue;
      try { p.ws?.send(r); } catch { /* it is closing */ }
      if (p.out) { p.out = false; try { p.ws?.close(4006, "Too slow"); } catch { /* already shut */ } p.ws = null; }
    }
    if (t.people.every((p) => p.gone)) this.end(t);
  }
}
