// Renders the props for The Ladder and Five Dice (dice, tray, staircase, deposit boxes) to see-through pictures.
// Same studio as ../r2/render.js, driven by the same kind of script: window.shoot(name) -> data URL, window.pts = spots in the picture.
import { THREE, R, env, metal, enamel } from "../r2/render.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
const GOLD = 0xf0b64a;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

/* ---- dice ---- */
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
// face value -> outward axis; opposite faces add up to seven
const FACE = { 1: [0, 0, 1], 6: [0, 0, -1], 2: [1, 0, 0], 5: [-1, 0, 0], 3: [0, 1, 0], 4: [0, -1, 0] };
const TOP = { 3: [0, 0], 4: [Math.PI, 0], 1: [-Math.PI / 2, 0], 6: [Math.PI / 2, 0], 2: [0, Math.PI / 2], 5: [0, -Math.PI / 2] };
function die(style, n, yaw = 0) {
  const red = style === "cherry", g = new THREE.Group();
  const m = red ? new THREE.MeshPhysicalMaterial({ color: 0xd1061f, roughness: .05, clearcoat: 1, clearcoatRoughness: .02, emissive: 0x9c0014, emissiveIntensity: .45, envMapIntensity: 1.15 })
    : new THREE.MeshPhysicalMaterial({ color: 0xfff3da, roughness: .22, clearcoat: .8, clearcoatRoughness: .1, envMapIntensity: .75, emissive: 0xfff0d0, emissiveIntensity: .1 });
  g.add(mesh(new RoundedBoxGeometry(1, 1, 1, 8, red ? .07 : .15), m));
  const pip = new THREE.MeshPhysicalMaterial({ color: red ? 0xffffff : 0x1b1b22, roughness: .3, clearcoat: .6, emissive: red ? 0xffffff : 0, emissiveIntensity: red ? .35 : 0 });
  for (const [v, a] of Object.entries(FACE)) for (const [x, y] of PIPS[v]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.098, .098, .012, 40), pip), q = .245, ax = new THREE.Vector3(...a);
    p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax);
    const u = Math.abs(ax.y) ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), w = new THREE.Vector3().crossVectors(ax, u);
    p.position.copy(ax).multiplyScalar(.499).addScaledVector(u, x * q).addScaledVector(w, y * q); g.add(p);
  }
  const [rx, rz] = TOP[n], o = new THREE.Group(); g.rotation.set(rx, 0, rz); o.add(g); o.rotation.y = yaw; o.position.y = .5; return o;
}

