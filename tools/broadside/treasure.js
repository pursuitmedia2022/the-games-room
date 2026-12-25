// The treasure everybody is fighting over (Kevin 2026-12-25): a chest that opens on the Slappin' Glove.
import { THREE } from "./sea.js";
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
/** The Slappin' Glove: 1.6 tall, palm towards you, its wrist at the origin. */
export function glove() {
  const g = new THREE.Group(), lea = M(0xfff6e6, { roughness: .38, clearcoat: .7 }), red = M(0xc4141f, { roughness: .5 }), au = GOLD(), seam = M(0xb98f52, { roughness: .8 });
  const palm = mesh(g, new RoundedBoxGeometry(.82, .78, .32, 8, .16), lea, 0, .58, 0); palm.scale.set(1, 1, 1);
  const finger = (x, y, l, r, a) => { const o = mesh(g, new THREE.CapsuleGeometry(r, l, 10, 28), lea, x, y, 0); o.rotation.z = a; o.scale.z = .95; return o; };
  finger(-.33, 1.09, .34, .115, .16); finger(-.115, 1.2, .46, .12, .05); finger(.115, 1.18, .42, .12, -.06); finger(.33, 1.05, .28, .11, -.19); finger(.56, .7, .36, .13, -.95);
  for (const x of [-.18, 0, .18]) { const o = mesh(g, new THREE.CapsuleGeometry(.014, .34, 4, 8), seam, x, .62, .162); o.rotation.z = -x * .3; }
  mesh(g, new THREE.CylinderGeometry(.34, .5, .46, 48, 1, true), Object.assign(red, { side: THREE.DoubleSide }), 0, .02, 0).scale.z = .62; for (const [y, r] of [[.25, .345], [-.21, .505]]) { const o = mesh(g, new THREE.TorusGeometry(r, .04, 14, 60), au, 0, y, 0); o.rotation.x = Math.PI / 2; o.scale.y = .62; }
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .06 : .14, a = i * Math.PI / 5 + Math.PI / 2; s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } mesh(g, new THREE.ExtrudeGeometry(s, { depth: .03, bevelSize: .01, bevelThickness: .01 }), au, 0, .02, .255); return g;
}
