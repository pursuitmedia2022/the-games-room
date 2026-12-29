// Chess on the TV: Night Bar, a 1930s cubist martini poster (Kevin's pick 2026-12-29). The board lies on a round bar table and turns to the side of
// whoever's go it is ("I need the board to turn around to be on the side of whoevers go it is"). White is the red side, Black the teal one.
// The bar is one painting; the board is a flat picture laid down with a matrix, and every piece is a picture standing on it, so a turn only moves things
// about. The stage is 1600 x 900 units, scaled to the screen. Pictures and SIZE: tools/chess/bar/paint.py. Taking a piece plays lib/barclash.js.
import { barLight } from "./barlight.js";
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { play as sound } from "./fx.js";
import { SIZE, clash, fetchPics } from "./barclash.js";

const NS = "http://www.w3.org/2000/svg", s = (tag, at, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); e.append(...kids); return e; };
const FILES = "abcdefgh", sqName = (i) => FILES[i & 7] + (8 - (i >> 3)), NAME = { p: "pawn", r: "rook", n: "knight", b: "bishop", q: "queen", k: "king" };
const key = (p) => (p === p.toUpperCase() ? "w" : "b") + p.toUpperCase();
const FOOT = { P: .72, R: .74, N: .76, B: .71, Q: .77, K: .79 }, BASE = 240, SIDE = { w: "red", b: "teal" }; // how much of its square a piece's foot covers
// The camera: looks down at 30 degrees from 19.4 squares away. A point is (x, y) in squares from the middle of the board, y away from you.
const F = 1984, D = 19.4, COS = Math.cos(Math.PI / 6), SIN = .5, CX = 800, CY = 472, EDGE = 600 / 131, PX = 131, THICK = 25;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** Fetches the bar and both sides, so they are there when the lobby closes. */
export const barReady = () => Promise.race([Promise.all([fetchPics(["scene", "board", "wedge-w", "wedge-b", "beam", ...Object.keys(SIZE)]), ...["400 20px Josefin Sans", "700 20px Josefin Sans", "400 20px Federo"].map((f) => document.fonts?.load(f))]), wait(8000)]);

