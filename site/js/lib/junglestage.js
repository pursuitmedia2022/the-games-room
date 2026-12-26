// Double Bill's jungle race on the TV: the players, the relics, the birds and the carved footer, over the living board of lib/lostcity.js.
// Everything is in stage units (1600 x 900). The world layer follows the camera; the footer and the words along it stay put. Look: css/doublebill.css.
// The dice roll straight into the green box in the corner (Kevin 2026-12-27: "doesnt need to come up on the middle of the screen").
import { h, sleep } from "./util.js";
import { chipEl } from "./players.js";
import { diceRow, preloadDice } from "./rolldice.js";
import { soundSet } from "./fx.js";
import { lostCity, jungleReady, pic } from "./lostcity.js";
import { STONES, LADDERS, SNAKES, RED, DOORS } from "../data/lostcity.js";

const DIR = "/brand/double-bill/board/";
export const RELICS = { skull: "The cursed skull", mask: "The enchanted mask", idol: "The golden idol" };
export const jungleSfx = soundSet({ dice: "dice", hop: [["coinstep", 0, .7]], ladder: "climb", snake: "g-swallow", burp: "g-burp", chomp: "g-crunch", hiss: "g-lurk", snap: "trapdoor", splash: "splash", rock: "boom", squash: "splat", dart: "swipe", sink: "m-glug", web: "wax", axe: "clash", wall: "slide", cart: "gallop", swing: "boing", shield: "harp", relic: "bonus", curse: "ripple", swap: "steal", rumble: "tower", turn: "turn", door: "m-vault", win: [["victory"], ["applause", .5]], lose: "awww", gold: "choir" });
/** The pictures, ready before the lobby closes. */
export function boardReady() { preloadDice(); for (const n of ["bar", "box", "seat", "boulder", "bird0", "bird1", "skull", "mask", "idol"]) pic(n); return Promise.race([jungleReady(), sleep(9000)]); }

const at = (n) => { if (n > 0) return STONES[Math.min(48, n) - 1]; const [x, y, k] = STONES[0]; return [x - 92, y + 6, k]; }; // 0 = at the tent
const TENT = [212, 690];

