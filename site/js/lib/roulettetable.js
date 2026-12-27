// Roulette on the TV: "From Above" (Kevin's pick 2026-12-25). While the bets go down you look straight down on the whole table: the wheel on the left, the
// blue layout, everybody round the rail. No more bets: the camera drops to the wheel and the ball runs. Then the winning number up close, and the winner's chips.
// The table, wheel and chips are 3D renders (tools/roulette); CAM is the camera of each view, so the wheel, ball, chips and buttons sit exactly on the picture.
// The stage is 1600 x 900 units, scaled to the screen. The pictures run 300 units past each side and 150 past the top and bottom for other screen shapes.
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { SPOTS, SPOT, colour, spotName } from "./rboard.js";
import { CAM } from "../data/rouletteart.js";
import { play as sound } from "./fx.js";
import { steady } from "./cool.js";

const { PI, sin, cos, min, max, round, floor, abs } = Math, SRC = "/brand/roulette/", SEG = 2 * PI / 37;
const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const word = (n) => WORDS[n] || ["", "", "Twenty", "Thirty"][floor(n / 10)] + (n % 10 ? `-${WORDS[n % 10].toLowerCase()}` : "");
export const callOf = (n) => (n ? `${word(n)}, ${colour(n)}!` : "Zero!");
const num = (n) => n.toLocaleString("en-US"), ink = (p) => Number((p.color || "--p4").slice(3)) || 4;

const got = new Map(), pic = (n) => { if (!got.has(n)) { const i = new Image(); i.src = `${SRC}${n}.webp`; got.set(n, i); } return got.get(n); };
const PICS = ["table", "rotor", "glossA", "turretA", "chips", "ball", "gaston"], LATER = ["spin", "glossS", "turretS", "winbg", "board", "dolly"];
/** Fetches the pictures, so the table is there when the lobby closes; the close-ups follow while the first bets go down. */
export const tableReady = () => Promise.race([Promise.all(PICS.map((n) => pic(n).decode().catch(() => {}))), new Promise((r) => setTimeout(r, 7000))]).then(() => LATER.forEach(pic));

/** A point on the table (its own units) to the stage. */
const spotOn = (P, x, y, z) => { const r = P.map((q) => q[0] * x + q[1] * y + q[2] * z + q[3]); return [r[0] / r[2], r[1] / r[2], 1 / r[2]]; };
/** The CSS matrix that lays an element flat on the table at height z: its top left corner at x0, y1 and s table units to a pixel. */
const flat = (P, z, x0, y1, s) => { const c = (q) => q[0] * x0 + q[1] * y1 + q[2] * z + q[3], w = c(P[2]), f = (v) => (v / w).toFixed(9), [X, Y, W] = P; return `matrix3d(${f(X[0] * s)},${f(Y[0] * s)},0,${f(W[0] * s)},${f(-X[1] * s)},${f(-Y[1] * s)},0,${f(-W[1] * s)},0,0,1,0,${f(c(X))},${f(c(Y))},0,1)`; };

// The table seen from above, and the layout on it: X0, Y1 = its top left corner, a column is SX wide, a number RH tall, an outside bet D tall.
const A = { C: [-9.45, -.58], R: 4.2 }, S = { C: [-7.75, -.35], R: 3.65 }, L = { X0: -4.75, Y1: 3.4, SX: 1.25, RH: 2.02, D: 1.32 };
const boxOf = (id, l = L) => { const [c, r, cs, rs] = SPOT[id].at, top = (k) => (k <= 4 ? (k - 1) * l.RH : 3 * l.RH + (k - 4) * l.D); return { x: (c - 1) * l.SX, y: top(r), w: cs * l.SX, h: top(r + rs) - top(r) }; };
const WINL = { X0: 0, Y1: 0, SX: 1, RH: 1.62, D: 1.05 }, AT = [2.75, .25]; // the close-up of the winning number: it always sits at the same place on the table

