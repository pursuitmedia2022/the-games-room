// Films every picture the game uses: the room, the table, the props and every face, each cut out on its own (bake.cjs runs this).
// Everything is measured on the game's 1600 x 900 stage; the room reaches 200 further out on each side so it always fills the screen.
import { THREE, V, mob, CREW } from "./mob.js";
import { mansion, SPOTS, DON, domeAt, picAt, dome, TY, TZ } from "./mansion.js";
import { lineup } from "./sets.js";
import { stage, R } from "./stage.js";
const ENV = [[-7, 7, 5, 5, 5, 0xffb060, 6], [8, 5, 5, 4, 8, 0xff8a50, 2.5], [0, 11, 2, 8, 5, 0xffe0b0, 3]];
const WIDE = [-200, -112.5, 2000, 1125];
/** the picture with everything in it, or only the part asked for, cut out */
function snap(s, part, type = "image/png") { s.render(); const w = s.w, h = s.h, full = document.createElement("canvas"); full.width = w; full.height = h; const x = full.getContext("2d"); x.drawImage(R.domElement, 0, 0); if (part) { const was = new Map(); s.S.traverse((o) => { if (o.isSprite) { was.set(o, o.visible); o.visible = false; } }); if (part !== "all") for (const o of s.S.children) if (!o.isLight && o.userData.part !== part && !was.has(o)) { was.set(o, o.visible); o.visible = false; } s.flat(); const m = document.createElement("canvas"); m.width = w; m.height = h; const y = m.getContext("2d"); y.drawImage(R.domElement, 0, 0); y.globalCompositeOperation = "source-in"; y.drawImage(full, 0, 0); for (const [o, v] of was) o.visible = v; return m.toDataURL(type); } return full.toDataURL(type); }
/** the mansion through the game's camera, cropped to [x, y, w, h] of the stage at k times the size */
const view = (o, [x, y, w, h], k) => { const s = mansion({ w: Math.round(w * k), h: Math.round(h * k), ...o }); s.cam.aspect = 16 / 9; s.cam.setViewOffset(1600 * k, 900 * k, x * k, y * k, w * k, h * k); return s; };
const cam = new THREE.PerspectiveCamera(30, 16 / 9, .1, 200); cam.position.set(0, 5.2, 19); cam.lookAt(0, 3.95, -1); cam.updateMatrixWorld();
const at = (x, y, z) => { const p = V(x, y, z).project(cam); return [(p.x + 1) * 800, (1 - p.y) * 450]; }, around = ([x, y], w, h, dy = 0) => [Math.round(x - w / 2), Math.round(y - h / 2 + dy), w, h];
const big = (p, r) => { const a = at(...p), b = at(p[0] + r, p[1], p[2]); return [a[0], a[1], b[0] - a[0]].map((v) => Math.round(v * 10) / 10); };
// where everything goes, for lib/mansion.js: seats = middle of the chip and its radius
const PIC = [156, 182], DOME = [150, 110], BIG = [560, 420];
export const META = { seats: SPOTS.map((t) => big([t.p[0], t.p[1] + .71, t.p[2]], .7)), don: big([0, DON.p[1] + 1, DON.p[2]], .98), pics: [0, 1, 2, 3, 4, 5].map((i) => around(at(...picAt(i)), ...PIC)), domes: [0, 1, 2, 3, 4].map((i) => around(at(...domeAt(i)), ...DOME, -32)), big: around(at(0, TY + .9, TZ + .1), ...BIG), edge: at(0, TY, TZ + 1.56)[1], flames: [-3.85, 3.85].flatMap((x) => [-1, 0, 1].map((d) => at(x + d * .317, TY + .06 + (d ? 1.32 : 1.44) * .72, TZ + .85).map(Math.round))) };
/* a face: 720 x 840, the chip 400 wide with its middle at 360, 550 */
const LOOK = { idle: {}, talk: { talk: .75, brow: .5 }, wow: { talk: 1, brow: 1.7 }, mad: { brow: -1.4 }, rat: { talk: .7, brow: 1.3, hat: false, rat: true }, hat: {} };
let fs; const face = (id, look) => { if (!fs) { fs = stage({ w: 720, h: 840, fov: 14, eye: [0, 1.95, 17], at: [0, .65, 0], bg: 0x3a1c14, env: ENV, envK: .42, exposure: .95, bloom: .05 }); fs.spot(0xffe0b8, 270, [1, 9, 8], [0, 0, 0], .5); fs.spot(0xffd2a0, 200, [-9, 6, 11], [0, 0, 0], .5, .8, false); fs.sun(0xffe8d4, .9, [2, 1, 12]); } const o = mob(id, LOOK[look]), S = fs.S; if (look === "hat") { const { K, H } = o.userData; K.g.children.forEach((c) => (c.visible = c === H)); } o.userData.part = "all"; S.add(o); const u = snap(fs, "all"); S.remove(o); return u; };
const only = (s, i) => { s.S.children.forEach((o) => { if (o.userData.i === i) o.userData.part = "one"; }); return "one"; };
export const JOBS = {
  room: () => snap(view({ pics: 0, domes: 0, table: 0, police: false }, WIDE, 1.2), null, "image/png"),
  "room-police": () => snap(view({ pics: 0, domes: 0, table: 0, police: true }, WIDE, 1.2)),
  table: () => snap(view({ pics: 0, domes: 0, police: false }, [-200, 540, 2000, 472], 1.2), "table"),
  lineup: () => { const s = lineup({ w: 1920, h: 1080 }); return snap(s); },
  ...Object.fromEntries([0, 1, 2, 3, 4, 5].flatMap((i) => [["pic-" + i, () => { const s = view({ domes: 0, table: 0, chairs: 0, e: 0 }, META.pics[i], 1.7); return snap(s, only(s, i)); }], ["exhibit-" + i, () => { const s = view({ domes: 0, table: 0, chairs: 0, e: 6, police: false }, META.pics[i], 1.7); return snap(s, only(s, i)); }]])),
  ...Object.fromEntries([["dome", 2, 0], ["plate", 0, 0], ["cash", 0, 1]].map(([n, lid, under]) => [n, () => { const s = view({ domes: 0, room: 0, candles: 0 }, META.domes[2], 2.4); dome(s.M, domeAt(2), lid, under).userData.part = "dome"; return snap(s, "dome"); }])),
  "big-dome": () => snap(view({ big: 1, room: 0, candles: 0 }, META.big, 1.5), "dome"), "big-cheese": () => snap(view({ big: 2, room: 0, candles: 0 }, META.big, 1.5), "dome"),
  ...Object.fromEntries([...CREW.flatMap((c) => Object.keys(LOOK).map((l) => [c, l])), ...["idle", "talk", "wow", "mad"].map((l) => ["don", l]), ["sprinkles", "idle"], ["sprinkles", "talk"]].map(([c, l]) => [`${c}-${l}`, () => face(c, l)])),
};
