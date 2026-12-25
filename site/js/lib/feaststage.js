// Chess on the TV: The King's Feast (Kevin's pick 2026-12-26). The board lies on a castle banquet table and two little armies ride the carved pieces:
// White is the red army on the left, Black the blue army on the right, so the board never has to turn round. Taking a piece plays a scene (feastclash.js).
// The stage is 1600 x 900 units, scaled to the screen; the table is painted in tools/chess/medieval/paint.py. Same calls as the plain board (chess3d.js).
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { play as sound } from "./fx.js";
import { SIZE, clash, clashReady, fetchPics } from "./feastclash.js";

const NS = "http://www.w3.org/2000/svg", s = (tag, at, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); e.append(...kids); return e; };
// The corners of the squares on the painted table: back left, back right, front right, front left.
const Q = [[487.5, 333.6], [1114.8, 333.6], [1275, 732.8], [319.5, 732.8]];
const M = (() => { // from squares (0 to 8 each way) to the stage
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = Q, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d;
  return [x1 - x0 + g * x1, x3 - x0 + k * x3, x0, y1 - y0 + g * y1, y3 - y0 + k * y3, y0, g, k];
})();
/** From squares (0 to 8 each way) to the stage. */
export const at = (u, v) => { const a = u / 8, b = v / 8, w = M[6] * a + M[7] * b + 1; return [(M[0] * a + M[1] * b + M[2]) / w, (M[3] * a + M[4] * b + M[5]) / w]; };
const FILES = "abcdefgh", sqName = (i) => FILES[i & 7] + (8 - (i >> 3)), NAME = { p: "pawn", r: "rook", n: "knight", b: "bishop", q: "queen", k: "king" };
const col = (i) => 7 - (i >> 3), row = (i) => i & 7; // across the table = the rank, towards you = the file
const quad = (i, m = 0) => { const x = col(i), y = row(i); return [at(x + m, y + m), at(x + 1 - m, y + m), at(x + 1 - m, y + 1 - m), at(x + m, y + 1 - m)]; };
const pts = (q) => q.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
const GROW = { P: 1.14, R: 1.3, N: 1.38, B: 1.5, Q: 1.55, K: 1.58 }, BASE = 200;
const key = (p) => (p === p.toUpperCase() ? "w" : "b") + p.toUpperCase();
/** Where a piece stands: the middle of its base, its height, and how near it is. */
function spot(i, p) {
  const x = col(i), y = row(i), [cx, cy] = at(x + .5, y + .5), w = at(x + 1, y + .5)[0] - at(x, y + .5)[0], tall = w * .98 * GROW[p.toUpperCase()];
  return { x: cx, y: cy + SIZE[key(p)][2] * tall * .17, k: tall / BASE, z: 10 + y * 10 + x };
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** Fetches the table and both armies, so they are there when the lobby closes. The scenes carry on loading behind. */
export const feastReady = () => { const all = fetchPics(["hall", ...Object.keys(SIZE)]); all.then(clashReady); return Promise.race([all, new Promise((r) => setTimeout(r, 8000))]); };

/** seats: { w, b } the two players. */
export function feastStage(body, seats) {
  const squares = [], pieces = new Map();
  const marks = s("svg", { class: "fe-marks", viewBox: "0 0 1600 900", "aria-hidden": "true" }), grid = h("div", { class: "fe-grid", role: "grid", "aria-label": "Chess board" }), men = h("div", { class: "fe-men" }), top = s("svg", { class: "fe-marks fe-top", viewBox: "0 0 1600 900", "aria-hidden": "true" });
  for (let i = 0; i < 64; i++) {
    const q = quad(i), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), l = Math.min(...xs), t = Math.min(...ys), w = Math.max(...xs) - l, hh = Math.max(...ys) - t;
    const b = h("button", { type: "button", class: "fe-sq", "data-i": i, disabled: true, "aria-label": sqName(i), style: { left: `${l}px`, top: `${t}px`, width: `${w}px`, height: `${hh}px`, clipPath: `polygon(${q.map(([x, y]) => `${((x - l) / w * 100).toFixed(2)}% ${((y - t) / hh * 100).toFixed(2)}%`).join(",")})` } });
    squares.push(b); grid.append(b);
  }
  const names = s("svg", { class: "fe-marks fe-names", viewBox: "0 0 1600 900", "aria-hidden": "true" });
  for (let k = 0; k < 8; k++) { const [x, y] = at(k + .5, 8), t = s("text", { x, y: y + 17 }, String(k + 1)), [x2, y2] = at(0, k + .5), t2 = s("text", { x: x2 - 13, y: y2 + 5 }, FILES[k]); names.append(t, t2); }
  const title = h("b", { class: "fe-title" }), sub = h("span", { class: "fe-sub" }), act = h("div", { class: "fe-act" }), side = {};
  const seat = (c) => { const p = seats[c], got = h("div", { class: "fe-got" }), el = h("div", { class: `fe-seat ${c}` }, chipEl(p, "fe-chip"), h("div", { class: "fe-who" }, h("b", {}, p.name), h("span", {}, c === "w" ? "Red army" : "Blue army")), got); side[c] = { el, got }; return el; };
  const bar = h("div", { class: "fe-bar" }, seat("w"), h("div", { class: "fe-say", "aria-live": "polite" }, title, sub, act), seat("b"));
  const stage = h("div", { class: "fe-stage", id: "fe" }, h("i", { class: "fe-hall" }), h("i", { class: "fe-glow" }), h("i", { class: "fe-glow two" }), h("i", { class: "fe-glow three" }), marks, names, grid, men, top);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    // The board fills the middle 60% of the painting, so a squarer screen just sees less of the table round it.
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1130, innerHeight / 900), k2 = Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${(innerHeight - 900 * k) / 2}px) scale(${k})`; bar.style.setProperty("--k", `${k2}px`);
  };
  body.replaceChildren(stage, bar); place(); placed = true; window.addEventListener("resize", place);

  const stand = (o, k = 1) => `translate(${o.x}px, ${o.y}px) scale(${o.k * k})`;
  function make(p, i) {
    const [w, m] = SIZE[key(p)], o = spot(i, p), img = h("img", { src: `/brand/chess/${key(p)}.webp`, alt: "", draggable: "false", style: { height: `${BASE}px`, width: `${w * BASE}px`, left: `${-m * w * BASE}px`, transformOrigin: `${m * 100}% 100%`, animationDelay: `${-(i * 37 % 40) / 10}s` } });
    const f = SIZE[key(p)][2] * BASE, el = h("div", { class: "fe-man", style: { transform: stand(o), zIndex: o.z } }, h("i", { class: "fe-shade", style: { width: `${f * 1.45}px`, height: `${f * .6}px`, left: `${-f * .66}px`, top: `${-f * .43}px` } }), h("div", { class: "fe-hop" }, img));
    men.append(el); return { el, p, i, hop: el.lastChild };
  }
  function setPieces(b) { for (const x of pieces.values()) x.el.remove(); pieces.clear(); b.forEach((p, i) => { if (p) pieces.set(i, make(p, i)); }); }

  let choose = null; // what a click on a square does right now
  function paint({ b, pick = null, ms = [], last = null, checkSq = -1, hint = null }) {
    let from = null;
    const draw = () => {
      marks.replaceChildren(); top.replaceChildren();
      if (last) [last.from, last.to].forEach((i) => marks.append(s("polygon", { points: pts(quad(i, .02)), class: "last" })));
      if (checkSq >= 0) marks.append(s("polygon", { points: pts(quad(checkSq, .02)), class: "check" }));
      if (from != null) marks.append(s("polygon", { points: pts(quad(from, .02)), class: "from" }));
      const dests = from != null ? ms.filter((m) => m.from === from) : [];
      for (const m of dests) {
        if (m.cap || m.ep > 0) marks.append(s("polygon", { points: pts(quad(m.to, .06)), class: "take" }));
        else { const [x, y] = at(col(m.to) + .5, row(m.to) + .5), r = (at(col(m.to) + 1, row(m.to) + .5)[0] - at(col(m.to), row(m.to) + .5)[0]) * .17; for (const layer of [marks, top]) layer.append(s("ellipse", { cx: x, cy: y, rx: r, ry: r * .62, class: "dot" })); } // faintly through a tall piece in front
      }
      for (const x of pieces.values()) { x.el.classList.toggle("can", !!pick && from == null && ms.some((m) => m.from === x.i)); x.el.classList.toggle("picked", x.i === from); x.el.classList.toggle("doomed", dests.some((m) => (m.ep > 0 ? m.ep : m.to) === x.i)); }
      squares.forEach((sq, i) => {
        const mine = pick && ms.some((m) => m.from === i), d = dests.find((m) => m.to === i), p = b[i];
        sq.disabled = !(mine || d); sq.className = "fe-sq" + (from === i ? " from" : "") + (d ? " dest" : "") + (mine ? " can" : "");
        sq.setAttribute("aria-label", `${sqName(i)}${p ? ` ${key(p)[0] === "w" ? "red" : "blue"} ${NAME[p.toLowerCase()]}` : ""}`);
        sq.onclick = mine || d ? () => choose(i) : null;
      });
      hint?.(from, dests);
    };
    choose = (i) => { const d = from != null && ms.find((m) => m.from === from && m.to === i); if (d) { choose = null; from = null; ms = []; pick(d); return; } if (!ms.some((m) => m.from === i)) return; from = from === i ? null : i; draw(); if (from != null) { sound("click"); squares.find((q) => q.classList.contains("dest"))?.focus({ preventScroll: true }); } };
    draw();
    if (pick) squares.find((q) => !q.disabled)?.focus({ preventScroll: true });
  }
  // The pieces stand taller than their squares: a click on a rider counts as a click on its square.
  stage.addEventListener("click", (e) => {
    if (e.target.closest("button") || !choose) return;
    const hit = [...pieces.values()].filter((x) => { const r = x.hop.firstChild.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && !squares[x.i].disabled; }).sort((a, z) => z.el.style.zIndex - a.el.style.zIndex)[0];
    if (hit) choose(hit.i);
  });

  /** One piece goes across the table in its own way. */
  function travel(x, to, part = 1) {
    const kind = x.p.toLowerCase(), a = spot(x.i, x.p), b = spot(to, x.p), far = Math.hypot(b.x - a.x, b.y - a.y), hops = kind === "n" ? 1 : kind === "p" || kind === "k" ? Math.max(1, Math.round(far / 95)) : 0, ms = Math.min(1000, 430 + far * .75), n = 24, up = (kind === "n" ? 75 : 30) / a.k;
    const o = (u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, k: a.k + (b.k - a.k) * u }), ease = (t) => (t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
    x.el.style.zIndex = Math.max(a.z, b.z) + (kind === "n" ? 80 : 5);
    x.el.animate(Array.from({ length: n + 1 }, (_, j) => ({ transform: stand(o(ease(j / n) * part)) })), { duration: ms, fill: "forwards" });
    const way = Math.sign(b.x - a.x) || 1;
    x.hop.animate(Array.from({ length: n + 1 }, (_, j) => { const u = j / n, t = ease(u), y = hops ? Math.abs(Math.sin(t * Math.PI * hops)) * up : 0, lean = hops ? Math.cos(t * Math.PI * hops * 2) * 0 + Math.sin(t * Math.PI * 2 * hops) * -7 * way : Math.sin(u * Math.PI) * 7 * way; return { transform: `translateY(${-y}px) rotate(${lean}deg)` }; }), { duration: ms });
    sound(kind === "n" ? "gallop" : kind === "r" ? "rake" : "swipe", { vol: kind === "r" ? .35 : .7 });
    return ms;
  }
  const settle = (x, to) => { x.i = to; pieces.set(to, x); const o = spot(to, x.p); x.el.getAnimations().forEach((a) => a.cancel()); x.el.style.transform = stand(o); x.el.style.zIndex = o.z; };

  async function move(b0, b1, m) {
    const x = pieces.get(m.from), takenAt = m.ep ? m.ep : b0[m.to] ? m.to : -1, victim = takenAt >= 0 ? pieces.get(takenAt) : null, got = takenAt >= 0 ? b0[takenAt] : "";
    if (!x) { setPieces(b1); return got; }
    pieces.delete(m.from);
    if (victim) {
      const ms = travel(x, m.to, .72); await wait(ms * .72); if (!stage.isConnected) return got;
      await clash(x.p, got); if (!stage.isConnected) return got;
      pieces.delete(takenAt); victim.el.remove(); settle(x, m.to); sound("chess");
      x.hop.animate([{ transform: "translateY(-40px)" }, { transform: "translateY(0)", easing: "ease-out", offset: .4 }, { transform: "translateY(-14px)", offset: .7 }, { transform: "none" }], { duration: 460, easing: "ease-in" });
      await wait(350);
    } else {
      const ms = travel(x, m.to); await wait(ms); settle(x, m.to); sound("chess");
      if (m.castle) { const r = pieces.get(m.castle[0]); if (r) { pieces.delete(m.castle[0]); const t = travel(r, m.castle[1]); await wait(t); settle(r, m.castle[1]); sound("chess"); } }
      await wait(150);
    }
    if (b1[m.to] !== x.p) { // a pawn that got to the far end is crowned
      sound("warhorn"); const q = make(b1[m.to], m.to); x.el.remove(); pieces.set(m.to, q); q.el.classList.add("crowned");
      q.hop.animate([{ transform: "translateY(-120px) scale(.4) rotate(-200deg)", opacity: 0 }, { transform: "translateY(-30px) scale(1.3) rotate(0deg)", opacity: 1, offset: .55 }, { transform: "none" }], { duration: 900, easing: "ease-out" }); await wait(950);
    }
    return got;
  }
  return {
    el: stage, setPieces, paint, move, face() {}, live: () => stage.isConnected,
    /** Whose turn it is lights up, and what each army has taken stands beside its player, best first. */
    seats(turn, taken) {
      for (const c of ["w", "b"]) { const { el, got } = side[c], list = [...taken[c]].sort((a, z) => "qrbnp".indexOf(a.toLowerCase()) - "qrbnp".indexOf(z.toLowerCase()));
        el.classList.toggle("turn", turn === c); if (got.dataset.k !== list.join("")) { const more = list.length > (got.dataset.k || "").length; got.dataset.k = list.join(""); got.classList.toggle("many", list.length > 8); got.replaceChildren(...list.map((p) => h("img", { src: `/brand/chess/${key(p)}.webp`, alt: NAME[p.toLowerCase()] }))); if (more) { got.classList.remove("new"); void got.offsetWidth; got.classList.add("new"); } } }
    },
    say(text, small = "") { title.textContent = text; title.classList.toggle("long", text.length > 22); sub.textContent = small; },
    /** The end: the beaten king falls over, and the winners jump for joy. */
    async end(winner, kingSq) {
      if (!winner) return;
      const k = pieces.get(kingSq); await wait(350); sound("fall");
      if (k) { const way = winner === "w" ? 1 : -1; k.hop.style.transformOrigin = "0 -6px"; k.hop.animate([{ transform: "none" }, { transform: `rotate(${-9 * way}deg)`, offset: .25 }, { transform: `rotate(${84 * way}deg)`, offset: .72, easing: "ease-out" }, { transform: `rotate(${74 * way}deg)`, offset: .86 }, { transform: `rotate(${82 * way}deg)` }], { duration: 1100, easing: "ease-in", fill: "forwards" }); }
      await wait(900); sound("victory");
      for (const x of pieces.values()) if (key(x.p)[0] === winner) x.hop.animate([{ transform: "none" }, { transform: "translateY(-46px) rotate(-5deg)", easing: "ease-in" }, { transform: "none" }], { duration: 520, delay: x.i * 41 % 400, iterations: 14, easing: "ease-out" });
      const rain = h("div", { class: "fe-rain" }, Array.from({ length: 70 }, (_, i) => h("i", { style: { left: `${(i * 137) % 1600}px`, "--t": `${2.6 + (i * 53 % 20) / 10}s`, "--w": `${(i * 29 % 24) / 10}s`, "--r": `${(i % 2 ? 1 : -1) * (400 + i * 31 % 500)}deg`, background: i % 3 ? (winner === "w" ? "#c22630" : "#2a45c4") : "#f0c050" } })));
      stage.append(rain); setTimeout(() => rain.remove(), 9000);
    },
    /** Where the button for the end goes (in place of the small line). */
    act, ending() { sub.remove(); act.dataset.own = "1"; },
  };
}
