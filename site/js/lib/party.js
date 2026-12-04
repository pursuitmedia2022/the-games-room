// Party mode: the TV opens a room, phones join with the room code (or QR), and every game reads answers from the phones.
// Without a room (or with nobody joined) games run single-player on the TV, using the same calls.
import { h, countdown, timerBar, getPref, setPref } from "./util.js";

export const COLORS = ["--game-1", "--game-2", "--game-7", "--game-5", "--game-3", "--game-8", "--game-4", "--game-10"];

/* ---------------- Room connection (TV side) ---------------- */
class HostRoom extends EventTarget {
  constructor() {
    super();
    this.code = null;
    this.roster = [];
    this.ws = null;
    this.closed = false;
  }
  async open(code) {
    if (!code) {
      const r = await fetch("/api/rooms", { method: "POST" }).then((x) => x.json());
      if (!r.ok) throw new Error(r.error || "Couldn't open a room");
      code = r.code;
    }
    this.code = code;
    setPref("room", code);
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
      if (m.t === "roster") { this.roster = m.players; this.emit("roster", m.players); }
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
  to(pid, msg, keep = true) { this.send({ t: "to", pid, msg, keep }); }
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

export const party = {
  room: null,
  /** Players in the room who are connected right now. */
  online() { return this.room ? this.room.roster.filter((p) => p.online) : []; },
  get active() { return !!this.room && this.online().length > 0; },
  async start() {
    if (this.room) return this.room;
    this.room = new HostRoom();
    await this.room.open(getPref("room", "") || undefined);
    return this.room;
  },
  stop() { if (this.room) this.room.close(); this.room = null; window.dispatchEvent(new Event("party:change")); },
  joinUrl() { return `${location.origin}/play?code=${this.room ? this.room.code : ""}`; },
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
    return party.online().map((p) => ({ id: p.pid, name: p.name, color: COLORS[p.slot % COLORS.length], remote: true, kid: !!p.kid, score: 0 }));
  }
  return [{ id: "me", name: getPref("name", "") || "You", color: "--accent", remote: false, score: 0 }];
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
 * prompt: what the phone shows, e.g. { kind: "choice", q, options } | { kind: "tf" } | { kind: "lr", l, r } |
 *         { kind: "order", items } | { kind: "number", min, max, step, value, unit } | { kind: "buttons", q, buttons: [{ id, label }] }
 * Resolves with Map(pid -> { value, left }) once everyone has answered or the time runs out.
 * opts.status: an element on the TV where "who has answered" chips are drawn.
 * opts.ms: time limit (0 = none). opts.onAnswer(pid, value, left) fires as answers arrive (e.g. to lock in Picture This scores).
 */
export function collect(players, prompt, { ms = 0, status, bar, onAnswer, until } = {}) {
  const remote = players.filter((p) => p.remote);
  const id = Math.random().toString(36).slice(2, 9);
  const answers = new Map();
  const chips = new Map();
  if (status) {
    status.replaceChildren(...remote.map((p) => {
      const c = h("span", { class: "who", style: { "--c": `var(${p.color})` } }, p.name);
      chips.set(p.id, c);
      return c;
    }));
  }
  return new Promise((resolve) => {
    let timer = null;
    const finish = () => {
      if (timer) timer.stop();
      party.room && party.room.removeEventListener("from", onMsg);
      for (const p of remote) if (!answers.has(p.id)) party.room && party.room.to(p.id, { t: "wait", text: "Time's up!" });
      resolve(answers);
    };
    const onMsg = (e) => {
      const { pid, msg } = e.detail;
      if (!msg || msg.t !== "answer" || msg.id !== id || answers.has(pid)) return;
      const p = remote.find((x) => x.id === pid);
      if (!p) return;
      const left = timer ? timer.left() : 0;
      answers.set(pid, { value: msg.value, left });
      chips.get(pid)?.classList.add("in");
      party.room.to(pid, { t: "wait", text: "Locked in! Eyes on the screen." });
      onAnswer && onAnswer(pid, msg.value, left);
      if (answers.size >= remote.length) finish();
    };
    party.room.addEventListener("from", onMsg);
    for (const p of remote) party.room.to(p.id, { t: "ask", id, ...prompt, ...(ms ? { ms } : {}) });
    if (ms) timer = countdown(ms, (l) => bar && bar.set(l / ms), finish);
    if (until) until.then(finish);
    if (!remote.length) finish();
  });
}

/** One-line summary of how each player did this round, shown on the TV. */
export function roundLine(players, results) {
  return h("div", { class: "round-line" }, players.map((p) => {
    const r = results.get(p.id);
    if (!r) return null;
    return h("span", { class: "who " + (r.ok ? "good" : "bad"), style: { "--c": `var(${p.color})` } },
      `${r.ok ? "✓" : "✗"} ${p.name}${r.pts ? " +" + r.pts : ""}`);
  }));
}

/** Standings table for party games. */
export function standings(players) {
  const sorted = players.slice().sort((a, b) => b.score - a.score);
  return h("table", { class: "scoreboard" }, sorted.map((p, i) =>
    h("tr", {}, h("td", {}, `${i + 1}.`), h("td", {}, h("span", { class: "token-dot", style: { "--c": `var(${p.color})`, display: "inline-block", marginRight: "8px", verticalAlign: "-2px" } }), p.name), h("td", {}, p.score))));
}

export { timerBar };
