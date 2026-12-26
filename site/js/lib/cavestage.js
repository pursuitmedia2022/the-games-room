// Doodle Duel on a wide screen: Before Words (Kevin's pick 2026-12-26). Nobody has invented talking yet, so the secret word is drawn on the cave wall before
// the fire goes out. The players sit on a log along the bottom ("move the bench for the players down a bit so there is more room for the canvas") and their
// guesses pop up over their heads on scraps of hide. The mammoth looking in is the only one who can talk. The stage is 1600 x 900 units, scaled to the
// screen; the cave fills whatever is left round it and the log stays at the bottom (css/cave.css, pictures from tools/doodle-duel/paint.py).
import { h, shuffle } from "./util.js";
import { chipEl } from "./players.js";
import { fit } from "./looks.js";

const SRC = "/brand/doodle-duel/", PICS = ["cave", "embers", "flame", "smoke", "stone", "hide", "log"], got = new Map();
/** Fetches the paintings, so the cave is there when the lobby closes. */
export const caveReady = () => Promise.race([Promise.all(PICS.map((n) => { if (!got.has(n)) { const i = new Image(); i.src = `${SRC}${n}.webp`; got.set(n, i); } return got.get(n).decode().catch(() => {}); })), new Promise((r) => setTimeout(r, 6000))]);

const WALL = { x: 800, y: 385 }, PIC = { x: 787, y: 353, w: 1600, h: 900 }, GROW = 1.08; // the middle of the wall: on the stage, and in the painting
const LOG = { x: 268, w: 1312 };

// {name} = a player, {artist} = who's drawing, {word} = the answer
const LINES = {
  turn: ["{artist} has the paint. This should be bad.", "Go on, {artist}. Big shapes. Think mammoth.", "I'd do it myself, {artist}, but look at my feet.", "{artist} is up. Nobody eat the paint."],
  close: ["Ooh, {name}. Nearly a word!", "Warm, {name}. Warmer than that fire.", "So close, {name}. Grunt it again."],
  first: ["{name} got it! With that forehead!", "{name} knows a word! Somebody write it down. Oh.", "Clever {name}. Have some egg."],
  nobody: ["It was {word}. Obviously. To me.", "{word}! I've stood on one.", "Nobody? It was {word}. This is why you live in a cave."],
  all: ["All of you! Language is going to be huge.", "Everyone got it. {artist}, you've invented art."],
  house: ["My turn. I paint with my nose.", "Shout before I finish. I'm slow, so no excuses."],
  right: ["Yes! You speak mammoth.", "Quick! I'd hardly wiped my trunk.", "That's it! Best cave in the valley."],
  wrong: ["No. It's a {word}. Look at it!", "A {word}! I even did the tricky bit.", "It was a {word}. Critics everywhere."],
};
const decks = new Map();
/** One of the mammoth's lines, dealt so nothing comes round again until they have all been used. */
export function mammoth(key, v = {}) {
  let d = decks.get(key); if (!d?.length) { d = shuffle([...LINES[key]]); decks.set(key, d); }
  return d.pop().replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "somebody");
}

