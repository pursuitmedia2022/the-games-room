// Five Dice's throws, worked out beforehand with real physics: node sim.mjs  -> site/js/data/dicethrows.js (needs cannon-es: node sim.mjs <folder with node_modules>)
// Every throw is for 1 to 5 dice. "pour": tipped out of the cup from the left. "slam": the cup comes down on the table and is lifted off them.
// A die is 1 unit wide, the table is y = 0, x to the right, z towards us. Saved: 30 poses a second, place * 100 and turn (quaternion) * 100.
import { writeFileSync } from "node:fs"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const C = createRequire((process.argv[2] || process.cwd()) + "/x.js")("cannon-es"), OUT = fileURLToPath(new URL("../../../site/js/data/dicethrows.js", import.meta.url));
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, r = (a, b) => a + (b - a) * rnd();
const FPS = 30, SUB = 8;
/** How square a die is on the table: 1 = flat on a face. */
const flat = (q) => { const y = q.inverse().vmult(new C.Vec3(0, 1, 0)); return Math.max(Math.abs(y.x), Math.abs(y.y), Math.abs(y.z)); };
function one(kind, n, tight) {
  const w = new C.World({ gravity: new C.Vec3(0, -52, 0) }); w.allowSleep = false; w.solver.iterations = 30; w.defaultContactMaterial.contactEquationStiffness = 1e8;
  const D = new C.Material(), T = new C.Material(), W = new C.Material(); w.addContactMaterial(new C.ContactMaterial(D, T, { friction: .32, restitution: .36 })); w.addContactMaterial(new C.ContactMaterial(D, D, { friction: .12, restitution: .4 })); w.addContactMaterial(new C.ContactMaterial(D, W, { friction: 0, restitution: .5 }));
  const wall = (p, e) => { const b = new C.Body({ mass: 0, material: W, shape: new C.Plane() }); b.position.set(...p); b.quaternion.setFromEuler(...e); w.addBody(b); };
  const g = new C.Body({ mass: 0, material: T, shape: new C.Plane() }); g.quaternion.setFromEuler(-Math.PI / 2, 0, 0); w.addBody(g);
  const Z0 = -2.05, Z1 = tight ? -.15 : 1.0; wall([0, 0, Z0], [0, 0, 0]); wall([0, 0, Z1], [0, Math.PI, 0]); wall([4.3, 0, 0], [0, -Math.PI / 2, 0]); if (kind === "slam") wall([-3.4, 0, 0], [0, Math.PI / 2, 0]);
  const zc = tight ? -1.1 : -.9, dice = Array.from({ length: n }, (_, i) => {
    const b = new C.Body({ mass: 1, material: D, shape: new C.Box(new C.Vec3(.5, .5, .5)), linearDamping: .12, angularDamping: .22 });
    if (kind === "pour") { const sp = r(9.5, 14.5); b.position.set(-3.2 - r(0, .3), 1.55 + r(-.12, .1), zc + r(-.2, .2)); b.velocity.set(sp, r(-2.5, .5), r(-1.6, 1.6)); b.angularVelocity.set(r(-9, 9), r(-6, 6), -r(12, 24)); b.go = i * .085; }
    else { const a = i / Math.max(1, n) * Math.PI * 2 + r(-.3, .3), R = n === 1 ? .1 : .62; b.position.set(Math.cos(a) * R, .55 + (i > 2 ? 1.05 : 0), zc + Math.sin(a) * R * .8); b.velocity.set(Math.cos(a) * r(2, 5.5), r(3, 7), Math.sin(a) * r(1, 3)); b.angularVelocity.set(r(-9, 9), r(-9, 9), r(-9, 9)); b.go = 0; }
    b.quaternion.setFromEuler(r(0, 6), r(0, 6), r(0, 6)); return b; });
  const out = dice.map(() => []), in_ = new Set(); let calm = 0, k = 0;
  for (; k < FPS * 3 && calm < 3; k++) {
    for (let s = 0; s < SUB; s++) { const t = (k + s / SUB) / FPS; dice.forEach((b) => { if (!in_.has(b) && t >= b.go) { w.addBody(b); in_.add(b); } }); w.step(1 / FPS / SUB); }
    dice.forEach((b, i) => out[i].push(in_.has(b) ? [b.position.x, b.position.y, b.position.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w] : null));
    calm = dice.every((b) => in_.has(b) && b.velocity.length() < .25 && b.angularVelocity.length() < .5) ? calm + 1 : 0;
  }
  const ok = calm >= 3 && dice.every((b) => flat(b.quaternion) > .9985 && Math.abs(b.position.y - .5) < .03 && b.position.x < 3.7 - Math.max(0, -1 - b.position.z) * 1.1 && b.position.x > -2.7);
  return { ok, k, out, dice };
}
const all = {};
for (const kind of ["pour", "slam"]) for (let n = 1; n <= 5; n++) {
  const got = []; let tries = 0;
  while (got.length < 4 && tries++ < 900) { const s = one(kind, n, n < 5); if (!s.ok) continue; const len = s.k / FPS; if (len > (kind === "pour" ? 1.75 : 1.4) || len < .7) continue; if (kind === "pour" && s.dice.some((b) => b.position.x < -2.6)) continue; got.push(s); }
  console.log(kind, n, got.length, "of", tries, got.map((s) => (s.k / FPS).toFixed(2)).join(" "));
  all[kind + n] = got.map((s) => s.out.map((d) => { const from = d.findIndex(Boolean); let p = null; return { from, at: d.slice(from).flatMap((v) => { let q = v.slice(3); if (p && q.reduce((a, x, i) => a + x * p[i], 0) < 0) q = q.map((x) => -x); p = q; return [...v.slice(0, 3).map((x) => Math.round(x * 100)), ...q.map((x) => Math.round(x * 100))]; }) }; }));
}
writeFileSync(OUT, `// Made by tools/five-dice/throw/sim.mjs. Don't edit by hand.\nexport const THROWS = ${JSON.stringify(all).replace(/"(\w+)":/g, "$1:")};\n`);
