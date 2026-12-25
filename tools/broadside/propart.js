// The treasure cut-outs for Broadside's song and ending: propart.html, then window.shot(kind, n) -> a see-through PNG and its anchor. propart.cjs asks for all of them.
//   chest 0..11  the chest on its island, 0 = shut, 1..3 = rattling with light in the crack, 4..11 = opening
//   limp 0..11   the glove held up by its cuff, flopping over and swinging (loops)
//   slap 0..11   the glove swung from left to right across the picture: it trails behind, whips through, and wraps round
import { R, V, THREE, island } from "./sea.js";
import { table } from "./table.js";
import { chest, glove } from "./treasure.js";
document.body.append(R.domElement); R.setPixelRatio(1); R.localClippingEnabled = true;
const s = table({ living: true, cam: { fov: 30, eye: [0, 2, 10], at: [0, 1.2, 0] } }), front = new THREE.DirectionalLight(0xfff0dc, 1.0); front.position.set(1, 3, 10); s.S.add(front); s.weather(0); s.L.amp = 0;
const was = new Set(); s.S.traverse((m) => was.add(m)); island(s, 0, 0, 2.9, { palms: 0, seed: 7, rock: 0, hgt: .7 }); island(s, 2.05, -.75, 1, { palms: 3, seed: 12 }); const isle = []; s.S.traverse((m) => { if (!was.has(m)) isle.push(m); });
s.S.background = null; was.forEach((m) => { if (m.isMesh || m.isPoints || m.isLineSegments) m.visible = false; });
const C = chest(0); C.position.set(-.1, .42, .55); C.rotation.y = -.12; s.S.add(C); const G = glove(); s.S.add(G);
const cam = (fov, e, a, w, h) => { R.setSize(w, h); s.camera.aspect = w / h; s.camera.clearViewOffset(); s.camera.fov = fov; s.camera.position.set(...e); s.camera.lookAt(...a); s.camera.updateProjectionMatrix(); s.camera.updateMatrixWorld(); }, pt = (x, y, z, w, h) => { const v = V(x, y, z).project(s.camera); return [Math.round((v.x + 1) / 2 * w), Math.round((1 - v.y) / 2 * h)]; };
window.shot = (kind, n) => { const ch = kind === "chest"; isle.forEach((m) => { if (m.isMesh) m.visible = ch; }); C.visible = ch; G.visible = !ch; let at; s.S.traverse((m) => { if (m.material && !was.has(m)) m.material.clippingPlanes = ch ? [new THREE.Plane(V(0, 1, 0), -.02)] : null; });
  if (ch) { const k = n < 1 ? 0 : n < 4 ? [.05, .1, .04][n - 1] : 1 - (1 - (n - 3) / 8) ** 2; C.userData.open(k * .98); C.userData.light.intensity = k ? 5 + 11 * k : 0; C.rotation.z = n > 0 && n < 4 ? [.03, -.035, .02][n - 1] : 0; cam(26, [0, 2.3, 11], [0, 1.35, 0], 1100, 760); at = { water: pt(0, .02, 0, 1100, 760), mouth: pt(-.1, 1.3, .55, 1100, 760) }; }
  else { const sx = kind === "slap" ? .55 : 0; cam(26, [sx, 1.6, 10], [sx, 1.6, 0], 900, 900); const t = n / 12; G.position.set(0, 1.6, 0); G.rotation.set(0, 0, 0);
    if (kind === "limp") { const a = t * Math.PI * 2; G.userData.flop(.35 + .5 * Math.sin(a), 2.35 + .25 * Math.cos(a), .3 + .25 * Math.sin(a + 1), t * 1.396); }
    else { const w = [[.2, -1.5], [.1, -1.9], [-.1, -2.1], [-.45, -1.9], [-.85, -1.35], [-1.15, -.6], [-1.3, .3], [-1.35, 1.15], [-1.32, 1.5], [-1.28, 1.2], [-1.25, .95], [-1.22, 1.05]][n]; G.rotation.z = w[0]; G.userData.flop(w[1], .15, .1, n * .11); }
    at = { wrist: pt(0, 1.6, 0, 900, 900) }; }
  s.render(3); return [R.domElement.toDataURL("image/png"), at]; };
window.ready = 1;