const el = (cls, ...kids) => h("div", { class: cls }, ...kids), img = (n, cls, box) => { const i = pic(n).cloneNode(); i.className = cls; i.alt = ""; if (box) Object.assign(i.style, { left: `${box[0]}px`, top: `${box[1]}px`, width: `${box[2] - box[0]}px`, height: `${box[3] - box[1]}px` }); return i; };
const ALL = [-300, -150, 1900, 1050];

/** The turning part of the wheel, laid on the picture: the numbers and pockets, and the raised middle in two steps. */
function rotor(P, { C, R }) {
  const cuts = P === CAM.table ? [[.08, 0]] : [[.075, 0], [.095, .413], [.122, .29]];
  const discs = cuts.map(([z, r]) => { const i = img("rotor", "rt-disc"); if (r) i.style.clipPath = `circle(${(r / 1.42 * 100).toFixed(2)}%)`; const box = el("rt-plane", i); box.style.transform = flat(P, z * R, C[0] - .71 * R, C[1] + .71 * R, 1.42 * R / 1100); return { i, box }; });
  return { els: discs.map((d) => d.box), turn(a) { for (const d of discs) d.i.style.transform = `rotate(${-a}rad)`; }, spin(ms) { return discs.map((d) => steady(d.i.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-360deg)" }], { duration: ms, iterations: Infinity }))); } };
}

/** players: everyone who plays. party: they bet on their phones. */
export function rouletteTable(body, players, { party = false } = {}) {
  let table = players, view = "", raf = 0, idle = [];
  // ---- looking down on the table ----
  const wheelA = rotor(CAM.table, A), arms = h("canvas", { class: "rt-armpic", width: 240, height: 240 }), armBox = el("rt-plane", arms);
  armBox.style.transform = flat(CAM.table, .325 * A.R, A.C[0] - .24 * A.R, A.C[1] + .24 * A.R, .48 * A.R / 240);
  const chips = h("canvas", { class: "rt-chips" }), grid = el("rt-grid"), plates = el("rt-plates"), clockNum = h("b", {}), clock = el("rt-clock off", h("i", {}, clockNum));
  grid.style.transform = flat(CAM.table, .005, L.X0, L.Y1, .01); grid.style.width = `${14 * L.SX * 100}px`; grid.style.height = `${(3 * L.RH + 2 * L.D) * 100}px`;
  const restA = spotOn(CAM.table, A.C[0] + .86 * A.R * cos(2.3), A.C[1] + .86 * A.R * sin(2.3), .19 * A.R), ballA = img("ball", "rt-ball", [restA[0] - 8.5, restA[1] - 8.5, restA[0] + 8.5, restA[1] + 8.5]);
  const hist = el("rt-hist"), tools = el("rt-tools");
  const bet = el("rt-view rt-bet", img("table", "", ALL), ...wheelA.els, img("glossA", "rt-gloss", [150, 290, 510, 650]), img("turretA", "", [260, 400, 410, 540]), armBox, ballA, hist, grid, chips, plates, clock, tools);
  // ---- down at the wheel ----
  const wheelS = rotor(CAM.spin, S), far = h("canvas", { class: "rt-arms", width: 1000, height: 560 }), near = h("canvas", { class: "rt-arms", width: 1000, height: 560 }), shade = el("rt-ballshade"), ball = img("ball", "rt-ball"), needs = el("rt-strip"), track = el("rt-track", shade, ball);
  // the near side of the wooden rim stands in front of the ball
  track.style.clipPath = `polygon(${Array.from({ length: 49 }, (_, i) => { const a = i * PI / 24, on = sin(a) <= 0, r = on ? .932 : .932 + .1 * sin(a), z = on ? .258 : .258 + .3 * sin(a), q = spotOn(CAM.spin, S.C[0] + r * S.R * cos(a), S.C[1] + r * S.R * sin(a), z * S.R); return `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`; }).join(",")})`;
  const cam = el("rt-cam", img("spin", "", ALL), ...wheelS.els, img("glossS", "rt-gloss", [180, 230, 1280, 740]), track, far, img("turretS", "", [480, 180, 980, 520]), near);
  const spin = el("rt-view rt-spin", cam, el("rt-floor"), needs);
  // ---- the winning number ----
  const boardPic = img("board", "rt-boardpic"), boardBox = el("rt-plane", boardPic), glow = el("rt-glow"), glowBox = el("rt-plane", glow), pile = el("rt-pile"), dolly = img("dolly", "rt-dolly", [640, 338, 880, 578]);
  const tile = el("rt-tile"), call = h("b", { class: "rt-call" }), who = el("rt-who"), nets = el("rt-strip"), next = el("rt-next"); next.dataset.own = "1";
  const close = el("rt-close", img("winbg", "", ALL), boardBox, glowBox, dolly, pile), win = el("rt-view rt-win", close, el("rt-floor"), el("rt-news", tile, h("div", { "aria-live": "polite" }, call, who)), nets, next);

  const said = h("b", {}), sub = h("small", {}), gaston = el("rt-gaston", img("gaston", "")), bubble = h("div", { class: "rt-say", role: "status", "aria-live": "polite" }, said, sub), top = el("rt-top");
  const stage = h("div", { class: "rt-stage", id: "rt" }, bet, spin, win, el("rt-shade"), gaston, bubble, top);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { removeEventListener("resize", place); cancelAnimationFrame(raf); return; }
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - 450 * k}px) scale(${k})`; sizeChips(k);
  };

  // ---- the handle on top of the wheel: four gold arms with a knob on each ----
  const arm = (X, a, b, r) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = max(1, Math.hypot(dx, dy)), nx = -dy / q * r, ny = dx / q * r, s = ny < 0 ? -1 : 1, g = X.createLinearGradient(a[0] - nx * s, a[1] - ny * s, a[0] + nx * s, a[1] + ny * s); g.addColorStop(0, "#8a4d0c"); g.addColorStop(.28, "#ffe49a"); g.addColorStop(.5, "#e0941f"); g.addColorStop(1, "#5b2b05"); X.strokeStyle = g; X.lineWidth = r * 2; X.lineCap = "round"; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.stroke(); knob(X, b[0], b[1], r * 2.1); };
  const knob = (X, x, y, r) => { const g = X.createRadialGradient(x - r * .35, y - r * .42, r * .05, x, y, r); g.addColorStop(0, "#fff9dc"); g.addColorStop(.22, "#ffd970"); g.addColorStop(.6, "#d98f1f"); g.addColorStop(.88, "#7a3f08"); g.addColorStop(1, "#b9721a"); X.fillStyle = g; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); };
  function armPic() { const X = arms.getContext("2d"); X.clearRect(0, 0, 240, 240); for (let i = 0; i < 4; i++) { const a = i * PI / 2, u = 240 / .48; arm(X, [120 + cos(a) * .05 * u, 120 + sin(a) * .05 * u], [120 + cos(a) * .19 * u, 120 + sin(a) * .19 * u], 5); } knob(X, 120, 120, 14); }
  function armsAt(rot) {
    const X = [far, near].map((c) => { const x = c.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 1000, 560); x.setTransform(2, 0, 0, 2, -960, -360); return x; });
    for (let i = 0; i < 4; i++) { const a = rot + i * PI / 2, y = sin(a), on = (r, z) => spotOn(CAM.spin, S.C[0] + r * S.R * cos(a), S.C[1] + r * S.R * y, z * S.R), p = on(.045, .325), q = on(.185, .333); arm(X[y > 0 ? 0 : 1], p, q, .0125 * S.R * 1500 * q[2]); }
  }

  // ---- everyone's chips on the layout ----
  let K = 1, sig = new Map(), drops = [], chipRaf = 0;
  function sizeChips(k) { K = max(1, min(3, k * (devicePixelRatio || 1))); chips.width = round(1000 * K); chips.height = round(560 * K); drawChips(); } // covers 520..1520 x 240..800
  /** Where the stacks go on a spot: the lower part of a number, so it can still be read; the right-hand end of a wide box. */
  function seats(id, n) {
    const b = boxOf(id), wide = b.w > b.h * 1.4 || !/^[n]/.test(id), P = (x, y) => spotOn(CAM.table, L.X0 + x, L.Y1 - y, 0), out = [];
    if (id === "n0") { for (let i = 0; i < n; i++) out.push({ x: .7 + (n > 3 ? (i % 2 ? .22 : -.22) : 0), y: 3.75 + (n > 3 ? floor(i / 2) : i) * .58, d: n > 4 ? 25 : 30 }); }
    else if (!wide) { const cols = n === 1 ? 1 : n <= 4 ? 2 : n <= 6 ? 3 : 4, d = n === 1 ? 34 : n <= 2 ? 30 : n <= 4 ? 26 : 23, w = b.w - .3; for (let i = 0; i < n; i++) out.push({ x: b.x + (n === 1 ? b.w * .6 : .3 + (w - .3) * (cols > 1 ? (i % cols) / (cols - 1) : .5)), y: b.y + (n <= 2 ? 1.62 : 1.38 + floor(i / cols) * .36), d }); }
    else if (id[0] === "c") { const cols = n < 3 ? n : n <= 6 ? 3 : 4, d = n === 1 ? 32 : n <= 2 ? 28 : 23; for (let i = 0; i < n; i++) out.push({ x: b.x + b.w * (n === 1 ? .5 : .24 + .52 * (i % cols) / max(1, cols - 1)), y: b.y + (n < 4 ? 1.62 : 1.42 + floor(i / cols) * .36), d }); }
    else if (b.w < 4 && n === 2) out.push({ x: b.x + b.w - .34, y: b.y + b.h / 2 - .3, d: 27 }, { x: b.x + b.w - .34, y: b.y + b.h / 2 + .3, d: 27 }); // both at the end, clear of the words
    else { const big = b.w > 4, d = n <= 2 ? 32 : n <= 4 ? 27 : 23, room = big ? 1.7 : .86, cols = max(1, min(big && n < 5 ? 4 : 2, ceil2(n))); // half of them at each end, the label in the middle
      for (let i = 0; i < n; i++) { const left = i % 2 === 1, j = floor(i / 2), per = cols, c = j % per, r = floor(j / per), rows = ceil2(n) > per ? 2 : 1, o = .36 + c * (big ? .42 : .34); out.push({ x: left ? b.x + min(o, room) : b.x + b.w - min(o, room), y: b.y + b.h / 2 + (rows > 1 ? (r - .5) * .5 : 0), d }); } }
    return out.map((s) => { const [x, y] = P(s.x, s.y); return { x, y, d: s.d }; });
  }
  const ceil2 = (n) => Math.ceil(n / 2);
  const tall = (amt) => (amt <= 25 ? 1 : amt <= 50 ? 2 : amt <= 100 ? 3 : amt <= 200 ? 4 : amt <= 400 ? 5 : 6);
  function drawChips() {
    const X = chips.getContext("2d"), now = performance.now(), im = pic("chips"); X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, chips.width, chips.height); X.setTransform(K, 0, 0, K, -520 * K, -240 * K);
    drops = drops.filter((d) => now - d.t0 < 320); const by = new Map(); for (const p of table) for (const [id, amt] of p.bets || []) { if (!by.has(id)) by.set(id, []); by.get(id).push({ p, amt }); }
    for (const [id, list] of by) { const at = seats(id, list.length); list.forEach(({ p, amt }, i) => {
      const { x, y, d } = at[i], n = tall(amt), drop = drops.find((q) => q.k === p.id + id), u = drop ? min(1, (now - drop.t0) / 300) : 1, c = ink(p) - 1;
      for (let j = 0; j < n; j++) { const last = j === n - 1, lift = last ? (1 - u) * (1 - u) * 60 : 0, z = d * (1 + lift / 130), cx = x + sin(j * 2.3 + c) * .8, cy = y - j * 2.6 - lift; X.save(); X.shadowColor = "rgba(0,0,0,.6)"; X.shadowBlur = (3 + lift * .2) * K; X.shadowOffsetY = (2 + lift * .5) * K; X.globalAlpha = last ? min(1, .3 + u) : 1; if (im.complete && im.naturalWidth) X.drawImage(im, c * 120, (j % 2) * 120, 120, 120, cx - z * .6, cy - z * .6, z * 1.2, z * 1.2); X.restore(); }
      if (!party) { const t = amt >= 1000 ? `${round(amt / 100) / 10}k` : String(amt), cy = y - (n - 1) * 2.6; X.font = `800 ${t.length > 3 ? 11 : 13.5}px "Open Sans", sans-serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineWidth = 3.5; X.lineJoin = "round"; X.strokeStyle = "rgba(20,6,2,.85)"; X.globalAlpha = u; X.strokeText(t, x, cy + .5); X.fillStyle = "#fff"; X.fillText(t, x, cy + .5); X.globalAlpha = 1; }
    }); }
    cancelAnimationFrame(chipRaf); if (drops.length) chipRaf = requestAnimationFrame(drawChips);
  }

  const staked = (p) => [...(p.bets?.values() || [])].reduce((a, b) => a + b, 0);
  const plate = (p, line, cls = "") => { const r = h("div", { class: `rt-p ${cls}`, "data-pid": String(p.id) }, chipEl(p, "rt-chip"), h("div", {}, h("b", {}, p.name), line)); r.style.setProperty("--c", `var(${p.color || "--p4"})`); return r; };
  /** The players sit along the rail: up to four at the front, the rest across the back. */
  function sit() {
    const n = table.length, back = n > 4 ? floor(n / 2) : 0, seat = (i) => { const row = i < back ? 0 : 1, k = row ? n - back : back, j = row ? i - back : i; return [party ? 800 + (j - (k - 1) / 2) * 305 - 122 : 238, row ? 811 : 83]; };
    plates.replaceChildren(...table.map((p, i) => { const b = staked(p), [x, y] = seat(i), e = plate(p, h("span", {}, h("em", {}, num(p.score - b)), b ? ` · bet ${num(b)}` : ""), p.ready ? "ready" : ""); e.style.left = `${x}px`; e.style.top = `${y}px`; return e; }));
  }
  const strip = (box, list, line) => { const n = list.length, full = box === needs, w = full ? 192 : n > 6 ? 161 : 196, x0 = (party && !full ? 690 : 800) - (n * w) / 2 + 6; box.replaceChildren(...list.map((p, i) => { const e = plate(p, line(p)); e.style.left = `${max(32, x0) + i * w}px`; e.style.width = `${w - 8}px`; return e; })); };
  /** What a player is hoping for: "8 or 36". */
  const SHORT = { low: "1–18", high: "19–36", c1: "2 to 1", c2: "2 to 1", c3: "2 to 1" };
  const hope = (p) => { const all = [...(p.bets?.keys() || [])].sort((a, b) => (b[0] === "n") - (a[0] === "n")).map((id) => SHORT[id] || SPOT[id].label.toLowerCase()), two = all.slice(0, 2), more = all.length - 2; if (all.length < 2) return all.join(""); const t = more > 0 ? `${two.join(", ")} +${more}` : two.join(" or "); return t.length <= 12 ? t : `${all[0]} +${all.length - 1}`; };

  function show(v) {
    if (v === view) return; const was = view; view = v; stage.dataset.view = v; for (const [k, e] of [["bet", bet], ["spin", spin], ["win", win]]) { e.classList.toggle("on", k === v); e.inert = k !== v; e.setAttribute("aria-hidden", String(k !== v)); }
    if (v === "spin" && was === "bet") bet.animate([{ transform: "none", opacity: 1 }, { transform: "scale(1.9)", opacity: 0 }], { duration: 750, easing: "cubic-bezier(.5,0,.8,.5)" });
    if (v !== "win") { pile.replaceChildren(); stage.querySelector(".rt-rain")?.remove(); }
    if (v === "bet") { cancelAnimationFrame(raf); if (!idle.length) idle = [...wheelA.spin(14000), steady(arms.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-360deg)" }], { duration: 14000, iterations: Infinity }))]; } else { idle.forEach((a) => a.cancel()); idle = []; }
  }

  body.replaceChildren(stage); place(); placed = true; addEventListener("resize", place);
  armPic(); pic("chips").decode().catch(() => {}).then(drawChips);

  return {
    next, live: () => stage.isConnected,
    /** A new spin: everybody at the table, nothing on it. */
    open(list, n, of) { table = list; sig = new Map(); drops = []; top.textContent = `Spin ${n} of ${of}`; grid.replaceChildren(); tools.replaceChildren(); next.replaceChildren(); show("bet"); this.draw(); },
    say(main, small = "") { if (said.textContent === main && sub.textContent === small) return; const fresh = said.textContent !== main; said.textContent = main; sub.textContent = small; if (!fresh) return; bubble.animate([{ transform: "scale(.7)", opacity: 0 }, { transform: "scale(1.05)", opacity: 1, offset: .6 }, { transform: "none", opacity: 1 }], { duration: 380, easing: "ease-out" }); gaston.firstChild.animate([{ transform: "none" }, { transform: "translateY(-9px) rotate(-6deg)" }, { transform: "rotate(5deg)" }, { transform: "none" }], { duration: 620, easing: "ease-in-out" }); },
    history(list) { hist.replaceChildren(...(list.length ? [h("em", {}, "Last spins"), ...list.slice(-7).reverse().map((n) => h("i", { class: colour(n) }, n))] : [])); },
    clock(left, total) { clock.classList.remove("off"); clock.style.setProperty("--f", max(0, left / total)); clockNum.textContent = max(0, Math.ceil(left / 1000)); clock.classList.toggle("low", left <= 10000); },
    clockOff() { clock.classList.add("off"); },
    /** The chips and the players' plates as they are now; new chips drop onto the table. */
    draw() {
      const now = performance.now(), seen = new Map(); for (const p of table) for (const [id, amt] of p.bets || []) { const k = p.id + id; seen.set(k, amt); if ((sig.get(k) || 0) < amt) drops = [...drops.filter((d) => d.k !== k), { k, t0: now }]; } sig = seen;
      sit(); drawChips(); for (const b of grid.children) b.setAttribute("aria-label", spotName(b.dataset.id) + (table[0].bets?.get(b.dataset.id) ? `, ${table[0].bets.get(b.dataset.id)} on it` : ""));
    },
    /** One player with the remote or a mouse: the layout becomes buttons, with the chips to bet and the Spin button under it. */
    solo(me, values, { onSpot, onClear, onSpin }) {
      grid.replaceChildren(...SPOTS.map((s) => { const b = boxOf(s.id); return h("button", { type: "button", class: `rt-spot${s.id === "n0" ? " zero" : ""}`, "data-id": s.id, "aria-label": spotName(s.id), style: { left: `${b.x * 100}px`, top: `${b.y * 100}px`, width: `${b.w * 100}px`, height: `${b.h * 100}px` }, onclick: () => onSpot(s.id) }); }));
      const pick = values.map((v, i) => h("button", { type: "button", class: "rt-value", "aria-label": `${v} chip`, style: { "--i": [0, 2, 1, 8][i] }, onclick: () => { me.chip = v; paint(); } }, h("b", {}, v)));
      const paint = () => pick.forEach((b, i) => { b.classList.toggle("sel", values[i] === me.chip); b.setAttribute("aria-pressed", String(values[i] === me.chip)); });
      const clear = h("button", { type: "button", class: "rt-btn alt", onclick: onClear }, "Clear"), go = h("button", { type: "button", class: "rt-btn", onclick: onSpin }, "Spin");
      tools.replaceChildren(h("div", { class: "rt-values", role: "group", "aria-label": "Chip value" }, pick), clear, go); paint(); grid.children[17]?.focus({ preventScroll: true });
      return { ready(on) { go.disabled = clear.disabled = !on; } };
    },
    /** No more bets: down to the wheel, and the ball drops into pocket n. Resolves once everyone has seen where. */
    async spin(n, ms = 7000) {
      grid.replaceChildren(); tools.replaceChildren(); clock.classList.add("off");
      strip(needs, table, (p) => { const t = hope(p); return h("span", {}, t ? h("small", {}, "needs") : null, t ? h("em", {}, t) : "no bet"); });
      show("spin"); cam.getAnimations().forEach((a) => a.cancel()); cam.animate([{ transform: "scale(1)" }, { transform: "scale(1.05)" }], { duration: ms + 2600, easing: "ease-in-out", fill: "forwards" });
      const T = ms / 1000, W0 = 1.5, W1 = .42, turned = (t) => (t < T ? W1 * t + W0 * T / 2.5 * (1 - (1 - t / T) ** 2.5) : W1 * t + W0 * T / 2.5), rot0 = -2.05 - PI / 2 + WHEEL.indexOf(n) * SEG - turned(T), REL = 7.2 * 2 * PI;
      let t0 = 0; const step = (now) => {
        if (!stage.isConnected || view !== "spin") return; t0 ||= now; const t = (now - t0) / 1000, s = min(1, t / T), rot = rot0 + turned(t); wheelS.turn(rot); armsAt(rot);
        let r = .858, hop = 0; if (s > .62) { const u = min(1, (s - .62) / .2); r = .858 - (.858 - .5) * u * u; if (s > .82) { const v = (s - .82) / .18, q = v < .5 ? v / .5 : v < .82 ? (v - .5) / .32 : (v - .82) / .18, H = v < .5 ? 1 : v < .82 ? .5 : .2; hop = 4 * q * (1 - q) * H * (v < 1); r = .5 + hop * .085; } }
        const a = PI / 2 - WHEEL.indexOf(n) * SEG + rot + REL * (1 - s) ** 1.9, z = (r > .7 ? .125 + (r - .7) * .39 : .095 + (r - .5) * .15) + hop * .085, x = S.C[0] + r * S.R * cos(a), y = S.C[1] + r * S.R * sin(a), p = spotOn(CAM.spin, x, y, z * S.R), g = spotOn(CAM.spin, x, y, (z - hop * .085 - .03) * S.R), d = .033 * S.R * 1500 * p[2];
        ball.style.transform = `translate(${p[0] - 30}px, ${p[1] - 30}px) scale(${d / 30})`; shade.style.transform = `translate(${g[0] - 30}px, ${g[1] - 30}px) scale(${d / 24}, ${d / 42})`; raf = requestAnimationFrame(step);
      };
      cancelAnimationFrame(raf); raf = requestAnimationFrame(step); await new Promise((r) => setTimeout(r, ms));
    },
    hold: (ms) => new Promise((r) => setTimeout(r, ms)),
    /** The number that won, up close, and what it did for everybody. wins: Map(player id -> net chips). */
    async win(n, wins) {
      const l = WINL, b = boxOf(`n${n}`, l), dx = AT[0] - b.x - b.w / 2, dy = AT[1] + b.y + b.h / 2;
      boardBox.style.transform = flat(CAM.win, .004, dx - .2, dy + .2, 14.4 / 1500); glow.style.width = `${b.w * 100 + 8}px`; glow.style.height = `${min(b.h, l.RH) * 100 + 8}px`; glowBox.style.transform = flat(CAM.win, .006, AT[0] - b.w / 2 - .04, AT[1] + min(b.h, l.RH) / 2 + .04, .01);
      tile.textContent = n; tile.className = `rt-tile ${colour(n)}`; call.textContent = callOf(n);
      const list = [...wins].map(([id, w]) => ({ p: table.find((p) => p.id === id), w })).filter((x) => x.p).sort((x, y) => y.w - x.w), best = list[0], up = list.filter((x) => x.w > 0 && x.w === best.w), amount = h("span", {}, "0"); let to = 0;
      if (!party && best) { to = abs(best.w); who.replaceChildren(chipEl(best.p, "rt-chip"), h("span", {}, best.w > 0 ? "You win " : best.w < 0 ? "You lose " : "You broke even", best.w ? amount : null)); }
      else if (up.length) { to = best.w; who.replaceChildren(...up.slice(0, 3).map((x) => chipEl(x.p, "rt-chip")), h("span", {}, up.length === 1 ? `${best.p.name} wins ` : up.length === 2 ? `${up[0].p.name} and ${up[1].p.name} win ` : `${up.length} players win `, amount, up.length > 1 ? " each" : "")); }
      else who.replaceChildren(h("span", {}, list.length ? "The house takes this one" : "Nobody had a chip on it"));
      if (to) { const t0 = performance.now(), iv = setInterval(() => { const u = min(1, (performance.now() - t0 - 500) / 900); amount.textContent = num(round(to * max(0, u) ** .7)); if (u === 1 || !stage.isConnected) clearInterval(iv); }, 40); }
      strip(nets, party ? table : [], (p) => { const w = wins.get(p.id); return h("span", {}, w == null ? "no bet" : h("em", { class: w > 0 ? "up" : w < 0 ? "down" : "" }, `${w > 0 ? "+" : w < 0 ? "−" : ""}${num(abs(w))}`)); });
      const rich = best && best.w > 0, src = rich ? pic(`${best.w >= 500 ? "big" : "few"}${ink(best.p)}`) : null; if (src) await Promise.race([src.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
      if (!stage.isConnected) return; pile.replaceChildren(); show("win");
      close.animate([{ transform: "scale(1.07)" }, { transform: "none" }], { duration: 1400, easing: "cubic-bezier(.2,.7,.2,1)" }); dolly.animate([{ transform: "translateY(-260px)", opacity: 0 }, { transform: "none", opacity: 1, offset: .7 }, { transform: "translateY(-14px)", offset: .84 }, { transform: "none" }], { duration: 620, delay: 250, fill: "backwards", easing: "ease-in" });
      if (src?.naturalWidth) { const i = img(best.w >= 500 ? `big${ink(best.p)}` : `few${ink(best.p)}`, "", [760, 40, 1640, 960]); pile.append(i); i.animate([{ transform: "translateY(-120px)", opacity: 0, clipPath: "inset(100% 0 0 0)" }, { transform: "translateY(6px)", opacity: 1, clipPath: "inset(0)", offset: .8 }, { transform: "none", clipPath: "inset(0)" }], { duration: 800, delay: 450, fill: "backwards", easing: "cubic-bezier(.3,0,.3,1)" });
        if (best.w >= 500) { sound("jackpot", { delay: .5 }); const c = ink(best.p) - 1, rain = el("rt-rain", ...Array.from({ length: 26 }, (_, k) => h("i", { style: { left: `${(k * 137 + 60) % 1600}px`, "--c": k % 3 ? c : 8, "--w": `${400 + (k * 173) % 1500}ms`, "--t": `${1500 + (k * 71) % 800}ms`, "--r": `${(k % 2 ? 1 : -1) * (300 + (k * 67) % 500)}deg`, "--s": .6 + (k % 5) * .16 } }))); win.append(rain); setTimeout(() => rain.remove(), 4600); } }
    },
  };
}
