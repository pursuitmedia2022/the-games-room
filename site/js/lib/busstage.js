// Ride the Bus on a wide screen: Cliffhanger (Kevin's pick 2026-12-26). The bus is hanging off a cliff with everybody in it, one to eight of them. The best
// score sits at the back, over the road; the worst sits at the front, over the drop, so a wrong guess slides you towards it and tips the bus. At the end
// everybody climbs off but the last one, who has to get four right in a row before the bus goes. The luggage along the bottom (his pick too) has the round,
// the question and the sips on it. The stage is 1600 x 900 units, scaled to the screen; the cliff fills whatever is left round it (css/busstage.css,
// pictures from tools/ride-the-bus/paint.py).
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { flipCard } from "./dkstage.js";
import { play as sound } from "./fx.js";

const SRC = "/brand/ride-the-bus/", PICS = ["cliff", "bus", "luggage"], got = new Map();
/** Fetches the paintings, so the cliff is there when the lobby closes. */
export const cliffReady = () => Promise.race([Promise.all(PICS.map((n) => { if (!got.has(n)) { const i = new Image(); i.src = `${SRC}${n}.webp`; got.set(n, i); } return got.get(n).decode().catch(() => {}); })), new Promise((r) => setTimeout(r, 6000))]);

const EDGE = { x: 848, y: 575 }, PIC = { x: 848, y: 640, w: 1600, h: 900 }; // the broken lip of the road: on the stage, and in the painting
const SEATS = [260, 381, 498, 615, 725, 838, 954, 1071]; // the middle of each seat, from the left of the bus
const LEVEL = 4, OVER = 9; // how far the bus tips, in degrees: at rest, and when it is about to go
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Which seats n players take, best score first: spread along the bus, the last one at the front. */
export const seatsFor = (n) => (n === 1 ? [3] : Array.from({ length: n }, (_, i) => Math.round((i * 7) / (n - 1))));

