// LET HIM SLEEP, the stage Craps is played on (Kevin's pick 2026-12-26). A grumpy old volcano naps over the island. The six numbers are carved stones at his
// feet, and the one that has to come up again glows. Everybody's bets are their own little chips: on a stone, on "Stays asleep" (the Pass Line), on "Blows his
// top" (Don't Pass) or up in his snores (the Field). The players sit in the getaway canoe, which is the bottom row: names on banana leaves, chips in coconuts.
// A seven with a number glowing wakes him, and up he goes. The scene is 1600 x 900 units; the middle 1200 of them hold everything that matters, so square
// screens show it big. The canoe is scaled on its own and stays on the bottom edge. Look: css/volcano.css. Pictures: tools/craps/paint.py.
import { h, sleep } from "./util.js";
import { diceRow, preloadDice } from "./rolldice.js";
import { chipEl } from "./players.js";
import { play as sound } from "./fx.js";

const W = 1600, H = 900, SAFE = 1200, SRC = "/brand/volcano/", got = new Map();
export const STONE = { 4: 344, 5: 522, 6: 706, 8: 890, 9: 1078, 10: 1260 }; // the middle of each stone
const CRATER = [792, 46], GAP = 162;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
/** Fetches the paintings, so the island is there when the lobby closes. */
export function islandReady() {
  preloadDice();
  const pics = ["asleep", "awake", "canoe", "leaf", "coconut", ...Object.keys(STONE).map((n) => "lit-" + n)];
  return Promise.race([Promise.all(pics.map((n) => { if (!got.has(n)) { const i = new Image(); i.src = `${SRC}${n}.webp`; got.set(n, i); } return got.get(n).decode().catch(() => {}); })), sleep(6000)]);
}
const el = (cls, ...kids) => h("div", { class: cls }, ...kids);
const fmt = (n) => Number(n || 0).toLocaleString();
const coco = (n) => (n < 10_000 ? String(n) : n < 1e6 ? Math.floor(n / 1000) + "k" : Math.floor(n / 1e6) + "m"); // what fits in a coconut

