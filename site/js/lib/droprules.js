// MINE'S BIGGER, the stones and the swing (Kevin 2026-12-28: "2 dice... one is for the block size and the other is the speed of the swing"). The stage is lib/dropstage.js, the physics lib/weight.js.
// Lengths are stage units: a stone of width 1 is 112 across, and a metre is 28 high.
export const HALF = 56, M = 28, AMP = 80, DEAD = 9; // half a stone, a metre, how far a stone swings, and how close to the middle counts as perfect

/** The red dice, what each side can bring: [name, width, picture, how many patterns it has, height in metres]. Only a six is tall (Kevin: "not so many tall objects"). */
export const SHAPES = {
  1: [["Thin slab", 1.4, "slab", 3, 1], ["Little tile", .8, "tile", 3, 1]],
  2: [["Small block", .8, "small", 2, 2]],
  3: [["Long block", 1.25, "block", 5, 2]],
  4: [["Scarab stone", 1.16, "scarab", 1, 3]],
  5: [["Window", .66, "window", 1, 3], ["Temple door", .88, "door", 1, 4]],
  6: [["Short column", .52, "short", 1, 4], ["Cat stone", .76, "cat", 1, 5], ["Golden ankh", .5, "ankh", 1, 5], ["Falcon stone", .52, "falcon", 1, 6], ["Giant pillar", .5, "pillar", 1, 6], ["Great column", .54, "column", 1, 6]],
};
/** The blue dice: [name, how fast it swings]. */
export const SWING = [, ["Sleepy swing", 1.4], ["Slow swing", 1.8], ["Steady swing", 2.2], ["Quick swing", 2.7], ["Fast swing", 3.2], ["Wild swing", 3.8]];

export const metres = (v) => `${Math.round(v * 10) / 10} m`;
/** It gets a little quicker as the towers grow. alone = stones since everybody else in a party fell over: quicker still, so they are not kept waiting for ever. */
export const swingSpeed = (blue, round, alone = 0) => SWING[blue][1] * Math.min(1.2, 1 + round * 0.005) * Math.min(1.8, 1 + Math.max(0, alone - 3) * 0.05);
export const swingAt = (speed, t) => AMP * Math.sin(speed * t);
/** When a computer builder lets go: the first moment after `from` that the stone is over x. */
export function aimTime(speed, x, from) {
  const aim = Math.max(-AMP * 0.95, Math.min(AMP * 0.95, x)); let t = from, a = swingAt(speed, t) - aim;
  for (let i = 0; i < 900; i++) { const b = swingAt(speed, t + 1 / 240) - aim; if (a * b <= 0) break; a = b; t += 1 / 240; }
  return t;
}
