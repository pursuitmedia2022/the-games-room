// Timeline's stage (games/timeline.js, css/timeline.css): twelve painted eras, the time tunnel between them, and the line home along the bottom (Kevin
// 2026-12-28: "artwork and scenes of each era we go into", and "I also dont mind the timeline thing along the bottom"). The screen is in one era at a time:
// whoever is there stands in it, and everybody else stands on the line. The pictures are made by tools/timeline-past/eras.py. Everything is in stage units.
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { soundSet } from "./fx.js";

const P = "/brand/timeline/eras/";
/** The stops on the way home. The one after the last is today. */
export const STOPS = ["2560 BC", "776 BC", "44 BC", "AD 79", "1066", "1215", "1492", "1666", "1789", "1912", "1969", "1989"], HOME = STOPS.length;
export const PLACES = ["The pyramids", "The first Olympics", "The Senate, Rome", "Pompeii", "Hastings", "Runnymede", "Mid-Atlantic", "London", "Versailles", "North Atlantic", "The Moon", "Berlin", "Home at last"];
// what drifts through the air in each of them (css/timeline.css)
const AIR = ["dust", "petal", "ember", "ember", "leaf", "leaf", "dust", "ember", "petal", "snow", "", "spark"];
const load = (n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(done); i.src = `${P}${n}.webp`; });
/** Fetch a stop's scene and its lettering, so that nothing blinks on arrival. Only the next couple are fetched: a TV hasn't the memory for all twelve. */
const near = (n) => Promise.all([n, n + 1, n + 2].filter((i) => i <= HOME).flatMap((i) => (i < HOME ? [load(`e${i}`), load(`w${i}`)] : [load(`w${i}`)])));
export const tunnelReady = () => Promise.race([Promise.all([load("e0"), load("w0"), load("trip"), load("line")]).then(() => { near(1); }), new Promise((r) => setTimeout(r, 12_000))]);
/** A stop's painted year and place. */
export const lettering = (n) => h("img", { class: `tl-letters w${n}`, src: `${P}w${n}.webp`, alt: `${STOPS[n] || "Today"}. ${PLACES[n]}`, draggable: "false" });

const C = 108; // a player's chip, across, at k = 1. The hat needs about half as much again above it.
/** Where everybody stands. at = each player's stop, scene = the stop on screen, G = the room there is: { L, R } the ends of the line, foot = the top of the
 *  bottom band, y = the middle of the line, w = the width of the stage in view, tall = a phone held upright. Returns [{ x, y, k, line }], x and y the chip's middle. */
