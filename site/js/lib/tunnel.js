// Timeline's stage (games/timeline.js, css/timeline.css): twelve painted eras, the time tunnel between them, and the line home along the bottom (Kevin
// 2026-12-28: "artwork and scenes of each era we go into"). The way home is the river of time (lib/river.js), with a little logo for each era floating in
// it. The screen is in one era at a time: whoever is there stands in it, and everybody else stands on the river. Somebody's homemade remote control sets
// off every trip. The pictures are made by tools/timeline-past/eras.py. Everything is in stage units.
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { soundSet } from "./fx.js";
import { river } from "./river.js";

const P = "/brand/timeline/eras/";
/** The stops on the way home. The one after the last is today. */
export const STOPS = ["2560 BC", "776 BC", "44 BC", "AD 79", "1066", "1215", "1492", "1666", "1789", "1912", "1969", "1989"], HOME = STOPS.length;
export const PLACES = ["The pyramids", "The first Olympics", "The Senate, Rome", "Pompeii", "Hastings", "Runnymede", "Mid-Atlantic", "London", "Versailles", "North Atlantic", "The Moon", "Berlin", "Home at last"];
// what drifts through the air in each of them (css/timeline.css)
const AIR = ["dust", "petal", "ember", "ember", "leaf", "leaf", "dust", "ember", "petal", "snow", "", "spark"];
const pic0 = (src) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(done); i.src = src; }), load = (n) => pic0(`${P}${n}.webp`);
/** How long the remote takes to go off before everybody is on their way. */
export const ZAP = 700;
/** Fetch a stop's scene and its lettering, so that nothing blinks on arrival. Only the next couple are fetched: a TV hasn't the memory for all twelve. */
const near = (n) => Promise.all([n, n + 1, n + 2].filter((i) => i <= HOME).flatMap((i) => (i < HOME ? [load(`e${i}`), load(`w${i}`)] : [load(`w${i}`)])));
export const tunnelReady = () => Promise.race([Promise.all([load("e0"), load("w0"), load("logos"), pic0("/brand/timeline/remote.webp")]).then(() => { near(1); }), new Promise((r) => setTimeout(r, 12_000))]);
/** A stop's painted year and place. */
export const lettering = (n) => h("img", { class: `tl-letters w${n}`, src: `${P}w${n}.webp`, alt: `${STOPS[n] || "Today"}. ${PLACES[n]}`, draggable: "false" });

const C = 108; // a player's chip, across, at k = 1. The hat needs about half as much again above it.
/** Where everybody stands. at = each player's stop, scene = the stop on screen, G = the room there is: { L, R } the ends of the line, foot = the top of the
 *  bottom band, y = the middle of the line, w = the width of the stage in view, tall = a phone held upright. Returns [{ x, y, k, line }], x and y the chip's middle. */
export function spots(at, scene, G) {
  const out = at.map(() => null), pitch = (G.R - G.L) / HOME, size = G.tall ? 58 : 86; // on the river there is a name under everybody, but not on a phone
  // everybody else, in one row along the edge of the river, as near to their own stop as they can get without squashing up
  const row = at.map((s, p) => p).filter((p) => at[p] !== scene && at[p] < HOME).sort((a, b) => at[a] - at[b] || a - b), B = [];
  row.forEach((p) => { const i = row.filter((q) => at[q] === at[p]), x = G.L + at[p] * pitch + (i.indexOf(p) - (i.length - 1) / 2) * size; B.push({ x, n: 1 }); while (B.length > 1 && B[B.length - 2].x + (B[B.length - 2].n - 1) * size / 2 + size > B[B.length - 1].x - (B[B.length - 1].n - 1) * size / 2) { const b = B.pop(), a = B.pop(), n = a.n + b.n; B.push({ x: (a.x * a.n + b.x * b.n) / n, n }); } });
  const lo = G.tall ? 524 : Math.max(116, G.L - 90), hi = 1600 - lo;
  const X = B.flatMap((b) => Array.from({ length: b.n }, (_, i) => b.x + (i - (b.n - 1) / 2) * size));
  X.forEach((x, i) => { X[i] = Math.max(x, i ? X[i - 1] + size : lo); }); for (let i = X.length - 1; i >= 0; i--) X[i] = Math.min(X[i], i < X.length - 1 ? X[i + 1] - size : hi); // and never off the end
  row.forEach((p, i) => { out[p] = { x: X[i], y: G.foot - (G.tall ? 24 : 2), k: (G.tall ? 54 : 56) / C, line: true }; });
  const rise = row.length ? 46 : 0;
  const l = at.flatMap((s, p) => (s === scene ? [p] : [])), n = l.length;
  if (G.tall) { // two rows of up to four, over the band
    const rows = n > 4 ? 2 : 1, d = 96;
    l.forEach((p, j) => { const row = rows > 1 && j < Math.floor(n / 2) ? 1 : 0, inRow = rows < 2 ? n : row ? Math.floor(n / 2) : n - Math.floor(n / 2), q = rows > 1 && !row ? j - Math.floor(n / 2) : j;
      out[p] = { x: 800 + (q - (inRow - 1) / 2) * 144, y: G.foot - 84 - rise - d / 2 - row * 176, k: d / C }; });
    return out;
  }
  const s = Math.max(.8, Math.min(1.15, (G.foot - 270) / 470)), up = row.length ? 40 : 0, gap = Math.min(n < 4 ? 240 : 186, (Math.min(G.w, 1700) - 330) / Math.max(1, n - 1));
  const d = (n < 4 ? 150 : n < 6 ? 138 : 122) * s;
  l.forEach((p, j) => { const back = n > 2 && j % 2 === 0, D = back ? d * .93 : d; out[p] = { x: 800 + (j - (n - 1) / 2) * gap, y: G.foot - (back ? 110 : 60) * s - up - D / 2, k: D / C }; });
  return out;
}

