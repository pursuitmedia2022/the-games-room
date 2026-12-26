// Last Orders on the TV: Beer Flood (Kevin's picks 2026-12-26: the theme, the oak barrel along the bottom, and tankards for the names and scores).
// The beer tank has burst and the pub is filling up. Everybody is on a bar stool that goes up with their score; fall behind the leader, or the quiz, and
// you go under. A wrong answer is a sip, and the beer in your tankard goes down with it. Leaky Len, the plumber who did it, has something to say.
// The stage is 1600 x 900 units, scaled to the screen; the painting runs past it, and the barrel sits along the bottom of whatever shape the screen is
// (css/flood.css, tools/last-orders/paint.py). The game itself is games/table/last-orders.js.
import { h, clock } from "./util.js";
import { chipEl } from "./players.js";
import { answerChip } from "./chips.js";
import { soundSet } from "./fx.js";
import { fit } from "./looks.js";

const P = "/brand/last-orders/";
const load = (src) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = () => done(i); i.src = src; });
/** Every picture the TV needs, so nothing is half drawn when the curtain opens. */
export const pubReady = () => Promise.race([Promise.all(["flood", "front", "barrel", "seat", "legs", "len", "mug", "foam", "glass"].map((n) => load(`${P}${n}.webp`)).concat(document.fonts?.load('400 40px "Lilita One"').catch(() => {}))), new Promise((r) => setTimeout(r, 6000))]);
export const pic = (n, cls = "") => h("img", { class: cls, src: `${P}${n}.webp`, alt: "", draggable: "false" });
export const floodSfx = soundSet({ on: [["splash", 0, .7], ["m-glug", .5, .6]], ask: "slide", lock: "swipe", in: [["press", 0, .7]], right: "right", wrong: [["wrong"], ["splash", .35, .8]], sip: [["m-glug", .9, .5]], rise: [["splash", .1, .5], ["m-glug", .5, .7]], pour: [["m-glug", 0, .8]], win: [["victory"], ["applause", .3]], none: "awww" });

/** How many sips are in a tankard: after that there is a fresh one. */
export const PINT = 10;
/** A tankard with room for words on it. set(sips so far) lets the beer down. */
export function tankard(...words) {
  const text = h("div", { class: "bf-words" }, words), el = h("div", { class: "bf-mug" }, h("div", { class: "bf-pint", "aria-hidden": "true" }, pic("mug", "beer"), pic("foam", "foam"), pic("glass", "glass")), text);
  const set = (sips) => { const d = sips % PINT; el.style.setProperty("--beer", d ? 4 + d * 4.9 : 0); el.classList.toggle("some", d > 0); };
  set(0); return { el, text, set };
}

const HIGH = 488, LOW = 614; // where the seat of a stool is when you are winning, and when you are at the bottom
const RISE = [0, 9, 18, 27]; // how far the beer has come up by each round