/** seats: { w, b } the two players. */
export function barBoard(body, seats) {
  let turn = 0, zoom = 1; // how far the board has turned (Math.PI = teal is on this side), and how close the camera is
  const at = (x, y) => { const c = Math.cos(turn), n = Math.sin(turn), X = x * c - y * n, Y = x * n + y * c, w = D + Y * COS, f = F * zoom; return [CX + f * X / w, CY - f * Y * SIN / w, f / w, X, Y]; };
  const mid = (i) => at((i & 7) - 3.5, 3.5 - (i >> 3));
  const quad = (i, m = 0) => { const x = (i & 7) - 4, y = 4 - (i >> 3); return [[x + m, y - m], [x + 1 - m, y - m], [x + 1 - m, y - 1 + m], [x + m, y - 1 + m]].map(([a, b]) => at(a, b)); };
  const pts = (q) => q.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  /** Where a piece stands: the middle of its foot, its size, and how near it is. */
  const spotAt = (x, y, p) => { const [sx, sy, w, X, Y] = at(x, y), foot = FOOT[p.toUpperCase()] * w; return { x: sx, y: sy + foot * .24, k: foot / SIZE[key(p)][2] / BASE, z: 100 - Math.round(Y * 10), left: X > 0 }; };
  const spot = (i, p) => spotAt((i & 7) - 3.5, 3.5 - (i >> 3), p);

  const squares = [], pieces = new Map(), svg = (cls) => s("svg", { class: `fe-marks ${cls}`, viewBox: "0 0 1600 900", "aria-hidden": "true" });
  const marks = svg(""), names = svg("fe-names"), grid = h("div", { class: "fe-grid", role: "grid", "aria-label": "Chess board" }), men = h("div", { class: "fe-men" });
  const under = svg("fe-under"), faces = [0, 1, 2, 3].map(() => s("polygon")), rims = s("polygon", { class: "shade" }), lay = h("img", { class: "fe-lay", src: "/brand/chess/bar/board.webp", alt: "", draggable: "false" }); under.append(rims, ...faces);
  for (let i = 0; i < 64; i++) { const b = h("button", { type: "button", class: "fe-sq", "data-i": i, disabled: true, "aria-label": sqName(i) }); squares.push(b); grid.append(b); }
  const label = [...FILES].flatMap((f, k) => [[f, () => at(k - 3.5, Math.cos(turn) > 0 ? -4.29 : 4.29)], [String(k + 1), () => at(Math.cos(turn) > 0 ? -4.29 : 4.29, k - 3.5)]]).map(([t, where]) => { const e = s("text", {}, t); names.append(e); return [e, where]; });

  /** Lays the board where the camera sees it now. */
  function lie() {
    const c = Math.cos(turn), n = Math.sin(turn), f = F * zoom / PX, a = [c * f, n * f], b = [n, -c].map((v) => v / PX); // a pixel of the picture is 1/131 of a square
    // across: X = (px c + py n) / 131, away: Y = (px n - py c) / 131, both from the middle of the picture
    lay.style.transform = `matrix3d(${[a[0] + CX * b[0] * COS, CY * b[0] * COS - F * zoom * SIN * b[0], 0, b[0] * COS, a[1] + CX * b[1] * COS, CY * b[1] * COS - F * zoom * SIN * b[1], 0, b[1] * COS, 0, 0, 1, 0, CX * D, CY * D, 0, D].join(",")})`;
    const E = EDGE, cs = [[-E, E], [E, E], [E, -E], [-E, -E]].map(([x, y]) => at(x, y));
    faces.forEach((e, k) => { const p = cs[k], q = cs[(k + 1) % 4], show = q[0] < p[0]; e.style.display = show ? "" : "none"; if (show) { const t = THICK / 130; e.setAttribute("points", pts([p, q, [q[0], q[1] + t * q[2]], [p[0], p[1] + t * p[2]]])); e.setAttribute("fill", k % 2 ? "#141518" : "#0c0c0e"); } });
    rims.setAttribute("points", pts(cs.map((p) => [p[0] + 16, p[1] + THICK / 130 * p[2] + 12])));
  }
  /** The squares you press, once the board lies still. */
  function lattice() {
    squares.forEach((b, i) => { const q = quad(i), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]), l = Math.min(...xs), t = Math.min(...ys), w = Math.max(...xs) - l, hh = Math.max(...ys) - t; Object.assign(b.style, { left: `${l}px`, top: `${t}px`, width: `${w}px`, height: `${hh}px`, clipPath: `polygon(${q.map(([x, y]) => `${((x - l) / w * 100).toFixed(2)}% ${((y - t) / hh * 100).toFixed(2)}%`).join(",")})` }); });
    for (const [e, where] of label) { const [x, y] = where(); e.setAttribute("x", x); e.setAttribute("y", y + 5); }
  }

  const title = h("b", { class: "fe-title" }), sub = h("span", { class: "fe-sub" }), act = h("div", { class: "fe-act" }), side = {};
  const seat = (c) => { const p = seats[c], got = h("div", { class: "fe-got" }, SIDE[c]), el = h("div", { class: `fe-seat ${c}` }, h("i", { class: "fe-wedge" }), h("i", { class: "fe-beam" }), chipEl(p, "fe-chip"), h("div", { class: "fe-who" }, h("b", { style: { "--fit": Math.min(1, 11 / p.name.length) } }, p.name), got)); side[c] = { el, got }; return el; };
  const bar = h("div", { class: "fe-bar" }, seat("w"), h("div", { class: "fe-say", "aria-live": "polite" }, title, sub, act), seat("b"));
  const room = h("div", { class: "fe-hall" }), stage = h("div", { class: "fe-stage", id: "fe" }, under, lay, marks, names, grid, men);
  // the light under the squares, in what the camera sees: turning the board leaves P alone
  const lights = barLight((x, y, up) => { const w = D + y * COS - up * SIN, f = F / w; return [CX + f * x, CY - f * (y * SIN + up * COS), f]; }, (floor, air) => { men.before(floor); men.after(air); });
  const seen = (i) => { const [, , , X, Y] = mid(i); return [i, X, Y]; }; let win = { l: 0, t: 0, w: 1600, h: 900, k: 1 }, beams = [];
  const shine = (list, quick) => { beams = list; lights.set(list.map(([i, look]) => [...seen(i), look]), win, quick); };
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    // The board fills the middle of the painting, so a squarer screen just sees less of the bar round it, and a wide one sees the painting larger.
    // A phone on its side gives the board the whole height, with the headline over it and the players beside it, so the squares are big enough for a finger.
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, sm = innerHeight < 520 && w > innerHeight * 1.5, k = sm ? Math.min(w / 1230, (innerHeight - 40) / 612) : Math.min(w / 1230, innerHeight / 900);
    const k2 = sm ? innerHeight / 720 : Math.min(w / 1600, innerHeight / 900), z = Math.max(k, w / 1600), y = sm ? innerHeight - 4 - 776 * k : (innerHeight - 900 * k) / 2; bar.classList.toggle("sm", sm);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${y}px) scale(${k})`; win = { l: 800 - (x0 + w / 2) / k - 4, t: -y / k - 4, w: innerWidth / k + 8, h: innerHeight / k + 8, k }; if (beams.length) shine(beams, true); bar.style.setProperty("--k", `${k2}px`);
    room.style.transform = `translate(${x0 + w / 2 - 800 * z}px, ${y + 560 * k - 560 * z}px) scale(${z})`;
  };
  body.replaceChildren(room, stage, bar); lie(); lattice(); place(); placed = true; window.addEventListener("resize", place);

  const stand = (o, k = 1) => `translate(${o.x}px, ${o.y}px) scale(${o.k * k})`;
  const look = (x, o) => { if (x.p.toLowerCase() === "n") x.el.classList.toggle("left", o.left); }; // the horses look towards the middle
  function make(p, i) {
    const [w, m, f] = SIZE[key(p)], o = spot(i, p), foot = f * BASE;
    const el = h("div", { class: "fe-man", style: { transform: stand(o), zIndex: o.z } }, h("i", { class: "fe-shade", style: { width: `${foot * 1.5}px`, height: `${foot * .5}px`, left: `${-foot * .5}px`, top: `${-foot * .44}px` } }), h("div", { class: "fe-hop" }, h("img", { src: `/brand/chess/bar/${key(p)}.webp`, alt: "", draggable: "false", style: { height: `${BASE}px`, width: `${w * BASE}px`, left: `${-m * w * BASE}px`, transformOrigin: `${m * 100}% 100%` } })));
    const x = { el, p, i, hop: el.lastChild }; look(x, o); men.append(el); return x;
  }
  function setPieces(b) { for (const x of pieces.values()) x.el.remove(); pieces.clear(); b.forEach((p, i) => { if (p) pieces.set(i, make(p, i)); }); }

  /** Turns the board to a side. It pulls back a little on the way, so the corners stay on the screen. */
  async function face(c, quick) {
    const to = c === "b" ? Math.PI : 0; if (Math.abs(to - turn) < .01) return;
    const from = turn, t0 = performance.now(), ms = 1150, end = from + Math.PI; // always the same way round
    if (!quick) {
      await wait(250); if (!stage.isConnected) return; stage.classList.add("turning"); sound("swipe", { vol: .5 });
      const start = performance.now();
      await new Promise((done) => { const step = () => {
        const u = Math.min(1, (performance.now() - start) / ms), e = u < .5 ? 4 * u * u * u : 1 - 4 * (1 - u) ** 3; if (!stage.isConnected || u >= 1) return done();
        turn = from + (end - from) * e; zoom = 1 - .25 * Math.sin(Math.PI * e); lie(); for (const x of pieces.values()) { const o = spot(x.i, x.p); x.el.style.transform = stand(o); if (x.el.style.zIndex !== String(o.z)) x.el.style.zIndex = o.z; look(x, o); } requestAnimationFrame(step);
      }; step(); });
    }
    turn = to; zoom = 1; lie(); lattice(); for (const x of pieces.values()) { const o = spot(x.i, x.p); x.el.style.transform = stand(o); x.el.style.zIndex = o.z; look(x, o); }
    redraw?.(); stage.classList.remove("turning");
  }

  let choose = null, redraw = null; // what a click on a square does right now
  function paint({ b, pick = null, ms = [], last = null, checkSq = -1 }) {
    let from = null;
    const draw = () => {
      marks.replaceChildren();
      if (last) [last.from, last.to].forEach((i) => marks.append(s("polygon", { points: pts(quad(i, .02)), class: "last" })));
      if (checkSq >= 0) marks.append(s("polygon", { points: pts(quad(checkSq, .02)), class: "check" }));
      const dests = from != null ? ms.filter((m) => m.from === from) : [];
      shine(from != null ? [[from, "base"], ...new Map(dests.map((m) => [m.to, m.cap || m.ep > 0 ? "take" : "go"]))] : []);
      for (const x of pieces.values()) { x.el.classList.toggle("picked", x.i === from); x.el.classList.toggle("doomed", dests.some((m) => (m.ep > 0 ? m.ep : m.to) === x.i)); }
      squares.forEach((sq, i) => {
        const mine = pick && ms.some((m) => m.from === i), d = dests.find((m) => m.to === i), p = b[i];
        sq.disabled = !(mine || d); sq.className = "fe-sq" + (from === i ? " from" : "") + (d ? " dest" : "") + (mine ? " can" : "");
        sq.setAttribute("aria-label", `${sqName(i)}${p ? ` ${SIDE[key(p)[0]]} ${NAME[p.toLowerCase()]}` : ""}`);
        sq.onclick = mine || d ? () => choose(i) : null;
      });
    };
    redraw = draw;
    choose = (i) => { const d = from != null && ms.find((m) => m.from === from && m.to === i); if (d) { choose = null; from = null; ms = []; pick(d); return; } if (!ms.some((m) => m.from === i)) return; from = from === i ? null : i; draw(); if (from != null) { sound("click"); squares.find((q) => q.classList.contains("dest"))?.focus({ preventScroll: true }); } };
    draw();
    if (pick) squares.find((q) => !q.disabled)?.focus({ preventScroll: true });
  }
  // The pieces stand taller than their squares: a click on a piece counts as a click on its square.
  stage.addEventListener("click", (e) => {
    if (e.target.closest("button") || !choose) return;
    const hit = [...pieces.values()].filter((x) => { const r = x.hop.firstChild.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && !squares[x.i].disabled; }).sort((a, z) => z.el.style.zIndex - a.el.style.zIndex)[0];
    if (hit) choose(hit.i);
  });

  /** One piece goes across the board: the horse jumps, everybody else glides. */
  function travel(x, to, part = 1) {
    const jump = x.p.toLowerCase() === "n", a = spot(x.i, x.p), b = spot(to, x.p), far = Math.hypot(b.x - a.x, b.y - a.y), ms = Math.min(950, 400 + far * .8), n = 24;
    const o = (u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, k: a.k + (b.k - a.k) * u }), ease = (t) => (t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t));
    x.el.style.zIndex = Math.max(a.z, b.z) + (jump ? 80 : 1);
    x.el.animate(Array.from({ length: n + 1 }, (_, j) => ({ transform: stand(o(ease(j / n) * part)) })), { duration: ms, fill: "forwards" });
    const way = Math.sign(b.x - a.x) || 1;
    x.hop.animate(Array.from({ length: n + 1 }, (_, j) => { const u = j / n, lift = Math.sin(ease(u) * Math.PI) * (jump ? 90 : 12) / a.k / 1.6, lean = Math.sin(u * Math.PI * (jump ? 2 : 1)) * (jump ? -8 : 6) * way; return { transform: `translateY(${-lift}px) rotate(${lean}deg)` }; }), { duration: ms });
    sound("swipe", { vol: jump ? .8 : .55 });
    return ms;
  }
  const settle = (x, to) => { x.i = to; pieces.set(to, x); const o = spot(to, x.p); x.el.getAnimations().forEach((a) => a.cancel()); x.el.style.transform = stand(o); x.el.style.zIndex = o.z; look(x, o); };

  async function move(b0, b1, m) {
    const x = pieces.get(m.from), takenAt = m.ep ? m.ep : b0[m.to] ? m.to : -1, victim = takenAt >= 0 ? pieces.get(takenAt) : null, got = takenAt >= 0 ? b0[takenAt] : "";
    if (!x) { setPieces(b1); return got; }
    pieces.delete(m.from); lights.land(...seen(m.to), victim ? "take" : "go", win);
    if (victim) {
      const ms = travel(x, m.to, .72); await wait(ms * .72); if (!stage.isConnected) return got;
      await clash(x.p, got); if (!stage.isConnected) return got;
      pieces.delete(takenAt); victim.el.remove(); settle(x, m.to); lights.landed(m.to); sound("chess");
      x.hop.animate([{ transform: "translateY(-40px)" }, { transform: "translateY(0)", easing: "ease-out", offset: .5 }, { transform: "translateY(-10px)", offset: .75 }, { transform: "none" }], { duration: 420, easing: "ease-in" });
      await wait(350);
    } else {
      const ms = travel(x, m.to); await wait(ms); settle(x, m.to); lights.landed(m.to); sound("chess");
      if (m.castle) { const r = pieces.get(m.castle[0]); if (r) { pieces.delete(m.castle[0]); const t = travel(r, m.castle[1]); await wait(t); settle(r, m.castle[1]); sound("chess"); } }
      await wait(150);
    }
    if (b1[m.to] !== x.p) { // a pawn that got to the far end becomes a queen
      sound("banner"); const q = make(b1[m.to], m.to); x.el.remove(); pieces.set(m.to, q);
      q.hop.animate([{ transform: "translateY(-160px) scaleX(.1)", opacity: 0 }, { transform: "translateY(-60px) scaleX(-1)", opacity: 1, offset: .35 }, { transform: "translateY(-20px) scaleX(1)", offset: .7 }, { transform: "none" }], { duration: 900, easing: "ease-out" }); await wait(950);
    }
    return got;
  }
  return {
    el: stage, setPieces, paint, move, face, live: () => stage.isConnected,
    /** Whose go it is lights up, and what each side has taken stands under its player's name, best first. */
    seats(now, taken) {
      for (const c of ["w", "b"]) { const { el, got } = side[c], list = [...taken[c]].sort((a, z) => "qrbnp".indexOf(a.toLowerCase()) - "qrbnp".indexOf(z.toLowerCase()));
        el.classList.toggle("turn", now === c); if ((got.dataset.k || "") !== list.join("")) { const more = list.length > (got.dataset.k || "").length; got.dataset.k = list.join(""); got.classList.toggle("many", list.length > 7); got.replaceChildren(...list.map((p) => h("img", { src: `/brand/chess/bar/${key(p)}.webp`, alt: NAME[p.toLowerCase()] }))); if (more) { got.classList.remove("new"); void got.offsetWidth; got.classList.add("new"); } } }
    },
    say(text, small = "") { title.textContent = text; title.style.setProperty("--fit", Math.min(1, 23 / text.length)); sub.textContent = small; },
    /** The end: the beaten king falls over, and the winners take a bow under the confetti. */
    async end(winner, kingSq) {
      if (!winner) return;
      const k = pieces.get(kingSq); await wait(350); sound("fall");
      if (k) { const way = spot(kingSq, k.p).left ? -1 : 1; k.hop.style.transformOrigin = "0 -6px"; k.el.style.zIndex = 190; k.hop.animate([{ transform: "none" }, { transform: `rotate(${-9 * way}deg)`, offset: .25 }, { transform: `rotate(${84 * way}deg)`, offset: .72, easing: "ease-out" }, { transform: `rotate(${76 * way}deg)`, offset: .86 }, { transform: `rotate(${83 * way}deg)` }], { duration: 1100, easing: "ease-in", fill: "forwards" }); }
      await wait(900); sound("victory");
      for (const x of pieces.values()) if (key(x.p)[0] === winner) x.hop.animate([{ transform: "none" }, { transform: "translateY(-34px) rotate(-4deg)", easing: "ease-in" }, { transform: "none" }], { duration: 560, delay: x.i * 41 % 400, iterations: 12, easing: "ease-out" });
      const cols = [winner === "w" ? "#c5301d" : "#1f7d84", "#d9a94e", "#f3e4c3"], rain = h("div", { class: "fe-rain" }, Array.from({ length: 60 }, (_, i) => h("i", { class: `s${i % 3}`, style: { left: `${(i * 137) % 1600}px`, "--t": `${2.6 + (i * 53 % 20) / 10}s`, "--w": `${(i * 29 % 24) / 10}s`, "--r": `${(i % 2 ? 1 : -1) * (400 + i * 31 % 500)}deg`, background: cols[i * 7 % 3] } })));
      stage.append(rain); setTimeout(() => rain.remove(), 9000);
    },
    /** Where the button for the end goes (in place of the small line). */
    act, ending() { sub.remove(); act.dataset.own = "1"; },
  };
}