export function busStage(body, players) {
  const solo = players.length === 1, off = h("div", { class: "cb-off" });
  const riders = players.map((p, i) => {
    const score = h("b", {}, String(p.score)), name = h("span", {}, solo ? "Points" : p.name), note = h("i", { class: "bs-note" });
    return { p, i, score, note, seat: 0, el: h("div", { class: "bs-rider", "data-pid": String(p.id) }, chipEl(p, "bs-chip"), h("div", { class: "bs-tag" }, name, score, note)) };
  });
  const seats = h("div", { class: "bs-seats" }, riders.map((r) => r.el));
  const bus = h("div", { class: "bs-bus" }, h("div", { class: "bs-rock" }, h("i", { class: "bs-body" }), seats));
  const cards = h("div", { class: "bs-cards" }), rubble = h("div", { class: "bs-rubble" }), crowd = h("div", { class: "bs-crowd" });
  const q = h("p", { class: "bs-q", "aria-live": "polite" }), acts = h("div", { class: "bs-acts", "data-own": "1" }), time = h("i"), clock = h("div", { class: "bs-time" }, time);
  const left = h("div", { class: "bs-case left" }), right = h("div", { class: "bs-case right" });
  const stage = h("div", { class: "bs-stage", id: "bs" }, h("i", { class: "bs-cliff" }), h("i", { class: "bs-sky" }), crowd, bus, rubble, cards, h("i", { class: "bs-dusk" }), h("div", { class: "bs-luggage" }, left, h("div", { class: "bs-trunk" }, q, acts, clock), right));
  const cliff = stage.firstChild;
  let alone = false, placed = false, k = 1, slots = [], tilt = LEVEL;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const W = innerWidth, H = innerHeight; k = Math.min(W / 1600, H / 900);
    const x0 = (W / k - 1600) / 2, y0 = (H / k - 900) / 2; // what the screen has spare, each side of the stage
    stage.style.transform = `translate(${x0 * k}px, ${y0 * k}px) scale(${k})`; stage.style.setProperty("--low", `${y0}px`); stage.style.setProperty("--side", `${x0}px`);
    // the lip of the road stays under the bus, and the painting grows from there until it covers the screen
    const s = Math.max((EDGE.x + x0) / PIC.x, (1600 + x0 - EDGE.x) / (PIC.w - PIC.x), (EDGE.y + y0) / PIC.y, (900 + y0 - EDGE.y) / (PIC.h - PIC.y)) * 1.004;
    Object.assign(cliff.style, { left: `${EDGE.x - PIC.x * s}px`, top: `${EDGE.y - PIC.y * s}px`, width: `${PIC.w * s}px`, height: `${PIC.h * s}px` });
  };
  body.replaceChildren(stage, off); place(); placed = true; window.addEventListener("resize", place);

  const tip = (deg) => { tilt = deg; bus.style.setProperty("--tip", `${deg}deg`); };
  const rider = (p) => riders.find((r) => r.p === p);
  const sit = (r, seat) => { r.seat = seat; r.el.style.left = `${SEATS[seat]}px`; };
  /** Everybody to their seats, best score at the back. Level scores keep the order they are in. Returns true if anybody moved. */
  function reseat() {
    if (solo) return false;
    const line = riders.slice().sort((a, b) => b.p.score - a.p.score || a.seat - b.seat || a.i - b.i), to = seatsFor(line.length); let moved = false;
    line.forEach((r, i) => { if (r.seat !== to[i]) { moved = true; sit(r, to[i]); } });
    const low = line[line.length - 1]; riders.forEach((r) => r.el.classList.toggle("last", r === low && low.p.score < line[line.length - 2].p.score));
    return moved;
  }
  riders.forEach((r, i) => sit(r, seatsFor(riders.length)[i])); tip(LEVEL);

  /** Stones break off the edge. */
  function crumble(n = 9) {
    rubble.append(...Array.from({ length: n }, (_, i) => { const e = h("i", { style: { left: `${EDGE.x - 14 + ((i * 37) % 62)}px`, top: `${EDGE.y + 4 + ((i * 23) % 30)}px`, "--s": `${7 + ((i * 11) % 17)}px`, "--dx": `${10 + ((i * 29) % 90)}px`, "--w": `${(i * 83) % 420}ms` } }); setTimeout(() => e.remove(), 2100); return e; }));
  }
  /** Where a rider is on the stage, whatever the bus is doing. */
  const spot = (el) => { const a = el.getBoundingClientRect(), b = stage.getBoundingClientRect(); return [(a.left + a.width / 2 - b.left) / k, (a.top + a.height / 2 - b.top) / k]; };
  /** Off the bus and on to the road, in one hop. */
  function hop(r, x, y, delay = 0) {
    const [fx, fy] = spot(r.el.querySelector(".bs-chip")), c = chipEl(r.p, "bs-chip"); crowd.append(c); Object.assign(c.style, { left: `${x}px`, top: `${y}px` });
    const steps = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return { transform: `translate(${(fx - x) * (1 - u)}px, ${(fy - y) * (1 - u) - 4 * u * (1 - u) * 150}px) rotate(${-360 * u}deg) scale(${1 + .4 * (1 - u)})` }; });
    c.animate(steps, { duration: 760, delay, easing: "linear", fill: "backwards" }); setTimeout(() => { r.el.classList.add("off"); sound("step"); }, delay + 20);
  }

  const api = {
    off, acts, live: () => stage.isConnected,
    say(text) { q.textContent = text; q.classList.toggle("long", text.length > 19); q.classList.toggle("xlong", text.length > 34); },
    cases(l, r) { left.replaceChildren(...l.map((t, i) => h(i === 1 ? "b" : "span", {}, t))); right.replaceChildren(...r.map((t, i) => h(i === 1 ? "b" : "span", {}, t))); },
    /** The clock runs along the bottom of the trunk. Wraps the usual timer bar, which does the ticking. */
    timer(bar) { clock.classList.add("on"); return { el: bar.el, set(f) { bar.set(f); time.style.transform = `scaleX(${Math.max(0, Math.min(1, f))})`; clock.classList.toggle("low", f < .25); } }; },
    noTimer() { clock.classList.remove("on", "low"); },
    /** Four fresh cards, face down. labels: what goes under each. */
    deal(labels) { sound("riffle"); slots = labels.map((t, i) => { const f = flipCard(), l = h("em", {}, t); return { f, l, el: h("div", { class: "bs-card", style: { "--i": i } }, f, l) }; }); cards.replaceChildren(...slots.map((s) => s.el)); },
    now(i) { slots.forEach((s, j) => { s.el.classList.toggle("now", j === i); s.el.classList.toggle("later", j > i); }); riders.forEach((r) => { r.el.classList.remove("in", "good", "bad"); }); },
    turn(i, card, text) { slots[i].f.open(card); sound("turn"); setTimeout(() => { slots[i].el.classList.remove("now"); slots[i].l.textContent = text; }, 380); },
    /** A phone has answered. */
    ready(p) { rider(p)?.el.classList.add("in"); },
    /** What everybody's guess did: results = Map(player -> { ok, text }). Then they change seats and the bus tips. danger: 0 to 1. */
    async told(results, danger) {
      let ok = 0; for (const [p, r] of results) { const x = rider(p); if (r.ok) ok++; x.note.textContent = r.text; x.score.textContent = p.score; x.el.classList.remove("in"); x.el.classList.add(r.ok ? "good" : "bad"); }
      sound(ok ? "right" : "wrong"); tip(LEVEL + (OVER - LEVEL) * danger); if (ok < results.size) { crumble(); stage.classList.remove("jolt"); void stage.offsetWidth; stage.classList.add("jolt"); }
      await pause(900); if (!stage.isConnected) return;
      if (solo) { const r = riders[0], one = [...results.values()][0], to = Math.max(0, Math.min(7, r.seat + (one.ok ? -1 : 1))); if (to !== r.seat) { sit(r, to); sound("slide"); } r.el.classList.toggle("last", r.seat === 7); }
      else if (alone) { const [p, x] = [...results][0], r = rider(p); if (!x.ok && r.seat < 7) { sit(r, r.seat + 1); sound("slide"); } }
      else if (reseat()) sound("slide");
    },
    settle() { tip(LEVEL); },
    /** Everybody but `last` climbs off while they can. */
    async everybodyOff(last) {
      cards.replaceChildren(); const safe = riders.filter((r) => r.p !== last).sort((a, b) => b.p.score - a.p.score);
      safe.forEach((r, i) => hop(r, 62 + i * 61, 606 + (i % 2) * 14, i * 170)); await pause(safe.length * 170 + 800); if (!stage.isConnected) return;
      const r = rider(last); r.el.classList.remove("good", "bad", "in"); r.el.classList.add("last"); sit(r, 4); alone = true; tip(LEVEL + 2); crumble(); sound("tension"); await pause(900);
    },
    tip: (danger) => { tip(LEVEL + (OVER - LEVEL) * danger); crumble(); },
    /** The end of the ride. saved: they jump clear and the bus goes on its own; otherwise it takes them with it. */
    async end(p, saved) {
      const r = rider(p); cards.replaceChildren(); riders.forEach((x) => x.el.classList.remove("good", "bad", "in"));
      if (saved) { hop(r, solo ? 330 : 62 + (riders.length - 1) * 61, 606); sound("right"); await pause(1000); if (!stage.isConnected) return; }
      else { sit(r, 7); sound("slide"); await pause(700); if (!stage.isConnected) return; }
      crumble(16); tip(13); sound("gasp"); await pause(650); if (!stage.isConnected) return;
      bus.classList.add("gone"); sound("fall");
      bus.animate([{ transform: `rotate(13deg)` }, { transform: `translate(60px, 40px) rotate(38deg)`, offset: .35 }, { transform: `translate(300px, 1050px) rotate(84deg) scale(.72)` }], { duration: 1500, easing: "cubic-bezier(.6,0,.9,.6)", fill: "forwards" });
      await pause(2000); if (!stage.isConnected) return;
      sound("m-kaboom"); stage.classList.remove("jolt"); void stage.offsetWidth; stage.classList.add("jolt");
      rubble.append(h("div", { class: "bs-puff" }, Array.from({ length: 11 }, (_, i) => h("i", { style: { "--dx": `${Math.round(Math.cos(i * 1.7) * 150)}px`, "--dy": `${-60 - ((i * 53) % 190)}px`, "--s": `${90 + ((i * 31) % 90)}px`, "--w": `${(i * 47) % 260}ms` } }))));
      await pause(1900);
    },
  };
  return api;
}
