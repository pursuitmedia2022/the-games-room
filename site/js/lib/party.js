// Party mode: the TV opens a room, phones join with the room code (or QR), and every game reads answers from the phones.
// Without a room (or with nobody joined) games run single-player on the TV, using the same calls.
import { h, countdown, timerBar, getPref, setPref, clock } from "./util.js";
import { setSound, soundOn, play } from "./fx.js";
import { badge, iconFor, nameChipEl } from "./players.js";
import { railOn } from "./rail.js";
import { think } from "./rivals.js";

// Player colours: eight strong solids for the player chips (theme.css --p1..--p8).
export const COLORS = ["--p1", "--p2", "--p3", "--p4", "--p5", "--p6", "--p7", "--p8"];

/* ---------------- Room connection (TV side) ---------------- */
class HostRoom extends EventTarget {
  constructor() {
    super();
    this.code = null;
    this.roster = [];
    this.ws = null;
    this.closed = false;
  }
  /** The desk bell when somebody new joins (not when a phone wakes up again, or for people here before the TV was). */
  greet(list) {
    const first = !this.met; this.met ||= new Set();
    const fresh = list.filter((p) => p.online && !this.met.has(p.pid));
    fresh.forEach((p) => this.met.add(p.pid));
    if (fresh.length && !(first && fresh.length > 1)) play("join");
  }
  async open(code) {
    if (!code) {
      const r = await fetch("/api/rooms", { method: "POST" }).then((x) => x.json());
      if (!r.ok) throw new Error(r.error || "Couldn't open a room");
      code = r.code;
    }
    this.code = code;
    setPref("room", code);
    // On a Chromecast the game runs inside site/cast.html, which passes the code on to the phone that cast.
    try { if (window.parent !== window) window.parent.postMessage({ t: "gr:room", code }, location.origin); } catch { /* not ours */ }
    this.connect();
    return code;
  }
  connect() {
    if (this.closed) return;
    const proto = location.protocol === "https:" ? "wss" : "ws";
    const ws = new WebSocket(`${proto}://${location.host}/api/rooms/${this.code}/ws?role=host`);
    this.ws = ws;
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === "roster") { this.greet(m.players); this.roster = m.players; this.emit("roster", m.players); }
      else if (m.t === "from") this.emit("from", m);
    };
    ws.onclose = (e) => {
      if (this.ws !== ws) return;
      this.emit("status", "offline");
      if (e.code !== 4000 && !this.closed) setTimeout(() => this.connect(), 1500);
    };
    ws.onopen = () => this.emit("status", "online");
    clearInterval(this.ping);
    this.ping = setInterval(() => ws.readyState === 1 && ws.send('{"t":"ping"}'), 25_000);
  }
  emit(type, detail) { this.dispatchEvent(new CustomEvent(type, { detail })); }
  send(obj) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(obj)); }
  // Every message says which game the TV is on, so the phone can wear that game's colours (phone/skins.js).
  to(pid, msg, keep = true) { this.send({ t: "to", pid, msg: { g: document.body.classList.contains("ingame") ? location.hash.replace(/^#\/?/, "").split(/[/?]/)[0] : "", ...msg }, keep }); }
  all(msg, keep = true) { this.to("*", msg, keep); }
  kick(pid) { this.send({ t: "kick", pid }); }
  close() {
    this.closed = true;
    this.send({ t: "close" });
    clearInterval(this.ping);
    try { this.ws.close(); } catch {}
    setPref("room", "");
  }
}

// The address phones should use to join. The TV and Windows apps (and anyone on the old workers.dev address)
// still load the old host, but the join text and QR code always show the public domain. Rooms live in the same
// worker either way, so a room opened on the old host is joinable from the new one. Local dev keeps its own host.
export const PUBLIC_HOST = "www.thegamesroom.online";
const PRODUCTION_WORKERS_HOST = "the-games-room.thecollection.workers.dev";
export function joinHost() {
  // Worker Preview hosts are also workers.dev, but their rooms are not on the live site.
  if (location.hostname.endsWith(".workers.dev") && location.hostname !== PRODUCTION_WORKERS_HOST) return location.host;
  return /(^|\.)workers\.dev$|^(www\.)?thegamesroom\.online$/.test(location.hostname) ? PUBLIC_HOST : location.host;
}
export const joinOrigin = () => (joinHost() === PUBLIC_HOST ? `https://${PUBLIC_HOST}` : location.origin);

export const party = {
  room: null,
  /** Players in the room who are connected right now. */
  online() { return this.room ? this.room.roster.filter((p) => p.online) : []; },
  get active() { return !!this.room && this.online().length > 0; },
  async start() {
    if (this.room) return this.room;
    this.room = new HostRoom();
    await this.room.open(getPref("room", "") || undefined);
    this.room.addEventListener("from", onMenu);
    return this.room;
  },
  stop() { if (this.room) this.room.close(); this.room = null; window.dispatchEvent(new Event("party:change")); },
  joinUrl() { return `${joinOrigin()}/play?code=${this.room ? this.room.code : ""}`; },
};

/** Is the server there? (It isn't when the site is served as plain static files.) */
let serverCheck;
export function serverAvailable() {
  serverCheck ||= fetch("/api/health").then((r) => r.ok).catch(() => false);
  return serverCheck;
}

/* ---------------- Players for a game ---------------- */
/**
 * The players for this game. Party: everyone connected (each { id, name, color, remote: true }).
 * Solo: one local player called whatever name they last used.
 */
export function gamePlayers() {
  if (party.active) {
    return party.online().map((p) => ({ id: p.pid, name: p.name, icon: iconFor(p), color: COLORS[p.slot % COLORS.length], remote: true, score: 0 }));
  }
  return [{ id: "me", name: getPref("name", "") || "You", icon: getPref("icon", "") || "fedora", color: getPref("color", "") || "--p4", remote: false, score: 0 }];
}
export const isParty = (players) => players.some((p) => p.remote);

/** Tell every phone (or one) to show a waiting screen. */
export function phoneWait(text, pid = "*") {
  if (party.room) party.room.to(pid, { t: "wait", text });
}
export function phoneTell(pid, msg) { if (party.room) party.room.to(pid, msg); }

/* ---------------- Collecting answers ---------------- */
/**
 * Ask a set of remote players for an answer at the same time.
 * prompt: what the phone shows (or a function of the player, when each phone should say something different), e.g. { kind: "choice", q, options } | { kind: "tf" } | { kind: "lr", l, r } |
 *         { kind: "order", items } | { kind: "number", min, max, step, value, unit } | { kind: "buttons", q, buttons: [{ id, label }] }
 * Resolves with Map(pid -> { value, left }) once everyone has answered or the time runs out.
 * opts.status: an element on the TV where "who has answered" chips are drawn.
 * opts.cpu(p): what a computer player answers (lib/rivals.js), so somebody on the only phone in the room isn't alone.
 * opts.ms: time limit (0 = none). opts.onAnswer(pid, value, left) fires as answers arrive (e.g. to lock in Picture This scores).
 */
export function collect(players, prompt, { ms = 0, status, bar, onAnswer, onBuzz, until, cpu, pace } = {}) {
  const remote = players.filter((p) => p.remote);
  if (remote.length) ladder.show(players);
  document.querySelectorAll(".ladder .rung").forEach((r) => { r.classList.remove("in", "good", "bad"); r.querySelector(".mark")?.remove(); });
  const id = Math.random().toString(36).slice(2, 9);
  const answers = new Map();
  const chips = new Map();
  if (status) {
    status.replaceChildren(...(cpu ? players : remote).map((p) => {
      const c = badge(p);
      c.dataset.pid = p.id;
      c.append(nameChipEl(p)); // shown instead of the plate when the row sits on the table rail
      chips.set(p.id, c);
      return c;
    }));
  }
  return new Promise((resolve) => {
    let timer = null, over = false;
    const lit = (pid) => { chips.get(pid)?.classList.add("in"); document.querySelector(`.ladder .rung[data-pid="${CSS.escape(String(pid))}"]`)?.classList.add("in"); };
    const bots = cpu ? think(players, pace?.ms || ms || 20_000, cpu, { ...pace, onAnswer: (pid, value, left) => { lit(pid); onAnswer && onAnswer(pid, value, left); } }) : null;
    const finish = () => {
      if (over) return; // a late `until` must not send "Time's up!" into the next question
      over = true;
      if (timer) timer.stop();
      party.room && party.room.removeEventListener("from", onMsg);
      for (const p of remote) if (!answers.has(p.id)) party.room && party.room.to(p.id, { t: "wait", text: "Time's up!" });
      if (bots) for (const [pid, a] of bots.done()) answers.set(pid, a);
      resolve(answers);
    };
    const onMsg = (e) => {
      const { pid, msg } = e.detail;
      // Buzz-in games (Picture This, Who's That?): the phone buzzes first, then picks an answer.
      if (msg && msg.t === "buzz" && msg.id === id && !answers.has(pid)) { chips.get(pid)?.classList.add("buzzed"); onBuzz && onBuzz(pid); return; }
      if (!msg || msg.t !== "answer" || msg.id !== id || answers.has(pid)) return;
      const p = remote.find((x) => x.id === pid);
      if (!p) return;
      const left = timer ? timer.left() : 0;
      answers.set(pid, { value: msg.value, left });
      lit(pid);
      party.room.to(pid, { t: "wait", text: "Locked in! Eyes on the screen." });
      onAnswer && onAnswer(pid, msg.value, left);
      if (answers.size >= remote.length) finish();
    };
    party.room.addEventListener("from", onMsg);
    for (const p of remote) party.room.to(p.id, { t: "ask", id, ...(typeof prompt === "function" ? prompt(p) : prompt), ...(ms ? { ms } : {}) });
    if (ms) timer = countdown(ms, (l) => bar && bar.set(l / ms), finish);
    if (until) until.then(finish);
    if (!remote.length) finish();
  });
}

/**
 * How each player did this round, big on the TV: everyone's badge with a tick or a cross, right answers first,
 * and a headline ("Everyone got it!", "Nobody got it!", "2 right, 1 wrong").
 */
export function roundLine(players, results, { phone = true } = {}) {
  // Each phone flashes its own result too (right/wrong, points, running score).
  if (phone && party.room) for (const p of players) {
    const r = results.get(p.id);
    if (p.remote && r) party.room.to(p.id, { t: "result", ok: !!r.ok, pts: r.pts || 0, score: p.score }, false);
  }
  const shown = players.filter((p) => results.get(p.id));
  const good = shown.filter((p) => results.get(p.id).ok), bad = shown.filter((p) => !results.get(p.id).ok);
  const head = shown.length < 2 ? null
    : !bad.length ? "Everyone got it!" : !good.length ? "Nobody got it!"
    : `${good.length} right · ${bad.length} wrong`;
  ladder.show(players, results);
  let n = 0;
  const row = (list, ok) => list.map((p) => {
    const r = results.get(p.id);
    const b = badge(p, ok ? "good" : "bad", r.pts ? "+" + r.pts : "");
    b.style.setProperty("--d", (n++ * 0.12) + "s");
    return b;
  });
  // On the table rail the players' chips stay put and get a tick or a cross on their top corner instead of a second row.
  const onRail = railOn() && document.querySelector(".grail-who .who[data-pid]");
  if (onRail) for (const p of shown) {
    const c = document.querySelector(`.grail-who .who[data-pid="${CSS.escape(String(p.id))}"]`);
    if (!c) continue;
    const ok = results.get(p.id).ok;
    c.classList.remove("in");
    c.classList.add(ok ? "good" : "bad");
    c.querySelector(".mark")?.remove();
    c.append(h("span", { class: "mark", "aria-label": ok ? "right" : "wrong" }, ok ? "✓" : "✗"));
  }
  const line = h("div", { class: "round-line" + (onRail ? " on-rail" : "") + (!bad.length ? " all-good" : !good.length ? " all-bad" : "") },
    head ? h("div", { class: "verdict" }, head) : null,
    h("div", { class: "verdict-row" }, row(good, true), row(bad, false)));
  // The answer reveal (lib/reveal.js) shows these players as a row of named chips with ticks and crosses.
  line._who = [...good.map((p) => ({ p, ok: true })), ...bad.map((p) => ({ p, ok: false }))];
  return line;
}

/** Standings table for party games. */
export function standings(players) {
  ladder.hide();
  const sorted = players.slice().sort((a, b) => b.score - a.score);
  return h("table", { class: "scoreboard" }, sorted.map((p, i) =>
    h("tr", {}, h("td", {}, `${i + 1}.`), h("td", {}, badge(p)), h("td", {}, p.score))));
}

export { timerBar };

/* ---------------- Live scoreboard: the players' ladder ---------------- */
/**
 * During a party game everyone's badge and score sit on a ladder up the right side of the TV (along the bottom on a
 * narrow screen), first place at the top. After each question the ladder re-sorts and the badges slide to their new rungs.
 */
export const ladder = (() => {
  const seen = new Map(); // id -> player object (the games keep score on these objects)
  let el = null;
  const rungs = new Map(); // id -> rung element
  function build() {
    el = h("aside", { class: "ladder", "aria-label": "Scores" }, h("ol", { class: "ladder-rungs" }));
    document.body.append(el);
    document.body.classList.add("has-ladder");
  }
  function rung(p) {
    let r = rungs.get(p.id);
    if (!r) {
      r = h("li", { class: "rung", "data-pid": String(p.id) }, h("span", { class: "rk" }), badge(p), nameChipEl(p), h("span", { class: "sc" }));
      rungs.set(p.id, r);
    }
    return r;
  }
  /** cpu: show it for one person against the computer too (Wordsmith). */
  function show(players, results, { cpu = false } = {}) {
    if (!players.some((p) => p.remote || (cpu && p.cpu))) return;
    for (const p of players) seen.set(p.id, p);
    if (!el || !el.isConnected) build();
    // On a wide screen the game's Score / Round chips sit at the top of the ladder column.
    const hud = document.querySelector("main .game-head .hud");
    if (hud && matchMedia("(min-width: 901px)").matches) { el.prepend(hud); document.body.classList.add("hud-in-ladder"); }
    const list = el.querySelector(".ladder-rungs");
    const all = [...seen.values()];
    // Remember where each rung was, re-sort, then slide each one from its old spot (FLIP).
    const before = new Map([...rungs].map(([id, r]) => [id, r.getBoundingClientRect()]));
    const order = [...rungs.keys()].filter((id) => seen.has(id)).sort((a, b) => before.get(a).top - before.get(b).top || before.get(a).left - before.get(b).left);
    all.sort((a, b) => (b.score || 0) - (a.score || 0));
    if (results && order.length === all.length && all.some((p, i) => p.id !== order[i])) play("climb", { delay: 1.4 }); // somebody overtook, once the answer's own sound has had its say
    let rank = 0, last = null;
    all.forEach((p, i) => {
      if (p.score !== last) { rank = i + 1; last = p.score; }
      const r = rung(p);
      r.querySelector(".rk").textContent = rank;
      const sc = r.querySelector(".sc");
      sc.textContent = (p.score || 0).toLocaleString();
      r.classList.toggle("first", rank === 1 && (p.score || 0) > 0);
      r.classList.toggle("out", !!(p.out || p.lives === 0));
      const res = results && results.get(p.id);
      r.classList.toggle("good", !!(res && res.ok));
      r.classList.toggle("bad", !!(res && !res.ok));
      // Kevin 2026-12-08: the tick / cross sits on the Leaders capsule (the rail no longer has player chips)
      r.classList.remove("in");
      r.querySelector(".mark")?.remove();
      if (res) r.append(h("span", { class: "mark", "aria-label": res.ok ? "right" : "wrong" }, res.ok ? "✓" : "✗"));
      list.append(r);
    });
    for (const [id, r] of rungs) {
      const a = before.get(id); if (!a || !r.animate) continue;
      const b = r.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (dx || dy) r.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.3,1.3,.5,1)" });
    }
  }
  function hide() {
    const hud = el && el.querySelector(".hud");
    const head = document.querySelector("main .game-head");
    if (hud && head) head.append(hud);
    document.body.classList.remove("hud-in-ladder");
    if (el) el.remove();
    el = null; seen.clear(); rungs.clear();
    document.body.classList.remove("has-ladder");
  }
  window.addEventListener("gamesroom:leave", hide);
  return { show, hide };
})();

/* ---------- The phone menu (Kevin 2026-12-06): any phone can pause the game or mute the TV ---------- */
let veil = null;
export function setPaused(on, by = "") {
  clock.paused = !!on;
  veil?.remove(); veil = null;
  if (on) {
    veil = h("div", { class: "pause-veil", role: "dialog", "aria-label": "Game paused" },
      // Kevin 2026-12-10: a nicer pause screen on the felt: gold corners, our dice icon, PAUSED between gold rules, felt print below
      ["tl", "tr", "bl", "br"].map((c) => h("i", { class: "pv-corner " + c })),
      h("div", { class: "pv-in" },
        h("img", { class: "pv-dice", src: "/brand/dice.svg", alt: "" }),
        h("div", { class: "pv-head" }, h("span", { class: "pv-rule" }), h("div", { class: "pv-lbl" }, "Paused"), h("span", { class: "pv-rule" })),
        h("p", {}, by ? `${by} paused the game` : "Take a breather"),
        h("button", { class: "btn mq", onclick: () => setPaused(false) }, "Resume")),
      h("div", { class: "pv-print" }, "The Games Room"));
    document.body.append(veil);
    veil.querySelector("button").focus({ preventScroll: true });
  }
  if (party.room) party.room.all({ t: "paused", on: !!on }, false);
}
function onMenu(e) {
  const { pid, msg } = e.detail || {};
  if (!msg) return;
  const who = party.room?.roster.find((p) => p.pid === pid);
  if (msg.t === "pause") setPaused(msg.on, who ? who.name : "");
  if (msg.t === "tvsound") { setSound(!!msg.on); party.room?.to(pid, { t: "tvsound", on: soundOn() }, false); }
  if (msg.t === "menu") party.room?.to(pid, { t: "menu-state", paused: clock.paused, sound: soundOn() }, false);
}
window.addEventListener("gamesroom:leave", () => { if (clock.paused) setPaused(false); });