/** seats: [{ p, id, name, bets }]. spots: { pass, dp, field, 4 .. 10: { name, sub } }. onSpot(spot): a bet was tapped on the TV. */
export function volcanoStage(ui, seats, { spots, onSpot }) {
  const zones = {}, bets = {}, seen = new Map(), row = el("vs-seats"), tags = el("vs-tags");
  const zone = (spot, cls, x) => {
    const { name, sub } = spots[spot];
    bets[spot] = el("vs-bets");
    zones[spot] = h("button", { type: "button", class: "vs-z " + cls, "data-spot": spot, "aria-label": sub ? `${name}: ${sub}` : name, style: x ? { left: x + "px" } : {}, onclick: () => onSpot(spot) },
      cls === "stone" ? h("i", { class: "vs-lit", style: { backgroundImage: `url(${SRC}lit-${spot}.webp)` } }) : h("b", {}, name), cls === "stone" || !sub ? null : h("small", {}, sub), bets[spot]);
    return zones[spot];
  };
  const mutter = h("div", { class: "vs-mutter", "aria-live": "polite" }), call = h("div", { class: "vs-call", "aria-live": "polite" }), diceBox = el("vs-dice"), rocks = el("vs-rocks");
  const scene = el("vs-scene", h("i", { class: "vs-pic" }), h("i", { class: "vs-pic awake" }), h("i", { class: "vs-glow" }), el("vs-zzz", h("i", {}, "Z"), h("i", {}, "Z"), h("i", {}, "Z")),
    Object.entries(STONE).map(([n, x]) => zone(n, "stone", x)), zone("pass", "line pass"), zone("dp", "line dp"), zone("field", "line snore"), mutter, call, diceBox, rocks);
  const left = el("vs-left"), mid = el("vs-mid"), right = el("vs-right");
  const low = el("vs-low", row, h("i", { class: "vs-canoe" }), tags, el("vs-foot", left, mid, right));
  const wood = h("div", { class: "vs-wood", "aria-hidden": "true" }); // turns the ivory dice to wood
  wood.innerHTML = '<svg width="0" height="0"><filter id="vs-wood" color-interpolation-filters="sRGB"><feColorMatrix values=".92 0 0 0 0  0 .66 0 0 0  0 0 .42 0 0  0 0 0 1 0"/></filter></svg>';
  const wrap = h("div", { class: "vs", id: "vs" }, wood, scene, h("i", { class: "vs-shade" }), low);
  ui.body.replaceChildren(wrap);
  let dice = null;
  const newDice = (from) => { const j = (n) => (Math.random() - .5) * n; dice = diceRow({ spots: [[748 + j(16), 546 + j(10), j(16)], [852 + j(16), 554 + j(10), j(16)]], from, size: .6 }); diceBox.replaceChildren(dice.el); };
  newDice([800, 700]); dice.show([5, 3], []);

  const fit = () => {
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(innerHeight / H, w / SAFE), l = Math.min(w / W, innerHeight / H), x = x0 + w / 2;
    scene.style.transform = `translate(${x - 800 * k}px, ${(innerHeight - H * k) / 2}px) scale(${k})`;
    low.style.transform = `translate(${x - 800 * l}px, 0) scale(${l})`;
  };
  fit(); window.addEventListener("resize", fit);

  // The canoe: seats never move, so they are built once and only their numbers change.
  const chairs = seats.map((s, i) => {
    const x = 800 + (i - (seats.length - 1) / 2) * GAP;
    const chip = h("div", { class: "vs-chip", style: { left: x + "px" } }), nut = h("b", { class: "vs-nut", style: { left: x + 48 + "px" } }), net = h("em", { class: "vs-net", style: { left: x + "px" } });
    const leaf = h("span", { class: "vs-leaf" + (s.name.length > 6 ? " long" : ""), style: { left: x - 26 + "px" } }, h("span", {}, s.name));
    chip.append(chipEl(s.p)); row.append(chip); tags.append(nut, leaf, net);
    return { x, chip, nut, leaf, net };
  });

  const api = {
    wrap, scene, low, zones,
    seats(shooter, betting) {
      seats.forEach((s, i) => {
        const c = chairs[i], on = i === shooter;
        c.nut.textContent = coco(s.stack); c.nut.classList.toggle("small", s.stack > 9999);
        for (const e of [c.chip, c.leaf]) e.classList.toggle("on", on);
        c.leaf.classList.toggle("done", !!(betting && s.done && s.kind === "phone"));
      });
    },
    /** What each player won or lost on this roll, over their leaf for a moment. */
    nets(list) { list.forEach((n, i) => { const e = chairs[i].net; e.textContent = n ? `${n > 0 ? "+" : "−"}${fmt(Math.abs(n))}` : ""; e.className = `vs-net ${n > 0 ? "up" : "down"}${n ? " show" : ""}`; }); },
    /** Every bet on the island. result: Map(seat -> settled lines), while the last roll is being paid: winners show what they won, losers fly off. */
    bets(result = null) {
      for (const spot in zones) {
        const list = seats.map((s) => { const line = result && (result.get(s) || []).find((l) => l.spot === spot); return { s, n: line ? line.stake : s.bets[spot], line }; }).filter((b) => b.n > 0);
        const stone = spot in STONE, crowd = stone && list.length > 3, size = crowd ? 34 : stone ? 42 : 38;
        const step = crowd ? Math.min(34, 132 / (list.length - 1)) : stone ? 53 : Math.min(50, (spot === "field" ? 300 : 376) / Math.max(1, list.length));
        const pill = (text, cls = "") => h("s", { class: cls }, text), word = (l, n) => (!l ? fmt(n) : l.amt > 0 ? "+" + fmt(l.amt) : l.amt < 0 ? "−" + fmt(-l.amt) : "back"), tone = (l) => (!l ? "" : l.amt > 0 ? "win" : l.amt < 0 ? "lose" : "");
        bets[spot].replaceChildren(...list.map(({ s, n, line }, k) => {
          const key = spot + s.id, more = !result && n > (seen.get(key) || 0); seen.set(key, n);
          return h("span", { class: `vs-bet ${tone(line)}${more ? " new" : ""}`, style: { width: size + "px", height: size + "px", left: (k - (list.length - 1) / 2) * step - size / 2 + "px" } }, chipEl(s.p), crowd ? null : pill(word(line, n), tone(line)));
        }));
        if (crowd) { const l = list[0].line, sum = list.reduce((t, b) => t + (b.line ? b.line.amt : b.n), 0); bets[spot].append(h("span", { class: "vs-sum" }, pill(l ? (sum > 0 ? "+" : "−") + fmt(Math.abs(sum)) : fmt(sum), l ? (sum > 0 ? "win" : "lose") : ""))); }
        for (const s of seats) if (!s.bets[spot]) seen.delete(spot + s.id);
      }
    },
    /** Which stone glows, and which bets can't be changed now. */
    point(n, locked = []) { for (const spot in zones) { zones[spot].classList.toggle("on", String(n) === spot); zones[spot].classList.toggle("locked", locked.includes(spot)); } },
    flash(spot) { const z = zones[spot]; if (!z) return; z.classList.remove("hit"); void z.offsetWidth; z.classList.add("hit"); setTimeout(() => z.classList.remove("hit"), 1500); },
    left(big, small) { left.replaceChildren(h("strong", {}, big), h("span", {}, small)); },
    right(big, small) { right.replaceChildren(h("strong", {}, big), h("span", {}, small)); },
    say(big, small = "") { mid.replaceChildren(h("div", { class: "vs-say", "aria-live": "polite" }, h("b", { class: big.length > 34 ? "long" : "" }, big), small ? h("span", {}, small) : null)); },
    controls(...kids) { mid.replaceChildren(el("vs-ctrl", ...kids)); },
    call(big = "", small = "", cls = "") { call.className = "vs-call " + cls; call.replaceChildren(...(big ? [h("b", {}, big), h("span", {}, small)] : [])); },
    /** He talks in his sleep. */
    mutter(text, cls = "") { mutter.replaceChildren(h("span", { class: cls }, text)); clearTimeout(api.t); api.t = setTimeout(() => mutter.replaceChildren(), 3400); },
    /** The shooter throws from their seat in the canoe. power .3 to 1: a hard throw lands sooner. */
    async throwDice(values, shooter, power) {
      const a = chairs[shooter].chip.getBoundingClientRect(), b = scene.getBoundingClientRect(), k = b.width / W;
      newDice([(a.left + a.width / 2 - b.left) / k, Math.min(800, (a.top - b.top) / k)]);
      dice.show(values, [], { hidden: true }); sound("cup");
      await dice.roll(values, [0, 1], { first: true, slow: power < .45 });
    },
    /** Something in there gurgles: a shake and a few sparks. */
    grumble() { sound("tension", { vol: .6 }); shake("soft"); spit(5); },
    async erupt() {
      shake("soft"); sound("g-lurk"); await sleep(650);
      wrap.classList.add("awake"); sound("g-erupt"); sound("boom"); shake("hard"); spit(calm.matches ? 0 : 26);
      setTimeout(() => wrap.isConnected && wrap.classList.contains("awake") && spit(calm.matches ? 0 : 16), 900);
    },
    sleepAgain() { wrap.classList.remove("awake"); },
    stop() { clearTimeout(api.t); window.removeEventListener("resize", fit); },
  };
  function shake(cls) { if (calm.matches) return; for (const c of ["soft", "hard"]) wrap.classList.remove(c); void wrap.offsetWidth; wrap.classList.add(cls); }
  /** Hot rocks out of the crater, each on its own arc. */
  function spit(n) {
    for (let i = 0; i < n; i++) {
      const r = h("i", { style: { left: CRATER[0] + "px", top: CRATER[1] + "px", "--z": 8 + Math.random() * (n > 9 ? 26 : 8) + "px" } }), dx = (Math.random() - .5) * (n > 9 ? 1500 : 420), up = 60 + Math.random() * 90, down = n > 9 ? 420 + Math.random() * 380 : 160, path = [];
      for (let s = 0; s <= 12; s++) { const u = s / 12; path.push({ transform: `translate(${dx * u}px, ${-4 * up * u * (1 - u) + down * u * u}px) rotate(${u * 500}deg)`, opacity: u > .85 ? (1 - u) / .15 : 1 }); }
      rocks.append(r); r.animate(path, { duration: 1100 + Math.random() * 1100, delay: Math.random() * 500, easing: "linear", fill: "both" }).finished.then(() => r.remove(), () => r.remove());
    }
  }
  return api;
}