export function spots(at, scene, G) {
  const out = at.map(() => null), pitch = (G.R - G.L) / HOME, size = G.tall ? 58 : 66;
  // everybody else, in one row along the top of the band, as near to their own stop as they can get without squashing up
  const row = at.map((s, p) => p).filter((p) => at[p] !== scene && at[p] < HOME).sort((a, b) => at[a] - at[b] || a - b), B = [];
  row.forEach((p) => { const i = row.filter((q) => at[q] === at[p]), x = G.L + at[p] * pitch + (i.indexOf(p) - (i.length - 1) / 2) * size; B.push({ x, n: 1 }); while (B.length > 1 && B[B.length - 2].x + (B[B.length - 2].n - 1) * size / 2 + size > B[B.length - 1].x - (B[B.length - 1].n - 1) * size / 2) { const b = B.pop(), a = B.pop(), n = a.n + b.n; B.push({ x: (a.x * a.n + b.x * b.n) / n, n }); } });
  const lo = G.tall ? 524 : Math.max(100, G.L - 96), hi = 1600 - lo;
  const X = B.flatMap((b) => Array.from({ length: b.n }, (_, i) => b.x + (i - (b.n - 1) / 2) * size));
  X.forEach((x, i) => { X[i] = Math.max(x, i ? X[i - 1] + size : lo); }); for (let i = X.length - 1; i >= 0; i--) X[i] = Math.min(X[i], i < X.length - 1 ? X[i + 1] - size : hi); // and never off the end
  row.forEach((p, i) => { out[p] = { x: X[i], y: G.foot + 3 - size * .47, k: size * .94 / C, line: true }; });
  const rise = row.length ? 46 : 0;
  const l = at.flatMap((s, p) => (s === scene ? [p] : [])), n = l.length;
  if (G.tall) { // two rows of up to four, over the band
    const rows = n > 4 ? 2 : 1, d = 96;
    l.forEach((p, j) => { const row = rows > 1 && j < Math.floor(n / 2) ? 1 : 0, inRow = rows < 2 ? n : row ? Math.floor(n / 2) : n - Math.floor(n / 2), q = rows > 1 && !row ? j - Math.floor(n / 2) : j;
      out[p] = { x: 800 + (q - (inRow - 1) / 2) * 144, y: G.foot - 84 - rise - d / 2 - row * 176, k: d / C }; });
    return out;
  }
  const s = Math.max(.68, Math.min(1.1, (G.foot - 430) / 360)), up = rise, gap = Math.min(n < 4 ? 250 : 200, (Math.min(G.w, 1700) - 330) / Math.max(1, n - 1));
  const d = Math.min((n < 4 ? 150 : n < 6 ? 136 : 122) * s, Math.max(86, (G.foot - 138 * s - up - 430) / 1.43)); // the hats stay clear of the question
  l.forEach((p, j) => { const back = n > 2 && j % 2 === 0, D = back ? d * .93 : d; out[p] = { x: 800 + (j - (n - 1) / 2) * gap, y: G.foot - (back ? 138 : 78) * s - up - D / 2, k: D / C }; });
  return out;
}

