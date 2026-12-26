// Wordsmith on the TV (Kevin 2026-12-23): a real oak-framed board in a blue room, solid letter tiles coloured by what they're worth.
// The empty board and the 26 tiles are pictures drawn in 3D beforehand (tools/game-looks/r3/render.js, wordtiles.py). This file
// puts a tile on any square by leaning and scaling its picture the way the camera would see it there. Sizes are in --u units.
import { h } from "./util.js";
import { dkStage } from "./dkstage.js";
import { chipEl } from "./players.js";
import { N, VAL, BONUS_CODE, BONUS_NAME, BONUS_ORDER } from "./wordsmith.js";

/** A letter's colour: 1 = one point (cream), 2 = two or three (blue), 3 = four or five (olive), 4 = six and up (red). */
export const worth = (l) => { const v = VAL[l]; return v < 2 ? 1 : v < 4 ? 2 : v < 6 ? 3 : 4; };
const WORTH = ["1 point", "2 or 3", "4 or 5", "6 and up"];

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

/** The whole screen: the board on the left; whose turn, their word and the colour key beside it. */
export function wordStage(body, rackRow, acts, rail) {
  const board = wordBoard3d(), who = h("div", { class: "wt-who" }), mid = h("div", { class: "wt-mid" });
  const face = (w, letter) => h("span", { class: `ws-tile v${w}` }, letter || "");
  const { stage } = dkStage(body, "wt-stage", board.el, who, mid, rackRow, acts,
    h("div", { class: "wt-worth" }, WORTH.map((t, k) => h("span", {}, face(k + 1), t))),
    h("div", { class: "wt-key" }, BONUS_ORDER.map((k) => h("span", {}, h("i", { class: "ws-code " + k }, BONUS_CODE[k]), BONUS_NAME[k]))));
  body.append(rail);
  return {
    board, live: () => stage.isConnected,
    say(p, title, sub = "") { who.replaceChildren(p ? chipEl(p, "wt-chip") : "", h("div", {}, h("b", { class: title.length > 20 ? "long" : "" }, title), sub ? h("span", {}, sub) : "")); },
    /** A word in big tiles with its points. fresh: it has just been played, so it comes in letter by letter. */
    word(word, points, { fresh = false, label = "" } = {}) {
      mid.className = "wt-mid" + (fresh ? " fresh" : "");
      mid.replaceChildren(label ? h("div", { class: "wt-label" }, label) : "", h("div", { class: "wt-word", style: { "--n": word.length } }, [...word].map((l, k) => { const t = face(worth(l), l); t.append(h("small", {}, String(VAL[l]))); t.style.setProperty("--d", `${k * 90}ms`); return t; })),
        h("div", { class: "wt-pts", style: { "--d": `${word.length * 90 + 150}ms` } }, `+${points}`));
    },
    clear() { mid.replaceChildren(); },
  };
}
