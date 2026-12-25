// The quick right and wrong effects that play over the game: the marquee and the buzzer stand in when a moment can't play (or would
// cover something people still need to see), and the three realistic wrong answers Kevin picked 2026-12-06 stay in the mix.
// The big ones, with the players' chips, are in moments.js (Kevin 2026-12-25).
// Every effect gets o = { word, sub, big, sound, target, calm } and must clean up after itself.

import { CONCEPTS as REAL } from "./fx-wrong-real.js";

const PARTY = ["#d4b07a", "#f0d9a8", "#4fb39a", "#c8475b", "#9b7be0", "#4f9fd8", "#e07fb3", "#e08a4a"];
const GOLDS = ["#f0d9a8", "#d4b07a", "#e8c66a", "#fff1c9", "#b88a3e"];

let K_esc = (s) => s;
function ink(word) { return `<div class="gs-word">${K_esc(word)}</div>`; }

/* ======================= RIGHT ======================= */
export const RIGHT = [
  /* The marquee: chasing bulbs, sweeping spotlights, confetti cannons, bells and applause. */
  { id: "marquee", word: "Correct!", run(K, o) {
    if (o.sound) K.play("right");
    K.add("gs-flash gold", "", 700);
    if (!o.calm) {
      K.add("gs-beam l", "", 1900); K.add("gs-beam r", "", 1900);
      K.canvas(2.3, (x, t, s) => { if (!s.b) { s.b = K.bulbs(s); s.p = K.confetti(s, o.big ? 260 : 160, GOLDS.concat(PARTY)); }
        K.drawBulbs(x, s, t, "gold", Math.max(0, Math.min(1, t / 0.1, (2.3 - t) / 0.4))); K.drawConfetti(x, s, t, 2.3); });
    }
    K.banner("good", o.word, o.sub, 1700);
  } },

];

const REAL_SOUND = { waxseal: "wax", houselights: "lights", filmburn: "film" };

/** A realistic one on the felt, in the middle 60% of the screen: the seal straight on the cloth, the other two in a small gold frame. */
function onFelt(K, id, sub) {
  const C = REAL[id], bare = id === "waxseal", tall = innerHeight > innerWidth, w = Math.round(bare ? innerWidth : innerWidth * (tall ? .92 : .6)), h = Math.round(bare ? innerHeight : tall ? w * .5625 : innerHeight * .6), r = Math.min(1.5, devicePixelRatio || 1);
  const el = K.add("gs-moment", `<canvas width="${w * r}" height="${h * r}"${bare ? "" : ' class="gs-framed"'} style="width:${w}px;height:${h}px"></canvas>`, C.T * 1000 + 320), x = K.wearGame(el).firstChild.getContext("2d"), s = { w, h, sub, T: C.T, felt: bare }, t0 = performance.now();
  const step = () => { const t = (performance.now() - t0) / 1000; if (!el.isConnected) return; if (t >= C.T) return el.classList.add("out"); x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h); x.save(); C.frame.call(C, x, t, s); x.restore(); requestAnimationFrame(step); };
  step();
}

/* ======================= WRONG ======================= */
export const WRONG = [
  /* The buzzer: red X slams in, bulbs flash red, crowd groans. */
  { id: "buzzer", word: "Wrong!", run(K, o) {
    if (o.sound) K.play("buzzer", { delay: o.lead });
    K.add("gs-flash red", "", 1000);
    if (!o.calm) { K.canvas(1.0, (x, t, s) => { if (!s.b) s.b = K.bulbs(s); K.drawBulbs(x, s, t, "red", 1); }); K.shake(o.target, 12); }
    K.add("gs-banner bad", `<svg class="gs-x" viewBox="0 0 100 100"><path d="M22 22 78 78M78 22 22 78"/></svg>${o.word ? ink(o.word) : ""}${o.sub ? `<div class="gs-sub">${K_esc(o.sub)}</div>` : ""}`, 1500);
  } },

  /* The realistic ones (fx-wrong-real.js): a wax seal stamped with a gold X, the house lights going down
     to a red light through stage haze, and the film burning through in the projector. */
  ...["waxseal", "houselights", "filmburn"].map((id) => ({ id, word: "", run(K, o) {
    if (o.sound) K.play(REAL_SOUND[id], { delay: o.lead });
    onFelt(K, id, o.sub);
  } })),
];

export function setEscape(fn) { K_esc = fn; }
