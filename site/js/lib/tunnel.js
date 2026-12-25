// Timeline's time tunnel (games/timeline.js, css/timeline.css): twelve years on a glowing line that runs into the light of today, and the players
// flying along it (no couches: Kevin 2026-12-25 "lets get rid of the chairs"). The pictures are made by tools/timeline-past (worlds.py, pack.py). Everything is in stage units, 1600 x 900.
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { soundSet } from "./fx.js";

const P = "/brand/timeline/", U = 62; // U = the measure for a player, at the front of the line
const load = (n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `${P}${n}.webp`; });
export const tunnelReady = () => load("tunnel");

/** The stops on the way home. The one after the last is today. */
export const STOPS = ["2560 BC", "776 BC", "44 BC", "AD 79", "1066", "1215", "1492", "1666", "1789", "1912", "1969", "1989"], HOME = STOPS.length;
const LIGHT = [775, 330];
// where each stop is on the picture, and how far away it is (worlds.py prints these in tunnel.json)
const NODE = [[271, 569, 18], [422, 605, 18], [573, 593, 18.4], [724, 605, 18.8], [876, 590, 19.3], [1028, 598, 19.8], [1177, 572, 20.6], [1319, 555, 21.4], [1364, 353, 28], [1234, 308, 29], [1099, 294, 30], [968, 289, 31.5]].map(([x, y, d]) => ({ x, y, k: 16.4 / d }));
const W = 2.4 * U, H = 3.1 * U, HEAD = 1.9 * U, FOOT = 1.7 * U; // the room one player needs, hat and name included: across, from row to row, above the chip's middle, below it

/** Where everybody parks. n = how many players are at each of the twelve stops. Returns for each stop [{ x, y, k }], front row last. Crowds make rows,
 *  spread along the line past their neighbours if they must, and shrink only as much as they have to. */
export function park(n) {
  const out = n.map(() => []);
  for (const up of [false, true]) { // the line runs left to right along the bottom, and back the other way at the top
    const L = up ? 905 : 95, R = 1505, top = up ? 112 : 408, here = NODE.map((_, i) => i).filter((i) => n[i] && (i > 7) === up).sort((a, b) => NODE[a].x - NODE[b].x); let best = null;
    for (let s = 1; here.length && s > .4; s -= .05) {
      const G = here.map((i) => { const N = NODE[i], k = N.k * s, tall = N.y - 20 * N.k + FOOT * N.k - top, rows = Math.max(1, Math.min(n[i], 1 + Math.floor((tall / k - HEAD - FOOT) / H))), c = Math.ceil(n[i] / rows); return { i, N, k, c, rows, w: c * W * k }; });
      const all = G.reduce((t, g) => t + g.w, 0); if (all > R - L && s > .45) continue;
      // as near to their own stop as they can get without touching: neighbours that would overlap share the difference
      let sum = 0; const B = []; for (const g of G) { B.push({ y: g.N.x - g.w / 2 - sum, n: 1 }); sum += g.w; while (B.length > 1 && B[B.length - 2].y > B[B.length - 1].y) { const q = B.pop(), p = B.pop(); B.push({ y: (p.y * p.n + q.y * q.n) / (p.n + q.n), n: p.n + q.n }); } }
      const Y = B.flatMap((b) => Array(b.n).fill(Math.max(L, Math.min(R - all, b.y)))); sum = 0;
      G.forEach((g, j) => { g.mid = Y[j] + sum + g.w / 2; sum += g.w; });
      const cost = (1 - s) * 600 + Math.max(...G.map((g) => Math.abs(g.mid - g.N.x) + g.w / 2)); if (!best || cost < best.cost) best = { cost, G };
    }
    for (const { i, N, k, c, rows, mid } of best?.G || []) { const floor = N.y - 20 * N.k + (N.k - k) * FOOT;
      out[i] = Array.from({ length: n[i] }, (_, j) => { const row = rows - 1 - Math.floor(j / c), inRow = row ? c : n[i] - (rows - 1) * c; return { x: mid + ((j % c) - (inRow - 1) / 2) * W * k, y: floor - row * H * k, k }; }); }
  }
  return out;
}

