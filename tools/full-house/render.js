// The ball machine for Full House, drawn in layers so the game can put any set of balls inside the cage (site/js/lib/ballcage.js).
// window.layer(name) -> data URL: stand | back_<k> | front_<k> (the cage turned k/6 of one bar) | crank_<k> (k/24 of a turn) | ballw, ballb (a white and a black ball, for the shading).
import { THREE, R, env, metal, enamel } from "../game-looks/r2/render.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.localClippingEnabled = true;
const GOLD = 0xf0b64a, W = 880, H = 848, CY = 3.7, RAD = 2.5;
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .3, clearcoat: .7, clearcoatRoughness: .1, ...o });
const cam = new THREE.PerspectiveCamera(17.6, W / H, .1, 100); cam.position.set(0, 6.2, 26); cam.lookAt(.2, 2.85, 0); cam.updateMatrixWorld();
function cage(turn, mat) {
  const cg = new THREE.Group();
  for (let i = 0; i < 12; i++) { const m = mesh(new THREE.TorusGeometry(RAD, .034, 10, 140), mat); m.rotation.y = i * Math.PI / 12; const o = new THREE.Group(); o.add(m); cg.add(o); }
  for (const y of [-1.9, -1.15, 0, 1.15, 1.9]) { const m = mesh(new THREE.TorusGeometry(Math.sqrt(RAD * RAD - y * y), .034, 10, 140), mat, 0, y, 0); m.rotation.x = Math.PI / 2; cg.add(m); }
  cg.position.y = CY; cg.rotation.set(turn, 0, Math.PI / 2, "XYZ"); return cg;
}
function stand() {
  const s = new THREE.Group(), g = metal(GOLD, { roughness: .2 });
  for (const x of [-1, 1]) { const m = mesh(new THREE.CylinderGeometry(.1, .1, .8, 24), g, x * 2.75, CY, 0); m.rotation.z = Math.PI / 2; s.add(m); s.add(mesh(new THREE.CylinderGeometry(.11, .15, CY, 32), g, x * 3.0, CY / 2, 0)); s.add(mesh(new THREE.SphereGeometry(.24, 32, 24), g, x * 3.0, CY, 0)); }
  s.add(mesh(new RoundedBoxGeometry(7.2, .5, 3.6, 6, .14), phys(0x7c0f33, { roughness: .25 }), 0, .02, .3)); s.add(mesh(new RoundedBoxGeometry(7.34, .1, 3.74, 4, .04), g, 0, -.18, .3));
  const m = mesh(new THREE.TorusGeometry(.44, .07, 16, 64), g, 0, .33, 1.6); m.rotation.x = Math.PI / 2; s.add(m); return s;
}
function crank(a) {
  const c = new THREE.Group(), g = metal(GOLD, { roughness: .2 }); c.position.y = CY; c.rotation.x = a;
  c.add(mesh(new THREE.CylinderGeometry(.07, .07, 1.0, 20), g, 3.42, -.42, 0)); const m = mesh(new THREE.CylinderGeometry(.14, .14, .7, 32), enamel(0xb80f2e), 3.75, -.9, 0); m.rotation.z = Math.PI / 2; c.add(m); return c;
}
const sun = (reach = 7) => { const d = new THREE.DirectionalLight(0xfff4e2, 2.2); d.position.set(-5, 13, 7); d.castShadow = true; d.shadow.mapSize.set(4096, 4096); d.shadow.radius = 6; d.shadow.bias = -.0004; d.shadow.normalBias = .02; Object.assign(d.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach }); return d; };
window.layer = (name) => {
  const [kind, k = 0] = name.split("_"), sc = new THREE.Scene(); sc.environment = env; sc.add(sun());
  if (kind === "ballw" || kind === "ballb") { // seen straight on, so the same shading suits every ball
    const c = new THREE.PerspectiveCamera(8, 1, .1, 50); c.position.set(0, 1.9, 14.3); c.lookAt(0, 0, 0);
    sc.add(new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshPhysicalMaterial({ color: kind === "ballw" ? 0xffffff : 0, roughness: .18, clearcoat: 1, envMapIntensity: .7 })));
    R.setPixelRatio(1); R.setSize(360, 360); R.render(sc, c); return R.domElement.toDataURL("image/png");
  }
  if (kind === "stand") {
    sc.add(stand()); const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), c = cage(0, ghost); c.traverse((o) => (o.receiveShadow = false)); sc.add(c);
    for (const [x, y, z] of [[0, -1.5, 0], [-1, -1.3, .3], [1, -1.3, -.2], [.4, -1.2, 1], [-.4, -1.2, -1], [0, -.4, 0], [-1.2, -.4, .2], [1.2, -.4, 0]]) sc.add(mesh(new THREE.SphereGeometry(.62, 24, 16), ghost, x, CY + y, z));
    const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .4 })); f.rotation.x = -Math.PI / 2; f.position.y = -.24; f.receiveShadow = true; sc.add(f);
  } else if (kind === "crank") sc.add(crank(k * Math.PI / 12));
  else { const n = new THREE.Vector3(0, 6.2 - CY, 26).normalize().multiplyScalar(kind === "front" ? 1 : -1), g = metal(GOLD, { roughness: .2, clippingPlanes: [new THREE.Plane(n, -n.y * CY)] }); sc.add(cage(k * Math.PI / 72, g)); }
  R.setPixelRatio(1); R.setSize(W, H); R.render(sc, cam); return R.domElement.toDataURL("image/png");
};
window.ready = true;
