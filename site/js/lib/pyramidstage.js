// MINE'S BIGGER, the stage (Kevin's pick 2026-12-26, "A Thousand Torches"). A torch-lit valley at night with a building site for everybody, and the Pharaoh on his
// golden throne at the left, passing comment. Every stone on the counter is a stone you can count: four by four, three by three, two by two and the golden top
// is 30 (the quick game starts at three by three: 14). The dice lie on the dark ledge along the bottom with what each of them does underneath.
// Drawn at 1600 x 900 units and scaled to the screen; the painting carries on past every edge for other shapes.
// Look: css/pyramid.css. Pictures: tools/pyramid/ (stones.py renders the pyramids, paint.py cuts the rest).
import { h, sleep } from "./util.js";
import { chipEl } from "./players.js";
import { diceRow, preloadDice } from "./rolldice.js";
import { soundSet } from "./fx.js";

const SRC = "/brand/pyramid/", got = new Map();
export const FULL = { full: 30, quick: 14 };
// Where the pyramids stand: the middle of each site's front edge. The front row is nearer, so it is bigger.
const FRONT = [588, 888, 1188, 1474], BACK = [632, 886, 1137, 1390], FY = 603, BY = 440;
const SITES = { 1: [[888, FY]], 2: [[888, FY], [1188, FY]], 3: [[588, FY], [888, FY], [1188, FY]], 4: FRONT.map((x) => [x, FY]) };
for (const [n, cols] of [[5, [1]], [6, [1, 2]], [7, [0, 1, 2]], [8, [0, 1, 2, 3]]]) SITES[n] = [...cols.map((c) => [BACK[c], BY]), ...FRONT.map((x) => [x, FY])];
// A picture of a pyramid is 520 x 500: its foot is `foot` wide, on the line `y`.
const PIC = { full: { foot: 456, y: 440 }, quick: { foot: 332, y: 402 } };
const DICE_Y = 792, LEDGE = 700;

export const pyramidSfx = soundSet({ roll: "cup", take: "tile", stone: [["stamp", 0, .55]], croc: "g-crunch", lurk: "g-lurk", burp: "g-burp", cat: "steal", gasp: "gasp", cap: "victory", layer: "bonus", turn: "turn", win: [["victory"], ["applause", .5]], lose: "awww" });

const load = (n) => { if (!got.has(n)) { const i = new Image(); i.src = `${SRC}${n}.webp`; got.set(n, i); } return got.get(n).decode().catch(() => {}); };
/** Fetches the paintings, so the valley is there when the lobby closes. */
export function valleyReady() {
  preloadDice();
  return Promise.race([Promise.all(["valley", "pharaoh", "pharaoh-cross", "croc", "cat", "stone"].map(load)), sleep(6000)]);
}
/** All the stages of one size of pyramid. */
export const pyramidsReady = (size) => Promise.race([Promise.all(Array.from({ length: FULL[size] + 1 }, (_, i) => load(`${size}-${i}`))), sleep(6000)]);

