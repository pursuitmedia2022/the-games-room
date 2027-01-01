// Wordsmith on the TV (Kevin 2026-12-23): a real oak-framed board in a blue room, solid letter tiles coloured by what they're worth.
// The empty board and the 26 tiles are pictures drawn in 3D beforehand (tools/game-looks/r3/render.js, wordtiles.py). This file
// puts a tile on any square by leaning and scaling its picture the way the camera would see it there. Sizes are in --u units.
import { h } from "./util.js";
import { steady } from "./cool.js";
import { floatTiles } from "./floattiles.js";
import { chipEl } from "./players.js";
import { N, VAL } from "./wordsmith.js";

/** A letter's colour: 1 = one point (cream), 2 = two or three (blue), 3 = four or five (olive), 4 = six and up (red). */
export const worth = (l) => { const v = VAL[l]; return v < 2 ? 1 : v < 4 ? 2 : v < 6 ? 3 : 4; };

/* ---------- the camera over the table, the same as VIEW in render.js ---------- */
const W = 1720, H = 1500, EYE = [0, 42, 25], AT = [0, 0, 0.2], FOV = 20.2, STEP = 15.2 / 15, TOP = 0.05;
const len = Math.hypot(EYE[1] - AT[1], EYE[2] - AT[2]), fy = (AT[1] - EYE[1]) / len, fz = (AT[2] - EYE[2]) / len, K = H / 2 / Math.tan(FOV * Math.PI / 360);
const SCALE = 0.5; // the 1720 wide picture is shown 860 units wide
/** Where a spot on the board (in squares from the middle) lands in the picture, in stage units. */
function spot(c, r) {
  const x = c * STEP, y = TOP - EYE[1], z = r * STEP - EYE[2], far = y * fy + z * fz, up = y * -fz + z * fy;
  return [(W / 2 + x / far * K) * SCALE, (H / 2 - up / far * K) * SCALE];
}
const slope = (c, r) => { const e = 0.01, a = spot(c - e, r), b = spot(c + e, r), d = spot(c, r - e), f = spot(c, r + e); return [(b[0] - a[0]) / 2 / e, (b[1] - a[1]) / 2 / e, (f[0] - d[0]) / 2 / e, (f[1] - d[1]) / 2 / e]; };
const MID = slope(0, 0);
const PLACE = Array.from({ length: N * N }, (_, i) => {
  const c = i % N - 7, r = Math.floor(i / N) - 7, [x, y] = spot(c, r), s = slope(c, r);
  return { "--x": x.toFixed(2), "--y": y.toFixed(2), "--m": `matrix(${[s[0] / MID[0], s[1] / MID[0], s[2] / MID[3], s[3] / MID[3]].map((n) => n.toFixed(4)).join()},0,0)` };
});

const GOLD = 26, SHADE = 27; // the last two pictures on the sheet
const sprite = (k, cls, i) => h("i", { class: "wb-pic " + cls, style: { ...PLACE[i], "--sx": `${k % 7 / 6 * 100}%`, "--sy": `${Math.floor(k / 7) / 3 * 100}%` } });