/** seats: [{ p, id, name, kind, at }]. on: the ladders and snakes to start with. */
export function jungleStage(ui, seats, on) {
  const el = (cls, ...kids) => h("div", { class: cls }, ...kids), many = seats.length;
  const holder = el("jb-land"), world = el("jb-world"), under = el("jb-under"), crowd = el("jb-crowd"), air = el("jb-air"), hud = el("jb-hud"), veil = el("jb-veil");
  const diceBox = el("jb-dice"), label = h("div", { class: "jb-label", "aria-live": "polite" }), sum = h("b", { class: "jb-sum" }), time = h("i"), clock = el("jb-clock", time), news = h("p", { class: "jb-news", "aria-live": "polite" });
  world.append(under, crowd, air);
  const gap = Math.min(146, 1160 / many), x0 = 604 - (many - 1) * gap / 2;
  const plates = seats.map((s, i) => { const num = h("b", {}, "0"), bag = h("i", { class: "jb-bag" }); const b = h("button", { type: "button", class: "jb-seat", disabled: true, style: { left: x0 + i * gap + "px" } }, h("img", { src: DIR + "seat.webp", alt: "" }), chipEl(s.p, "jb-face"), bag, h("span", {}, h("em", {}, s.name), num)); return { el: b, num, bag }; });
  hud.append(el("jb-bar"), el("jb-seats", ...plates.map((q) => q.el)), h("img", { class: "jb-box", src: DIR + "box.webp", alt: "" }), diceBox, label, sum, clock);
  const stage = h("div", { class: "jb", id: "jb" }, holder, world, el("jb-fade"), veil, news, hud);
  ui.body.replaceChildren(stage);

  const L = lostCity(holder, on);
  const fit = () => {
    if (!stage.isConnected) { window.removeEventListener("resize", fit); return; }
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1600, innerHeight / 900);
    stage.style.left = x0 + "px"; stage.style.width = w + "px"; stage.style.height = innerHeight + "px"; L.cam.k = k; L.resize();
    hud.style.transform = `translate(${w / 2 - 800 * k}px, ${innerHeight - 900 * k}px) scale(${k})`; news.style.setProperty("--k", k);
  };
  const follow = () => { const { x, y, z, k } = L.cam, s = k * z; world.style.transform = `translate(${stage.clientWidth / 2 - x * s}px, ${stage.clientHeight / 2 - y * s}px) scale(${s})`; };
  L.onFrame(follow); fit(); follow(); window.addEventListener("resize", fit);

  // ---------- the players
  const run = (e, frames, o) => Promise.race([e.animate(frames, { fill: "both", ...o }).finished.catch(() => {}), sleep(o.duration + (o.delay || 0) + 250)]);
  const men = seats.map((s, i) => { const chip = chipEl(s.p, "jb-chip"), body = el("jb-body", chip), tag = h("b", { class: "jb-tag" }, s.name), e = el("jb-p", h("i", { class: "jb-shade" }), body, tag); crowd.append(e); return { el: e, body, chip, tag, i, x: TENT[0], y: TENT[1], s: .8 }; });
  const put = (m, x, y, s = m.s) => { m.x = x; m.y = y; m.s = s; m.el.style.transform = `translate(${x}px, ${y}px) scale(${s})`; m.el.style.zIndex = Math.round(y); };
  /** Where a player stands, sharing the stone with whoever is on it. */
  const place = (i, n = seats[i].at) => { const here = seats.map((_, k) => k).filter((k) => k === i || seats[k].at === n), j = here.indexOf(i), c = here.length, [x, y, k] = at(n), s = k / 54;
    if (!n) { const r = i % 4, q = Math.floor(i / 4); return [TENT[0] + 34 + r * 34 - q * 14, TENT[1] + 14 + q * 24, .78]; }
    const w = c > 1 ? Math.min(30, 72 / (c - 1)) : 0; return [x + (j - (c - 1) / 2) * w * s, y + (c > 1 ? (j % 2) * 7 : 0) * s, s * (c > 3 ? .8 : c > 1 ? .9 : 1)]; };
  const tidy = (skip = -1) => men.forEach((m, i) => { if (i === skip || m.busy) return; const [x, y, s] = place(i); if (Math.abs(m.x - x) + Math.abs(m.y - y) + Math.abs(m.s - s) * 50 < 1) return; m.el.classList.add("easy"); put(m, x, y, s); setTimeout(() => m.el.classList.remove("easy"), 320); });
  /** Moves somebody along any path: f(u) = [x, y, size, turn, lift]. */
  const go = (m, ms, f) => L.tween(ms, (u) => { const [x, y, s = m.s, turn = 0, lift = 0] = f(u); put(m, x, y, s); m.body.style.transform = `translateY(${-lift}px) rotate(${turn}deg)`; }).then(() => { m.body.style.transform = ""; });
  const arc = (m, to, ms, high, spin = 0) => { const a = [m.x, m.y, m.s]; return go(m, ms, (u) => [a[0] + (to[0] - a[0]) * u, a[1] + (to[1] - a[1]) * u, a[2] + (to[2] - a[2]) * u, spin * u, high * 4 * u * (1 - u)]); };
  const say = (i, text, cls = "") => { const m = men[i], f = h("b", { class: "jb-say " + cls }, text), x = Math.max(210, Math.min(1390, m.x)); f.style.left = x + "px"; f.style.top = Math.max(150, m.y - 104 * m.s) + "px"; air.append(f); f.animate([{ opacity: 0, transform: "translate(-50%, 12px) scale(.6)" }, { opacity: 1, transform: "translate(-50%, -6px) scale(1.06)", offset: .12 }, { opacity: 1, transform: "translate(-50%, -14px)", offset: .82 }, { opacity: 0, transform: "translate(-50%, -34px)" }], { duration: 2300, fill: "both" }); setTimeout(() => f.remove(), 2350); };
  const bits = (x, y, cls, n, far = 70) => { for (let k = 0; k < n; k++) { const s = h("i", { class: "jb-bit " + cls }), a = Math.random() * 6.28, r = far * (.4 + Math.random() * .8); air.append(s); s.animate([{ opacity: 1, transform: `translate(${x}px, ${y}px) scale(.4)` }, { opacity: 1, transform: `translate(${x + Math.cos(a) * r}px, ${y + Math.sin(a) * r * .6 - 30}px) scale(1)`, offset: .5, easing: "ease-in" }, { opacity: 0, transform: `translate(${x + Math.cos(a) * r * 1.3}px, ${y + Math.sin(a) * r * .6 + 30}px) scale(.7)` }], { duration: 650 + Math.random() * 450, fill: "both" }); setTimeout(() => s.remove(), 1150); } };
  const thing = (src, w, cls = "") => { const i = h("img", { class: "jb-thing " + cls, src: `${DIR}${src}.webp`, alt: "", style: { width: w + "px" } }); air.append(i); return i; };
  const settle = (i, n) => { seats[i].at = n; plates[i].num.textContent = n; };
  const land = (i) => { const [x, y, s] = place(i); return arc(men[i], [x, y, s], 300, 34).then(() => tidy()); };

  // ---------- relics lying about
  const lying = new Map();
  const relics = (map) => { // { stone: "skull" | "mask" | "idol" }
    for (const [n, e] of lying) if (map[n] !== e.dataset.kind) { e.classList.add("gone"); setTimeout(() => e.remove(), 500); lying.delete(n); }
    for (const [n, kind] of Object.entries(map)) if (!lying.has(n)) { const [x, y, k] = at(+n), e = el("jb-relic " + kind, h("i"), h("img", { src: `${DIR}${kind}.webp`, alt: "" })); e.dataset.kind = kind; e.style.cssText = `left:${x}px;top:${y}px;scale:${k / 54};z-index:${Math.round(y) - 1}`; crowd.append(e); lying.set(n, e); }
  };
  const bag = (i, has) => { plates[i].bag.replaceChildren(...(has ? [h("img", { src: `${DIR}mask.webp`, alt: "Has the enchanted mask" })] : [])); plates[i].bag.classList.toggle("on", !!has); men[i].el.classList.toggle("safe", !!has); };

  // ---------- birds, butterflies and leaves
  let gone = false; const later = (fn, ms) => setTimeout(() => { if (!gone && stage.isConnected) fn(); }, ms);
  const bird = () => {
    if (!document.hidden) { const k = Math.random() < .5 ? 0 : 1, left = Math.random() < .5, y = 130 + Math.random() * 260, w = 74 + Math.random() * 46, n = Math.random() < .35 ? 2 : 1;
      for (let j = 0; j < n; j++) { const b = h("i", { class: "jb-bird", style: { backgroundImage: `url(${DIR}bird${(k + j) % 2}.webp)`, width: w + "px", height: w + "px" } }), a = left ? -360 : 1960, z = left ? 1960 : -360, sx = left ? 1 : -1; air.append(b);
        const f = Array.from({ length: 9 }, (_, q) => ({ transform: `translate(${a + (z - a) * q / 8}px, ${y + j * 54 + Math.sin(q * 1.3 + k) * 34 - q * 9}px) scaleX(${sx}) rotate(${Math.cos(q * 1.3 + k) * 7}deg)` })); const go = b.animate(f, { duration: 8200 + Math.random() * 2600, delay: j * 420, fill: "both" }); go.onfinish = () => b.remove(); } }
    later(bird, 9000 + Math.random() * 14000);
  };
  const leaf = () => { if (!document.hidden && air.childElementCount < 40) { const x = 100 + Math.random() * 1500, y = 60 + Math.random() * 300, s = h("i", { class: "jb-leaf" }); air.append(s); const a = s.animate(Array.from({ length: 7 }, (_, q) => ({ opacity: q && q < 6 ? .95 : 0, transform: `translate(${x + q * 42 + Math.sin(q * 1.9) * 34}px, ${y + q * 58}px) rotate(${q * 80}deg) rotateY(${q * 100}deg)` })), { duration: 6500, fill: "both" }); a.onfinish = () => s.remove(); } later(leaf, 1800 + Math.random() * 3200); };
  for (let k = 0; k < 4; k++) { const b = el("jb-fly", h("i"), h("i")), x = 180 + k * 390 + Math.random() * 120, y = 250 + Math.random() * 400; b.style.setProperty("--c", ["#ff9d1f", "#46bdff", "#ff6fb0", "#ffe14a"][k]); air.append(b); b.animate(Array.from({ length: 9 }, (_, q) => { const a = q / 8 * 6.283; return { transform: `translate(${x + Math.sin(a) * 120 + Math.sin(a * 3) * 26}px, ${y + Math.cos(a * 2) * 40 + Math.sin(a * 5) * 14}px)` }; }), { duration: 26000 + k * 5000, iterations: Infinity }); }
  later(bird, 2600); later(leaf, 900);

  const DICE = [[1312, 838, -6], [1388, 838, 5]];
  const api = {
    stage, L, men, plates, say,
    label(text) { label.textContent = text; label.classList.toggle("long", text.length > 15); },
    news(text) { news.textContent = text || ""; news.classList.toggle("on", !!text); },
    clock(f) { clock.classList.toggle("on", f != null); if (f != null) { time.style.width = Math.max(0, Math.min(1, f)) * 100 + "%"; clock.classList.toggle("low", f < .3); } },
    turn(i) { plates.forEach((q, k) => q.el.classList.toggle("on", k === i)); men.forEach((m, k) => m.el.classList.toggle("on", k === i)); if (i >= 0) jungleSfx("turn"); },
    clearDice() { diceBox.replaceChildren(); sum.textContent = ""; },
    /** Asks somebody at the TV to roll. */
    rollButton(fn) { diceBox.querySelector(".jb-roll")?.remove(); if (!fn) return; api.clearDice(); const b = h("button", { type: "button", class: "jb-roll", onclick: fn }, "Roll"); diceBox.append(b); b.focus({ preventScroll: true }); },
    async roll(a, b) {
      const row = diceRow({ spots: DICE, from: [1020, 760], size: .34 }); diceBox.replaceChildren(row.el); sum.textContent = ""; row.show([a, b], [], { hidden: true }); jungleSfx("dice");
      await row.roll([a, b], [0, 1], { first: true }); sum.textContent = a + b; sum.classList.toggle("double", a === b); sum.animate([{ transform: "translate(-50%, 0) scale(.4)" }, { transform: "translate(-50%, 0) scale(1.25)", offset: .6 }, { transform: "translate(-50%, 0)" }], { duration: 320 });
    },
    /** Lets somebody at the TV choose a player: fn(seat). */
    aim(list, fn) { plates.forEach((q, i) => { const on = !!fn && list.includes(i); q.el.disabled = !on; q.el.onclick = on ? () => fn(i) : null; q.el.classList.toggle("aim", on); men[i].el.classList.toggle("aim", on); men[i].el.onclick = on ? () => fn(i) : null; }); if (fn) plates[list[0]].el.focus({ preventScroll: true }); },
    relics, bag, settle,
    stuck(i, how) { men[i].el.classList.remove("sunk", "webbed"); if (how) men[i].el.classList.add(how); },

    /** One hop for each stone. */
    async walk(i, to) {
      const m = men[i], a = seats[i].at, step = to >= a ? 1 : -1, n = Math.abs(to - a), ms = n > 8 ? 190 : 235; m.busy = true; m.el.classList.add("mine");
      for (let k = 1; k <= n; k++) { const here = a + k * step, [x, y, s] = here === to ? place(i, to) : at(here).map((v, q) => (q === 2 ? v / 54 : v)); await arc(m, [x, y, s], ms, 26 * s); jungleSfx("hop"); plates[i].num.textContent = here; if (!stage.isConnected) return; }
      m.busy = false; m.el.classList.remove("mine"); settle(i, to); tidy();
    },
    /** Up a ladder: a slide with little steps. */
    async climb(i, to) {
      const m = men[i], a = at(seats[i].at), b = at(to); m.busy = true; jungleSfx("ladder");
      await go(m, 1300, (u) => { const st = Math.floor(u * 9) / 9 + Math.min(1, (u * 9 % 1) * 2) / 9; return [a[0] + (b[0] - a[0]) * st, a[1] - 6 + (b[1] - a[1]) * st - 10, (a[2] + (b[2] - a[2]) * st) / 54, Math.sin(u * 28) * 7]; });
      m.busy = false; settle(i, to); await land(i);
    },
    /** In at the mouth, along as a lump, and out at the tail. */
    async snake(i, path, to) {
      const m = men[i], [hx, hy] = path[0], [tx, ty] = path[path.length - 1]; m.busy = true; jungleSfx("hiss");
      await arc(m, [hx, hy + 6, m.s], 330, 40); jungleSfx("snake"); await go(m, 240, (u) => [hx, hy + 6, m.s * (1 - .9 * u), 200 * u]); m.el.style.visibility = "hidden";
      await L.tween(1700, (u) => L.swallow(path, .06 + u * .94)); L.swallow(path, null);
      m.el.style.visibility = ""; jungleSfx("burp"); bits(tx, ty, "goo", 9); put(m, tx, ty, .15); m.busy = false; settle(i, to); const [x, y, s] = place(i); await arc(m, [x, y, s], 520, 90, 360); tidy();
    },
    async cart(i, to) { const m = men[i], a = at(seats[i].at), b = at(to); m.busy = true; jungleSfx("cart"); const mid = [a[0] + 40, (a[1] + b[1]) / 2 + 12]; await arc(m, [a[0] + 14, a[1] - 26, m.s], 260, 30);
      await go(m, 1150, (u) => { const e = u * u * (3 - 2 * u), p = 1 - e; return [p * p * (a[0] + 14) + 2 * p * e * mid[0] + e * e * b[0], p * p * (a[1] - 26) + 2 * p * e * mid[1] + e * e * (b[1] + 14), (a[2] + (b[2] - a[2]) * e) / 54, Math.sin(u * 46) * 6, Math.abs(Math.sin(u * 40)) * 5]; }); bits(b[0], b[1], "gold", 12); m.busy = false; settle(i, to); await land(i); },
    /** Somebody jumps, swings, dashes or is thrown to another stone. */
    async fling(i, to, { ms = 800, high = 150, spin = 0 } = {}) { const m = men[i]; m.busy = true; settle(i, to); const p = place(i); await arc(m, p, ms, high, spin); m.busy = false; bits(p[0], p[1], "dust", 7, 40); tidy(); },
    async sink(i) { const m = men[i]; jungleSfx("sink"); m.el.classList.add("sunk"); await sleep(1100); bits(m.x, m.y - 4, "sand", 6, 34); },
    async web(i) { const m = men[i]; jungleSfx("web"); m.el.classList.add("webbed"); await run(m.body, [{ translate: "-7px 0" }, { translate: "7px 0" }], { duration: 90, iterations: 9, direction: "alternate", fill: "none" }); },
    async bridge(i, to) { const m = men[i], b = at(to); m.busy = true; await run(m.body, [{ rotate: "-9deg" }, { rotate: "9deg" }], { duration: 110, iterations: 6, direction: "alternate", fill: "none" }); jungleSfx("snap"); bits(m.x, m.y, "wood", 14); await go(m, 380, (u) => [m.x, at(19)[1] + 34 * u * u, m.s * (1 - .25 * u), 40 * u]); jungleSfx("splash"); bits(m.x, m.y, "water", 16);
      const a = [m.x, m.y, m.s]; await go(m, 1250, (u) => [a[0] + (b[0] - a[0]) * u + Math.sin(u * 9) * 9, a[1] + (b[1] - 22 - a[1]) * u * u, a[2] + (b[2] / 54 - a[2]) * u, 40 + 700 * u]); bits(m.x, m.y, "water", 12); m.busy = false; settle(i, to); await land(i); },
    async boulder(i, to) { const m = men[i], [x, y] = at(seats[i].at), r = thing("boulder", 84); jungleSfx("rock"); const f = (u) => `translate(${x + 6 - 42}px, ${y - 236 + 200 * u * u - 42}px) rotate(${u * 300}deg)`; await run(r, Array.from({ length: 9 }, (_, q) => ({ transform: f(q / 8) })), { duration: 620 }); jungleSfx("squash"); L.rumble(500); m.busy = true; bits(x, y, "dust", 10);
      run(r, [{ transform: f(1), opacity: 1 }, { transform: `translate(${x - 130}px, ${y - 60}px) rotate(80deg)`, opacity: 1, offset: .7 }, { transform: `translate(${x - 200}px, ${y - 20}px) rotate(-60deg)`, opacity: 0 }], { duration: 800 }).then(() => r.remove());
      m.chip.classList.add("flat"); await sleep(850); m.chip.classList.remove("flat"); m.busy = false; await api.walk(i, to); },
    async trap(i, to) { const m = men[i], [x, y] = at(4); m.busy = true; jungleSfx("hiss"); await arc(m, [x - 8, y - 58, m.s * .8], 420, 40, -20); jungleSfx("chomp"); m.el.style.visibility = "hidden"; L.rumble(260); for (let k = 0; k < 3; k++) { bits(x - 6, y - 50, "goo", 4, 40); await sleep(260); if (k) jungleSfx("chomp"); } jungleSfx("burp"); m.el.style.visibility = ""; m.busy = false; await api.fling(i, to, { ms: 760, high: 120, spin: -540 }); },
    async darts(i, to) { const m = men[i], [x, y] = [m.x, m.y - 34]; for (let k = 0; k < 3; k++) { jungleSfx("dart"); const d = h("i", { class: "jb-dart" }), a = [x + 8 + k * 8, y - 84]; air.append(d); await run(d, [{ transform: `translate(${a[0]}px, ${a[1]}px) rotate(84deg)` }, { transform: `translate(${x + (k - 1) * 12}px, ${y + (k - 1) * 7}px) rotate(84deg)` }], { duration: 120 }); setTimeout(() => d.remove(), 500); } await run(m.body, [{ rotate: "0deg" }, { rotate: "-360deg" }], { duration: 420, fill: "none" }); await api.walk(i, to); },
    async dash(i, to) { const m = men[i]; await run(m.body, [{ translate: "-12px 0" }, { translate: "4px 0" }], { duration: 140, iterations: 3, fill: "none" }); jungleSfx("axe"); bits(m.x, m.y - 90 * m.s, "spark", 10, 50); await api.walk(i, to); },
    async wall(i, to) { const m = men[i]; jungleSfx("wall"); m.busy = true; await run(m.chip, [{ transform: "scaleX(1)" }, { transform: "scaleX(-1)" }, { transform: "scaleX(1)" }, { transform: "scaleX(0)" }], { duration: 760, fill: "both" }); bits(m.x, m.y - 30, "dust", 8, 50); m.busy = false; settle(i, to); const [x, y, s] = place(i); put(m, x, y, s); jungleSfx("wall"); await run(m.chip, [{ transform: "scaleX(0)" }, { transform: "scaleX(-1)" }, { transform: "scaleX(1)" }], { duration: 520, fill: "none" }); m.chip.getAnimations().forEach((a) => a.cancel()); bits(x, y - 30, "dust", 8, 50); tidy(); },
    async pick(i, kind) { const m = men[i], e = lying.get(String(seats[i].at)); if (e) { lying.delete(String(seats[i].at)); const c = plates[i].el; e.classList.add("got"); setTimeout(() => e.remove(), 900); void c; } jungleSfx(kind === "skull" ? "curse" : "relic"); bits(m.x, m.y - 40, kind === "skull" ? "hex" : "gold", 16, 90); await sleep(500); },
    async shield(i) { jungleSfx("shield"); const m = men[i]; m.el.classList.add("glow"); bits(m.x, m.y - 30, "charm", 18, 90); await sleep(900); m.el.classList.remove("glow"); },
    async hex(i, to) { jungleSfx("curse"); const m = men[i]; bits(m.x, m.y - 30, "hex", 20, 90); await run(m.body, [{ filter: "hue-rotate(0deg)" }, { filter: "hue-rotate(260deg) saturate(2)" }, { filter: "hue-rotate(0deg)" }], { duration: 700, fill: "none" }); await api.walk(i, to); },
    async swap(i, j) { jungleSfx("swap"); const a = seats[i].at, b = seats[j].at; men[i].busy = men[j].busy = true; bits(men[i].x, men[i].y - 30, "gold", 12); bits(men[j].x, men[j].y - 30, "gold", 12); settle(i, b); settle(j, a); await Promise.all([arc(men[i], place(i), 1000, 120, 360), arc(men[j], place(j), 1000, 60, -360)]); men[i].busy = men[j].busy = false; tidy(); },
    /** The ground moves: something leaves and something else arrives. */
    async shift(out, into) { jungleSfx("rumble"); L.rumble(1500); const [x, y, w, hh] = (LADDERS[into] || SNAKES[into]).box; await L.shift(out, into); bits(x + w / 2, y + hh - 20, "dust", 12, 70); },

    /** The opening: from the temple down to the tent. Ends early on a tap or OK. */
    async opening(lines) {
      const doorX = DOORS.gate[0] + DOORS.gate[2] / 2, doorY = DOORS.gate[1] + DOORS.gate[3] / 2; let skip; const cut = new Promise((r) => (skip = r)), key = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); skip(1); } };
      stage.classList.add("opening"); window.addEventListener("keydown", key, true); stage.addEventListener("click", skip); men.forEach((m, i) => put(m, TENT[0] - 10, TENT[1], .1));
      const both = (p) => Promise.race([p, cut]); let over = false; cut.then(() => { over = true; });
      L.look(doorX, doorY + 10, 2.5); follow(); api.news(lines[0]); await both(sleep(2100));
      if (!over) { api.news(lines[1]); await both(L.look(800, 330, 1.35, 2600)); } if (!over) await both(L.look(430, 560, 1.75, 2300)); api.news(lines[2]);
      const out = men.map((m, i) => { const [x, y, s] = place(i); return sleep(over ? 0 : i * 130).then(() => { jungleSfx("hop"); return arc(m, [x, y, s], over ? 10 : 420, 60); }); }); await both(Promise.all(out).then(() => sleep(900)));
      window.removeEventListener("keydown", key, true); stage.removeEventListener("click", skip); stage.classList.remove("opening"); api.news(""); await L.look(800, 456, 1, over ? 500 : 1300); men.forEach((m, i) => put(m, ...place(i)));
    },
    /** The winner opens the temple and walks into the light. */
    async home(i) {
      const m = men[i], [gx, gy, gw, gh] = DOORS.gate, cx = gx + gw / 2, foot = gy + gh; stage.classList.add("homing"); men.forEach((q, k) => k !== i && q.el.classList.add("away"));
      L.look(cx, gy + gh * .62, 2.9, 2400); await arc(m, [cx, foot + 20, m.s * .86], 520, 26); await sleep(1300);
      jungleSfx("door"); L.rumble(2100); await run(m.body, [{ transform: "translateY(0)" }, { transform: "translateY(-9px)" }], { duration: 260, iterations: 4, direction: "alternate", fill: "none" }); jungleSfx("gold"); await L.open(1900); await sleep(350);
      const a = [m.x, m.y, m.s]; L.look(cx, gy + gh * .55, 6.5, 3000, (u) => u * u); setTimeout(() => veil.classList.add("on"), 1500);
      await L.tween(2500, (u) => { put(m, a[0], a[1] - 40 * u, a[2] * (1 - .52 * u)); m.body.style.transform = `translateY(${-Math.abs(Math.sin(u * 15)) * 6}px) rotate(${Math.sin(u * 15) * 4}deg)`; m.body.style.filter = `brightness(${1 + u * 1.1})`; }); await sleep(700);
    },
    stop() { gone = true; window.removeEventListener("resize", fit); L.stop(); },
  };
  men.forEach((m, i) => put(m, ...place(i))); window.addEventListener("gamesroom:leave", () => api.stop(), { once: true });
  return api;
}
export { RED, LADDERS, SNAKES };
