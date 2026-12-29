// The show around the sums in Sum of the Gods (Kevin 29 Dec 2026: "really make this a more fun, rich and dynamic game"): the gods land on their columns on clouds,
// Zeus's lightning picks what tonight's game is made of, somebody flies past with a comment, and now and then there is a cut scene, painted, with one of the gods turning to us,
// saying something and signing it. "the characters need to be in the chariots and shoes etc. Not behind them": a ride is two pictures with the god in between.
// Nothing in here runs while a clock does. Any press moves on.
import { h } from "./util.js";
import { PIX, godEl, godName, godsSfx as sfx } from "./gods.js";
import { MORE, strike } from "./godscene.js";
import { HOST } from "./sums.js";
import { FLY, CUT, TINT } from "../data/godjokes.js";

const { sin, min, max, pow, abs, floor } = Math, one = (l) => l[floor(Math.random() * l.length)], ease = (a, b, t) => { const k = min(1, max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const image = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
const soon = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
const angle = (a) => (a < 0 ? `l${-a}` : `${a}`), turned = (god, a) => `${MORE}t-${god}-${angle(a)}.webp`, swing = (a) => { const l = []; for (let v = abs(a); v >= 0; v -= 7) l.push(v && v * Math.sign(a)); return l; };

/** What everything is called on Zeus's list. */
export const CALLED = { zeus: "Zeus’s Number", brave: "Hero or God", sun: "Close to the Sun", greeks: "Beware of Greeks", bill: "Who’s Paying?", gym: "Hercules’ Gym", riddles: "Riddles", flood: "The Flood", hearts: "Matchmaking", arrows: "Bullseye", primes: "Prime Suspects", tablet: "Broken Tablet", coins: "The Ferryman", sheep: "Cyclops Vision", slices: "Ambrosia", midas: "Midas Touch", dial: "The Sundial", floor: "Thunder Floor", scales: "The Weigh-In", throne: "The Throne" };

/** Zeus on his bolt is drawn, not painted: edges as sharp as the screen is. */
const EDGE = "M0 92L262 24L250 52L640 0L592 74L960 38L908 108L1400 108L724 248L766 166L338 196L396 122L86 104Z", BELLY = "M0 92L300 88L292 62L668 52L640 104L980 80L1400 108L724 248L766 166L338 196L396 122L86 104Z";
const boltSvg = (d, id) => `<svg viewBox="-20 -20 1440 290"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".45" stop-color="#ffd23e"/><stop offset="1" stop-color="#e08a12"/></linearGradient></defs><path d="${d}" transform="translate(0 13)" fill="#b8660c" stroke="#b8660c" stroke-width="7" stroke-linejoin="round"/><path d="${d}" fill="url(#${id})" stroke="#fffbe6" stroke-width="7" stroke-linejoin="round"/><path d="M30 91L300 88L292 62L668 52L640 104L980 80L1350 107" fill="none" stroke="#fffdf0" stroke-width="5" opacity=".9"/></svg>`;

export function makeShow({ stage, hold, life, players }) {
  const fill = (t, w = {}) => t.replace(/\{(\w+)\}/g, (_, k) => w[k] ?? ""), used = new Set(), spare = (key, l) => { const left = l.map((_, i) => i).filter((i) => !used.has(key + i)), i = one(left.length ? left : l.map((_, i) => i)); used.add(key + i); return l[i]; };
  const short = (p) => { const [a, b] = p.name.trim().split(/\s+/); return /^\d+$/.test(b || "") ? `${a} ${b}` : a; };
  /** Runs frame(seconds) until long is up, or a press. */
  const roll = async (long, frame) => { let on = true, start = 0, last = 0; const step = (now) => { if (!on) return; start ||= now; if (now - last > 15) { last = now; frame((now - start) / 1000); } requestAnimationFrame(step); }; requestAnimationFrame(step); await hold(long * 1000, true); on = false; };

  /* ---------- the gods arrive ---------- */
  async function arrive() {
    const N = players.length, els = [...stage.querySelectorAll(".sg-p")]; stage.classList.add("arriving");
    els.forEach((el, i) => { const order = [0, 3, 1, 5, 2, 6, 4, 7][i % 8]; el.style.setProperty("--at", `${.3 + order * .28}s`); el.style.setProperty("--from", `${i < N / 2 ? -1150 : 1150}px`); el.querySelector(".sg-god").append(h("img", { class: "sg-lift-cloud", src: `${PIX}film/cloud${i % 4}.webp`, alt: "" })); });
    sfx("title"); await hold(1800 + min(8, N) * 280 + 1500, true); stage.classList.remove("arriving"); stage.querySelectorAll(".sg-lift-cloud").forEach((e) => e.remove());
  }

  /* ---------- Zeus picks tonight's games ---------- */
  async function picks(list) {
    const step = Math.min(248, 1480 / list.length), x0 = 800 - step * (list.length - 1) / 2, bubble = h("div", { class: "sg-bubble on" }, "I threw these at random.\nI throw everything at random.");
    const discs = list.map(({ id, sort }, i) => h("div", { class: "sg-medal", style: { left: `${x0 + i * step}px`, top: `${i % 2 ? 452 : 372}px` } }, h("div", { class: "sg-coin" }, h("div", { class: "sg-heads" }, h("b", {}, "?")), h("div", { class: "sg-tails" }, godEl(HOST[id]))), h("div", { class: "sg-medname" }, CALLED[id]), h("small", {}, sort)));
    const card = h("div", { class: "sg-picks" }, h("div", { class: "sg-named" }, "Zeus Picks Tonight’s Games"), discs, h("div", { class: "sg-picker" }, godEl("zeus"), bubble)); stage.classList.add("titling"); stage.append(card);
    let skip = false; const go = () => { skip = true; }; window.addEventListener("keydown", go); stage.addEventListener("click", go);
    await hold(900); for (const [i, d] of discs.entries()) { if (!life.alive) break; if (!skip) { strike(stage, x0 + i * step, (i % 2 ? 452 : 372) - 70); sfx(i % 2 ? "zap" : "thunder"); await hold(140); } d.classList.add("hit"); if (!skip) await hold(620); }
    window.removeEventListener("keydown", go); stage.removeEventListener("click", go); await hold(3400, true); card.remove(); stage.classList.remove("titling");
  }

  /* ---------- somebody flies past ---------- */
  const sky = () => { const l = players.slice().sort((a, b) => b.score - a.score); return { lead: short(l[0]), last: short(l[l.length - 1]) }; };
  async function fly(only = "") {
    const kinds = ["bolt", "sandal", "chariot", "cloud"].filter((k) => !used.has("fly" + k)); if (!kinds.length) for (const k of ["bolt", "sandal", "chariot", "cloud"]) used.delete("fly" + k); const kind = only || one(kinds.length ? kinds : ["bolt", "sandal", "chariot", "cloud"]); used.add("fly" + kind);
    const cloud = kind === "cloud" ? spare("cl", FLY.cloud) : null, god = cloud ? cloud[0] : FLY[kind].god, words = fill(cloud ? cloud[1] : spare(kind, FLY[kind].say), sky()).split("|");
    const [big, mark] = await soon(Promise.all([image(`${PIX}big-${god}.webp`), image(`${MORE}sign-${god}.svg`)]), 3000) || []; if (!life.alive || !big) return; big.className = "sg-flyer"; big.alt = "";
    const root = h("div", { class: `sg-fly ${kind}` }), rider = (x, y, d) => { const e = h("div", { class: "sg-rider", style: { left: `${x}px`, top: `${y}px`, "--d": `${d}px` } }, big); return e; }, ride = (n, x, y, w) => h("img", { class: "sg-pic", src: `${MORE}${n}.webp`, alt: "", style: { left: `${x}px`, top: `${y}px`, width: `${w}px` } });
    const letters = (cls) => h("div", { class: `sg-sky-text ${cls}` }, words.map((w) => h("div", {}, [...w].map((c) => h("span", {}, c)))));
    let inner, tick = () => {}, len = 6.4, hx = 1190;
    if (kind === "bolt") {
      const text = letters(""), arcs = h("div", { class: "sg-arcs", html: '<svg viewBox="0 0 900 200"><polyline stroke="#ffd84a" stroke-width="11"/><polyline stroke="#fff" stroke-width="4.5"/></svg>' }); root.append(arcs, h("div", { class: "sg-boltpic", html: boltSvg(EDGE, "sgb1") }), inner = rider(20, 34, 132), h("div", { class: "sg-boltpic", html: boltSvg(BELLY, "sgb2") }), text); let was = -1;
      tick = (u) => { const f = floor(u * 14); if (f === was) return; was = f; const r = (n) => { const v = sin(f * 91.7 + n * 47.3) * 43758.5; return v - floor(v); }, pts = Array.from({ length: 13 }, (_, i) => `${900 - i * 75},${100 + (i ? ((i % 2 ? -1 : 1) * (10 + r(i) * 30)) : 0)}`).join(" "); arcs.querySelectorAll("polyline").forEach((p) => p.setAttribute("points", pts)); arcs.style.opacity = u < 1.1 || u > 4.6 ? 1 : r(3) > .6 ? .5 : 0; };
    } else if (kind === "sandal") {
      hx = 1000; const card = h("div", { class: "sg-parcel" }, h("div", { class: "sg-strings", html: '<svg viewBox="0 0 560 120"><path d="M130 -34L20 118M440 -14L540 118" fill="none" stroke="#6f4a10" stroke-width="8"/><path d="M130 -34L20 118M440 -14L540 118" fill="none" stroke="#f0cd80" stroke-width="4"/></svg>' }), h("div", {}, words.map((w) => h("div", {}, w)))); root.append(card, ride("sandal", -250, -150, 520), inner = rider(68, 78, 122), ride("sandal-f", -250, -150, 520)); tick = (u) => { card.style.transform = `rotate(${sin(u * 2.4) * 2.4}deg)`; };
    } else if (kind === "chariot") {
      hx = 1130; const n = 44, W = 40 + max(...words.map((w) => w.length)) * 27, flag = h("div", { class: "sg-flag", style: { width: `${W}px`, left: `${-W - 236}px` } }, Array.from({ length: n }, (_, i) => h("i", { style: { left: `${i * W / n}px`, width: `${W / n + .8}px` } }, h("b", { style: { left: `${-i * W / n}px`, width: `${W}px` } }, words.join(" "))))); const parts = [...flag.children];
      root.append(flag, h("div", { class: "sg-rope", html: '<svg viewBox="0 0 90 130"><path d="M2 6L84 62L2 124" fill="none" stroke="#6f4a10" stroke-width="7"/><path d="M2 6L84 62L2 124" fill="none" stroke="#f0cd80" stroke-width="3.5"/></svg>' }), ride("chariot", -240, -110, 560), inner = rider(-124, 30, 108), ride("chariot-f", -240, -110, 560)); tick = (u) => parts.forEach((e, i) => { const s = 1 - i / n; e.style.transform = `translateY(${(sin(u * 6.4 - s * 6.6) * (3 + 15 * s) * min(1, s * 3)).toFixed(1)}px)`; });
    } else { const c = one([0, 2, 3]), puff = (cls) => h("img", { class: `sg-puff ${cls}`, src: `${PIX}film/cloud${c}.webp`, alt: "" }); root.append(puff("p-back"), inner = rider(0, 34, 134), puff("p-front"), letters("")); }
    const view = stage.getBoundingClientRect(), k = view.width / 1600, edge = max(0, (innerWidth / k - 1600) / 2), x0 = -620 - edge, out = 1600 + edge + 1300; stage.classList.add("flyby"); stage.append(root); sfx(kind === "bolt" ? "thunder" : kind === "chariot" ? "title" : kind === "sandal" ? "up" : "wave");
    const spans = [...root.querySelectorAll(".sg-sky-text span")], wipe = mark ? h("div", { class: "sg-mark" }, mark) : null, at = 1.5 + spans.length * .028; if (wipe) { mark.alt = godName(god); (root.querySelector(".sg-sky-text, .sg-parcel > div + div") || root).append(wipe); } // they sign what they said
    const y0 = kind === "sandal" ? 215 : 265;
    await roll(len, (u) => {
      const x = u < 1.3 ? x0 + (hx - x0) * (1 - pow(1 - u / 1.3, 2.6)) : u < 5 ? hx + (u - 1.3) * 28 : hx + 104 + (out - hx) * pow((u - 5) / 1.4, 2.4), flap = sin(u * (kind === "sandal" ? 9 : 3)), y = y0 + (kind === "sandal" ? -flap * 9 : sin(u * 2.6) * 13) - pow(max(0, u - 5), 2) * 60;
      root.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(kind === "bolt" ? -5 + sin(u * 3) * 2.4 : kind === "sandal" ? -4 + flap * 1.6 : sin(u * 2.2) * 1.8).toFixed(2)}deg)`; inner.style.transform = `translateY(${(sin(u * 5) * 2.5).toFixed(1)}px) rotate(${(sin(u * 3.1) * 3).toFixed(1)}deg)`; tick(u);
      spans.forEach((e, i) => { const a = ease(1 + i * .028, 1.2 + i * .028, u); e.style.opacity = a; e.style.transform = a < 1 ? `translateY(${(1 - a) * -30}px) scale(${1 + (1 - a) * .8})` : ""; }); if (wipe) wipe.style.clipPath = `inset(-10% ${(104 - ease(at, at + .9, u) * 114).toFixed(1)}% -10% -10%)`;
    }); root.remove(); stage.classList.remove("flyby");
  }

  /* ---------- a cut scene ---------- */
  let flips = 0;
  async function cut(id, w = {}) {
    const s = CUT[id], right = flips++ % 2, talk = s.cast.find((c) => c[5] === "talks"), who = talk[0], col = TINT[who], words = fill(spare(id, s.say), w).split("|");
    const pics = await soon(Promise.all([image(`${MORE}cut-${id}.webp`), image(`${MORE}sign-${who}.svg`), ...s.cast.map((c) => Promise.all((c === talk ? swing(c[4]) : [c[4]]).map((a) => image(turned(c[0], a)))))]), 5000); if (!life.alive || !pics?.[0]) return;
    const [paint, sign, ...heads] = pics, W = 860, k = W / 1300, H = s.h * k, left = right ? 1600 - 80 - W : 80, top = (900 - H) / 2 - 24, cx = right ? left / 2 + 12 : (left + W + 1600) / 2 - 12; paint.className = "sg-paint"; paint.alt = "";
    const chips = s.cast.map(([, x, y, d, , t, wet], i) => { const pw = d * 2.184, el = h("div", { class: `sg-head ${wet || ""}`, style: { left: `${x - pw / 2}px`, top: `${y - pw * .978}px`, width: `${pw}px` } }, heads[i].filter(Boolean)); [...el.children].forEach((e, j) => { e.alt = ""; e.style.opacity = j ? 0 : 1; }); return { el, talks: t === "talks", n: el.children.length }; });
    const scene = h("div", { class: "sg-cutpic", style: { left: `${left}px`, top: `${top}px`, width: "1300px", height: `${s.h}px` } }, paint, s.sign ? h("div", { class: "sg-nowserving" }, h("b", {}, s.sign[0]), h("span", {}, s.sign[1])) : null, s.board ? h("div", { class: "sg-lines" }, s.board.map((l) => h("div", {}, l))) : null, chips.map((c) => c.el));
    const said = words.map((l) => h("div", {}, l.trim().split(" ").map((x) => h("span", {}, x)))), wipe = h("div", { class: "sg-sign" }, sign || h("em", { style: { color: col } }, godName(who))), text = h("div", { class: "sg-said", style: { left: `${cx - 320}px` } }, said, wipe), cap = h("div", { class: "sg-cutcap", style: { left: `${left}px`, width: `${W}px`, top: `${top + H + 14}px` } }, fill(s.cap, w));
    const root = h("div", { class: "sg-cut" }, scene, cap, text); if (sign) sign.alt = godName(who); stage.append(root); sfx(s.snd); const spans = [...text.querySelectorAll("span")], done = 1.7 + spans.length * .15;
    await roll(max(6.4, done + 3), (t) => {
      const inn = ease(0, .6, t); root.style.opacity = inn; scene.style.transform = `translateY(${((1 - inn) * 40 + sin(t * 1.3) * 5).toFixed(1)}px) scale(${(k * (.95 + .05 * inn)).toFixed(4)})`;
      chips.forEach((c, i) => { const lift = c.talks ? ease(1.4, 1.7, t) : 0, hop = c.talks && t > 1.6 && t < done ? abs(sin((t - 1.6) * 9)) * 8 : 0; c.el.style.transform = `translateY(${(sin(t * 2 + i * 1.9) * 3 - hop).toFixed(1)}px) rotate(${(sin(t * 1.6 + i * 2.2) * 2.6).toFixed(2)}deg) scale(${(1 + lift * .1).toFixed(3)})`; if (c.talks) { const f = min(c.n - 1, floor(ease(1, 1.55, t) * c.n)); [...c.el.children].forEach((e, j) => { e.style.opacity = j === f ? 1 : 0; }); } });
      spans.forEach((e, i) => { const v = ease(1.6 + i * .15, 1.85 + i * .15, t); e.style.opacity = v; e.style.transform = v < 1 ? `translateY(${((1 - v) * 14).toFixed(1)}px)` : ""; }); wipe.style.clipPath = `inset(-10% ${(100 - ease(done, done + .9, t) * 104).toFixed(1)}% -10% -4%)`;
    }); root.style.transition = "opacity .3s"; root.style.opacity = 0; await hold(300); root.remove();
  }

  /* ---------- when ---------- */
  let turns = 0, shown = -1, cuts = 0, flies = 0, last = null; const seen = new Set();
  /** After a turn. res: [{ p, ok, by }], order: ids, quickest first. force "fly": between two parts of the game, somebody always flies past. */
  async function after(res, order, force = "") {
    if (!life.alive) return; if (force) { if (flies < 5) { flies++; shown = turns; await fly(); } return; }
    turns++; const could = [], low = min(...players.map((p) => p.score)), bottom = players.filter((p) => p.score === low), top = max(...players.map((p) => p.score)), tied = players.filter((p) => p.score === top && top > 0);
    res.forEach((r) => { r.p.run = r.ok ? (r.p.run || 0) + 1 : 0; }); const hot = res.find((r) => r.p.run === 3), hurt = res.find((r) => r.by <= -200), slow = order?.length > 2 && players.find((p) => p.id === order[order.length - 1]);
    if (hot) could.push(["spa", { p: short(hot.p) }]); if (hurt) could.push(["parcels", { p: short(hurt.p), x: -hurt.by }]); if (res.every((r) => !r.ok)) could.push(["school", {}]);
    if (turns > 2 && bottom.length === 1 && last && last !== bottom[0]) could.push(["wait", { p: short(bottom[0]) }]); if (turns > 3 && tied.length === 2) could.push(["couple", { p: short(tied[0]), q: short(tied[1]) }]); if (turns > 4 && slow && Math.random() < .35) could.push(["library", { p: short(slow) }]);
    if (bottom.length === 1) last = bottom[0]; const fresh = could.filter(([id]) => !seen.has(id));
    if (turns - shown < 3) return; if (fresh.length && cuts < 4) { const [id, w] = one(fresh); seen.add(id); cuts++; shown = turns; await cut(id, w); } else if (turns - shown > 3 && flies < 4) { flies++; shown = turns; await fly(); }
  }
  const demo = async (k) => { if (CUT[k]) await cut(k, { p: short(players[0]), q: short(players[players.length - 1]), x: 200 }); else if (FLY[k]) await fly(k); };
  return { arrive, picks, after, demo };
}
