// This screen's seat at an online table (worker/online.js): people in other homes in some seats, computer players in the rest.
//
// Nobody is in charge. Every screen plays the same game from the same seed, and step(key, value) is where they wait for each other:
// it gives every screen the same answer, { vals: { seat: value }, gone: [seats] }, once everybody has finished that step.
// So everything that decides the game has to come from the seed (rng in data/seats.js) or from a step, never from Math.random or a clock.
// If the connection is lost for good, the computer takes the other seats and the game carries on here: step() then answers straight away.
import { TABLES, WAIT, fillSeats, rng } from "../data/seats.js";
import { getPref } from "./util.js";

const TRIES = [400, 1200, 2500, 3500]; // ms before each go at coming back; a seat is kept for 8 seconds, or longer (TABLES in data/seats.js)
const PATIENT = [...TRIES, 4000, 5000, 5000];

export class Table extends EventTarget {
  constructor(game, version, who = {}) {
    super();
    Object.assign(this, { game, version, who, tries: TABLES[game].back > 8000 ? PATIENT : TRIES, left: new Set(), ws: null, on: false, alone: false, shut: false, seats: [], me: 0, seed: "", results: new Map(), waiting: new Map(), mine: new Map(), ins: new Map(), ends: performance.now() + WAIT });
    this.search();
    this.timer = setTimeout(() => { if (!this.seats.length) this.solo(); else this.timer = setTimeout(() => this.solo(), 2500); }, WAIT + 300); // the server never answered
    this.leave = () => this.close();
    window.addEventListener("gamesroom:leave", this.leave, { once: true });
  }
  emit(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail })); }
  send(msg) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(msg)); }
  /** Other people still at the table. */
  others() { return this.alone ? [] : this.seats.filter((s, i) => !s.cpu && i !== this.me); }

  // the "table" pref keeps the tests (tests/online.mjs) at tables of their own
  search() { this.connect({ v: this.version + getPref("table", ""), name: getPref("name", ""), icon: getPref("icon", ""), color: getPref("color", ""), ...this.who }); }
  connect(query, tries = 0) {
    let ws;
    try { ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/api/online/${this.game}/ws?${new URLSearchParams(query)}`); } catch { return; }
    this.ws = ws;
    ws.onopen = () => {
      clearInterval(this.ping);
      this.ping = setInterval(() => this.send({ t: "ping" }), 20_000);
      if (this.on) { tries = 0; for (const [k, m] of this.mine) if (!this.results.has(k)) this.send(m); } // back again: anything we did meanwhile
    };
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } if (this.ws === ws && !this.shut) this.hear(m); };
    ws.onclose = () => {
      if (this.ws !== ws || this.shut || this.alone) return;
      clearInterval(this.ping);
      if (tries >= this.tries.length) return this.on ? this.solo() : undefined;
      setTimeout(() => { if (this.ws !== ws || this.shut || this.alone) return; if (this.on) this.connect({ table: this.id, key: this.key }, tries + 1); else this.search(); }, this.on ? this.tries[tries] : 2000);
    };
  }
  hear(m) {
    if (m.t === "table") { this.me = m.you; this.seats = m.seats; this.ends = performance.now() + m.left; this.emit("table"); }
    else if (m.t === "go") { Object.assign(this, { me: m.you, seats: m.seats, seed: m.seed, id: m.table, key: m.key }); this.start(); }
    else if (m.t === "in") { this.ins.set(m.k, [...(this.ins.get(m.k) || []), m.s]); this.emit("in", { k: m.k, seat: m.s }); }
    else if (m.t === "say") this.emit("say", { seat: m.s, m: m.m });
    else if (m.t === "gone") { this.left.add(m.s); this.emit("gone", { seat: m.s }); }
    else if (m.t === "lost") this.solo();
    else if (m.t === "r" && !this.results.has(m.k)) this.result(m);
  }
  start() { if (this.on) return; this.on = true; clearTimeout(this.timer); this.emit("go"); }
  result(m) {
    if (m.gone.includes(this.me)) { this.mine.set(m.k, { ...this.mine.get(m.k), v: m.vals[this.me] ?? this.mine.get(m.k)?.v }); return this.solo(); }
    this.results.set(m.k, m);
    this.waiting.get(m.k)?.(m);
    this.waiting.delete(m.k);
  }
  /** No connection: whoever we had found stays as a computer player, and the rest of the game is played here. */
  solo() {
    if (this.alone || this.shut) return;
    this.alone = true;
    clearInterval(this.ping); clearTimeout(this.timer);
    try { this.ws?.close(); } catch { /* already shut */ }
    if (!this.on) {
      const me = this.seats[this.me] || { name: getPref("name", "") || "You", icon: getPref("icon", ""), color: getPref("color", ""), ...this.who };
      this.seed = Math.random().toString(36).slice(2);
      this.seats = fillSeats([me], this.seed, TABLES[this.game].seats); this.me = 0;
      return this.start();
    }
    this.emit("alone");
    for (const k of [...this.waiting.keys()]) if (this.mine.has(k)) this.result(this.here(k)); // the rest end when this screen has done its part
  }
  here(k) { return { k, vals: { [this.me]: this.mine.get(k)?.v ?? null }, gone: this.seats.flatMap((s, i) => (i === this.me || s.cpu ? [] : [i])) }; }

  /** Start without waiting any longer. */
  now() { if (this.ws?.readyState === 1 && this.seats.length) this.send({ t: "now" }); else this.solo(); }
  /** Say that this screen has finished a step, with its part of it, and wait for the others: wait ms after the first one at most. */
  step(k, v = null, wait = 8000) {
    this.mine.set(k, { t: "s", k, v, w: wait });
    const had = this.results.get(k);
    if (had) return Promise.resolve(had);
    if (this.alone) { this.result(this.here(k)); return Promise.resolve(this.results.get(k)); }
    this.send(this.mine.get(k));
    return this.over(k);
  }
  /** When a step is over, whether or not this screen has done its part. */
  over(k) {
    const had = this.results.get(k);
    if (had) return Promise.resolve(had);
    return new Promise((done) => { const before = this.waiting.get(k); this.waiting.set(k, (m) => { before?.(m); done(m); }); });
  }
  /** The seats that have finished a step already; "in" events tell of the next ones. */
  finished(k) { return this.ins.get(k) || []; }
  say(m) { this.send({ t: "say", m }); }
  rng(what) { return rng(`${this.seed}-${what}`); }
  close() {
    if (this.shut) return;
    this.send({ t: "bye" });
    this.shut = true;
    clearInterval(this.ping); clearTimeout(this.timer);
    window.removeEventListener("gamesroom:leave", this.leave);
    try { this.ws?.close(1000); } catch { /* already shut */ }
  }
}
