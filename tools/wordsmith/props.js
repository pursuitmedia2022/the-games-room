// The 3D pictures of Wordsmith's two films: the stage, the board as a dance floor and as a table, blank tiles (the film writes the letters), tumbling tiles and the letter bag.
// window.shoot(name) -> data link. props.cjs runs it and packs site/brand/wordsmith/film/. Needs `npm i three@0.170` beside it, see props.cjs.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { VIEWS } from "/site/js/lib/wsview.js";
import { VAL, N, BONUS, BONUS_CODE } from "/site/js/lib/wordsmith.js";
await document.fonts.load("800 40px 'Open Sans'");
const { sin, cos, PI, abs, min, max, floor } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (i) => { const s = sin(i * 127.1 + 3.7) * 43758.5453; return s - floor(s); };
const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); document.body.append(R.domElement);
R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const env = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture;
const tex = (w, h, d) => { const c = document.createElement("canvas"); c.width = w; c.height = h; d(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .3, clearcoat: .7, clearcoatRoughness: .15, envMapIntensity: .6, ...o });

/* ---- tiles ---- */
const COL = (l) => { const v = VAL[l]; return v < 2 ? [0xfff3df, "#3b2430"] : v < 4 ? [0x1c639e, "#fff"] : v < 6 ? [0x93a31c, "#fff"] : [0xd8162f, "#fff"]; };
const geo = new RoundedBoxGeometry(.95, .95, .42, 6, .13), face = new THREE.PlaneGeometry(.84, .84), mats = {}, inks = {};
const ink = (l, c) => inks[l + c] ||= new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: tex(256, 256, (q) => { q.fillStyle = c; q.textAlign = "center"; q.textBaseline = "middle"; q.font = "800 176px 'Open Sans'"; q.fillText(l, 118, 124); q.font = "800 62px 'Open Sans'"; if (VAL[l]) q.fillText(VAL[l], 220, 208); }) });
const GOLD = { c: 0xffc83a, ink: "#5a3200", o: { metalness: .55, roughness: .2, emissive: 0xf0a010, emissiveIntensity: .35 } };
/** A letter standing up, facing us, its middle at 0. */
function tile(l, s = 1, skin) { const g = new THREE.Group(), [c, i] = skin ? [skin.c, skin.ink] : COL(l); g.add(new THREE.Mesh(geo, mats[c + (skin ? "s" : "")] ||= phys(c, skin?.o || { emissive: c, emissiveIntensity: .12 }))); g.children[0].castShadow = g.children[0].receiveShadow = true; const f = new THREE.Mesh(face, ink(l, i)); f.position.z = .215; f.renderOrder = 2; g.add(f); g.scale.setScalar(s); return g; }
const put = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); return o; };

/* ---- wood, rack, board ---- */
const oak = tex(1024, 128, (c, w, h) => { const im = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = y / h * 7 + sin(x / 170) * 1.1 + sin(x / 61 + 2) * .3, k = a - floor(a), m = k * .7 + rnd(floor(x / 30) + y * 57) * .25, i = (y * w + x) * 4; im.data[i] = 218 - 50 * m; im.data[i + 1] = 162 - 54 * m; im.data[i + 2] = 92 - 44 * m; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); });
const wood = () => phys(0xffffff, { map: oak, roughness: .42, clearcoat: .5 }); const WOOD = wood();
const squares = tex(1920, 1920, (c) => { const p = 128, t = { s: "#ffd98a", h: "#ff9da6", c: "#86ecc0", d: "#a5cdff" }; c.fillStyle = "#7f9cc6"; c.fillRect(0, 0, 1920, 1920); c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 0; i < N * N; i++) { const x = i % N * p, y = floor(i / N) * p, b = BONUS[i]; c.fillStyle = "#1d3a5c"; c.fillRect(x + 3, y + 3, p - 6, p - 6); if (t[b]) { c.strokeStyle = c.fillStyle = t[b]; c.lineWidth = 7; c.globalAlpha = .2; c.fillRect(x + 12, y + 12, p - 24, p - 24); c.globalAlpha = 1; c.strokeRect(x + 12, y + 12, p - 24, p - 24); c.font = "800 50px 'Open Sans'"; c.fillText(BONUS_CODE[b], x + p / 2, y + p / 2 + 3); } } });
function board() { const g = new THREE.Group(); g.add(mesh(new RoundedBoxGeometry(16, .5, 16, 4, .1), phys(0x16294a), 0, -.3, 0)); const f = mesh(new THREE.PlaneGeometry(15, 15), new THREE.MeshStandardMaterial({ map: squares, roughness: .7, envMapIntensity: .5 }), 0, -.03, 0); f.rotation.x = -PI / 2; g.add(f);
  for (let q = 0; q < 4; q++) { const t = new THREE.Group(); t.rotation.y = q * PI / 2; t.add(mesh(new RoundedBoxGeometry(16.6, .7, .8, 5, .12), WOOD, 0, -.12, 7.9)); g.add(t); }
  return g; }