/** The scene. el goes at the back of the stage. solo: no names. */
export function tunnel(players, solo) {
  const folk = h("div", { class: "tl-layer folk" }), labels = h("div", { class: "tl-layer labels" }), years = h("div", { class: "tl-layer years" });
  const el = h("div", { class: "tl-world" }, h("div", { class: "tl-sky" }), h("div", { class: "tl-glow" }), years, folk, labels, h("b", { class: "tl-today" }, "Today"));
  const pills = STOPS.map((s) => { const e = h("span", { class: "tl-year" }, s); years.append(e); return e; }), R = new Map();
  players.forEach((p) => {
    const ride = h("div", { class: "tl-ride", "data-pid": String(p.id) }, h("div", { class: "tl-bob" }, chipEl(p, "tl-chip")));
    const label = h("div", { class: "tl-label" }, solo ? null : h("b", {}, p.name), h("span", { class: "tl-tag" }));
    folk.append(ride); labels.append(label); R.set(p.id, { ride, label, tag: label.lastChild, at: null });
  });
  const css = (a) => `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px) scale(${a.k.toFixed(3)})`;
  const w = {
    el,
    /** Put everybody where p.stop says. from: Map(id -> the stop they were at), to ride along the line from there. Resolves with how long that takes. */
    seat(from = null) {
      const at = STOPS.map(() => []); players.forEach((p) => { if (p.stop < HOME) at[p.stop].push(p); });
      const busy = new Set(at.flatMap((l, i) => (l.length ? [i] : []))); let longest = 0;
      pills.forEach((e, i) => { const N = NODE[i], on = busy.has(i); e.classList.toggle("on", on); e.style.left = `${N.x}px`; e.style.top = `${N.y + (i > 7 ? 22 : 32)}px`; e.classList.toggle("small", i > 7); });
      const spots = new Map(), P = park(at.map((l) => l.length)); at.forEach((l, i) => { if (!l.length) return; const S = P[i]; l.forEach((p, j) => spots.set(p.id, S[j]));
        const low = S[S.length - 1], mid = (Math.min(...S.map((s) => s.x)) + Math.max(...S.map((s) => s.x))) / 2; pills[i].style.left = `${mid}px`; pills[i].style.top = `${low.y + (solo ? 1.02 * U * low.k : Math.max(1.22 * U * low.k, .86 * U * low.k + 21))}px`;
        for (const [j, o] of pills.entries()) if (j !== i && !busy.has(j)) { const x = NODE[j].x, y = NODE[j].y; if (S.some((s) => Math.abs(x - s.x) < W * s.k / 2 + 30 && y > s.y - HEAD * s.k && y < s.y + FOOT * s.k + 40)) o.classList.add("hid"); } });
      pills.forEach((e, i) => { if (busy.has(i)) e.classList.remove("hid"); }); if (!from) pills.forEach((e) => e.classList.remove("wait"));
      players.forEach((p, n) => {
        const r = R.get(p.id), to = p.stop >= HOME ? { x: LIGHT[0], y: LIGHT[1], k: .12 } : spots.get(p.id), was = r.at, a = from?.get(p.id); r.at = to;
        r.ride.style.transform = css(to); r.ride.style.zIndex = Math.round(to.y); r.ride.style.opacity = p.stop >= HOME ? 0 : 1;
        r.label.style.transform = `translate(${to.x.toFixed(1)}px, ${to.y.toFixed(1)}px)`; r.label.style.setProperty("--k", to.k); r.label.style.setProperty("--w", `${Math.round(W * to.k)}px`); r.label.classList.toggle("small", to.k < .8);
        if (!was) return;
        if (a === undefined || a === p.stop) { if (Math.hypot(was.x - to.x, was.y - to.y) > 2 || was.k !== to.k) r.ride.animate([{ transform: css(was) }, { transform: css(to) }], { duration: 450, easing: "ease-in-out" }); return; }
        const step = a < p.stop ? 1 : -1, way = [was]; for (let i = a + step; i !== p.stop; i += step) way.push({ x: NODE[i].x, y: NODE[i].y - 20 * NODE[i].k, k: NODE[i].k }); way.push(to);
        const F = [], hop = step > 0 ? 34 : -10, T = 14; // a hop from stop to stop; a slip back is one long slide
        way.slice(1).forEach((b, i) => { const c = way[i]; for (let t = 0; t < T; t++) { const f = t / T, e = f * f * (3 - 2 * f); F.push({ transform: css({ x: c.x + (b.x - c.x) * e, y: c.y + (b.y - c.y) * e - hop * Math.sin(f * Math.PI) * c.k, k: c.k + (b.k - c.k) * e }), opacity: 1 }); } });
        F.push({ transform: css(to), opacity: p.stop >= HOME ? 0 : 1 });
        const ms = (way.length - 1) * 420, delay = n * 90; r.ride.animate(F, { duration: ms, delay, fill: "backwards", easing: "linear" }); r.ride.style.zIndex = 1000 + n; setTimeout(() => { r.ride.style.zIndex = Math.round(to.y); }, ms + delay);
        // a trail of light, left along the way and gone again a moment later
        for (let i = 2; i < F.length; i += 2) { const s = h("i", { class: `tl-spark ${step < 0 ? "back" : ""}`, style: { transform: F[i].transform } }, h("i")); folk.append(s); s.firstChild.animate([{ opacity: 0, transform: "scale(.5)" }, { opacity: .95, transform: "scale(1)", offset: .08 }, { opacity: 0, transform: "scale(.15)" }], { duration: 900, delay: delay + (i / F.length) * ms, fill: "both", easing: "ease-out" }).onfinish = () => s.remove(); }
        for (let i = 0; i < way.length - 1; i++) if (n < 3) setTimeout(() => el.isConnected && tunnelSfx(step > 0 ? "hop" : "slip"), delay + i * 420); longest = Math.max(longest, ms + delay);
      });
      return longest;
    },
    names(on) { labels.classList.toggle("off", !on); },
    tag(p, text = "", cls = "") { const t = R.get(p.id).tag; t.textContent = text; t.className = `tl-tag ${text ? "on" : ""} ${cls}`; },
    clear() { players.forEach((p) => w.tag(p)); },
    /** Everything rushes towards the light. */
    home() { el.classList.add("home"); labels.classList.add("off"); },
  };
  return w;
}
export const tunnelSfx = soundSet({ start: "power", ask: "slide", pick: "press", unpick: "click", lever: "reelstop", sort: "shuffletiles", hop: "coinstep", slip: "slide", right: "right", wrong: "wrong", perfect: "perfect", close: "ooh", home: [["harp"], ["victory", .5], ["applause", .9]], stuck: "awww" });
