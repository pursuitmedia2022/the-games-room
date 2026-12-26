// MINE'S BIGGER, the sums behind the towers (Kevin 2026-12-26, "Drop It"): how a stone swings, where it lands, and whether what's above each stone still balances on it.
// Lengths are in stage units (the stage is 1600 x 900). A tower is a list of stones from the ground up, each { x: how far it sits from the middle, w: its width, 1 = ordinary, k: its picture }.
export const HALF = 56, BH = 35.5, AMP = 80, FLOOR = 10, DEAD = 9, TIP = 0.95; // half a stone's width, its height, how far it swings, a golden floor every ten, dead centre, when it tips
/** What each number on the dice does to the next stone: its name, how fast it swings, its width. */
export const DICE = [, { name: "Big slab", speed: 1.9, w: 1.3 }, { name: "Gentle", speed: 2.1, w: 1 }, { name: "Steady", speed: 2.6, w: 1 }, { name: "Fast", speed: 3.3, w: 1 }, { name: "Skinny stone", speed: 2.4, w: 0.7 }, { name: "Gust of wind", speed: 2.3, w: 1 }];

/** Kevin: "I want it to just go on and on. Until it tips over", so it barely gets faster. A party's last builder standing does speed up, because everybody else is waiting. */
export const swingSpeed = (die, round, alone = 0, party = false) => DICE[die].speed * (Math.min(1.25, 1 + round * 0.006) + (party ? Math.max(0, round - 35) * 0.012 : 0) + alone * 0.07);
/** How far from the middle the stone is, t seconds into its swing. A gust makes it wobble about. */
export const swingAt = (die, speed, t) => { const a = speed * t; return die === 6 ? AMP * (Math.sin(a) + 0.42 * Math.sin(a * 2.3 + 1)) / 1.3 : AMP * Math.sin(a); };
export const topX = (b) => (b.length ? b[b.length - 1].x : 0);

/** A stone let go at x: does it miss, land, or land dead centre? */
export function landing(b, x) {
  const off = x - topX(b), under = b.length ? b[b.length - 1].w : 1.3;
  return { off, missed: Math.abs(off) > HALF * under, perfect: b.length > 0 && Math.abs(off) < DEAD };
}
/** Bonus stones for dead centre, more for every one in a row. Each creeps back towards the middle, so a wandering tower can be saved. */
export const bonus = (streak) => Math.min(2, streak);
export const creep = (x) => x - Math.max(-5, Math.min(5, x));

/** How the tower stands. safe = the stones held up by the last golden floor, which can't fall. lean: 0 is straight, TIP topples. cut = the last stone left standing, or -1. */
export function balance(b, safe = 0) {
  let lean = 0, cut = -1, s = 0, m = 0;
  for (let k = b.length - 2; k >= Math.max(0, safe - 1); k--) {
    s += b[k + 1].x * b[k + 1].w; m += b[k + 1].w;
    const c = (s / m - b[k].x) / (HALF * Math.min(b[k].w, 1));
    if (Math.abs(c) > Math.abs(lean)) lean = c;
    if (Math.abs(c) > TIP) cut = k;
  }
  return { lean, cut };
}

/** When a computer builder should let go to miss by about `miss`: the first moment after `from` that the stone passes there. */
export function aimTime(die, speed, x, from) {
  const aim = Math.max(-AMP * 0.95, Math.min(AMP * 0.95, x)); let t = from, a = swingAt(die, speed, t) - aim;
  for (let i = 0; i < 900; i++) { const b = swingAt(die, speed, t + 1 / 240) - aim; if (a * b <= 0) break; a = b; t += 1 / 240; }
  return t;
}
