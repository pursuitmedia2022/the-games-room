// 3D props for the six new-trivia-game concepts. Same studio as ../game-looks/r2. window.shoot("bomb") -> data URL, window.pts = spots in the picture.
import { THREE, R, env, metal, enamel, glass, lathe } from "../game-looks/r2/render.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), GOLD = 0xf0b64a;
const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .3, clearcoat: .7, clearcoatRoughness: .1, ...o });
const seedRnd = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

// rope along a curve: three strands wound round each other, with fine fibres
function rope(curve, len, r, turns, c = 0xd9ab63) {
  const g = new THREE.Group(), n = Math.round(len * 60), fr = curve.computeFrenetFrames(n, false), up = V(0, 1, 0);
  const fib = tex(256, 64, (x, w, h) => { x.fillStyle = "#e3b873"; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.strokeStyle = ["#b98842", "#f6d79c", "#a87432", "#ecc787"][i % 4]; x.globalAlpha = .55; x.lineWidth = 1 + (i % 3) * .5; const y = (i * 37) % h, s = (i * 91) % w; x.beginPath(); x.moveTo(s, y); x.lineTo(s + 40, y + 9); x.stroke(); } }); fib.wrapS = fib.wrapT = THREE.RepeatWrapping; fib.repeat.set(len * 1.6, 1);
  for (let k = 0; k < 3; k++) { const p = []; for (let i = 0; i <= n; i++) { const t = i / n, q = curve.getPointAt(t), T = curve.getTangentAt(t), B = V(0, 0, 1), N = new THREE.Vector3().crossVectors(B, T).normalize(), a = t * turns * Math.PI * 2 + k * 2.0944; p.push(q.clone().addScaledVector(N, Math.cos(a) * r * .54).addScaledVector(B, Math.sin(a) * r * .54)); }
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), n, r * .56, 14), new THREE.MeshStandardMaterial({ map: fib, roughness: .8, envMapIntensity: .8, emissive: 0x6a4312, emissiveIntensity: .25 }))); }
  return g;
}
// a chip lying flat; top drawn like the app's chips
const chipTop = (c) => tex(256, 256, (x) => { x.fillStyle = c; x.fillRect(0, 0, 256, 256); x.translate(128, 128); x.strokeStyle = "#fff"; x.lineWidth = 24; x.setLineDash([35.8, 23.9]); x.beginPath(); x.arc(0, 0, 114, 0, 7); x.stroke(); x.setLineDash([6, 6]); x.lineWidth = 4; x.globalAlpha = .75; x.beginPath(); x.arc(0, 0, 84, 0, 7); x.stroke(); });
const chipSide = (c) => { const t = tex(1024, 32, (x) => { x.fillStyle = c; x.fillRect(0, 0, 1024, 32); x.fillStyle = "#fff"; for (let i = 0; i < 12; i++) x.fillRect(i * 1024 / 12, 0, 51, 32); }); return t; };
const chipMats = {}; const mats = (c) => chipMats[c] ||= (() => { const a = chipTop(c), b = chipSide(c), o = (m) => new THREE.MeshPhysicalMaterial({ map: m, roughness: .35, clearcoat: .5, envMapIntensity: .55, emissive: 0xffffff, emissiveMap: m, emissiveIntensity: .16 }); return [o(b), o(a), o(a)]; })();
const chip = (c, x, y, z, a = 0) => { const m = mesh(new THREE.CylinderGeometry(.5, .5, .135, 64), mats(c), x, y, z); m.rotation.y = a; return m; };