/** The board. draw() only touches squares that changed, so tiles already down stay put. */
export function wordBoard3d() {
  const shades = h("div", { class: "wb-layer" }), cells = h("div", { class: "wb-cells", role: "grid", "aria-label": "Wordsmith board" }), tiles = h("div", { class: "wb-layer" });
  const el = h("div", { class: "wb" }, shades, cells, tiles), down = new Map();
  return {
    el,
    /** last: squares of the newest word, which stand up on gold. pend: Map of square -> letter being tried. drop: squares whose tiles fall in now. */
    draw({ board, last = new Set(), pend = new Map(), drop = [], onCell = null, onPend = null }) {
      const want = new Map();
      board.forEach((l, i) => { if (l) want.set(i, l + (last.has(i) && !pend.size ? "+" : "")); });
      for (const [i, l] of pend) want.set(i, l + "+");
      for (const [i, t] of down) if (want.get(i) !== t.key) { t.els.forEach((e) => e.remove()); down.delete(i); }
      for (const [i, key] of want) {
        if (down.has(i)) continue;
        const up = key.endsWith("+"), row = Math.floor(i / N), els = [sprite(SHADE, "", i)];
        shades.append(els[0]);
        if (up) els.push(sprite(GOLD, "gold", i));
        els.push(sprite(key.charCodeAt(0) - 65, up ? "up" : "", i));
        els.slice(1).forEach((e) => { e.style.zIndex = row; tiles.append(e); });
        const k = drop.indexOf(i);
        if (k >= 0) { els.forEach((e) => e.style.setProperty("--d", `${k * 90}ms`)); els[els.length - 1].classList.add("drop"); els.slice(0, -1).forEach((e) => e.classList.add("fade")); }
        down.set(i, { key, els });
      }
      const at = document.activeElement?.closest?.(".wb-cells") ? document.activeElement.dataset.i : null;
      cells.replaceChildren(...(onCell ? board.map((l, i) => l ? null : h("button", { type: "button", class: "ws-sq", "data-i": i, style: PLACE[i], onclick: () => (pend.has(i) ? onPend(i) : onCell(i)),
        "aria-label": `row ${Math.floor(i / N) + 1}, column ${i % N + 1}${pend.has(i) ? `, your ${pend.get(i)}. Press to take it back` : ""}` })).filter(Boolean) : []));
      if (at != null) cells.querySelector(`[data-i="${at}"]`)?.focus({ preventScroll: true });
    },
  };
}

/** The whole screen (Kevin 2026-12-29, "Just the board"): the board in the middle, the players either side of it, and along the bottom an oak tray with the letters
    or the last word, the buttons, and the bag. Laid out on 1600 x 900 units. */
export function wordStage(body, rackRow, acts) {
  const board = wordBoard3d(), seats = h("div", { class: "wt-seats" }), mid = h("div", { class: "wt-mid" }), left = h("b"), bag = h("div", { class: "wt-bag" }, left, h("img", { src: "/brand/wordsmith/bag.webp", alt: "" }));
  const stage = h("div", { class: "wt-stage" }, floatTiles(18, steady), h("div", { class: "wt-box" }, board.el, seats, h("img", { class: "wt-tray", src: "/brand/wordsmith/tray.webp", alt: "" }), mid, rackRow, acts, bag));
  acts.dataset.own = "1"; // the button after the last word stands here, not on the rail
  body.replaceChildren(h("div", { class: "panel dk-panel" }, stage));
  const rows = new Map();
  return {
    board, live: () => stage.isConnected,
    /** Everybody's face, name and score; cur is lit up. notes: Map of player -> a line under their score. */
    seats(players, cur, notes = new Map()) {
      players.forEach((p, k) => {
        let r = rows.get(p);
        if (!r) {
          const score = h("b"), note = h("em", { "aria-live": "polite" }), side = k % 2 ? "r" : "l", many = players.length > (k % 2 ? 3 : 2);
          r = { score, note, el: h("div", { class: `wt-seat ${side}${many ? (k < 2 ? " up" : " down") : ""}` }, chipEl(p, "wt-chip"), h("span", { class: p.name.length > 11 ? "long" : "" }, p.name), score, note) };
          rows.set(p, r); seats.append(r.el);
        }
        r.el.classList.toggle("on", p === cur); r.score.textContent = String(p.score);
        r.note.textContent = notes.get(p) || ""; r.note.className = "";
      });
    },
    /** The line under a player's score. kind: "good" (what they'd make), "bad" (what's wrong). */
    say(p, text, kind = "") { const r = rows.get(p); if (r) { r.note.textContent = text; r.note.className = kind; } },
    bag(n) { left.textContent = String(n); bag.setAttribute("aria-label", `${n} tiles left in the bag`); },
    /** A word standing on the tray, with who played it and its points. fresh: it has just been played, so it comes in letter by letter. */
    word(word, points, { fresh = false, label = "" } = {}) {
      mid.className = "wt-mid" + (fresh ? " fresh" : "");
      mid.replaceChildren(h("div", { class: "wt-label" }, label), h("div", { class: "wt-word", style: { "--n": word.length } }, [...word].map((l, k) => h("span", { class: `ws-tile v${worth(l)}`, style: { "--d": `${k * 90}ms` } }, l, h("small", {}, String(VAL[l]))))),
        points == null ? "" : h("div", { class: "wt-pts", style: { "--d": `${word.length * 90 + 150}ms` } }, `+${points}`));
    },
    clear() { mid.replaceChildren(); },
  };
}