/** seats: [{ p, id, name, stones }]. size: "full" or "quick". */
export function pyramidStage(ui, seats, { size }) {
  const el = (cls, ...kids) => h("div", { class: cls }, ...kids), full = FULL[size], many = seats.length > 4, pic = PIC[size];
  const face = h("img", { src: SRC + "pharaoh.webp", alt: "" }), king = h("div", { class: "mb-king", "aria-hidden": "true" }, face), quote = h("p", { class: "mb-quote", "aria-live": "polite" });
  const sites = el("mb-sites"), plates = el("mb-sites up"), fly = el("mb-fly"), dawn = el("mb-dawn"), left = el("mb-side l"), right = el("mb-side r"), diceBox = el("mb-dice"), marks = el("mb-marks"), time = h("i"), clock = el("mb-clock", time);
  const tint = h("div", { class: "mb-tint", "aria-hidden": "true" }); // turns the ivory dice to lapis with gold spots
  tint.innerHTML = '<svg width="0" height="0"><filter id="mb-lapis" color-interpolation-filters="sRGB"><feColorMatrix values=".33 .4 .27 0 0 .33 .4 .27 0 0 .33 .4 .27 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="table" tableValues=".98 1 .95 .1 .07 .1 .13 .2 .33"/><feFuncG type="table" tableValues=".74 .8 .72 .13 .13 .2 .28 .38 .55"/><feFuncB type="table" tableValues=".22 .32 .3 .4 .48 .62 .78 .92 1"/></feComponentTransfer></filter></svg>';
  const stage = h("div", { class: "mb", id: "mb" }, tint, el("mb-pic"), dawn, king, sites, plates, fly, quote, diceBox, marks, left, right, clock);
  ui.body.replaceChildren(stage);

  const fit = () => {
    if (!stage.isConnected) { window.removeEventListener("resize", fit); return; }
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - 450 * k}px) scale(${k})`;
  };
  fit(); window.addEventListener("resize", fit);

  // the sites: they never move, so they are built once
  const plots = seats.map((s, i) => {
    const [x, y] = SITES[seats.length][i], back = y === BY, foot = back ? 140 : many ? 165 : 190, k = foot / pic.foot;
    const img = h("img", { class: "mb-pyr", src: `${SRC}${size}-0.webp`, alt: "" }), box = h("div", { class: "mb-site" + (back ? " far" : ""), style: { left: x - 260 * k + "px", top: y - pic.y * k + "px", width: 520 * k + "px", height: 500 * k + "px" } }, img);
    const num = h("b", {}, "0"), plate = h("button", { type: "button", class: `mb-plate${back ? " far" : many ? "" : " big"}`, disabled: true, style: { left: x + "px", top: (back ? 456 : 628) + "px" } }, chipEl(s.p, "mb-chip"), h("span", {}, s.name), num);
    sites.append(box); plates.append(plate);
    return { x, y, k, foot, box, img, plate, num, shown: 0, back };
  });

  /** Where the nth stone lands on a site, in stage units (roughly the middle of its front). */
  const landing = (q, n) => {
    let base = size === "full" ? 4 : 3, k = n - 1, layer = 0; while (base > 1 && k >= base * base) { k -= base * base; base--; layer++; }
    const row = Math.floor(k / base), col = k % base, u = q.foot / (size === "full" ? 4 : 3);
    return [q.x + (col - (base - 1) / 2) * u * .94, q.y - u * (.3 + layer * .9) - (base - 1 - row) * u * .52];
  };
  const show = (i, n) => { const q = plots[i]; q.shown = n; q.img.src = `${SRC}${size}-${Math.min(full, Math.max(0, n))}.webp`; q.num.textContent = n; q.plate.classList.toggle("done", n >= full); q.box.classList.toggle("done", n >= full); };
  const float = (i, text, cls = "") => { const q = plots[i], f = h("b", { class: "mb-float " + cls, style: { left: q.x + "px", top: q.y - q.foot * .75 + "px" } }, text); fly.append(f); f.animate([{ opacity: 0, transform: "translate(-50%, 14px) scale(.5)" }, { opacity: 1, transform: "translate(-50%, -8px) scale(1.1)", offset: .16 }, { opacity: 1, transform: "translate(-50%, -20px)", offset: .75 }, { opacity: 0, transform: "translate(-50%, -52px)" }], { duration: 1700, fill: "both" }); setTimeout(() => f.remove(), 1750); };
  const run = (e, frames, o) => Promise.race([e.animate(frames, { fill: "both", ...o }).finished.catch(() => {}), sleep(o.duration + (o.delay || 0) + 250)]);
  /** A stone sails from one place to another in an arc. */
  const sail = (from, to, w, dur, delay = 0) => {
    const s = h("img", { class: "mb-stone", src: SRC + "stone.webp", alt: "", style: { width: w + "px" } }), up = Math.min(from[1], to[1]) - 90, path = []; fly.append(s);
    for (let t = 0; t <= 14; t++) { const u = t / 14, a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; path.push({ transform: `translate(${a * from[0] + b * (from[0] + to[0]) / 2 + c * to[0]}px, ${a * from[1] + b * up + c * to[1]}px) translate(-50%, -50%) rotate(${(1 - u) * -70}deg) scale(${.6 + .4 * u})` }); }
    return run(s, path, { duration: dur, delay, easing: "ease-in" }).then(() => s.remove());
  };
  const thud = (i) => plots[i].box.animate([{ transform: "none" }, { transform: "translateY(3px) scale(1.015, .985)" }, { transform: "none" }], { duration: 170 });

  let dice = null, spots = [], values = [], takers = [];
  const WORD = (n) => (n > 2 ? [h("b", {}, `+${n}`)] : [h("img", { src: `${SRC}${n === 1 ? "croc" : "cat"}.webp`, alt: "" })]);
  const paintMarks = () => marks.replaceChildren(...spots.map(([x], i) => h("div", { class: "mb-mark" + (takers[i] ? " gone" : ""), style: { left: x + "px" } }, takers[i] ? chipEl(takers[i].p, "mb-took") : WORD(values[i]))));

  const api = {
    stage, plots,
    says(text, cross = false) { quote.textContent = `“${text}”`; quote.className = "mb-quote" + (text.length > 58 ? " long" : ""); void quote.offsetWidth; quote.classList.add("in"); face.src = `${SRC}pharaoh${cross ? "-cross" : ""}.webp`; king.classList.remove("talk"); void king.offsetWidth; king.classList.add("talk"); },
    left(big, small = "") { left.replaceChildren(h("b", { class: big.length > 17 ? "long" : "" }, big), h("span", {}, small)); },
    right(big, small = "") { right.replaceChildren(h("b", {}, big), h("span", {}, small)); },
    clock(f) { clock.classList.toggle("on", f != null); if (f != null) { time.style.width = Math.max(0, Math.min(1, f)) * 100 + "%"; clock.classList.toggle("low", f < .3); } },
    /** The night running out: 0 = dark, 1 = morning. */
    dawn(f) { dawn.style.opacity = f; },
    turn(i) { plots.forEach((q, k) => q.plate.classList.toggle("on", k === i)); },
    set(i, n) { show(i, n); },
    /** Throws the shared dice along the ledge. */
    async roll(list) {
      values = list; takers = list.map(() => null);
      const gap = Math.min(94, 800 / list.length), x0 = 800 - (list.length - 1) * gap / 2;
      spots = list.map((_, i) => [x0 + i * gap, DICE_Y, (i * 37) % 11 - 5]);
      dice = diceRow({ spots, from: [330, 640], size: .42 }); diceBox.replaceChildren(dice.el); marks.replaceChildren();
      dice.show(list, [], { hidden: true }); pyramidSfx("roll");
      await dice.roll(list, list.map((_, i) => i), { first: true });
      paintMarks();
    },
    /** Lets somebody on the TV pick a die. fn(null) puts the dice down again. */
    pickable(fn) {
      const btns = [...diceBox.querySelectorAll(".rd-die")];
      btns.forEach((b, i) => { b.disabled = !fn || !!takers[i]; b.onclick = fn ? () => fn(i) : null; const n = values[i]; b.setAttribute("aria-label", takers[i] ? `Taken by ${takers[i].name}` : n > 2 ? `${n}: lay ${n} stones` : n === 2 ? "2: the cat steals two stones" : "1: the crocodile eats four stones"); });
      stage.classList.toggle("picking", !!fn);
      if (fn) btns.find((b) => !b.disabled)?.focus({ preventScroll: true });
    },
    /** Lets somebody on the TV pick a pyramid. */
    aim(list, fn) {
      plots.forEach((q, i) => { const on = !!fn && list.includes(i); q.plate.disabled = !on; q.plate.onclick = on ? () => fn(i) : null; q.box.onclick = on ? () => fn(i) : null; q.box.classList.toggle("aim", on); q.plate.classList.toggle("aim", on); });
      if (fn) plots[list[0]].plate.focus({ preventScroll: true });
    },
    async take(d, i) { takers[d] = seats[i]; const e = diceBox.querySelectorAll(".rd-die")[d]; e.classList.add("mb-used"); pyramidSfx("take"); paintMarks(); },
    die: (d) => [spots[d][0], DICE_Y - 20],
    /** Stones fly up from the die and land one after the other. */
    async build(i, n, from) {
      const q = plots[i], a = q.shown, w = q.foot / (size === "full" ? 4 : 3), gap = 150;
      float(i, `+${n}`);
      await Promise.all(Array.from({ length: n }, (_, k) => {
        const at = a + k + 1; if (at > full) return sleep(k * gap + 430).then(() => show(i, at));
        return sail(from, landing(q, at), w, 430, k * gap).then(() => { if (!stage.isConnected) return; show(i, at); thud(i); pyramidSfx("stone"); });
      }));
      show(i, a + n);
    },
    /** The crocodile comes out of the canal and takes a bite. n: how many stones it gets. */
    async croc(i, n) {
      const q = plots[i], z = q.back ? 118 : 146, c = h("img", { class: "mb-beast", src: SRC + "croc.webp", alt: "", style: { width: z + "px" } }), x = q.x + q.foot * .1, y = q.y - q.foot * .4; fly.append(c); pyramidSfx("lurk");
      const at = (dx, dy, r, s, o = 1) => ({ opacity: o, transform: `translate(${x + dx}px, ${y + dy}px) translate(-50%, -50%) rotate(${r}deg) scale(${s})` });
      await run(c, [at(150, 120, 14, .3, 0), at(150, 60, 10, .9), at(134, 40, -6, 1)], { duration: 620, easing: "ease-out" }); if (!stage.isConnected) return;
      await run(c, [at(134, 40, -6, 1), at(70, -60, -20, 1.25), at(0, -6, 6, 1.35)], { duration: 330, easing: "ease-in" }); if (!stage.isConnected) return;
      pyramidSfx("croc"); if (n) { show(i, q.shown - n); float(i, `−${n}`, "bad"); crumbs(x, y); q.box.animate([{ translate: "-6px 0" }, { translate: "6px 0" }], { duration: 70, iterations: 5, direction: "alternate" }); }
      await run(c, [at(0, -6, 6, 1.35), at(0, -2, -6, 1.2), at(0, -6, 6, 1.3), at(0, -2, -6, 1.2), at(0, -4, 0, 1.25)], { duration: 640 });
      pyramidSfx("burp"); await run(c, [at(0, -4, 0, 1.25), at(130, 30, 10, 1), at(160, 130, 16, .3, 0)], { duration: 560, easing: "ease-in" }); c.remove();
    },
    /** The cat carries n stones from one pyramid to another. */
    async cat(from, to, n) {
      const a = plots[from], b = plots[to], c = h("img", { class: "mb-beast", src: SRC + "cat.webp", alt: "", style: { width: "112px" } }); fly.append(c); pyramidSfx("cat");
      const at = (q, dy, r, s, o = 1) => ({ opacity: o, transform: `translate(${q.x}px, ${q.y - q.foot * .42 + dy}px) translate(-50%, -50%) rotate(${r}deg) scale(${s})` });
      await run(c, [at(b, 0, 0, .3, 0), at(b, -20, 0, 1)], { duration: 260 });
      await run(c, [at(b, -20, 0, 1), { ...at({ ...a, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, -90, a.x > b.x ? 14 : -14, 1.1) }, at(a, -10, 0, 1)], { duration: 560, easing: "ease-in-out" }); if (!stage.isConnected) return;
      if (n) { show(from, a.shown - n); float(from, `−${n}`, "bad"); }
      const w = b.foot / (size === "full" ? 4 : 3), trips = Array.from({ length: n }, (_, k) => sail([a.x, a.y - a.foot * .5], landing(b, Math.min(full, b.shown + k + 1)), w, 620, 60 + k * 130));
      if (n) float(to, `+${n}`);
      await Promise.all([run(c, [at(a, -10, 0, 1), { ...at({ ...a, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, -90, a.x > b.x ? -14 : 14, 1.1) }, at(b, 0, 0, 1)], { duration: 620, easing: "ease-in-out" }), ...trips]); if (!stage.isConnected) return;
      show(to, b.shown + n); if (n) { thud(to); pyramidSfx("stone"); }
      await run(c, [at(b, 0, 0, 1), at(b, -20, 0, .3, 0)], { duration: 260 }); c.remove();
    },
    /** Everybody level at the top rolls one die each. */
    async rollOff(list, vals) {
      await api.roll(vals); marks.replaceChildren(...spots.map(([x], k) => h("div", { class: "mb-mark", style: { left: x + "px" } }, chipEl(seats[list[k]].p, "mb-took"))));
    },
    win(i) { plots.forEach((q, k) => { q.plate.classList.toggle("on", k === i); q.box.classList.toggle("won", k === i); q.box.classList.toggle("lost", k !== i); }); sparks(plots[i]); },
    clear() { diceBox.replaceChildren(); marks.replaceChildren(); },
    stop() { window.removeEventListener("resize", fit); },
  };
  function crumbs(x, y) {
    for (let k = 0; k < 9; k++) { const s = h("img", { class: "mb-stone", src: SRC + "stone.webp", alt: "", style: { width: 12 + Math.random() * 16 + "px" } }), dx = (Math.random() - .5) * 260, up = 50 + Math.random() * 90; fly.append(s);
      s.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: `translate(${x + dx * .5}px, ${y - up}px) rotate(200deg)`, offset: .4, easing: "ease-in" }, { transform: `translate(${x + dx}px, ${y + 90}px) rotate(420deg)`, opacity: 0 }], { duration: 750 + Math.random() * 300, fill: "both" }); setTimeout(() => s.remove(), 1100); }
  }
  function sparks(q) {
    for (let k = 0; k < 60; k++) { const s = h("i", { class: "mb-spark" }), a = Math.random() * 6.28, r = 60 + Math.random() * 200; fly.append(s);
      s.animate([{ opacity: 0, transform: `translate(${q.x}px, ${q.y - q.foot}px)` }, { opacity: 1, transform: `translate(${q.x + Math.cos(a) * r}px, ${q.y - q.foot + Math.sin(a) * r * .7}px)`, offset: .45, easing: "ease-in" }, { opacity: 0, transform: `translate(${q.x + Math.cos(a) * r * 1.2}px, ${q.y - q.foot + Math.sin(a) * r + 170}px)` }], { duration: 1500 + Math.random() * 900, delay: Math.random() * 1500, fill: "both" }); setTimeout(() => s.remove(), 4200); }
  }
  seats.forEach((s, i) => show(i, s.stones));
  return api;
}