const scenes = {
  bombf() { return { ...scenes.bomb(), floor: 0 }; },
  bomb() {
    const s = new THREE.Group();
    s.add(mesh(new THREE.SphereGeometry(2, 128, 96), new THREE.MeshPhysicalMaterial({ color: 0x23253c, roughness: .24, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .95 }), 0, 2, 0));
    const top = new THREE.Group(); const g = metal(GOLD, { roughness: .24 });
    top.add(lathe([[.0, 1.85], [.62, 1.85], [.72, 1.93], [.72, 2.0], [.6, 2.06], [.6, 2.42], [.66, 2.46], [.66, 2.54], [.58, 2.58], [.24, 2.58], [.2, 2.5], [0, 2.5]], g, 96, 0)); top.position.y = 2; top.rotation.z = -.42; s.add(top);
    const c = new THREE.CatmullRomCurve3([V(1.0, 4.28), V(1.12, 4.66), V(1.38, 4.92), V(1.72, 5.02)]);
    s.add(rope(c, 1.15, .17, 2.4)); s.traverse((o) => (o.castShadow = true));
    return { s, W: 1100, H: 1200, eye: [0, 5.2, 24], at: [.35, 3.0, 0], fov: 16.6, floor: .4, pts: [[1.76, 5.04, 0]] };
  },
  // felt lines, answer boxes and every player's stack. table_<0 bets down | 1 paid out>
  table([k]) {
    const s = new THREE.Group(), win = k === "1", C = ["#1f6fe5", "#e0262f", "#8a3fd1", "#e98a15"], N = ["Sahara", "Antarctic", "Arabian", "Gobi"], AC = ["#1c1c22", "#e0262f", "#1f6fe5", "#18a04a"], W = 3.5, G = .3, Z = 4.2;
    const bets = [[7, 3, 0, 0], [0, 10, 0, 0], [5, 5, 0, 0], [6, 0, 0, 4]], pts = [], rnd = seedRnd(77);
    for (let b = 0; b < 4; b++) { const x = (b - 1.5) * (W + G), on = win && b === 1, off = win && b !== 1;
      const t = tex(700, 840, (c) => { c.globalAlpha = off ? .38 : 1; c.lineWidth = on ? 16 : 9; c.strokeStyle = on ? "#ffe08a" : "#f0cf8c"; c.fillStyle = on ? "rgba(255,214,110,.34)" : "rgba(0,30,18,.26)"; c.beginPath(); c.roundRect(12, 12, 676, 816, 46); c.fill(); c.stroke();
        c.fillStyle = AC[b]; c.beginPath(); c.arc(96, 750, 50, 0, 7); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 11; c.setLineDash([16.3, 9.9]); c.beginPath(); c.arc(96, 750, 45, 0, 7); c.stroke(); c.setLineDash([]); c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "700 46px 'Open Sans'"; c.fillText("ABCD"[b], 96, 753); c.textAlign = "left"; c.font = "800 78px 'Open Sans'"; c.fillText(N[b], 172, 754); });
      const p = new THREE.Mesh(new THREE.PlaneGeometry(W, Z), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); p.rotation.x = -Math.PI / 2; p.position.set(x, .01, 0); s.add(p);
      bets.forEach((q, i) => { const n = q[b]; if (!n || off) return; const cx = x + (i % 2 ? .8 : -.8), cz = i > 1 ? .5 : -.85; for (let j = 0; j < n; j++) s.add(chip(C[i], cx + (rnd() - .5) * .05, .08 + j * .14, cz + (rnd() - .5) * .05, rnd() * 6)); pts.push([cx, .16 + n * .14, cz, i, n]); });
      if (off) bets.forEach((q, i) => { for (let j = 0; j < Math.min(3, q[b]); j++) { const m = chip(C[i], x + (rnd() - .5) * 2.4, .08 + rnd() * .1, -1.6 - rnd() * 1.0, rnd() * 6); s.add(m); } }); }
    return { s, W: 2300, H: 960, eye: [0, 16, 9.2], at: [0, .1, -.1], fov: 20.4, pts, floor: .42, sun: [-5, 12, 4] };
  },
  // safe_<0 one dial to go | 1 open>
  safe([k]) {
    const s = new THREE.Group(), open = k === "1", g = metal(GOLD, { roughness: .22 }), steel = phys(0x4d6f7c, { metalness: .35, roughness: .32, clearcoat: .8 }), dark = phys(0x22343c, { metalness: .3, roughness: .4 });
    const W = 6.2, H = 5.8, o = new THREE.Shape(); o.moveTo(-W / 2, 0); o.lineTo(W / 2, 0); o.lineTo(W / 2, H); o.lineTo(-W / 2, H); const h = new THREE.Path(), a = W / 2 - .42, b = .42; h.moveTo(-a, b); h.lineTo(-a, H - b); h.lineTo(a, H - b); h.lineTo(a, b); o.holes.push(h);
    s.add(mesh(new THREE.ExtrudeGeometry(o, { depth: 2.6, bevelSize: .12, bevelThickness: .12, bevelSegments: 6 }), dark, 0, 0, -2.6)); for (const x of [-2.3, 2.3]) s.add(mesh(new THREE.CylinderGeometry(.34, .42, .4, 48), g, x, -.3, -.5));
    const door = new THREE.Group(), D = a * 2 - .06, E = H - 2 * b - .06;
    door.add(mesh(new RoundedBoxGeometry(D, E, .42, 6, .1), steel, D / 2, 0, 0)); 
    { const r = new THREE.Shape(), q = (p, w, hh, d) => { p.moveTo(-w + d, -hh); p.lineTo(w - d, -hh); p.quadraticCurveTo(w, -hh, w, -hh + d); p.lineTo(w, hh - d); p.quadraticCurveTo(w, hh, w - d, hh); p.lineTo(-w + d, hh); p.quadraticCurveTo(-w, hh, -w, hh - d); p.lineTo(-w, -hh + d); p.quadraticCurveTo(-w, -hh, -w + d, -hh); }; q(r, D / 2 - .22, E / 2 - .22, .3); const i = new THREE.Path(); q(i, D / 2 - .29, E / 2 - .29, .26); r.holes.push(i); door.add(mesh(new THREE.ExtrudeGeometry(r, { depth: .03, bevelSize: .012, bevelThickness: .012 }), g, D / 2, 0, .2)); }
    const digits = open ? "7485" : "748?", pts = [];
    for (let i = 0; i < 4; i++) { const x = D / 2 + (i - 1.5) * 1.16, y = 1.12, ok = digits[i] !== "?";
      const e = mesh(new THREE.CylinderGeometry(.52, .56, .16, 72), g, x, y, .28); e.rotation.x = Math.PI / 2; door.add(e);
      const f = tex(300, 300, (c) => { const gr = c.createRadialGradient(150, 130, 10, 150, 150, 150); gr.addColorStop(0, ok ? "#1c9a63" : "#fff6e0"); gr.addColorStop(1, ok ? "#0b5a38" : "#e6cf9f"); c.fillStyle = gr; c.fillRect(0, 0, 300, 300); c.fillStyle = ok ? "#fff" : "#7a2a12"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = "400 196px Anton"; c.fillText(digits[i], 150, 158); });
      const p = new THREE.Mesh(new THREE.CircleGeometry(.44, 72), new THREE.MeshBasicMaterial({ map: f, toneMapped: false })); p.position.set(x, y, .366); door.add(p); }
    const wh = new THREE.Group(); wh.add(mesh(new THREE.TorusGeometry(.98, .1, 24, 96), g)); for (let i = 0; i < 5; i++) { const q = i * Math.PI * .4 + (open ? .9 : .3), m = mesh(new THREE.CylinderGeometry(.065, .085, 1.2, 24), g, Math.cos(q) * .6, Math.sin(q) * .6, 0); m.rotation.z = q - Math.PI / 2; wh.add(m); wh.add(mesh(new THREE.SphereGeometry(.17, 32, 24), g, Math.cos(q) * 1.22, Math.sin(q) * 1.22, 0)); } wh.add(mesh(new THREE.SphereGeometry(.32, 48, 32), g)); { const m = mesh(new THREE.CylinderGeometry(.2, .3, .4, 48), g, 0, 0, -.18); m.rotation.x = Math.PI / 2; wh.add(m); }
    wh.position.set(D / 2, -.88, .56); door.add(wh); for (const y of [-1.7, 1.7]) s.add(mesh(new THREE.CylinderGeometry(.13, .13, .8, 32), g, -a - .02, H / 2 + y, .2));
    door.position.set(-a + .03, H / 2, -.02); if (open) door.rotation.y = -1.92; s.add(door);
    const lit = (c, e, k2) => new THREE.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: k2, roughness: .8 });
    s.add(mesh(new THREE.BoxGeometry(a * 2, H - 2 * b, .05), lit(0x9a6420, 0xe09a2c, .6), 0, H / 2, -2.5)); s.add(mesh(new THREE.BoxGeometry(a * 2, .1, 2.4), g, 0, 3.15, -1.45));
    if (open) { const bar = () => { const q = new THREE.CylinderGeometry(.42, .58, .42, 4, 1); q.rotateY(Math.PI / 4); q.scale(1.55, 1, .85); return q; }, gm = metal(0xffc248, { roughness: .2, emissive: 0x9a5c00, emissiveIntensity: .45 }); let q = 0;
      for (const [n, y] of [[4, 0], [3, 1], [2, 2]]) for (let i = 0; i < n; i++) s.add(mesh(bar(), gm, (i - (n - 1) / 2) * 1.24, .66 + y * .43, -.95 - (q++ % 2) * .05));
      const C = ["#1f6fe5", "#e0262f", "#8a3fd1", "#e98a15", "#18a04a"]; [6, 9, 5, 8].forEach((n, i) => { for (let j = 0; j < n; j++) { const c = chip(C[i], (i - 1.5) * 1.15, 3.28 + j * .137, -1.0, j * 2.1); s.add(c); } }); }
    return { s, W: 1300, H: 1060, eye: [open ? 1.5 : 3.6, 5.2, 27], at: [open ? -1.2 : 0, 2.6, 0], fov: open ? 16 : 14.8, pts, floor: .42, reach: 7, inside: false };
  },
  // the thing in the ice: a little gold Eiffel Tower. tower_<0|1>; ice = the block on its own; melt = puddle and chunks
  tower() {
    const s = new THREE.Group(), g = metal(0xf4bd52, { roughness: .28, metalness: .85, emissive: 0x6a4000, emissiveIntensity: .3 }), Y0 = 0;
    const w = (y) => .1 + 1.45 * Math.pow(1 - y / 6.4, 2.1), beam = (a, b, r) => { const d = b.clone().sub(a), m = mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), g); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); s.add(m); };
    const lv = [0, .55, 1.05, 1.5, 1.95, 2.35, 2.75, 3.15, 3.55, 3.95, 4.35, 4.75, 5.15, 5.55], leg = (y) => y < 2.4 ? .52 * (1 - y / 3.4) : w(y);
    for (let i = 0; i < lv.length - 1; i++) { const [a, b] = [lv[i], lv[i + 1]]; for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const P = (y, inX, inZ) => V(sx * (w(y) - (inX ? leg(y) : 0)), y, sz * (w(y) - (inZ ? leg(y) : 0))); beam(P(a), P(b), .05 - i * .0018);
        if (b <= 2.4) { beam(P(a, 1), P(b, 1), .04); beam(P(a, 0, 1), P(b, 0, 1), .04); beam(P(a, 1, 1), P(b, 1, 1), .035); for (const [p, q] of [[[0, 0], [1, 0]], [[0, 0], [0, 1]]]) { beam(P(a, ...p), P(b, ...q), .022); beam(P(a, ...q), P(b, ...p), .022); beam(P(b, ...p), P(b, ...q), .025); } } }
      if (b > 2.4) for (const r of [0, 1, 2, 3]) { const f = (y, k) => { const W = w(y), c = [[-W, W], [W, W], [W, -W], [-W, -W]][(r + k) % 4]; return V(c[0], y, c[1]); }; beam(f(a, 0), f(b, 1), .02); beam(f(a, 1), f(b, 0), .02); beam(f(b, 0), f(b, 1), .022); } }
    for (const [y, p] of [[1.5, .16], [2.75, .1]]) { const q = w(y) * 2 + p * 2; s.add(mesh(new RoundedBoxGeometry(q, .16, q, 3, .03), g, 0, y, 0)); s.add(mesh(new RoundedBoxGeometry(q + .1, .04, q + .1, 2, .02), g, 0, y + .12, 0)); }
    for (const r of [0, 1, 2, 3]) { const t = new THREE.Mesh(new THREE.TorusGeometry(.98, .05, 12, 60, Math.PI), g), o = new THREE.Group(); t.position.set(0, .28, w(.7)); o.rotation.y = r * Math.PI / 2; o.add(t); s.add(o); }
    s.add(mesh(new RoundedBoxGeometry(.42, .3, .42, 3, .05), g, 0, 5.68, 0)); s.add(mesh(new THREE.CylinderGeometry(.015, .05, .8, 12), g, 0, 6.2, 0)); s.rotation.y = .5; const o = new THREE.Group(); o.add(s); o.position.y = .25;
    return { s: o, ...ICE, floor: .0001 };
  },
  ice() { const s = new THREE.Group(); s.add(iceBlock(5.1, 7.3, 4.4, 1)); return { s, ...ICE, floor: 0 }; },
  melt() { const s = new THREE.Group(), rnd = seedRnd(991), p = new THREE.Shape(); for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, r = 1 + .1 * Math.sin(a * 3 + 1) + .07 * Math.sin(a * 5) + .04 * Math.sin(a * 9 + 2); p[i ? "lineTo" : "moveTo"](Math.cos(a) * 3.35 * r, Math.sin(a) * 2.3 * r); }
    const w = mesh(new THREE.ExtrudeGeometry(p, { depth: .02, bevelSize: .09, bevelThickness: .06, bevelSegments: 8 }), glass({ tint: "vec3(.72,.93,1.)", body: .34 })); w.rotation.x = -Math.PI / 2; s.add(w);
    for (const [x, z, k] of [[-2.6, .6, 1], [2.6, .3, 1.15], [-1.9, 1.75, .6], [2.0, 1.7, .72], [3.0, 1.2, .45], [-3.1, -.5, .5], [.3, 2.15, .4]]) { const b = iceBlock(1.1 * k, .85 * k, 1.0 * k, .3); b.position.set(x, .02, z); b.rotation.set(rnd() * .3, rnd() * 3, rnd() * .3); s.add(b); }
    return { s, ...ICE, floor: .25 }; },
  // tug: the rope with a gold ring and red flag at its middle
  tug() { const s = new THREE.Group(), c = new THREE.CatmullRomCurve3([V(-13, .05), V(-6, -.05), V(0, 0), V(6, -.05), V(13, .05)]); s.add(rope(c, 26, .24, 30));
    const g = metal(GOLD); for (const x of [-.34, .34]) { const r = mesh(new THREE.TorusGeometry(.3, .085, 24, 72), g, x, 0, 0); r.rotation.y = Math.PI / 2; s.add(r); }
    const n = 60, geo = new THREE.PlaneGeometry(.95, 1.25, 30, n), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = (.625 - y) / 1.25; p.setZ(i, Math.sin(x * 6 + t * 3) * .13 * (.3 + t) + .32); if (t > .985) p.setY(i, y + (.24 - Math.abs(x) * .6) * 1.2); p.setX(i, x * (1 - .25 * Math.sin(Math.min(1, t * 6) * 0) ) * (.62 + .38 * Math.min(1, t * 3))); } geo.computeVertexNormals();
    s.add(mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xffd24a, roughness: .45, sheen: 1, sheenColor: 0xffffff, side: THREE.DoubleSide, emissive: 0xc98a00, emissiveIntensity: .3 }), 0, -.74, .1));
    return { s, W: 2600, H: 420, eye: [0, 1.6, 40], at: [0, -.55, 0], fov: 5.95, floor: 0 }; },
  cage() { const s = new THREE.Group(), g = metal(GOLD, { roughness: .2 }), r = 2.5, cy = 3.7, rnd = seedRnd(4242), C = ["#e0262f", "#1f6fe5", "#18a04a", "#8a3fd1", "#e98a15", "#12a5b8"];
    const cg = new THREE.Group(); for (let i = 0; i < 12; i++) { const m = mesh(new THREE.TorusGeometry(r, .032, 10, 120), g); m.rotation.y = i * Math.PI / 12; const o = new THREE.Group(); o.add(m); cg.add(o); } for (const y of [-1.9, -1.15, 0, 1.15, 1.9]) { const m = mesh(new THREE.TorusGeometry(Math.sqrt(r * r - y * y), .032, 10, 120), g, 0, y, 0); m.rotation.x = Math.PI / 2; cg.add(m); } cg.rotation.z = Math.PI / 2; cg.position.y = cy; s.add(cg);
    const ball = (x, y, z, c, n, R0 = .47, face) => { const t = tex(512, 256, (q) => { q.fillStyle = c; q.fillRect(0, 0, 512, 256); for (const X of [128, 384]) { q.fillStyle = "#fff"; q.beginPath(); q.ellipse(X, 128, 56, 56, 0, 0, 7); q.fill(); q.fillStyle = "#1c1c22"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = "800 62px 'Open Sans'"; q.fillText(n, X, 131); } }), m = mesh(new THREE.SphereGeometry(R0, 48, 32), new THREE.MeshPhysicalMaterial({ map: t, roughness: .18, clearcoat: 1, envMapIntensity: .7, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .14 }), x, y, z); if (face) m.rotation.set(.16, face, 0); else m.rotation.set((rnd() - .5) * 1.3, rnd() * .9 - .45 - Math.PI / 2 * 0 + (rnd() > .5 ? 0 : Math.PI), (rnd() - .5) * 1.2); return m; };
    const B = []; for (let t = 0; t < 9000 && B.length < 24; t++) { const x = (rnd() - .5) * 4.4, z = (rnd() - .5) * 4.4; let y = -2.1; for (; y < .9; y += .06) { if (Math.hypot(x, y, z) > r - .57) continue; if (B.every((b) => Math.hypot(b[0] - x, b[1] - y, b[2] - z) > 1.05)) break; } if (y < .85) B.push([x, y, z]); }
    B.forEach(([x, y, z], i) => { const n = (i * 7) % 24 + 1, m = ball(x, y + cy, z, ["#e0262f", "#1f6fe5", "#18a04a", "#e98a15"][((n - 1) / 6) | 0], n, .53); m.userData.n = n; s.add(m); });
    for (const x of [-1, 1]) { const m = mesh(new THREE.CylinderGeometry(.1, .1, .8, 24), g, x * 2.75, cy, 0); m.rotation.z = Math.PI / 2; s.add(m); const p = mesh(new THREE.CylinderGeometry(.11, .15, cy, 32), g, x * 3.0, cy / 2, 0); s.add(p); s.add(mesh(new THREE.SphereGeometry(.24, 32, 24), g, x * 3.0, cy, 0)); }
    s.add(mesh(new THREE.CylinderGeometry(.07, .07, 1.0, 20), g, 3.42, cy - .42, 0)); { const m = mesh(new THREE.CylinderGeometry(.14, .14, .7, 32), enamel(0xb80f2e), 3.75, cy - .9, 0); m.rotation.z = Math.PI / 2; s.add(m); }
    s.add(mesh(new RoundedBoxGeometry(7.2, .5, 3.6, 6, .14), phys(0x7c0f33, { roughness: .25 }), 0, .02, .3)); s.add(mesh(new RoundedBoxGeometry(7.34, .1, 3.74, 4, .04), g, 0, -.18, .3));
    s.add(ball(0, .86, 1.6, "#e98a15", 17, .6, .001)); { const m = mesh(new THREE.TorusGeometry(.44, .07, 16, 64), g, 0, .33, 1.6); m.rotation.x = Math.PI / 2; s.add(m); }
    return { s, W: 1100, H: 1060, eye: [0, 6.2, 26], at: [.2, 2.85, 0], fov: 17.6, floor: .4, reach: 7 }; },
};
const ICE = { W: 1000, H: 1180, eye: [0, 8.2, 27], at: [0, 3.45, 0], fov: 18.6, reach: 6 };
function iceBlock(w, h, d, wob) { const geo = new RoundedBoxGeometry(w, h, d, 14, Math.min(w, h, d) * .16), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + wob * .022 * (Math.sin(y * 2.3 + x) + Math.sin(z * 3.1 + y * 1.3) + Math.sin(x * 2.7 - y * .8)); p.setXYZ(i, x * k, y, z * k); } geo.computeVertexNormals();
  const bump = tex(512, 512, (c) => { c.fillStyle = "#808080"; c.fillRect(0, 0, 512, 512); const r = seedRnd(55); for (let i = 0; i < 240; i++) { const x = r() * 512, y = r() * 512, q = 14 + r() * 60, g = c.createRadialGradient(x, y, 0, x, y, q), v = r() > .5 ? 255 : 0; g.addColorStop(0, `rgba(${v},${v},${v},.22)`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = g; c.fillRect(0, 0, 512, 512); } }); bump.colorSpace = THREE.NoColorSpace; bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  const g = new THREE.Group(), m = glass({ tint: "vec3(.72,.92,1.)", body: .26, bumpMap: bump, bumpScale: 9, side: THREE.FrontSide, roughness: .12 }), b = mesh(geo, m, 0, h / 2, 0); b.receiveShadow = false; g.add(b); const back = mesh(geo, glass({ tint: "vec3(.62,.88,1.)", body: .1, bumpMap: bump, bumpScale: 9, side: THREE.BackSide }), 0, h / 2, 0); back.renderOrder = -1; g.add(back); return g; }