export function floodStage(players) {
  const n = players.length, solo = n === 1, gap = Math.min(270, 1410 / Math.max(1, n - 1));
  const canvas = h("canvas", { class: "bf-fizz", width: 1600, height: 560 }), X = canvas.getContext("2d");
  const seats = players.map((p, i) => {
    const x = (solo ? 930 : 800) + (i - (n - 1) / 2) * gap, name = h("span", { class: "bf-name" }, solo ? "Score" : p.name), sum = h("b", {}, "0"), mug = tankard(name, sum), tag = h("div", { class: "bf-tag" });
    const stool = h("div", { class: "bf-stool", "data-pid": String(p.id) }, pic("legs", "bf-legs"), pic("seat", "bf-seat"), h("div", { class: "bf-bob" }, chipEl(p, "bf-chip")));
    mug.el.style.left = `${x}px`; mug.el.append(tag); mug.el.dataset.pid = String(p.id);
    return { p, x, y: HIGH, stool, mug, name, sum, tag, wet: false };
  });
  const sign = h("div", { class: "bf-sign", "aria-live": "polite" }), say = h("div", { class: "bf-say", "aria-live": "polite" }), len = h("div", { class: "bf-len" }, pic("len"));
  const world = h("div", { class: "bf-world" }, ["", " bf-left", " bf-right"].map((c) => h("i", { class: "bf-room" + c })), ["", " bf-left", " bf-right"].map((c) => h("i", { class: "bf-room bf-beer" + c })), seats.map((s) => s.stool), h("i", { class: "bf-front" }), canvas, seats.map((s) => s.mug.el), sign, len, say);
  const cells = ["l", "m", "r"].map((c) => h("div", { class: "bf-cell " + c })), barrel = h("div", { class: "bf-barrel" }, pic("barrel"), pic("barrel"), pic("barrel"), cells);
  const el = h("div", { class: `bf-stage n${n}`, id: "bf" }, world, barrel);
  el.addEventListener("scroll", () => el.scrollTo(0, 0)); // older TVs do not know overflow: clip, and a focused button could push the picture aside
  let placed = false, level = 0;

  const place = () => {
    if (!el.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1600, innerHeight / 900);
    world.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${(innerHeight - 900 * k) / 2 + 14 * k}px) scale(${k})`;
    barrel.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight - 116 * k}px) scale(${k})`;
  };
  window.addEventListener("resize", place);

  /* ---------- bubbles in the beer, and splashes ---------- */
  const TOP = 340, surface = () => 505 - level, bubbles = Array.from({ length: 34 }, (_, i) => ({ x: (i * 397) % 1600, y: 520 + ((i * 211) % 300), r: 2 + (i % 5) * 1.3, v: 22 + (i % 7) * 7, w: i })), drops = [];
  const splash = (x, size = 1) => { for (let i = 0; i < 26 * size; i++) { const a = Math.PI * (1.12 + .76 * Math.random()), v = (150 + 260 * Math.random()) * Math.sqrt(size); drops.push({ x: x + (Math.random() - .5) * 60, y: surface(), vx: Math.cos(a) * v * .7, vy: Math.sin(a) * v, r: 2 + Math.random() * 6 * size, foam: Math.random() < .45 }); } };
  let last = 0;
  function frame(now) {
    if (!el.isConnected && placed) return;
    requestAnimationFrame(frame);
    if (now - last < 30) return;
    const dt = clock.paused ? 0 : Math.min(.1, (now - last) / 1000); last = now; if (!dt) return;
    X.setTransform(1, 0, 0, 1, 0, -TOP); X.clearRect(0, TOP, 1600, 560); const s = surface();
    for (const b of bubbles) {
      b.y -= b.v * dt; if (b.y < s + 14) { b.y = 800 + Math.random() * 60; b.x = Math.random() * 1600; }
      const x = b.x + 5 * Math.sin(b.y / 26 + b.w); X.beginPath(); X.arc(x, b.y, b.r, 0, 7); X.fillStyle = "rgba(255,226,130,.28)"; X.fill(); X.lineWidth = 1.2; X.strokeStyle = "rgba(255,240,190,.7)"; X.stroke();
    }
    for (let i = drops.length; i--;) { const d = drops[i]; d.vy += 820 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.y > s + 8) { drops.splice(i, 1); continue; } X.beginPath(); X.arc(d.x, d.y, d.r, 0, 7); X.fillStyle = d.foam ? "rgba(255,250,232,.95)" : "rgba(246,178,38,.9)"; X.fill(); }
  }

  /** Move everyone's stool, by how far they are behind the leader (or behind par, which is what the beer would score). */
  function settle(par = 0, now = false) {
    const ref = Math.max(par, ...players.map((p) => p.score)), spread = Math.max(60, ref * .6);
    for (const s of seats) lift(s, HIGH + (LOW - HIGH) * Math.min(1, (ref - s.p.score) / spread), now);
  }
  function lift(s, y, now = false) {
    const was = s.wet; s.y = y; s.wet = y - 46 > surface(); // the middle of the chip is under
    s.stool.classList.toggle("now", now); s.stool.style.transform = `translate(${s.x}px, ${y}px)`; s.stool.classList.toggle("under", s.wet);
    if (s.wet && !was && !now) setTimeout(() => splash(s.x), 380);
  }

  const show = (cls, ...kids) => { const d = h("div", { class: "bf-page " + cls }, kids.flat().filter(Boolean)); sign.replaceChildren(d); return d; };
  const talk = (text = "") => { say.replaceChildren(text ? h("p", {}, text) : ""); len.classList.toggle("on", !!text); };
  const by = new Map(seats.map((s) => [s.p.id, s]));
  return {
    el, seats, by, settle, lift, talk, cells,
    /** On your own: 0 = high and dry, 1 = right at the bottom. */
    depth: (d) => lift(seats[0], HIGH + (LOW - HIGH) * d), pour: () => canvas.isConnected && [0, 1, 2].forEach((i) => setTimeout(() => splash(1000 + i * 190, .7), i * 160)),
    mount() { place(); placed = true; requestAnimationFrame(frame); },
    /** The beer comes up: round 0 to 3. */
    round(r) { level = RISE[Math.min(3, r)]; world.style.setProperty("--rise", `${-level}px`); },
    /** One or two lines on the sign. */
    words(big, small = "", kick = "") { const t = h("div", { class: "bf-big" }, big); show("say", kick ? h("div", { class: "bf-kick" }, kick) : null, t, small ? h("p", {}, small) : null); fit(t, 62, 26); },
    /** A question. pick(value) for the remote; without it the answers are only shown, and come from the phones. */
    ask(q, options, pick) {
      const text = h("p", { class: "question" }, q), btns = options.map((o, i) => { const b = h(pick ? "button" : "div", { class: "bf-answer", ...(pick ? { type: "button" } : {}) }, answerChip(i, "key"), h("span", { class: "label" }, o)); b.dataset.value = o; if (pick) b.onclick = (e) => { e.stopPropagation(); pick(o); }; return b; });
      const page = show("ask", text, h("div", { class: "bf-answers" }, btns)); fit(text, 36, 19); btns.forEach((b) => fit(b.lastChild, 25, 13));
      return { btns, reveal: (a, mine) => { page.classList.add("done"); btns.forEach((b) => { b.disabled = true; b.classList.toggle("right", b.dataset.value === a); b.classList.toggle("mine", b.dataset.value === mine && mine !== a); }); } };
    },
    /** The answer, and something worth knowing about it. */
    facts(answer, facts) { const t = h("div", { class: "bf-big" }, answer), f = h("div", { class: "bf-facts" }, facts.map((x) => h("p", {}, x))); show("why", h("div", { class: "bf-kick" }, "The answer"), t, f); fit(t, 50, 22); fit(f, 23, 14); },
    /** What a player's tankard has over it, until the next note(). */
    note(s, text = "", cls = "") { s.tag.textContent = text; s.tag.className = `bf-tag ${text ? "on" : ""} ${cls}`; },
    score(s) { const v = s.p.score.toLocaleString(); if (s.sum.textContent !== v) { s.sum.textContent = v; s.sum.classList.remove("up"); void s.sum.offsetWidth; s.sum.classList.add("up"); } },
    names() { for (const s of seats) { let f = 21; s.name.style.fontSize = f + "px"; while (s.name.scrollWidth > s.name.clientWidth && f > 13) s.name.style.fontSize = --f + "px"; } },
    destroy() { window.removeEventListener("resize", place); },
  };
}