export function caveStage(body, players) {
  const solo = players.length === 1;
  const seats = players.map((p, i) => {
    const say = h("div", { class: "cv-say" }), name = h("span", {}, solo ? "Your score" : p.name), score = h("b", {}, p.score.toLocaleString());
    const x = LOG.x + LOG.w * (solo ? .5 : .055 + (.89 * (i + .5)) / players.length);
    return { p, say, name, score, t: 0, el: h("div", { class: "cv-seat", "data-pid": String(p.id), style: { left: `${x}px`, "--w": `${Math.min(210, (LOG.w * .89) / players.length - 6)}px` } }, chipEl(p, "cv-chip"), say, h("div", { class: "cv-tag" }, name, score)) };
  });
  const secs = h("b", { class: "cv-secs", role: "timer" }), flame = h("i", { class: "cv-flame" }), fire = h("div", { class: "cv-fire" }, h("i", { class: "cv-smoke" }), flame, h("i", { class: "cv-embers" }), secs);
  const word = h("div", { class: "cv-word", "aria-label": "The word" }), wall = h("div", { class: "cv-wall" });
  const round = h("div", { class: "cv-round" }), talk = h("div", { class: "cv-talk", role: "status" }), acts = h("div", { class: "cv-acts", "data-own": "1" });
  const cave = h("i", { class: "cv-cave" }), night = h("i", { class: "cv-night" });
  const log = h("div", { class: "cv-bench" }, fire, h("i", { class: "cv-log" }), seats.map((s) => s.el));
  const stage = h("div", { class: "cv-stage", id: "cv" }, cave, night, h("i", { class: "cv-fade" }), wall, word, round, talk, log, acts);
  let placed = false, quietT = 0;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const W = innerWidth, H = innerHeight, k = Math.min(W / 1600, H / 900), x0 = (W / k - 1600) / 2, y0 = (H / k - 900) / 2; // what the screen has spare, each side
    stage.style.transform = `translate(${x0 * k}px, ${y0 * k}px) scale(${k})`; stage.style.setProperty("--low", `${y0}px`); stage.style.setProperty("--side", `${x0}px`);
    const s = Math.max(GROW, (WALL.x + x0) / PIC.x, (1600 + x0 - WALL.x) / (PIC.w - PIC.x), (WALL.y + y0) / PIC.y, (900 + y0 - WALL.y) / (PIC.h - PIC.y)) * 1.002;
    Object.assign(cave.style, { left: `${WALL.x - PIC.x * s}px`, top: `${WALL.y - PIC.y * s}px`, width: `${PIC.w * s}px`, height: `${PIC.h * s}px` });
  };
  body.replaceChildren(stage); place(); placed = true; window.addEventListener("resize", place);
  const seat = (p) => seats.find((s) => s.p === p);
  const hush = (s) => { clearTimeout(s.t); s.say.classList.remove("on"); };

  const api = {
    wall, acts, live: () => stage.isConnected,
    /** A new round: everybody sits back down, the fire is fed. */
    fresh(left, sub, artist) {
      seats.forEach((s) => { hush(s); s.el.classList.remove("got", "missed", "in", "draws"); s.score.textContent = s.p.score.toLocaleString(); });
      if (artist) { const s = seat(artist); s.el.classList.add("draws"); s.score.textContent = "drawing"; }
      round.replaceChildren(h("b", {}, left), sub ? h("span", {}, sub) : ""); acts.replaceChildren(); word.replaceChildren(); word.classList.remove("open"); api.fire(1, 0);
    },
    sub(text) { round.querySelector("span")?.remove(); round.append(h("span", {}, text)); },
    /** The word as blanks; open = it is out. */
    word(text, open = false) { word.textContent = text; word.classList.toggle("open", open); fit(word, 46, 24); },
    /** The fire is the clock: frac 1 to 0. No seconds are shown when ms is 0. */
    fire(frac, ms) {
      const f = Math.max(0, Math.min(1, frac)); fire.style.setProperty("--f", f.toFixed(3)); night.style.opacity = ((1 - f) ** 2 * .8).toFixed(3);
      secs.textContent = ms > 0 ? String(Math.ceil(ms / 1000)) : ""; fire.classList.toggle("low", f < .25 && ms > 0); fire.classList.toggle("out", f <= 0);
    },
    /** A guess over somebody's head. kind: no, close or got. */
    guess(p, text, kind, sub = "") {
      const s = seat(p); hush(s); s.say.className = `cv-say ${kind}`; s.say.replaceChildren(h("span", {}, text), sub ? h("small", {}, sub) : ""); void s.say.offsetWidth; s.say.classList.add("on");
      if (kind !== "got") s.t = setTimeout(() => s.say.classList.remove("on"), 3600);
    },
    got(p, pts) { const s = seat(p); s.el.classList.add("got"); s.score.textContent = p.score.toLocaleString(); api.guess(p, `+${pts}`, "got"); },
    /** A phone has answered (the mammoth's drawings). */
    ready(p) { seat(p)?.el.classList.add("in"); },
    /** How the round went: results = Map(id -> { ok, pts }). */
    told(results) { for (const s of seats) { const r = results.get(s.p.id); if (!r) continue; s.el.classList.remove("in", "draws"); s.el.classList.add(r.ok ? "got" : "missed"); s.score.textContent = s.p.score.toLocaleString(); if (r.ok && r.pts) api.guess(s.p, `+${r.pts}`, "got"); else hush(s); } },
    /** The mammoth has something to say. */
    say(text, delay = 0) { clearTimeout(quietT); talk.classList.remove("on"); quietT = setTimeout(() => { talk.textContent = text; talk.classList.add("on"); quietT = setTimeout(() => talk.classList.remove("on"), 5200); }, delay + 60); },
  };
  return api;
}