// a real volumetric fireball, ray-marched on a flat plane
window.boom = (t = 1, W = 1300, H = 1100) => { const E = 1 - Math.pow(1 - Math.min(1, t * 1.25), 3),  sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), m = new THREE.ShaderMaterial({ transparent: true, blending: THREE.NoBlending, uniforms: { a: { value: W / H }, G: { value: t === 1 ? .98 : .4 + .66 * E }, C: { value: t === 1 ? 0 : Math.max(-.35, .5 - t * .75) }, F: { value: t === 1 ? 1 : 1 - Math.max(0, t - .45) / .55 }, S: { value: t === 1 ? 0 : t * .55 } }, vertexShader: "varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: `varying vec2 u;uniform float a,G,C,F,S;
  float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  const mat3 M=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);float fbm(vec3 p){p=M*p+3.3;float s=0.,k=.5;for(int i=0;i<6;i++){s+=k*abs(n(p)*2.-1.);p=M*p*2.03+7.1;k*=.52;}return s;}
  void main(){vec3 ro=vec3(u.x*a*1.62,u.y*1.62,3.),rd=vec3(0,0,-1);vec3 c=vec3(0);float T=1.;
  for(int i=0;i<110;i++){vec3 p=ro+rd*(1.4+float(i)*.03);vec3 q=p*vec3(.92,1.,.92);float r=length(q);float f=fbm(q*1.25+q/r*(.5-S)-vec3(0.,S,0.));float d=G-r+(f-.42)*1.35;if(d>0.){float dn=min(1.,d*3.4)*.30;float heat=clamp(d*1.15+(G-.03-r)*.35+.05+C,0.,1.);
   vec3 k=mix(vec3(.10,.035,.03),vec3(.85,.13,.02),smoothstep(.05,.28,heat));k=mix(k,vec3(1.,.5,.06),smoothstep(.24,.5,heat));k=mix(k,vec3(1.,.88,.42),smoothstep(.45,.78,heat));k=mix(k,vec3(1.,.99,.88),smoothstep(.75,1.,heat));
   c+=T*dn*k*1.12;T*=1.-dn;if(T<.01)break;}}
  float al=1.-T;gl_FragColor=vec4(al>0.?c/al:c,al*F);}` });
  sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m)); R.setPixelRatio(1); R.setSize(W, H); R.toneMapping = THREE.NoToneMapping; const o = R.outputColorSpace; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.render(sc, cam); const u = R.domElement.toDataURL(); R.outputColorSpace = o; R.toneMapping = THREE.NeutralToneMapping; return u; };

window.shoot = async (name) => { if (name === "boom") return window.boom();
  await Promise.all(["400 40px Anton", "800 40px 'Open Sans'", "700 40px 'Open Sans'"].map((f) => document.fonts.load(f)));
  const [kind, ...a] = name.split("_"), { s, W, H, eye, at, fov, pts = [], floor, sun = [-5, 13, 7], reach = 9, inside } = scenes[kind](a), sc = new THREE.Scene(); sc.environment = env; sc.add(s);
  if (floor) { const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: floor })); f.rotation.x = -Math.PI / 2; f.position.y = kind === "safe" ? -.5 : kind === "cage" ? -.24 : 0; f.receiveShadow = true; sc.add(f); }
  const d = new THREE.DirectionalLight(0xfff4e2, 2.2); d.position.set(...sun); d.castShadow = true; d.shadow.mapSize.set(4096, 4096); d.shadow.radius = 7; d.shadow.bias = -.0004; d.shadow.normalBias = .02; Object.assign(d.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach }); sc.add(d);
  if (inside) { const l = new THREE.PointLight(0xffd27a, 60, 9); l.position.set(0, 4.4, .4); sc.add(l); }
  const cam = new THREE.PerspectiveCamera(fov, W / H, .1, 100); cam.position.set(...eye); cam.lookAt(...at); cam.updateMatrixWorld(); R.setPixelRatio(1); R.setSize(W, H); R.render(sc, cam);
  window.pts = pts.map((p) => { const v = V(...p.slice(0, 3)).project(cam); return [+((v.x + 1) / 2).toFixed(4), +((1 - v.y) / 2).toFixed(4), ...p.slice(3)]; }); return R.domElement.toDataURL("image/png"); };
// the bingo cage turning: a small ball simulation, drawn at chosen steps. window.cageAt(i) -> data URL for frame i (24 a second, SPIN frames a turn)
window.cageSetup = () => { const SPIN = 38, { s, W, H, eye, at, fov } = scenes.cage(), sc = new THREE.Scene(); sc.environment = env; sc.add(s);
  const isBall = (m) => m.geometry?.type === "SphereGeometry" && m.material.map, balls = s.children.filter(isBall), out = balls.pop(); s.remove(out); const cage = s.children[0], cy = 3.7, lim = 2.5 - .56, b = balls.map((m) => ({ m, p: m.position.clone().sub(V(0, cy, 0)), v: V(0, 0), w: V(0, 0) })); let ang = 0, done = -1;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: .4 })); f.rotation.x = -Math.PI / 2; f.position.y = -.24; f.receiveShadow = true; sc.add(f);
  const d = new THREE.DirectionalLight(0xfff4e2, 2.2); d.position.set(-5, 13, 7); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); d.shadow.radius = 5; d.shadow.bias = -.0004; d.shadow.normalBias = .02; Object.assign(d.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); sc.add(d);
  const cam = new THREE.PerspectiveCamera(fov, W / H, .1, 100); cam.position.set(...eye); cam.lookAt(...at); const N = 6, dt = 1 / 24 / N, tmp = V(0, 0), crank = s.children.filter((m) => m.position.x > 3.3 && m.position.y > 2); crank.forEach((m) => { const g = new THREE.Group(); g.position.set(0, cy, 0); m.position.y -= cy; s.add(g); g.add(m); m.userData.g = g; });
  // balls leave the cage as they are called (17 goes back in), and few are left for the last turn
  const drop = (n) => { const j = b.findIndex((o) => o.m.userData.n === n); b[j].m.visible = false; return b.splice(j, 1)[0]; }; let back;
  const change = (i) => { if (i === 32) drop(18); if (i === 70) back = drop(17); if (i === 76) { back.m.visible = true; back.p.set(0, 1.7, 0); back.v.set(0, 0, 0); b.push(back); } if (i === 108) drop(7); if (i === SPIN * 3) { [1, 2, 3, 5, 6, 8, 9, 10, 12, 13, 14, 19, 20, 23].forEach(drop); for (let q = 0; q < 60; q++) move(0); } if (i === 146) drop(24); };
  const step = (i) => { const k = (i % SPIN) / 24, om = 7.5 * Math.min(1, k / .2) * Math.max(0, Math.min(1, (1.15 - k) / .35)); change(i); move(om); };
  const move = (om) => {
    for (let n = 0; n < N; n++) { ang += om * dt; const pre = b.map((o) => o.p.clone()); for (const o of b) { o.v.y -= 16 * dt; o.v.multiplyScalar(1 - .5 * dt); o.p.addScaledVector(o.v, dt); }
      for (let q = 0; q < 5; q++) { for (let x = 0; x < b.length; x++) for (let y = x + 1; y < b.length; y++) { tmp.copy(b[x].p).sub(b[y].p); const L = tmp.length(); if (L < 1.07 && L > 0) { tmp.multiplyScalar((1.07 - L) / L / 2); b[x].p.add(tmp); b[y].p.sub(tmp); } } for (const o of b) { const L = o.p.length(); if (L > lim) o.p.multiplyScalar(lim / L); } }
      b.forEach((o, j) => { o.v.copy(o.p).sub(pre[j]).multiplyScalar(1 / dt); const L = o.v.length(); if (L > 9) o.v.multiplyScalar(9 / L); if (o.p.length() > lim - .04) { const wall = V(0, -om * o.p.z, om * o.p.y); o.v.lerp(wall, Math.min(1, dt * (om > .3 ? 9 : 5))); } if (om < .05) o.v.multiplyScalar(1 - 3 * dt); o.w.lerp(V(om * .6 + o.v.z * .8, 0, -o.v.x), .1); const a = o.w.length() * dt; if (a > 1e-4) o.m.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(o.w.clone().normalize(), a)); }); }
    b.forEach((o) => o.m.position.copy(o.p).add(V(0, cy, 0))); cage.rotation.set(ang, 0, Math.PI / 2, "XYZ"); crank.forEach((m) => (m.userData.g.rotation.x = ang)); };
  window.cageAt = (i, w = 860) => { while (done < i) step(++done); R.setPixelRatio(1); R.setSize(w, Math.round(w * H / W)); R.render(sc, cam); return R.domElement.toDataURL("image/png"); };
  window.ballPts = (() => { cam.updateMatrixWorld(); return [[0, cy - 2.5, .6], [0, .86, 1.6]].map((p) => { const v = V(...p).project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; }); })(); };
// one numbered ball, turned by a (radians)
window.ballPic = (n, c) => { const s = new THREE.Scene(), t = tex(1024, 512, (q) => { q.fillStyle = c; q.fillRect(0, 0, 1024, 512); for (const X of [256, 768]) { q.fillStyle = "#fff"; q.beginPath(); q.arc(X, 256, 112, 0, 7); q.fill(); q.fillStyle = "#1c1c22"; q.textAlign = "center"; q.textBaseline = "middle"; q.font = "800 124px 'Open Sans'"; q.fillText(n, X, 262); } }); s.environment = env; const m = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), new THREE.MeshPhysicalMaterial({ map: t, roughness: .18, clearcoat: 1, envMapIntensity: .7, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .14 })); s.add(m); const d = new THREE.DirectionalLight(0xfff4e2, 2.2); d.position.set(-5, 13, 7); s.add(d); const cam = new THREE.PerspectiveCamera(12, 1, .1, 50); cam.position.set(0, 1.4, 9.8); cam.lookAt(0, 0, 0); R.setSize(300, 300); R.render(s, cam); return R.domElement.toDataURL("image/png"); };
window.ready = true;
