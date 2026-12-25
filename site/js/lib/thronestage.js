// The throne room on the TV, for Outrank: The Empty Throne (Kevin 2026-12-25). The room, the board, the characters and the courtiers
// were all rendered once (tools/outrank/s-game.js), so a slow TV only ever slides pictures about: there is no live 3D.
// Laid out on a 1600 x 900 stage, scaled to the screen. The room's picture is 2000 x 1260, so it runs behind both bars and past the sides.
import { h, shuffle } from "./util.js";
import { mumble } from "./fx.js";
import { WHO, COURT_LINES } from "../data/courtiers.js";
import { spotOf, doorTiles, RINGS, THRONE, HAND, RANKS, TITLE } from "./court.js";

export const ART = "/brand/outrank/";
/* ---------- the camera the room was rendered with (S.board in tools/outrank/s-game.js) ---------- */
const EYE = [0, 19.5, 18.5], AT = [0, 0, -.35], F = 450 / Math.tan(40.5 * Math.PI / 360);
const fwd = (() => { const v = AT.map((a, i) => a - EYE[i]), l = Math.hypot(...v); return v.map((x) => x / l); })(), up = [0, -fwd[2], fwd[1]];
/** A point in the room (x right, y up, z towards us) on the stage: { x, y, s } where s = stage units for one unit there. */
export function project(x, y, z) {
  const d = [x - EYE[0], y - EYE[1], z - EYE[2]], depth = d[1] * fwd[1] + d[2] * fwd[2], v = d[1] * up[1] + d[2] * up[2], s = F / depth;
  return { x: 800 + d[0] * s, y: 450 - v * s, s };
}
const EDGE = [8, 6.64, 5.195, 3.75, 2.344], MID = [7.32, 5.92, 4.47, 3.05]; // where the rings start and stop on the board
/** Where a courtier stands on a tile. dx moves them sideways, for a fight. */
export function standing(t, dx = 0) {
  if (t === THRONE) return project(dx, .7, 1.35);
  const { r, a } = spotOf(t), q = a * 2 * Math.PI; return project(Math.cos(q) * MID[r] + dx, 0, Math.sin(q) * MID[r]);
}
const arc = (R, a, b, n = 6) => Array.from({ length: n + 1 }, (_, i) => { const q = (a + (b - a) * i / n) * 2 * Math.PI, p = project(Math.cos(q) * R, 0, Math.sin(q) * R); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; });
/** The outline of a tile, for lighting it up. */
export function outline(t) {
  if (t === THRONE) return "M" + Array.from({ length: 41 }, (_, i) => { const q = i / 40 * 2 * Math.PI, p = project(Math.cos(q) * 2.2, .2, Math.sin(q) * 2.2); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join("L") + "Z";
  const { r, a } = spotOf(t), w = .5 / RINGS[r]; return "M" + [...arc(EDGE[r], a - w, a + w), ...arc(EDGE[r + 1], a + w, a - w)].join("L") + "Z";
}
/** Where everybody sits, by door: the middle of their chip, and how wide it is. The front of the room is nearest, so it is bigger. */
const SEATS = [[1480, 425, 104], [1450, 690, 114], [150, 690, 114], [120, 425, 104], [290, 225, 98], [470, 152, 98], [1130, 152, 98], [1310, 225, 98]];
/** Where the losers go at midnight: clear of the winner in front and of the padlock. */
const CELL = [[720, 430], [1350, 430], [560, 484], [1200, 484], [1500, 484], [842, 484], [1020, 300]];
/** With nobody at the two side doors there is room for bigger people at the front. */
const seatAt = (door, l) => (l.some((x) => x.door === 0 || x.door === 3) ? SEATS[door] : { 1: [1436, 668, 150], 2: [164, 668, 150], 4: [290, 250, 112], 7: [1310, 250, 112] }[door] || SEATS[door]);

/* ---------- pictures ---------- */
const POSES = { calm: 0, talk: 1, cross: 2, shock: 3 };
/** A character: a chip d wide, in one of four moods. .mood(name) changes it. */
export function courtier(id, d, mood = "calm") {
  const el = h("div", { class: "th-c", style: { width: `${d * 1.775}px`, height: `${d * 2.15}px`, backgroundImage: `url(${ART}c-${id}.webp)` } });
  el.mood = (m) => { el.style.backgroundPosition = `${POSES[m] / 3 * 100}% 0`; return el; };
  return el.mood(mood);
}
/** A courtier's shield, w wide: rank n, or 0 for the back of it. */
export function shield(who, n, w) {
  const el = h("div", { class: "th-p", style: { width: `${w}px`, height: `${w * 304 / 240}px` } });
  el.rank = (k) => { el.style.backgroundPosition = `${WHO[who].i / 7 * 100}% ${[0, ...RANKS].indexOf(k) / 5 * 100}%`; return el; };
  return el.rank(n);
}
const PICS = {};
export const pic = (name) => (PICS[name] ||= new Promise((r) => { const i = new Image(); i.onload = () => r(true); i.onerror = () => { delete PICS[name]; r(false); }; i.src = `${ART}${name}.webp`; }));

/* ---------- the stage ---------- */
export function throneStage() {
  const over = document.createElementNS("http://www.w3.org/2000/svg", "svg"); over.setAttribute("viewBox", "0 0 1600 900"); over.setAttribute("class", "th-over");
  const pcs = h("div", { class: "th-pcs" }), seats = h("div", { class: "th-seats" }), hand = h("div", { class: "th-hand" }), hits = h("div", { class: "th-hits" }), pop = h("div", { class: "th-pop", "aria-live": "polite" }), king = h("div", { class: "th-king" });
  const el = h("div", { class: "th-stage" }, h("div", { class: "th-bg" }), over, king, pcs, seats, hits, hand, pop);
  let list = [], dead = false; const spots = new Map(), decks = {}; // spots: piece id -> its element
  const place = () => {
    if (dead) return;
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, tall = innerHeight > innerWidth;
    const k = tall ? innerWidth / 1010 : Math.min(w / 1600, innerHeight / (lp ? 800 : 947)); el.dataset.view = tall ? "tall" : lp ? "side" : "";
    el.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight * (tall ? .4 : .5) - (tall ? 530 : lp ? 462 : 470) * k}px) scale(${k})`;
  };
  addEventListener("resize", place);

  /** Everybody's place: [{ p, who (character), door }], seat 0 first. */
  function cast(l) {
    list = l.map((x) => ({ ...x })); l.forEach((x) => pic("c-" + x.who));
    seats.replaceChildren(...list.map((x, s) => {
      const [cx, cy, d] = seatAt(x.door, list); Object.assign(x, { cx, cy, d, chip: courtier(x.who, d), pts: h("span", { class: "th-pts" }, "0"), pips: h("i", { class: "th-pips" }) });
      x.el = h("div", { class: "th-seat", "data-s": s, style: { left: `${cx}px`, top: `${cy}px`, "--d": `${d}px`, "--c": WHO[x.who].col, zIndex: Math.round(cy) } }, x.chip, h("div", { class: "th-tag" }, h("b", {}, x.p.name), x.pts, x.pips), h("em", { class: "th-in", "aria-hidden": "true" }, "✓"));
      return x.el;
    }));
    // each door is a strip of its player's colour round the edge of the board
    over.innerHTML = list.map((x) => { const [a] = doorTiles(x.door), p = [...arc(8.02, a / 32, (a + 4) / 32, 14), ...arc(8.5, (a + 4) / 32, a / 32, 14)]; return `<path class="th-door" d="M${p.join("L")}Z" fill="${WHO[x.who].col}"/>`; }).join("") + '<g class="th-lit"></g>';
  }
  const lit = (tiles, cls = "") => { over.lastChild.innerHTML = tiles.map((t) => `<path class="${cls}" d="${outline(t)}"/>`).join(""); };
  const seatMark = (s, { ready, mood, out } = {}) => { const x = list[s]; if (ready !== undefined) x.el.classList.toggle("ready", ready); if (mood) x.chip.mood(mood); if (out !== undefined) x.el.classList.toggle("out", out); };
  /** Scores, and one small shield for each courtier who isn't in the dungeon. */
  const tally = (g) => list.forEach((x, s) => { x.pts.textContent = g.pts[s].toLocaleString(); const n = g.pieces.filter((p) => p.s === s && p.at !== null).length; x.pips.replaceChildren(...RANKS.map((_, i) => h("u", { class: i < n ? "" : "gone" }))); });

  /** Put every courtier where the game says. face(p) = may this screen show its rank? dx(p) = sideways shift. ms = how long the walk takes. */
  function show(g, { face = () => false, dx = () => 0, ms = 0 } = {}) {
    const on = new Set();
    for (const p of g.pieces) {
      if (p.at === HAND || p.at === null || (p.at === THRONE && !dx(p))) continue;
      on.add(p.id);
      const at = standing(p.at, dx(p)), n = p.k || face(p) ? p.n : 0, w = 1.5 * at.s * (n ? 1.22 : 1.1);
      let e = spots.get(p.id);
      if (!e) {
        const x = list[p.s]; e = h("div", { class: "th-pc" }, h("div", { class: "th-hop" }, h("s", {}), shield(x.who, 0, 100))); spots.set(p.id, e); pcs.append(e);
        if (ms) { e.style.transform = `translate(${x.cx}px, ${x.cy}px) scale(.2)`; e.getBoundingClientRect(); }
      }
      const to = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) scale(${(w / 100).toFixed(3)})`;
      if (e.style.transform !== to) { e.style.transition = ms ? `transform ${ms}ms cubic-bezier(.4,.1,.3,1)` : "none"; if (ms && e.dataset.t !== `${p.at}`) e.firstChild.animate([{ transform: "none" }, { transform: "translateY(-46px)", offset: .5 }, { transform: "none" }], { duration: ms, easing: "ease-out" }); e.style.transform = to; }
      e.dataset.t = p.at; e.style.zIndex = Math.round(at.y); e.firstChild.lastChild.rank(n); e.classList.toggle("mine", !p.k && !!n);
    }
    for (const [id, e] of spots) if (!on.has(id)) { spots.delete(id); if (ms) e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).finished.catch(() => {}).then(() => e.remove()); else e.remove(); }
  }
  /** A courtier who lost: up in the air, over, and gone. */
  function topple(p) { const e = spots.get(p.id); if (!e) return; spots.delete(p.id); const side = Math.random() < .5 ? -1 : 1; e.style.zIndex = 990; e.firstChild.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${side * 90}px, -190px) rotate(${side * 200}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${side * 170}px, 160px) rotate(${side * 470}deg)`, opacity: 0 }], { duration: 800, easing: "cubic-bezier(.3,.2,.7,.9)" }).finished.catch(() => {}).then(() => e.remove()); }
  let kingId = null;
  /** Who is on the throne (a piece), wearing the crown. */
  function sit(p) {
    const id = p ? p.s : null; if (id === kingId && (!p || king.dataset.n === String(p.n))) return; const same = id === kingId; kingId = id;
    if (!p) { delete king.dataset.n; king.replaceChildren(); return; }
    king.dataset.n = p.n; const at = project(0, 2.3, .5), who = list[p.s].who;
    king.replaceChildren(h("div", { class: "th-onit" + (same ? "" : " new"), style: { left: `${at.x}px`, top: `${at.y}px` } }, courtier(who, 74), h("div", { class: "th-badge" }, shield(who, p.n, 52))));
  }

  /* ---------- the big moments ---------- */
  const flip = (e, n) => { e.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration: 130, fill: "forwards" }).finished.catch(() => {}).then(() => { e.rank(n); e.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: 160, fill: "forwards" }); }); };
  /** The courtiers who met, big, in the middle of the room. hidden = the ids nobody had seen yet. Returns { reveal(), done(winner, words), close() }. */
  function fight(who, hidden) {
    const w = Math.min(200, 1000 / who.length), cards = who.map((p) => { const x = list[p.s], s = shield(x.who, hidden.has(p.id) ? 0 : p.n, w); return { p, s, el: h("div", { class: "th-card", style: { width: `${w}px`, "--c": WHO[x.who].col } }, s, h("b", {}, x.p.cpu ? WHO[x.who].short.replace(/^t/, "T") : x.p.name)) }; });
    const words = h("p", { class: "th-words" }), box = h("div", { class: "th-fight" }, h("div", { class: "th-cards" }, cards.map((c) => c.el)), words); pop.replaceChildren(box); pop.className = "th-pop on";
    return { reveal: () => cards.forEach((c) => hidden.has(c.p.id) && flip(c.s, c.p.n)),
      done(won, text) { cards.forEach((c) => c.el.classList.add(c.p === won ? "won" : "lost")); words.textContent = text; words.classList.add("in"); }, close };
  }
  function close() { pop.className = "th-pop"; }
  /** Pick a line for a character: no repeats until they have said everything. */
  function line(s, moment, rival = "") { const who = list[s].who, key = who + moment; if (!decks[key]?.length) decks[key] = shuffle(COURT_LINES[who][moment]); return decks[key].pop().replaceAll("{rival}", rival); }
  /** A character says something: their face, with the words loose beside it. Returns how long it needs. */
  function say(s, text, mood = "talk") {
    const x = list[s], face = courtier(x.who, 250, mood), ms = Math.min(4300, 1300 + text.length * 48), talk = 260 + text.length * 34;
    pop.replaceChildren(h("div", { class: "th-say" }, face, h("div", {}, h("p", {}, text), h("small", {}, `${WHO[x.who].name} · ${x.p.name}`.replace(/^(.+) · \1$/, "$1"))))); pop.className = "th-pop on";
    mumble(WHO[x.who].mum, talk); let open = false; const t = setInterval(() => { if (!face.isConnected || dead) return clearInterval(t); open = !open; face.mood(open ? "talk" : mood === "talk" ? "calm" : mood); }, 130); setTimeout(() => { clearInterval(t); face.mood(mood === "talk" ? "calm" : mood); }, talk);
    return ms;
  }
  /** Big words across the room. */
  function call(big, small = "") { pop.replaceChildren(h("div", { class: "th-call" }, h("b", {}, big), small ? h("p", {}, small) : null)); pop.className = "th-pop on"; }

  /* ---------- playing on the TV itself ---------- */
  /** Let the player at this screen choose: a courtier, then a tile. moves(p) = the tiles they can reach. Resolves { id, to } or null to stay put. */
  function pick(g, s, moves) {
    return new Promise((resolve) => {
      const mine = g.pieces.filter((p) => p.s === s), who = list[s].who; let sel = null;
      const btn = (cls, label, onclick, kids, style) => h("button", { type: "button", class: cls, "aria-label": label, style, onclick }, kids);
      const end = (m) => { removeEventListener("keydown", key, true); removeEventListener("gamesroom:leave", bye); hits.replaceChildren(); hand.replaceChildren(); lit([]); resolve(m); }, bye = () => end(null);
      const choose = (p) => { sel = sel === p ? null : p; paint(); (hits.querySelector(".to") || hand.querySelector("button"))?.focus({ preventScroll: true }); };
      function paint() {
        const to = sel ? moves(sel) : [];
        lit(to, "can");
        const tileBtn = (t, cls, label, fn) => { const a = t === THRONE ? project(0, .9, 0) : standing(t), w = t === THRONE ? 130 : 62; return btn("th-hit " + cls, label, fn, null, { left: `${a.x - w / 2}px`, top: `${a.y - (t === THRONE ? 95 : 44)}px`, width: `${w}px`, height: `${t === THRONE ? 150 : 62}px` }); };
        const foe = (t) => g.pieces.find((p) => p.at === t && p.s !== s);
        hits.replaceChildren(...mine.filter((p) => p.at >= 0 && moves(p).length && !to.includes(p.at)).map((p) => tileBtn(p.at, "me" + (p === sel ? " sel" : ""), `Move the ${TITLE[p.n]}`, () => choose(p))),
          ...to.map((t) => tileBtn(t, "to" + (foe(t) ? " foe" : ""), t === THRONE ? "The throne" : foe(t) ? `Attack ${list[foe(t).s].p.name}` : "Move here", () => end({ id: sel.id, to: t }))));
        hand.replaceChildren(h("div", { class: "th-row" }, mine.map((p) => { const free = p.at === HAND && moves(p).length, c = btn("th-pick" + (p === sel ? " sel" : "") + (p.at === null ? " gone" : p.at >= 0 ? " out" : ""), `${TITLE[p.n]}${p.at === null ? ", in the dungeon" : p.at >= 0 ? ", on the board" : ""}`, () => choose(p), [shield(who, p.n, 64)]); c.disabled = !free && !(p.at >= 0 && moves(p).length); return c; })),
          h("p", {}, sel ? (sel.at === HAND ? `Pick a gold tile by your door for the ${TITLE[sel.n]}.` : `Pick a gold tile for the ${TITLE[sel.n]}.`) : "Pick one of your courtiers."), btn("th-stay", "Stay put", () => end(null), "Stay put"));
      }
      // arrow keys and a TV remote: the nearest thing in that direction
      const key = (e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if ((e.key === "Escape" || e.key === "Backspace") && sel) { e.preventDefault(); e.stopPropagation(); sel = null; paint(); hand.querySelector("button:not(:disabled)")?.focus({ preventScroll: true }); return; }
        const cur = document.activeElement; if (!d || !el.contains(cur)) return;
        const mid = (b) => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [x, y] = mid(cur); let best = null, low = 1e9;
        for (const b of el.querySelectorAll("button:not(:disabled)")) { if (b === cur) continue; const [bx, by] = mid(b), go = (bx - x) * d[0] + (by - y) * d[1], off = Math.abs((bx - x) * d[1]) + Math.abs((by - y) * d[0]); if (go > 4 && go + off * 2.2 < low) { low = go + off * 2.2; best = b; } }
        if (best) { e.preventDefault(); e.stopPropagation(); best.focus({ preventScroll: true }); }
      };
      addEventListener("keydown", key, true); addEventListener("gamesroom:leave", bye);
      paint(); (hits.querySelector("button") || hand.querySelector("button:not(:disabled)"))?.focus({ preventScroll: true });
    });
  }

  /* ---------- midnight ---------- */
  /** The new king or queen, in front of a dungeon with everybody else in it. */
  function midnight(champ, title, words) {
    const losers = list.map((x, s) => s).filter((s) => s !== champ), n = losers.length, d = n > 5 ? 118 : 132, c = list[champ];
    const top = h("div", { class: "th-champ" }, courtier(c.who, 250), h("img", { class: "th-crown", src: ART + "crown.webp", alt: "" }));
    pop.replaceChildren(h("div", { class: "th-end" }, h("div", { class: "th-cell" }), losers.map((s, i) => { const k = courtier(list[s].who, d, i % 2 ? "shock" : "cross"); k.classList.add("th-inmate"); [k.style.left, k.style.top] = CELL[i].map((v) => v + "px"); k.style.animationDelay = `${i * -.37}s`; return k; }), h("div", { class: "th-bars" }), top, h("div", { class: "th-title" }, h("b", {}, title), h("p", {}, words))));
    pop.className = "th-pop on end"; return top.firstChild;
  }
  place();
  return { el, place, cast, lit, seatMark, tally, show, topple, sit, fight, line, say, call, close, pick, midnight, name: (s) => list[s].p.name, off() { dead = true; removeEventListener("resize", place); } };
}