/* ---- the room ---- */
/** Blue velvet, hanging in folds, lit from below by the footlights. */
function curtain(z, w, h, y0 = 0) { const g = new THREE.PlaneGeometry(w, h, 700, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = x * 2.1 + sin(x * .7) * 1.4; p.setZ(i, sin(k) * .42 + sin(k * 2.3 + 1) * .1); } g.computeVertexNormals(); const m = mesh(g, new THREE.MeshPhysicalMaterial({ color: 0x1b4f97, roughness: .85, sheen: 1, sheenColor: 0x5ea0f0, sheenRoughness: .5, envMapIntensity: .3 }), 0, y0 + h / 2, z); m.castShadow = false; return m; }
const planks = tex(1024, 1024, (c) => { for (let r = 0; r < 8; r++) for (let q = -1; q < 2; q++) { const x = q * 1024 + (r * 397) % 1024; c.save(); c.beginPath(); c.rect(x, r * 128, 1024, 128); c.clip(); c.filter = `brightness(${.8 + rnd(r * 3 + q) * .3})`; c.drawImage(oak.image, x, r * 128, 1024, 128); c.restore(); c.fillStyle = "rgba(60,28,8,.55)"; c.fillRect(0, r * 128, 1024, 3); c.fillRect(x, r * 128, 3, 128); } });
const bulb = (s, x, y, z, k = 1) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.17 * k, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff0c0, toneMapped: false })); m.position.set(x, y, z); s.add(m); const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: 0xffc860, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); g.position.set(x, y, z + .1); g.scale.setScalar(1.3 * k); s.add(g); };
const soft = tex(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(.25, "rgba(255,255,255,.5)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const S = {
  stage(s) { s.add(curtain(-7, 44, 22)); planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(3, 1.6); const f = mesh(new THREE.BoxGeometry(44, .8, 12.4), phys(0xffffff, { map: planks, roughness: .38, clearcoat: .6 }), 0, -.4, -1.2); s.add(f);
    s.add(mesh(new RoundedBoxGeometry(44, .5, .5, 4, .12), phys(0xffffff, { map: oak }), 0, -.05, 5.1)); s.add(mesh(new THREE.BoxGeometry(44, 5, .4), phys(0x12305f, { roughness: .7, clearcoat: 0 }), 0, -2.8, 4.9)); for (let i = -14; i <= 14; i++) bulb(s, i * 1.15, -.62, 5.25);
    const L = new THREE.SpotLight(0xffe2b0, 900, 40, .62, .7, 1.6); L.position.set(0, 16, 9); L.target.position.set(0, 0, -3); s.add(L, L.target); return { view: "stage", back: "#0f2c58", sun: 1.4 }; },
  dance(s) { s.add(curtain(-12.5, 60, 24, -1)); const f = mesh(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ color: 0x16407a, roughness: .5, envMapIntensity: .35 }), 0, -.6, -4); f.rotation.x = -PI / 2; s.add(f, board()); return { view: "dance", back: "#0f2c58", sun: 1.7 }; },
  table(s) { const f = mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0x15406f, roughness: .9, envMapIntensity: .3 }), 0, -.6, 0); f.rotation.x = -PI / 2; s.add(f, board()); return { view: "table", back: "#0f2c58", sun: 2.2 }; },
  // a tile rack as long as the stage is wide, for the words to stand on
  rack(s) { const g = new THREE.Group(), m = phys(0xffffff, { map: oak, roughness: .4 }); g.add(mesh(new RoundedBoxGeometry(19, .34, 1.6, 5, .14), m, 0, -.17, 0), mesh(new RoundedBoxGeometry(19, .42, .26, 5, .12), m, 0, .06, .72)); s.add(g); return { eye: [0, 1.4, 30], at: [0, 0, 0], fov: 2.9, w: 1520, h: 118, sun: 2.4 }; },
  bag(s) { const cl = phys(0x8a1f3a, { roughness: .75, clearcoat: 0, side: THREE.DoubleSide }), g = new THREE.Group(), l = new THREE.LatheGeometry([[0, 0], [1.4, .05], [2.4, .5], [3, 1.4], [3.1, 2.6], [2.6, 4], [1.75, 5], [2.15, 5.7], [2.6, 6.2]].map(([x, y]) => new THREE.Vector2(x, y)), 160), p = l.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), r = 1 + (.03 + .05 * min(1, p.getY(i) / 5)) * sin(a * 11 + sin(a * 3)); p.setX(i, p.getX(i) * r); p.setZ(i, p.getZ(i) * r); } l.computeVertexNormals(); g.add(mesh(l, cl)); const rope = mesh(new THREE.TorusGeometry(1.83, .15, 14, 60), phys(0xe8b84a), 0, 5, 0); rope.rotation.x = PI / 2; g.add(rope); g.position.set(0, 3.1, 0); g.rotation.x = PI + .5; const o = new THREE.Group(); o.add(g); s.add(o); return { eye: [0, 1, 30], at: [0, .6, -1.6], fov: 15.5, w: 800, h: 800, sun: 2.4 }; },
};
// blank tiles, seen from just above: the film writes on them
const BLANK = { cream: 0xfff3df, blue: 0x1c639e, olive: 0x93a31c, red: 0xd8162f, gold: GOLD.c };
for (const [k, c] of Object.entries(BLANK)) S["tile-" + k] = (s) => { const m = mesh(geo, phys(c, k === "gold" ? { ...GOLD.o, clearcoat: 1 } : { emissive: c, emissiveIntensity: .12 })); m.rotation.x = .16; m.scale.setScalar(1); s.add(m); return { eye: [0, 0, 14], at: [0, 0, 0], fov: 4.4, w: 560, h: 560, sun: 2.2 }; };
// eight letters, twelve moments of a tumble each
const TUMBLE = "EAKMRXSD";
S.tumble = (s, i = 0) => { const o = tile(TUMBLE[floor(i / 12)]); o.quaternion.setFromAxisAngle(V(1, .45, .2).normalize(), i % 12 / 12 * 2 * PI); s.add(o); return { eye: [0, 0, 14], at: [0, 0, 0], fov: 6.6, w: 160, h: 160, sun: 2.2 }; };

const W = 1920, H = 1080;
window.shoot = (name, arg) => { const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = .55; const v = S[name](s, arg), q = v.view ? VIEWS[v.view] : v, w = v.w || W, h = v.h || H, cam = new THREE.PerspectiveCamera(q.fov, w / h, .1, 200); cam.position.set(...q.eye); cam.lookAt(...q.at); if (v.back) s.background = new THREE.Color(v.back);
  s.add(new THREE.HemisphereLight(0xdfeaff, 0x24406e, v.view === "stage" ? .7 : 1)); const L = new THREE.DirectionalLight(0xfff2dc, v.sun); L.position.set(-6, 14, 12); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); Object.assign(L.shadow.camera, { left: -16, right: 16, top: 14, bottom: -12, near: 1, far: 50 }); L.shadow.bias = -.0006; L.shadow.normalBias = .03; s.add(L);
  R.setSize(w, h); R.setClearColor(0, 0); R.render(s, cam); return R.domElement.toDataURL("image/png"); };
window.ready = true;
