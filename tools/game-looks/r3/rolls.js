// The rolling dice for Five Dice: every way a die can land, drawn once here with motion blur and played back as a strip of
// pictures (site/js/lib/rolldice.js), so a slow TV never has to draw 3D itself.
// window.sheet(kind, n): kind "in" (rolls in from the left) or "up" (thrown again on the spot), n = the number it lands on.
import { THREE, R, env } from "../r2/render.js";
import { die } from "./render.js";
const S = 236, PX = 130, COLS = 6, N = 24, BLUR = 6; // keep in step with rolldice.js
const TOP = { 3: [0, 0], 4: [Math.PI, 0], 1: [-Math.PI / 2, 0], 6: [Math.PI / 2, 0], 2: [0, Math.PI / 2], 5: [0, -Math.PI / 2] };
const scene = new THREE.Scene(); scene.environment = env;
const sun = new THREE.DirectionalLight(0xffdca6, 2.1); sun.position.set(-5, 13, 7); scene.add(sun);
const o = new THREE.Group(), g = die("ivory", 3, 0); g.position.y = 0; // Kevin 2026-12-25: ivory dice for the saloon (they were "cherry")
g.traverse((m) => { if (m.material) { m.material.envMapIntensity = .4; m.material.clearcoat = .3; if (m.geometry.type !== "CylinderGeometry") { m.material.color.set(0xf5e4c2); m.material.emissive.set(0x5a3410); m.material.emissiveIntensity = .08; } } }); o.add(g); scene.add(o);
const h = S / 2 / PX, cam = new THREE.OrthographicCamera(-h, h, h, -h, .1, 60); cam.position.set(0, .62 + 20 * Math.sin(.9), 20 * Math.cos(.9)); cam.lookAt(0, .62, 0);
const under = (q) => { const m = new THREE.Matrix4().makeRotationFromQuaternion(q).elements; return (Math.abs(m[1]) + Math.abs(m[5]) + Math.abs(m[9])) / 2; };
function pose(kind, n, u) {
  const yaw = (kind === "in" ? 13 : -15) * Math.PI / 180, end = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(TOP[n][0], 0, TOP[n][1])));
  const e = 1 - (1 - u) ** 2.3, ax = (kind === "in" ? new THREE.Vector3(.18, 0, -1) : new THREE.Vector3(1, .3, -.7)).normalize(), turns = kind === "in" ? 2.75 : 2;
  o.quaternion.setFromAxisAngle(ax, (1 - e) * turns * Math.PI * 2 * (kind === "in" ? -1 : 1)).multiply(end); o.position.y = under(o.quaternion);
}
R.setPixelRatio(1); R.setSize(S * 2, S * 2);
const small = document.createElement("canvas"); small.width = small.height = S; const sc = small.getContext("2d"); sc.imageSmoothingQuality = "high";
function frame(c, x, y, kind, n, k) {
  sc.clearRect(0, 0, S, S); sc.globalCompositeOperation = "lighter"; const B = k === N - 1 ? 1 : BLUR; sc.globalAlpha = 1 / B;
  for (let b = 0; b < B; b++) { pose(kind, n, Math.min(1, (k + b / B * .8) / (N - 1))); R.render(scene, cam); sc.drawImage(R.domElement, 0, 0, S, S); }
  c.drawImage(small, x, y);
}
window.sheet = (kind, n) => { const cv = document.createElement("canvas"); cv.width = COLS * S; cv.height = N / COLS * S; const c = cv.getContext("2d"); for (let k = 0; k < N; k++) frame(c, (k % COLS) * S, Math.floor(k / COLS) * S, kind, n, k); return cv.toDataURL(); };
// the die at rest, bigger, so it is sharp on a large TV
window.still = (kind, n) => { pose(kind, n, 1); R.render(scene, cam); const cv = document.createElement("canvas"); cv.width = cv.height = 400; const c = cv.getContext("2d"); c.imageSmoothingQuality = "high"; c.drawImage(R.domElement, 0, 0, 400, 400); return cv.toDataURL(); };
window.ready = true;
