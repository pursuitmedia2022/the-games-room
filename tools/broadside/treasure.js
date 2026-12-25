// The treasure everybody is fighting over (Kevin 2026-12-25): a chest that opens on the Slappin' Glove.
import { THREE, V } from "./sea.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const M = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .45, clearcoat: .35, ...o }), GOLD = () => M(0xf0b93a, { metalness: 1, roughness: .24 }), mesh = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const wood = () => { const c = document.createElement("canvas"); c.width = 512; c.height = 256; const x = c.getContext("2d"); x.fillStyle = "#7a4320"; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 900; i++) { x.strokeStyle = `rgba(${i % 2 ? "40,18,6" : "170,104,56"},${.05 + Math.random() * .12})`; const y = Math.random() * 256; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(170, y + 8 * Math.random(), 340, y - 8 * Math.random(), 512, y); x.stroke(); } for (let i = 1; i < 4; i++) { x.fillStyle = "rgba(24,9,2,.75)"; x.fillRect(0, i * 64 - 2, 512, 4); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
/** A treasure chest 2 wide. open: 0 shut to 1 wide open. userData.light glows with it. */
export function chest(open = 0) {
  const g = new THREE.Group(), w = M(0xffffff, { map: wood(), roughness: .6 }), au = GOLD(), iron = M(0x4a2a14, { roughness: .5 }), velvet = M(0x8c1020, { roughness: .95, clearcoat: 0, sheen: 1, sheenColor: new THREE.Color(0xff5a6a) });
  for (const [sx, sy, sz, x, y, z] of [[2, .9, .1, 0, .45, .6], [2, .9, .1, 0, .45, -.6], [.1, .9, 1.2, -.95, .45, 0], [.1, .9, 1.2, .95, .45, 0], [2, .1, 1.2, 0, .05, 0]]) mesh(g, new THREE.BoxGeometry(sx, sy, sz), w, x, y, z);
  mesh(g, new RoundedBoxGeometry(1.78, .34, 1.06, 5, .15), velvet, 0, .62, 0);
  for (const x of [-.86, 0, .86]) { mesh(g, new RoundedBoxGeometry(.16, .92, .05, 3, .02), au, x, .46, .665); for (const y of [.12, .8]) mesh(g, new THREE.SphereGeometry(.035, 12, 10), iron, x, y, .7); }
  mesh(g, new RoundedBoxGeometry(2.08, .1, 1.34, 3, .03), au, 0, .05, 0); mesh(g, new THREE.BoxGeometry(2.06, .07, .05), au, 0, .88, .665);
  const lid = new THREE.Group(); lid.position.set(0, .92, -.64); g.add(lid); const half = (r, len, m, x) => { const o = mesh(lid, new THREE.CylinderGeometry(r, r, len, 48, 1, false, 0, Math.PI), m, x, 0, .64); o.rotation.set(0, 0, Math.PI / 2); return o; };
  half(.64, 2, w, 0); for (const x of [-.86, 0, .86]) half(.68, .16, au, x); const under = mesh(lid, new THREE.PlaneGeometry(1.9, 1.2), velvet, 0, -.005, .64); under.rotation.x = Math.PI / 2; mesh(lid, new THREE.BoxGeometry(2.06, .08, .05), au, 0, .03, 1.3); const lock = mesh(lid, new RoundedBoxGeometry(.34, .38, .1, 4, .05), au, 0, -.06, 1.34); lock.name = "lock"; mesh(lid, new THREE.CylinderGeometry(.05, .05, .12, 16), iron, 0, -.05, 1.35).rotation.x = Math.PI / 2;
  lid.rotation.x = -open * 1.85; const light = new THREE.PointLight(0xffc24a, open * 16, 7, 1.6); light.position.set(0, 1.15, .1); g.add(light); g.userData = { lid, light, open(k) { lid.rotation.x = -k * 1.85; light.intensity = k * 16; } }; return g;
}
/**
 * The Slappin' Glove: an empty, limp leather glove (Kevin 2026-12-25: "soft and floppy"). 2 long, wrist at the origin, palm towards you.
 * userData.flop(side, front, curl, t) bends it: side = how far it folds over to the right (radians, minus = left), front = how far it
 * folds towards you, curl = how far the finger ends hang past that, t = a moment in time, so that every finger wobbles by itself.
 */
