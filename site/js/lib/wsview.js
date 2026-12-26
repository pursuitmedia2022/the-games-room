// Where the camera stood for the three painted-in-3D places of Wordsmith's films (tools/wordsmith/props.js), so the film can put chips and tiles exactly on them.
// One unit is one square of the board. The stage's boards and the board's squares lie at height 0; x goes right, z comes towards us.
export const VIEWS = {
  stage: { eye: [0, 3.9, 19], at: [0, 3.15, 0], fov: 32 },   // back wall at z -7, the front of the stage at z 5
  dance: { eye: [0, 9.2, 17.5], at: [0, 1.5, -1], fov: 40 }, // the board as a dance floor, 15 squares each way
  table: { eye: [0, 25, 8.6], at: [0, 0, .35], fov: 36 },  // the same board as a table, from above
};
/** at(x, y, z) -> [x, y, size of one unit] on a picture w wide and w * 9 / 16 high. */
export function camera({ eye, at, fov }, w = 1600) {
  const h = w * 9 / 16, sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
  const f = unit(sub(at, eye)), r = unit([-f[2], 0, f[0]]), u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], k = h / 2 / Math.tan(fov * Math.PI / 360);
  return (x, y, z) => { const d = sub([x, y, z], eye), far = dot(d, f); return [w / 2 + dot(d, r) / far * k, h / 2 - dot(d, u) / far * k, k / far]; };
}
