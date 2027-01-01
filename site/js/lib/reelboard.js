// The Final Reel board, shared by the TV (games/final-reel.js) and the phones (phone/reel.js) so both use the very same
// spaces, rings and way buttons. The board itself is drawn by lib/reelstage.js.
import { CATS } from "../data/reel.js";

export const NSP = 42, STEP = 360 / NSP, NY = "/brand/final-reel/ny/";

/* The board: 42 spaces round a wheel. Each sixth starts with a jewel space; one roll-again space each. */
export const SPACES = (() => {
  const a = [];
  for (let k = 0; k < 6; k++) {
    a.push({ t: "piece", c: k });
    a.push({ t: "cat", c: (k + 1) % 6 }, { t: "cat", c: (k + 2) % 6 });
    a.push({ t: "roll" });
    a.push({ t: "cat", c: (k + 3) % 6 }, { t: "cat", c: (k + 4) % 6 }, { t: "cat", c: (k + 5) % 6 });
  }
  return a;
})();

export function arc(cx, cy, R, r, a0, a1) {
  const pt = (rad, a) => { const t = (a - 90) * Math.PI / 180; return (cx + rad * Math.cos(t)).toFixed(2) + " " + (cy + rad * Math.sin(t)).toFixed(2); };
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M${pt(R, a0)} A${R} ${R} 0 ${big} 1 ${pt(R, a1)} L${pt(r, a1)} A${r} ${r} 0 ${big} 0 ${pt(r, a0)} Z`;
}
/** A space as a little picture for the way buttons: the subject as a round tile, its jewel (drawn plainly so it reads this small), or the roll again die. */
export const spacePic = (i) => { const sp = SPACES[i]; return `<img src="${NY}${sp.t === "roll" ? "btroll" : (sp.t === "piece" ? "bj" : "bt") + sp.c}.webp" alt="" draggable="false">`; };
export const catPic = (id, jewel) => `<img src="${NY}${jewel ? "mini" : "tile"}${CATS.findIndex((c) => c.id === id)}.webp" alt="" draggable="false">`;
export const diePic = () => `<img src="${NY}die.webp" alt="" draggable="false">`;
/** A, B, C and D are round jewels in this game (Kevin 2026-12-30), in the colours of the usual answer chips. */
export const answerJewel = (i) => `<img src="${NY}a${i}.webp" alt="" draggable="false"><b>${"ABCD"[i]}</b>`;
/** The six jewels won so far, small. */
export const miniJewels = (won) => CATS.map((c, k) => `<i class="${won(c.id) ? "on" : ""}">${won(c.id) ? `<img src="${NY}mini${k}.webp" alt="" draggable="false">` : ""}</i>`).join("");
export const spaceLabel = (i) => { const sp = SPACES[i]; return sp.t === "roll" ? "Roll again" : CATS[sp.c].short + (sp.t === "piece" ? " jewel" : ""); };