/* ---- the scenes ---- */
const scenes = {
  // die_<style>_<n>_<yaw degrees>: one die on its own
  die([style, n, yaw]) { const s = new THREE.Group(); s.add(die(style, +n, +yaw * Math.PI / 180)); return { s, W: 600, H: 600, eye: [0, 5.6, 4.6], at: [0, .42, 0], fov: 15.5, floor: .32 }; },
  // tray_<0|1>: a round leather tray, just rolled / five of a kind
  tray([k]) {
    const s = new THREE.Group(), lea = new THREE.MeshPhysicalMaterial({ color: 0x16284f, roughness: .55, clearcoat: .25, clearcoatRoughness: .5, envMapIntensity: .6, side: THREE.DoubleSide });
    const felt = new THREE.MeshStandardMaterial({ color: 0x1b7a63, roughness: 1, envMapIntensity: .3 });
    const wall = new THREE.LatheGeometry([[3.62, .0], [3.66, .5], [3.74, .72], [3.92, .8], [4.1, .72], [4.18, .5], [4.12, -.12], [3.9, -.2]].map(([x, y]) => new THREE.Vector2(x, y)), 160);
    s.add(mesh(wall, lea)); const f = mesh(new THREE.CircleGeometry(3.7, 120), felt, 0, .001, 0); f.rotation.x = -Math.PI / 2; s.add(f);
    for (const [r, y, t] of [[3.92, .8, .035], [4.17, .42, .025], [3.62, .02, .02]]) { const x = mesh(new THREE.TorusGeometry(r, t, 14, 200), metal(GOLD), 0, y, 0); x.rotation.x = Math.PI / 2; s.add(x); }
    const st = canvasTex(1024, 1024, (c) => { c.translate(512, 512); c.strokeStyle = "rgba(240,200,120,.55)"; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, 440, 0, 7); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 424, 0, 7); c.stroke(); });
    const d = new THREE.Mesh(new THREE.CircleGeometry(3.7, 80), new THREE.MeshStandardMaterial({ map: st, transparent: true, roughness: 1 })); d.rotation.x = -Math.PI / 2; d.position.y = .004; d.receiveShadow = true; s.add(d);
    const L = k === "1" ? [[6, -2.15, -.35, .3], [6, -.75, 1.35, -.5], [6, -.1, -1.35, .9], [6, 1.15, .6, .15], [6, 2.2, -1.15, -.35]] : [[6, -2.2, -.3, .35], [2, -.75, 1.6, -.5], [6, -.15, -1.3, .75], [6, 1.2, .6, .12], [5, 2.15, -1.25, -.45]];
    for (const [n, x, z, y] of L) { const q = die("ivory", n, y); q.position.x = x; q.position.z = z; q.scale.setScalar(1.45); q.position.y = .725; s.add(q); }
    return { s, W: 1300, H: 1040, eye: [0, 13.2, 9.6], at: [0, .1, .1], fov: 31, pts: L.map(([, x, z]) => [x, 1.45, z]) };
  },
  // stairs_<lit steps>: ten marble steps with gold edges, the values cut into the fronts
  stairs([lit]) {
    const s = new THREE.Group(), V = [10, 20, 30, 50, 100, 150, 250, 400, 600, "1,000"], pts = [], n = +lit;
    for (let i = 0; i < 10; i++) {
      const w = 1.3, hh = .72 + i * .5, x = (i - 4.5) * w, on = i < n, safe = i === 4, now = i === n - 1;
      const tex = canvasTex(260, 700, (c) => { const g = c.createLinearGradient(0, 0, 260, 700); const [a, b] = safe ? ["#2bb277", "#0c6b45"] : on ? ["#fff6e2", "#e9cfa4"] : ["#a83c5c", "#6b1d38"]; g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 260, 700);
        c.textAlign = "center"; c.fillStyle = safe ? "#fff" : on ? "#8c5a12" : "#ffd9a0"; c.font = `400 ${i === 9 ? 88 : 104}px Anton`; });
      const front = new THREE.MeshPhysicalMaterial({ map: tex, roughness: .35, clearcoat: .6, envMapIntensity: .45 }), side = new THREE.MeshPhysicalMaterial({ color: safe ? 0x118356 : on ? 0xfbeed6 : 0x8a2c49, roughness: .35, clearcoat: .5, envMapIntensity: .5, emissive: on && !safe ? 0xffd98a : 0, emissiveIntensity: now ? .5 : .12 });
      const b = mesh(new THREE.BoxGeometry(w - .015, hh, 2.1), [side, side, side, side, front, side], x, hh / 2, 0); s.add(b);
      const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .6), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: canvasTex(480, 240, (c) => { c.textAlign = "center"; c.fillStyle = safe ? "#fff" : on ? "#7d4d0c" : "#ffdca6"; c.font = `400 ${i === 9 ? 150 : 176}px Anton`; c.fillText(V[i], 240, 185); }) })); lab.position.set(x, hh - .37, 1.055); s.add(lab);
      s.add(mesh(new RoundedBoxGeometry(w + .04, .09, 2.24, 4, .04), metal(GOLD, { roughness: .24 }), x, hh + .03, .02));
      pts.push([x, hh + .08, .55]);
    }
    return { s, W: 1700, H: 850, eye: [0, 6, 21], at: [0, 2.5, 0], fov: 19.4, pts, floor: .3 };
  },
  // box_<closed|open|safe>: one safe deposit box
  box([k]) {
    const s = new THREE.Group(), steel = new THREE.MeshPhysicalMaterial({ color: k === "safe" ? 0x27b87a : 0xb4c3d6, metalness: .3, roughness: .4, clearcoat: .5, clearcoatRoughness: .3 }), g = metal(GOLD, { metalness: .7, roughness: .3 }), dark = new THREE.MeshStandardMaterial({ color: 0x241708, roughness: .9 });
    const W = 3, H = 1.7, frame = new THREE.Shape(); frame.moveTo(-W / 2, -H / 2); frame.lineTo(W / 2, -H / 2); frame.lineTo(W / 2, H / 2); frame.lineTo(-W / 2, H / 2); const hole = new THREE.Path(), a = W / 2 - .12, b = H / 2 - .12; hole.moveTo(-a, -b); hole.lineTo(-a, b); hole.lineTo(a, b); hole.lineTo(a, -b); frame.holes.push(hole);
    s.add(mesh(new THREE.ExtrudeGeometry(frame, { depth: .22, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }), k === "open" ? metal(GOLD, { roughness: .3, metalness: .75 }) : new THREE.MeshPhysicalMaterial({ color: 0x6d7f97, metalness: .3, roughness: .4, clearcoat: .4 }), 0, 0, -.2));
    const door = new THREE.Group(); door.add(mesh(new RoundedBoxGeometry(a * 2 - .05, b * 2 - .05, .14, 4, .04), steel, a, 0, 0));
    for (const y of [-.42, .42]) door.add(mesh(new THREE.CylinderGeometry(.06, .06, .34, 24), g, .02, y, .08));
    if (k !== "open") { for (const x of [a + .8]) { const e = mesh(new THREE.CylinderGeometry(.2, .22, .08, 48), g, x, -.0, .1); e.rotation.x = Math.PI / 2; door.add(e); door.add(mesh(new THREE.BoxGeometry(.05, .19, .02), dark, x, 0, .145)); } }
    door.position.set(-a + .02, 0, .02); if (k === "open") door.rotation.y = -1.95; s.add(door);
    if (k === "open") { s.add(mesh(new THREE.BoxGeometry(a * 2, b * 2, .02), new THREE.MeshStandardMaterial({ color: 0x5a3a12, emissive: 0xa86a14, emissiveIntensity: .55 }), 0, 0, -1.4)); for (const [w, h, x, y, z] of [[.02, b * 2, -a, 0, -.8], [.02, b * 2, a, 0, -.8], [a * 2, .02, 0, b, -.8], [a * 2, .02, 0, -b, -.8]]) s.add(mesh(new THREE.BoxGeometry(w, h, 1.2), new THREE.MeshStandardMaterial({ color: 0x7a5220, emissive: 0x6b430e, emissiveIntensity: .6 }), x, y, z));
      const bar = () => { const q = new THREE.CylinderGeometry(.28, .4, .3, 4, 1); q.rotateY(Math.PI / 4); q.scale(1.5, 1, .8); return q; }; const gm = metal(0xffc04a, { roughness: .16, emissive: 0x8a5200, emissiveIntensity: .35 });
      for (const [x, y] of [[-.78, 0], [0, 0], [.78, 0], [-.39, .31], [.39, .31]]) s.add(mesh(bar(), gm, x, -b + .16 + y, -.55)); }
    return { s, W: 900, H: 560, eye: [0, .5, 11], at: [0, 0, 0], fov: 11 };
  },
};
window.shoot = async (name) => {
  await document.fonts.load("400 40px Anton").catch(() => {});
  const [kind, ...a] = name.split("_"), { s, W, H, eye, at, fov, pts = [], floor } = scenes[kind](a), sc = new THREE.Scene(); sc.environment = env; sc.add(s);
  if (floor) { const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: floor })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; sc.add(f); }
  const d = new THREE.DirectionalLight(0xfff4e2, 2.2); d.position.set(-5, 13, 7); d.castShadow = true; d.shadow.mapSize.set(4096, 4096); d.shadow.radius = 7; d.shadow.bias = -.0004; d.shadow.normalBias = .02; Object.assign(d.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); sc.add(d);
  const cam = new THREE.PerspectiveCamera(fov, W / H, .1, 100); cam.position.set(...eye); cam.lookAt(...at); cam.updateMatrixWorld();
  R.setPixelRatio(1); R.setSize(W, H); R.render(sc, cam);
  window.pts = pts.map((p) => { const v = new THREE.Vector3(...p).project(cam); return [+((v.x + 1) / 2).toFixed(4), +((1 - v.y) / 2).toFixed(4)]; });
  return R.domElement.toDataURL("image/png");
};
window.ready = true;