/** The scene. el goes at the back of the stage. focus: the player whose era is on screen, or null for whoever is furthest along. */
export function tunnel(players, focus) {
  const pic = (n) => h("img", { class: "tl-pic", src: `${P}e${n}.webp`, alt: "", draggable: "false" }), air = h("div", { class: "tl-air", "aria-hidden": "true" });
  const view = h("div", { class: "tl-view" }, pic(0), air), trip = h("div", { class: "tl-trip" }, h("div", { class: "tl-sky" }), h("div", { class: "tl-glow" })), flash = h("div", { class: "tl-flash" });
  const folk = h("div", { class: "tl-layer folk" }), labels = h("div", { class: "tl-layer labels" });
  const stops = [...STOPS, "Today"].map((s, i) => h("div", { class: `tl-st${i === HOME ? " today" : ""}` }, h("u", { style: { "--n": i } }), h("em", {}, s)));
  const flow = river(() => stops.map((s) => s.at)), decks = h("div", { class: "tl-layer" }), foot = h("div", { class: "tl-foot" }, decks, stops);
  const remote = h("img", { class: "tl-remote", src: "/brand/timeline/remote.webp", alt: "", draggable: "false" });
  const el = h("div", { class: "tl-world" }, view, trip, flash, h("div", { class: "tl-shade" }), h("div", { class: "tl-dim" }), flow.ok ? flow.el : h("div", { class: "tl-band" }), foot, folk, labels, flow.sparks, remote), R = new Map();
  players.forEach((p) => {
    const ride = h("div", { class: "tl-ride", "data-pid": String(p.id) }, h("i", { class: "tl-sh" }), h("div", { class: "tl-bob" }, chipEl(p, "tl-chip")));
    const label = h("div", { class: "tl-label" }, h("b", {}, p.name), h("span", { class: "tl-tag" }));
    folk.append(ride); labels.append(label); R.set(p.id, { ride, label, tag: label.lastChild, at: null });
  });
  const css = (a) => `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px) scale(${a.k.toFixed(3)})`, LIGHT = { x: 787, y: 330 };
  let G = { L: 236, R: 1316, foot: 790, y: 828, w: 1600, tall: false }, scene = 0, gone = false;
  const breeze = (n) => { air.className = `tl-air ${AIR[n]}`; air.replaceChildren(...(AIR[n] ? Array.from({ length: 12 }, (_, i) => h("i", { style: { left: `${(i * 37 + 11) % 100}%`, "--t": `${7 + (i * 5) % 6}s`, "--d": `${-(i * 1.7) % 11}s`, "--s": .6 + ((i * 7) % 10) / 12 } })) : [])); };
  breeze(0);
  const lead = () => (focus && !players.some((p) => p.stop >= HOME) ? focus.stop : Math.max(...players.map((p) => p.stop)));
  /** The remote goes off, and the river takes everybody with it. */
  function press() {
    remote.animate([{ opacity: 0, transform: "scale(.2) rotate(-30deg)" }, { opacity: 1, transform: "scale(1.12) rotate(4deg)", offset: .2 }, { transform: "none", offset: .28 }, { transform: "translate(5px, -4px) rotate(2deg)", offset: .4 }, { transform: "translate(-5px, 3px) rotate(-2deg)", offset: .52 }, { transform: "translate(4px, 3px) rotate(2deg)", offset: .64 }, { opacity: 1, transform: "none", offset: .8 }, { opacity: 0, transform: "scale(1.5)" }], { duration: 1250 });
    setTimeout(() => el.isConnected && (flow.zap(862, 262, 2.6), tunnelSfx("zap")), 280);
  }
  /** Into the tunnel, along it, and out into another era (or into the light). Returns how long it takes. */
  function travel(to, back) {
    const home = to >= HOME, ms = home ? 2300 : 2600, old = view.querySelector(".tl-pic"), ready = home ? Promise.resolve() : load(`e${to}`), rise = flow.ok && !home;
    view.animate([{ transform: "none" }, { transform: `scale(${back ? .8 : 1.5})` }], { duration: 560, delay: ZAP, easing: "ease-in", fill: "forwards" }); press();
    if (rise) flow.surge(2150, ZAP + 150); else trip.classList.add("on");
    const T = rise ? null : trip.animate([{ opacity: 0 }, { opacity: 1, offset: 420 / ms }, { opacity: 1 }], { duration: ms, delay: ZAP, fill: "both" });
    if (!rise) trip.firstChild.animate([{ transform: `scale(${back ? 2.4 : 1.05})` }, { transform: `scale(${back ? 1.05 : home ? 3 : 2.4}) rotate(${back ? -2 : 2}deg)` }], { duration: ms, delay: ZAP, easing: "ease-in", fill: "both" });
    if (home) { gone = true; el.classList.add("home"); return ms + ZAP; }
    const at = 1650 + ZAP;
    if (!rise) flash.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1, offset: .5 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: 1100, delay: at - 550 });
    setTimeout(() => ready.then(() => { if (!el.isConnected) return; old.replaceWith(pic(to)); breeze(to); T?.cancel(); trip.classList.remove("on"); view.getAnimations().forEach((a) => a.cancel()); view.animate([{ transform: "scale(1.22)" }, { transform: "none" }], { duration: 850, easing: "cubic-bezier(.2,.8,.3,1)" }); }), at);
    return ms + ZAP;
  }
  const w = {
    el,
    get scene() { return scene; },
    /** The shape of the screen, in stage units: { l, t, w, h } what can be seen, L and R the ends of the line, foot, bot = the bottom band's top and bottom. */
    shape(g) {
      G = g; Object.entries({ "--vl": g.l, "--vt": g.t, "--vw": g.w, "--vh": g.h, "--foot": g.foot, "--fh": g.t + g.h - g.foot }).forEach(([k, v]) => el.style.setProperty(k, `${v.toFixed(1)}px`));
      const pitch = (g.R - g.L) / HOME; flow.shape(g, g.k); stops.forEach((s, i) => { s.at = { x: g.L + i * pitch, y: g.y }; s.style.left = `${(g.L + i * pitch).toFixed(1)}px`; s.style.top = `${g.y.toFixed(1)}px`; });
      el.style.setProperty("--st", `${Math.min(56, pitch * .66).toFixed(1)}px`);
      if (R.values().next().value?.at) w.seat();
    },
    /** Put everybody where p.stop says. from: Map(id -> the stop they were at), to travel from there. Resolves with how long that takes. */
    seat(from = null) {
      const was0 = scene, next = lead(), moved = !!from && next !== was0, back = next < was0; scene = next; if (scene < HOME) near(scene);
      if (!from && gone !== (scene >= HOME)) { gone = scene >= HOME; }
      const S = spots(players.map((p) => p.stop), scene, G); let longest = moved ? travel(scene, back) : 0;
      // where people have to stand closer together than their stops, a bracket of light under them, down to the right one
      decks.replaceChildren(...(G.tall ? [] : STOPS).flatMap((_, i) => { const X = players.flatMap((p, n) => (p.stop === i && S[n]?.line ? [S[n].x] : [])), at = G.L + i * (G.R - G.L) / HOME; if (!X.length || (X.length < 2 && Math.abs(X[0] - at) < 22)) return []; const l = Math.min(at - 2, X[0] - 24), e = Math.max(at + 2, X[X.length - 1] + 24); return [h("i", { class: "tl-deck", style: { left: `${l}px`, width: `${e - l}px`, top: `${G.foot + 46}px` } })]; }));
      stops.forEach((s, i) => { s.classList.toggle("on", i === scene); s.classList.toggle("here", players.some((p) => p.stop === i)); s.classList.toggle("past", i < scene); });
      players.forEach((p, n) => {
        const r = R.get(p.id), in0 = p.stop >= HOME, to = in0 ? { ...LIGHT, k: .1 } : S[n], was = r.at, a = from?.get(p.id); r.at = to;
        r.ride.style.transform = css(to); r.ride.style.zIndex = Math.round(to.y + (to.line ? 1000 : 0)); r.ride.style.opacity = in0 ? 0 : 1; r.ride.classList.toggle("line", !!to.line);
const sign = () => { r.label.style.transform = `translate(${to.x.toFixed(1)}px, ${to.y.toFixed(1)}px)`; r.label.style.setProperty("--k", to.k); r.label.classList.toggle("line", !!to.line); r.label.classList.toggle("gone", in0); }; if (from && was) setTimeout(sign, 260); else sign(); // the names have faded out by then
        if (!was) return;
        const go = (F, o) => { r.ride.animate(F, { fill: "backwards", ...o }); longest = Math.max(longest, o.duration + (o.delay || 0)); };
        if (!from) return;
        const side = ((n % 4) - 1.5) * 90;
        const later = moved ? ZAP : 0; if (moved && (a === was0 || in0) && (p.stop === scene || in0)) { // down the tunnel together
          const mid = { x: 800 + (was.x - 800) * .55, y: 560 + (n % 2) * 50, k: .82 }, far = { x: LIGHT.x + side * .28, y: LIGHT.y + 12 + (n % 3) * 16, k: .2 };
          if (in0) go([{ transform: css(was), opacity: 1 }, { transform: css(mid), offset: .3, opacity: 1 }, { transform: css(far), offset: .86, opacity: 1 }, { transform: css({ ...LIGHT, k: .1 }), opacity: 0 }], { duration: 2300, delay: later, easing: "ease-in-out" });
          else { const drop = { x: to.x, y: to.y - 420, k: to.k }; go([{ transform: css(was), opacity: 1 }, { transform: css(back ? far : mid), offset: .24, opacity: 1 }, { transform: css(back ? mid : far), offset: .62, opacity: 1 }, { transform: css(back ? mid : far), offset: .66, opacity: 0 }, { transform: css(drop), offset: .67, opacity: 0 }, { transform: css(drop), offset: .7, opacity: 1, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: css(to), offset: .87, easing: "ease-out" }, { transform: css({ ...to, y: to.y - 24 }), offset: .93, easing: "ease-in" }, { transform: css(to), opacity: 1 }], { duration: 2500, delay: later + n * 45 }); if (n < 3) setTimeout(() => el.isConnected && tunnelSfx("land"), later + 2175 + n * 45); }
        } else if (moved && p.stop === scene) { // caught up from behind: straight in as the others land
          const drop = { x: to.x, y: to.y - 420, k: to.k }; go([{ transform: css(was), opacity: 1 }, { transform: css({ x: was.x, y: was.y - 60, k: was.k * 1.25 }), offset: .2, opacity: 1 }, { transform: css({ ...LIGHT, k: .15 }), offset: .55, opacity: .9 }, { transform: css({ ...LIGHT, k: .15 }), offset: .62, opacity: 0 }, { transform: css(drop), offset: .7, opacity: 1, easing: "ease-in" }, { transform: css(to), offset: .9 }, { transform: css({ ...to, y: to.y - 18 }), offset: .95 }, { transform: css(to), opacity: 1 }], { duration: 2600, delay: later + n * 45 });
        } else if (Math.hypot(was.x - to.x, was.y - to.y) > 2 || Math.abs(was.k - to.k) > .01) { // a hop along the line, or on or off it
          const F = [], hop = a === p.stop ? 0 : a < p.stop || !to.line ? 46 : 14, T = 16; for (let t = 0; t <= T; t++) { const f = t / T, e = f * f * (3 - 2 * f); F.push({ transform: css({ x: was.x + (to.x - was.x) * e, y: was.y + (to.y - was.y) * e - hop * Math.sin(f * Math.PI), k: was.k + (to.k - was.k) * e }) }); }
          go(F, { duration: hop ? 720 : 480, delay: later + n * 70 }); if (hop && n < 4) setTimeout(() => el.isConnected && tunnelSfx(a < p.stop ? "hop" : "slip"), later + n * 70);
        }
      });
      if (moved) setTimeout(() => el.isConnected && tunnelSfx(scene >= HOME ? "off" : "trip"), ZAP);
      return longest;
    },
    names(on) { labels.classList.toggle("off", !on); },
    /** A word over a player's head; on the line there is only room for a mark. */
    tag(p, text = "", cls = "", mark = text) { const r = R.get(p.id); r.tag.textContent = r.label.classList.contains("line") ? mark : text; r.tag.className = `tl-tag ${text ? "on" : ""} ${cls}`; if (text) r.tag.setAttribute("aria-label", `${p.name}: ${text}`); else r.tag.removeAttribute("aria-label"); },
    clear() { players.forEach((p) => w.tag(p)); },
  };
  return w;
}
export const tunnelSfx = soundSet({ start: "power", ask: "slide", pick: "press", unpick: "click", lever: "reelstop", sort: "shuffletiles", hop: "coinstep", slip: "slide", zap: [["power", 0, .6], ["m-strike", .25]], trip: [["swipe"], ["swipe", 1.15, .7]], off: "swipe", land: "step", right: "right", wrong: "wrong", perfect: "perfect", close: "ooh", home: [["harp"], ["victory", .5], ["applause", .9]], stuck: "awww" });