/** The scene. el goes at the back of the stage. focus: the player whose era is on screen, or null for whoever is furthest along. */
export function tunnel(players, focus) {
  const pic = (n) => h("img", { class: "tl-pic", src: `${P}e${n}.webp`, alt: "", draggable: "false" }), air = h("div", { class: "tl-air", "aria-hidden": "true" });
  const view = h("div", { class: "tl-view" }, pic(0), air), trip = h("div", { class: "tl-trip" }, h("div", { class: "tl-sky" }), h("div", { class: "tl-glow" })), flash = h("div", { class: "tl-flash" });
  const folk = h("div", { class: "tl-layer folk" }), labels = h("div", { class: "tl-layer labels" });
  const stops = [...STOPS, "Today"].map((s, i) => h("div", { class: `tl-st${i === HOME ? " today" : ""}` }, h("u", { style: { "--n": i } }), h("em", {}, s)));
  const rail = h("div", { class: "tl-rail" }), decks = h("div", { class: "tl-layer" }), foot = h("div", { class: "tl-foot" }, rail, decks, stops);
  const el = h("div", { class: "tl-world" }, view, trip, flash, h("div", { class: "tl-shade" }), h("div", { class: "tl-dim" }), foot, folk, labels), R = new Map();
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
  /** Into the tunnel, along it, and out into another era (or into the light). Returns how long it takes. */
  function travel(to, back) {
    const home = to >= HOME, ms = home ? 2300 : 2600, old = view.querySelector(".tl-pic"), ready = home ? Promise.resolve() : load(`e${to}`);
    view.animate([{ transform: "none" }, { transform: `scale(${back ? .8 : 1.5})` }], { duration: 560, easing: "ease-in", fill: "forwards" });
    trip.classList.add("on");
    const T = trip.animate([{ opacity: 0 }, { opacity: 1, offset: 420 / ms }, { opacity: 1 }], { duration: ms, fill: "forwards" });
    trip.firstChild.animate([{ transform: `scale(${back ? 2.4 : 1.05})` }, { transform: `scale(${back ? 1.05 : home ? 3 : 2.4}) rotate(${back ? -2 : 2}deg)` }], { duration: ms, easing: "ease-in", fill: "forwards" });
    if (home) { gone = true; el.classList.add("home"); return ms; }
    const at = 1750;
    flash.animate([{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1, offset: .5 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: 1100, delay: at - 550 });
    setTimeout(() => ready.then(() => { if (!el.isConnected) return; old.replaceWith(pic(to)); breeze(to); T.cancel(); trip.classList.remove("on"); view.getAnimations().forEach((a) => a.cancel()); view.animate([{ transform: "scale(1.22)" }, { transform: "none" }], { duration: 850, easing: "cubic-bezier(.2,.8,.3,1)" }); }), at);
    return ms;
  }
  const w = {
    el,
    get scene() { return scene; },
    /** The shape of the screen, in stage units: { l, t, w, h } what can be seen, L and R the ends of the line, foot, bot = the bottom band's top and bottom. */
    shape(g) {
      G = g; Object.entries({ "--vl": g.l, "--vt": g.t, "--vw": g.w, "--vh": g.h, "--foot": g.foot, "--fh": g.t + g.h - g.foot }).forEach(([k, v]) => el.style.setProperty(k, `${v.toFixed(1)}px`));
      const pitch = (g.R - g.L) / HOME; stops.forEach((s, i) => { s.style.left = `${(g.L + i * pitch).toFixed(1)}px`; s.style.top = `${g.y.toFixed(1)}px`; });
      rail.style.cssText = `left:${g.L}px;width:${g.R - g.L}px;top:${g.y - 2}px`; el.style.setProperty("--st", `${Math.min(52, pitch * .66).toFixed(1)}px`);
      if (R.values().next().value?.at) w.seat();
    },
    /** Put everybody where p.stop says. from: Map(id -> the stop they were at), to travel from there. Resolves with how long that takes. */
    seat(from = null) {
      const was0 = scene, next = lead(), moved = !!from && next !== was0, back = next < was0; scene = next; if (scene < HOME) near(scene);
      if (!from && gone !== (scene >= HOME)) { gone = scene >= HOME; }
      const S = spots(players.map((p) => p.stop), scene, G); let longest = moved ? travel(scene, back) : 0;
      // a little gold ledge under everybody who is at the same stop, with a leg down to it
      decks.replaceChildren(...STOPS.flatMap((_, i) => { const X = players.flatMap((p, n) => (p.stop === i && S[n]?.line ? [S[n].x] : [])), at = G.L + i * (G.R - G.L) / HOME; if (!X.length) return []; const l = Math.min(at - 3, X[0] - 27), e = Math.max(at + 3, X[X.length - 1] + 27); return [h("i", { class: "tl-deck", style: { left: `${l}px`, width: `${e - l}px`, top: `${G.foot + 2}px` } }), h("i", { class: "tl-deck", style: { left: `${at - 2}px`, width: "4px", top: `${G.foot + 2}px`, height: `${G.y - G.foot - 20}px` } })]; }));
      stops.forEach((s, i) => { s.classList.toggle("on", i === scene); s.classList.toggle("here", players.some((p) => p.stop === i)); s.classList.toggle("past", i < scene); });
      players.forEach((p, n) => {
        const r = R.get(p.id), in0 = p.stop >= HOME, to = in0 ? { ...LIGHT, k: .1 } : S[n], was = r.at, a = from?.get(p.id); r.at = to;
        r.ride.style.transform = css(to); r.ride.style.zIndex = Math.round(to.y + (to.line ? 1000 : 0)); r.ride.style.opacity = in0 ? 0 : 1; r.ride.classList.toggle("line", !!to.line);
        r.label.style.transform = `translate(${to.x.toFixed(1)}px, ${to.y.toFixed(1)}px)`; r.label.style.setProperty("--k", to.k); r.label.classList.toggle("line", !!to.line); r.label.classList.toggle("gone", in0);
        if (!was) return;
        const go = (F, o) => { r.ride.animate(F, { fill: "backwards", ...o }); longest = Math.max(longest, o.duration + (o.delay || 0)); };
        if (!from) return;
        const side = ((n % 4) - 1.5) * 90;
        if (moved && (a === was0 || in0) && (p.stop === scene || in0)) { // down the tunnel together
          const mid = { x: 800 + (was.x - 800) * .55, y: 560 + (n % 2) * 50, k: .82 }, far = { x: LIGHT.x + side * .28, y: LIGHT.y + 12 + (n % 3) * 16, k: .2 };
          if (in0) go([{ transform: css(was), opacity: 1 }, { transform: css(mid), offset: .3, opacity: 1 }, { transform: css(far), offset: .86, opacity: 1 }, { transform: css({ ...LIGHT, k: .1 }), opacity: 0 }], { duration: 2300, easing: "ease-in-out" });
          else { const drop = { x: to.x, y: to.y - 420, k: to.k }; go([{ transform: css(was), opacity: 1 }, { transform: css(back ? far : mid), offset: .24, opacity: 1 }, { transform: css(back ? mid : far), offset: .62, opacity: 1 }, { transform: css(back ? mid : far), offset: .66, opacity: 0 }, { transform: css(drop), offset: .67, opacity: 0 }, { transform: css(drop), offset: .7, opacity: 1, easing: "cubic-bezier(.5,0,.9,.6)" }, { transform: css(to), offset: .87, easing: "ease-out" }, { transform: css({ ...to, y: to.y - 24 }), offset: .93, easing: "ease-in" }, { transform: css(to), opacity: 1 }], { duration: 2500, delay: n * 45 }); if (n < 3) setTimeout(() => el.isConnected && tunnelSfx("land"), 2175 + n * 45); }
        } else if (moved && p.stop === scene) { // caught up from behind: straight in as the others land
          const drop = { x: to.x, y: to.y - 420, k: to.k }; go([{ transform: css(was), opacity: 1 }, { transform: css({ x: was.x, y: was.y - 60, k: was.k * 1.25 }), offset: .2, opacity: 1 }, { transform: css({ ...LIGHT, k: .15 }), offset: .55, opacity: .9 }, { transform: css({ ...LIGHT, k: .15 }), offset: .62, opacity: 0 }, { transform: css(drop), offset: .7, opacity: 1, easing: "ease-in" }, { transform: css(to), offset: .9 }, { transform: css({ ...to, y: to.y - 18 }), offset: .95 }, { transform: css(to), opacity: 1 }], { duration: 2600, delay: n * 45 });
        } else if (Math.hypot(was.x - to.x, was.y - to.y) > 2 || Math.abs(was.k - to.k) > .01) { // a hop along the line, or on or off it
          const F = [], hop = a === p.stop ? 0 : a < p.stop || !to.line ? 46 : 14, T = 16; for (let t = 0; t <= T; t++) { const f = t / T, e = f * f * (3 - 2 * f); F.push({ transform: css({ x: was.x + (to.x - was.x) * e, y: was.y + (to.y - was.y) * e - hop * Math.sin(f * Math.PI), k: was.k + (to.k - was.k) * e }) }); }
          go(F, { duration: hop ? 720 : 480, delay: (moved ? 260 : 0) + n * 70 }); if (hop && n < 4) setTimeout(() => el.isConnected && tunnelSfx(a < p.stop ? "hop" : "slip"), (moved ? 260 : 0) + n * 70);
        }
      });
      if (moved) tunnelSfx(scene >= HOME ? "off" : "trip");
      return longest;
    },
    names(on) { labels.classList.toggle("off", !on); },
    /** A word over a player's head; on the line there is only room for a mark. */
    tag(p, text = "", cls = "", mark = text) { const r = R.get(p.id); r.tag.textContent = r.label.classList.contains("line") ? mark : text; r.tag.className = `tl-tag ${text ? "on" : ""} ${cls}`; if (text) r.tag.setAttribute("aria-label", `${p.name}: ${text}`); else r.tag.removeAttribute("aria-label"); },
    clear() { players.forEach((p) => w.tag(p)); },
  };
  return w;
}
export const tunnelSfx = soundSet({ start: "power", ask: "slide", pick: "press", unpick: "click", lever: "reelstop", sort: "shuffletiles", hop: "coinstep", slip: "slide", trip: [["swipe"], ["swipe", 1.15, .7]], off: "swipe", land: "step", right: "right", wrong: "wrong", perfect: "perfect", close: "ooh", home: [["harp"], ["victory", .5], ["applause", .9]], stuck: "awww" });