export function glove() {
  const g = new THREE.Group(), lea = M(0xfff1da, { roughness: .62, clearcoat: .12, sheen: .6, sheenColor: new THREE.Color(0xffe2b8), side: THREE.DoubleSide }), red = M(0xc4141f, { roughness: .62, clearcoat: .1, side: THREE.DoubleSide }), au = GOLD(), seam = M(0xb08a55, { roughness: .8 }), parts = [];
  const sag = (x, y) => .035 * Math.sin(x * 9 + y * 5) + .022 * Math.sin(y * 17 - x * 7) + .012 * Math.sin(x * 23 + y * 29);
  const add = (geo, m, f = -1) => { const o = mesh(g, geo, m); o.frustumCulled = false; parts.push({ geo, f, at: geo.attributes.position.array.slice() }); return o; };
  // one flat, slightly crumpled leather tube along a line of [x, y, half width]
  const tube = (pts, m, thick, f, { shut = true, wrinkle = 1 } = {}) => {
    const n = 40, q = 28, pos = [], idx = [], curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => V(x, y, 0))), w = new THREE.CatmullRomCurve3(pts.map(([, , r], i) => V(i, r, 0)));
    for (let i = 0; i <= n; i++) { const u = i / n, p = curve.getPoint(u), d = curve.getTangent(u); let r = w.getPoint(u).y; if (shut && u > .86) r *= Math.sqrt(Math.max(0, 1 - ((u - .86) / .14) ** 2));
      for (let j = 0; j <= q; j++) { const a = j / q * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), cx = Math.sign(c) * Math.abs(c) ** .8; const x = p.x - d.y * r * cx, y = p.y + d.x * r * cx; pos.push(x, y, s * Math.min(r, thick) + (wrinkle * sag(x, y) * (.4 + .6 * Math.abs(s)))); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < q; j++) { const a = i * (q + 1) + j; idx.push(a, a + 1, a + q + 1, a + 1, a + q + 2, a + q + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); return add(geo, m, f);
  };
  tube([[0, .2, .3], [0, .42, .37], [0, .75, .45], [0, 1.02, .46], [0, 1.16, .4]], lea, .11, -1);
  [[-.34, .98, -.5, 2.05, .13], [-.115, 1.02, -.17, 2.4, .14], [.115, 1.02, .16, 2.3, .14], [.33, .96, .5, 1.9, .125]].forEach(([x, y, a, b, r], i) => tube([[x, y - .1, r * .95], [x, y + .12, r], [(x + a) / 2, (y + b) / 2, r * 1.04], [a, b - .1, r * .98], [a, b + .06, r * .9]], lea, .062, i));
  tube([[.22, .52, .13], [.42, .66, .16], [.66, .9, .155], [.86, 1.22, .14], [.95, 1.45, .115]], lea, .062, 4);
  tube([[0, -.36, .56], [0, -.12, .47], [0, .1, .37], [0, .3, .34]], red, .2, -1, { shut: false, wrinkle: .8 });
  const ring = (y, r, z) => { const geo = new THREE.TorusGeometry(1, .036 / r, 12, 70); geo.rotateX(Math.PI / 2); geo.scale(r, r, z); geo.translate(0, y, 0); add(geo, au); }; ring(.3, .36, .2); ring(-.36, .57, .24);
  for (const x of [-.18, 0, .18]) { const geo = new THREE.CapsuleGeometry(.013, .32, 4, 10, 10); geo.rotateZ(-x * .3); geo.translate(x, .78, .13); add(geo, seam); }
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .06 : .14, a = i * Math.PI / 5 + Math.PI / 2; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } const star = new THREE.ExtrudeGeometry(s, { depth: .02, bevelSize: .01, bevelThickness: .01 }); star.translate(0, -.08, .235); add(star, au);
  const L = 2.45, U = 90;
  const flop = (side = 0, front = 0, curl = 0, t = 0) => { for (const { geo, f, at } of parts) {
    const p = geo.attributes.position, own = f < 0 ? 0 : [.3, -.12, .1, .34, .5][f], ws = f < 0 ? 0 : Math.sin(t * 9 + f * 1.7) * .16, cs = [], T = (u) => { const q = Math.min(1, Math.max(0, (u - .42) / .85)), k = q * q * (3 - 2 * q), e = Math.max(0, (u - .95) / (L - .95)); return [side * k + (side < 0 ? -1 : 1) * own * .5 * e + ws * e, front * k + (curl * (1 + own)) * e ** 1.1 + ws * e]; };
    let X = 0, Y = -.6, Z = 0; for (let i = 0; i <= U; i++) { const u = -.6 + i * (L + .8) / U, [a, b] = T(u), d = (L + .8) / U; cs.push([X, Y, Z, a, b]); X += Math.sin(a) * Math.cos(b) * d; Y += Math.cos(a) * Math.cos(b) * d; Z += Math.sin(b) * d; }
    for (let i = 0; i < p.count; i++) { const x = at[i * 3], y = at[i * 3 + 1], z = at[i * 3 + 2], q = Math.min(U - .001, Math.max(0, (y + .6) / (L + .8) * U)), j = Math.floor(q), k = q - j, A = cs[j], B = cs[j + 1], m = (n) => A[n] + (B[n] - A[n]) * k, a = m(3), b = m(4);
      p.setXYZ(i, m(0) + x * Math.cos(a) - z * Math.sin(b) * Math.sin(a), m(1) - x * Math.sin(a) - z * Math.sin(b) * Math.cos(a), m(2) + z * Math.cos(b)); }
    p.needsUpdate = true; geo.computeVertexNormals(); } };
  flop(); g.userData.flop = flop; return g;
}
