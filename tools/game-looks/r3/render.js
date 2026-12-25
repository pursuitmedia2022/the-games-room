// Renders the props for The Ladder and Five Dice (dice, tray, staircase, deposit boxes) to see-through pictures.
// Same studio as ../r2/render.js, driven by the same kind of script: window.shoot(name) -> data URL, window.pts = spots in the picture.
import { THREE, R, V, env, metal, enamel, glass, lathe, liquid } from "../r2/render.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { N, VAL, BONUS, BONUS_CODE } from "/site/js/lib/wordsmith.js";
import { position } from "./words.js";
const GOLD = 0xf0b64a;
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

/* ---- dice ---- */
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
// face value -> outward axis; opposite faces add up to seven
const FACE = { 1: [0, 0, 1], 6: [0, 0, -1], 2: [1, 0, 0], 5: [-1, 0, 0], 3: [0, 1, 0], 4: [0, -1, 0] };
const TOP = { 3: [0, 0], 4: [Math.PI, 0], 1: [-Math.PI / 2, 0], 6: [Math.PI / 2, 0], 2: [0, Math.PI / 2], 5: [0, -Math.PI / 2] };
export function die(style, n, yaw = 0) {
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

/* ---- the mountain ---- */
const rnd = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const a = Math.floor(x), b = Math.floor(z), f = x - a, g = z - b, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (rnd(a, b) * (1 - u) + rnd(a + 1, b) * u) * (1 - v) + (rnd(a, b + 1) * (1 - u) + rnd(a + 1, b + 1) * u) * v; };
const ridged = (x, z) => { let s = 0, k = .5, f = .55; for (let i = 0; i < 6; i++) { s += k * (1 - Math.abs(2 * noise(x * f + i * 7.3, z * f + i * 3.1) - 1)); k *= .5; f *= 2.05; } return s; };
const PEAKS = [[2.7, -.3, 4.5, 4.4], [-1.1, -.9, 2.7, 3.6], [5.1, -1.1, 2.9, 2.6], [-4.0, -.5, 1.5, 2.8]];
const ground = (x, z) => { let m = 0; for (const [a, b, h, r] of PEAKS) { const d = Math.hypot(x - a, (z - b) * 1.15) / r; if (d < 1) m = Math.max(m, h * (1 - d) ** 1.18); } const edge = Math.min(1, Math.max(0, (1 - Math.hypot(x / 7.4, z / 3.9)) * 4)); return edge * (m * (.62 + .55 * ridged(x, z)) + .14 * ridged(x * 2, z * 2)); };

/* ---- the Wordsmith board ---- */
// other blues and greens for the 2-3 and 4-5 point tiles, with their letter colour (same list in scenes.js)
const SHADES = { m: [0x196c86, 0x7d9c6c, "#fff"], n: [0x23389c, 0x12947f, "#fff"], o: [0x0f9fb4, 0x93a31c, "#fff"], p: [0x8fc0e6, 0xa9cf8e, "#1d2b45"], q: [0x1c639e, 0x93a31c, "#fff"] };
// real wood for the board's frame: [pale grain, dark grain, pores]. The grain is a cut through a log (rings round a wandering core), so it arches like a plank.
const WOODS = { oak: [[214, 160, 92], [168, 108, 48], .16], walnut: [[126, 82, 54], [66, 38, 24], .2], cherry: [[176, 78, 44], [112, 36, 20], .12], ash: [[236, 216, 184], [196, 166, 124], .14] };
const plank = ([hi, lo, pores], seed) => { const t = canvasTex(2048, 160, (c, w, h) => { const im = c.createImageData(w, h), d = im.data;
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); }, sm = (v) => v * v * (3 - 2 * v);
  const noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = sm(x - X), v = sm(y - Y), a = hash(X, Y), b = hash(X + 1, Y), e = hash(X, Y + 1), f = hash(X + 1, Y + 1); return a + (b - a) * u + (e - a) * v + (a - b - e + f) * u * v; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const L = x / w * 16, a = (y / h - .5) * 1.5 + (noise(L * .35, 3) - .5) * 1.1 + (noise(L * 1.6, 9) - .5) * .12, r = Math.hypot(a, .16 + .5 * noise(L * .22, 20)) * 11 + noise(L * 1.2, y / h * 5) * .5, k = r - Math.floor(r);
    const ring = k < .8 ? k / .8 : (1 - k) / .2, streak = noise(L * 5, y * .9), pore = noise(L * 9 + 50, y * 1.7) > .8 ? pores : 0, m = Math.min(1, ring * .62 + streak * .3), i = (y * w + x) * 4, g = (.92 + noise(L * .5, 40) * .16) * (1 - pore);
    for (let q = 0; q < 3; q++) d[i + q] = (hi[q] + (lo[q] - hi[q]) * m) * g; d[i + 3] = 255; } c.putImageData(im, 0, 0); }); return t; };
// four planks, mitred at the corners and rounded over, with the grain running along each
function woodFrame(kind) {
  const g = new THREE.Group(), O = 8.3, W = .72, T = .62, B = .1;
  for (let k = 0; k < 4; k++) { const sh = new THREE.Shape([[-O + 2.3 * B, -O + B], [O - 2.3 * B, -O + B], [O - W - .3 * B, -O + W - B], [-O + W + .3 * B, -O + W - B]].map(([x, y]) => new THREE.Vector2(x, y)));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: T - 2 * B, bevelEnabled: true, bevelSize: B, bevelThickness: B, bevelSegments: 6 }), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + O) / (2 * O), (p.getY(i) + O + p.getZ(i) * .8) / (W + T));
    const m = plank(WOODS[kind], k * 7 + 3), bar = mesh(geo, new THREE.MeshPhysicalMaterial({ map: m, roughness: .42, clearcoat: .55, clearcoatRoughness: .22, envMapIntensity: .7, emissive: 0xffffff, emissiveMap: m, emissiveIntensity: .16 }), 0, 0, 0), turn = new THREE.Group();
    bar.rotation.x = -Math.PI / 2; bar.position.y = -.42; turn.rotation.y = k * Math.PI / 2; turn.add(bar); g.add(turn); }
  return g;
}
// one solid, rounded letter tile standing on y = 0
const TILE_H = .42;
function letterTile(l, c, ink) {
  const g = new THREE.Group(), v = VAL[l]; g.add(mesh(new RoundedBoxGeometry(.95, TILE_H, .95, 8, .13), new THREE.MeshPhysicalMaterial({ color: c, roughness: .28, clearcoat: .7, clearcoatRoughness: .12, envMapIntensity: .7, emissive: c, emissiveIntensity: v < 2 ? .12 : .22 }), 0, TILE_H / 2, 0));
  const let_ = canvasTex(256, 256, (q) => { q.clearRect(0, 0, 256, 256); q.fillStyle = ink; q.textAlign = "center"; q.textBaseline = "middle"; q.font = "800 176px 'Open Sans'"; q.fillText(l, 118, 124); q.font = "800 62px 'Open Sans'"; q.fillText(v, 220, 208); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(.84, .84), new THREE.MeshBasicMaterial({ map: let_, transparent: true, toneMapped: false })); p.rotation.x = -Math.PI / 2; p.position.y = TILE_H + .006; p.renderOrder = 3; g.add(p); return g;
}
const VIEW = { W: 1720, H: 1500, eye: [0, 42, 25], at: [0, 0, .2], fov: 20.2, sun: [-7, 13, 5] }; // the camera over the table; site/js/lib/wordstage.js uses the same numbers
function wordBoard(after, city, jewels, [blue, green, ink2] = [0x1f6bea, 0x0c9a5c, "#fff"]) {
  const s = new THREE.Group(), { board, hot } = after === "empty" ? { board: Array(N * N).fill(""), hot: () => false } : position(after), px = 128, at = (i) => [(i % N) - 7, Math.floor(i / N) - 7];
  const tint = city ? { s: "#7c5bd6", h: "#e2566a", c: "#2fae78", d: "#3f93e8" } : { s: "#e8c06a", h: "#c9474a", c: "#2f8f6a", d: "#3f74ba" };
  const top = canvasTex(N * px, N * px, (c) => { c.fillStyle = city ? "#27406e" : jewels ? "#7f9cc6" : "#c9a15a"; c.fillRect(0, 0, N * px, N * px); c.textAlign = "center"; c.textBaseline = "middle";
    for (let i = 0; i < N * N; i++) { const x = (i % N) * px, y = Math.floor(i / N) * px, b = BONUS[i], m = city ? 9 : 3; c.fillStyle = tint[b] || (b === "star" ? "#ffd86b" : city ? ((i * 7) % 5 ? "#8fb7a0" : "#7aa892") : "#1d3a5c"); c.beginPath(); c.roundRect(x + m, y + m, px - 2 * m, px - 2 * m, city ? 16 : 4); c.fill(); if (tint[b] && jewels) { c.fillStyle = 'rgba(16,34,66,.66)'; c.fill(); c.strokeStyle = tint[b]; c.lineWidth = 7; c.strokeRect(x + 12, y + 12, px - 24, px - 24); } if (tint[b]) { c.fillStyle = jewels ? { s: "#ffd98a", h: "#ff9da6", c: "#86ecc0", d: "#a5cdff" }[b] : b === "s" && !city ? "#3a1a14" : "#fff"; c.font = "800 50px 'Open Sans'"; c.fillText(BONUS_CODE[b], x + px / 2, y + px / 2 + 3); }
      if (b === "star" && after === "empty") { c.save(); c.translate(x + px / 2, y + px / 2); c.rotate(.2); c.strokeStyle = c.fillStyle = "#3a2405"; c.lineWidth = 6; c.beginPath(); c.roundRect(-34, -34, 68, 68, 15); c.stroke(); for (const q of [-17, 0, 17]) { c.beginPath(); c.arc(q, q, 7, 0, 7); c.fill(); } c.restore(); } } });
  const edge = city ? new THREE.MeshPhysicalMaterial({ color: 0x1b2f57, roughness: .5 }) : new THREE.MeshPhysicalMaterial(jewels === "silver" ? { color: 0xe9eff8, roughness: .3, clearcoat: .8, emissive: 0x9fb2cc, emissiveIntensity: .25 } : jewels === "gold" ? { color: 0xffcf4d, metalness: .45, roughness: .22, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.3, emissive: 0xf0a81c, emissiveIntensity: .42 } : jewels ? { color: 0x2f74e6, roughness: .25, clearcoat: 1, emissive: 0x1546a8, emissiveIntensity: .4 } : { color: 0x15294a, roughness: .5, clearcoat: .3 });
  if (WOODS[jewels]) s.add(woodFrame(jewels)); else s.add(mesh(new RoundedBoxGeometry(16.4, .7, 16.4, 6, .28), edge, 0, -.36, 0)); if (!city) for (const w of [15.75]) s.add(mesh(new RoundedBoxGeometry(w, .06, w, 2, .02), jewels ? new THREE.MeshStandardMaterial({ color: jewels !== "blue" ? 0x16294a : 0xf2f6ff, roughness: .5 }) : metal(GOLD), 0, .0, 0));
  const f = mesh(new THREE.PlaneGeometry(15.2, 15.2), new THREE.MeshStandardMaterial({ map: top, roughness: .85, envMapIntensity: .45 }), 0, .05, 0); f.rotation.x = -Math.PI / 2; s.add(f);
  board.forEach((l, i) => { if (!l) return; const [x0, z0] = at(i), x = x0 * 15.2 / 15, z = z0 * 15.2 / 15, on = hot(i), v = VAL[l], h = city ? .55 + v * .3 : .34, y = city || !on ? .05 : .3;
    const face = canvasTex(256, 256, (c) => { c.fillStyle = on ? "#ffd45e" : city ? "#f6f9ff" : "#fff6e2"; c.fillRect(0, 0, 256, 256); c.fillStyle = city ? "#14264a" : "#3a1a14"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = city ? "700 214px 'Barlow Condensed'" : "800 168px 'Open Sans'"; c.fillText(l, city ? 122 : 124, city ? 138 : 128); c.font = "800 50px 'Open Sans'"; c.fillText(v, 214, 212); });
    const roof = new THREE.MeshStandardMaterial({ map: face, roughness: .5, envMapIntensity: .55, emissive: 0xffffff, emissiveMap: face, emissiveIntensity: on ? .45 : .22 });
    if (city) { const rows = Math.max(1, Math.round(h / .3)), win = canvasTex(256, rows * 72, (c, w, hh) => { c.fillStyle = on ? "#b36f10" : "#3d5f98"; c.fillRect(0, 0, w, hh); for (let r = 0; r < rows; r++) for (let q = 0; q < 4; q++) { c.fillStyle = on || (i * 5 + r * 3 + q * 7) % 4 ? "#ffe49a" : "#2a4678"; c.fillRect(20 + q * 58, r * 72 + 18, 40, 38); } });
      const wall = new THREE.MeshStandardMaterial({ map: win, roughness: .5, emissive: 0xffffff, emissiveMap: win, emissiveIntensity: on ? .8 : .4 }); s.add(mesh(new THREE.BoxGeometry(.86, h, .86), [wall, wall, roof, wall, wall, wall], x, y + h / 2, z)); }
    else if (jewels) { // solid, softly rounded tiles; the more a letter is worth, the bolder its colour. A new word stands up on gold.
      const [c, ink] = v < 2 ? [0xfff3df, "#3b2430"] : v < 4 ? [blue, ink2] : v < 6 ? [green, ink2] : [0xd8162f, "#fff"], gy = on ? .3 : .05;
      if (on) s.add(mesh(new RoundedBoxGeometry(1.0, .26, 1.0, 5, .1), new THREE.MeshPhysicalMaterial({ color: 0xffd45e, emissive: 0xffb21e, emissiveIntensity: .95, roughness: .3 }), x, .18, z));
      const t = letterTile(l, c, ink); t.position.set(x, gy, z); s.add(t); }
    else { s.add(mesh(new RoundedBoxGeometry(.94, h, .94, 5, .09), new THREE.MeshPhysicalMaterial({ color: on ? 0xf0b83c : 0xf7ead0, roughness: .35, clearcoat: .5, envMapIntensity: .6, emissive: on ? 0x6a4300 : 0, emissiveIntensity: .5 }), x, y + h / 2, z)); const p = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), roof); p.rotation.x = -Math.PI / 2; p.position.set(x, y + h + .004, z); p.receiveShadow = true; s.add(p); } });
  return { s, ...VIEW, ...(city ? { eye: [0, 40, 30] } : {}), floor: .34, reach: 12 };
}

/* ---- the scenes ---- */
const scenes = {
  // table_<0|1>, mix_<0|1>_<silver|blue|gold> (tiles coloured by letter value, with that board edge) and city_<0|1>: the Wordsmith board for real, as ivory tiles on leather, or as a city with a tower per letter
  table([k]) { return wordBoard(k === "1", false); },
  // what the game itself uses: the empty oak board, one letter tile, the gold a new word stands on, and a tile's shadow
  wsboard() { return wordBoard("empty", false, "oak", SHADES.q); },
  wstile([l]) { const s = new THREE.Group(), v = VAL[l], g = letterTile(l, ...(v < 2 ? [0xfff3df, "#3b2430"] : v < 4 ? [SHADES.q[0], "#fff"] : v < 6 ? [SHADES.q[1], "#fff"] : [0xd8162f, "#fff"])); g.position.y = .05; s.add(g); return { s, ...VIEW, crop: 140, pts: [[0, .05, 0]], reach: 2 }; },
  wsgold() { const s = new THREE.Group(); s.add(mesh(new RoundedBoxGeometry(1.0, .26, 1.0, 5, .1), new THREE.MeshPhysicalMaterial({ color: 0xffd45e, emissive: 0xffb21e, emissiveIntensity: .95, roughness: .3 }), 0, .18, 0)); return { s, ...VIEW, crop: 140, pts: [[0, .05, 0]], reach: 2 }; },
  wsshade() { const s = new THREE.Group(), m = mesh(new RoundedBoxGeometry(.95, .47, .95, 5, .13), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0, .24, 0); s.add(m); return { s, ...VIEW, crop: 140, pts: [[0, .05, 0]], floor: .5, reach: 2 }; },
  mix([k, edge = "silver", pal]) { return wordBoard(k === "1", false, edge, SHADES[pal]); },
  city([k]) { return wordBoard(k === "1", true); },
  // champ_<poured>: ten coupes stacked four, three, two, one
  champ([k]) {
    const s = new THREE.Group(), pts = [], order = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [3, 0]], inn = [[0, 1.42], [.5, 1.48], [.88, 1.7], [1.05, 2.05]];
    order.forEach(([r, c], i) => { const g = new THREE.Group(), safe = i === 4; g.position.set((c - (3 - r) / 2) * 2.24, r * 2.1, 0);
      g.add(lathe([[0, 0], [.72, 0], [.74, .03], [.3, .08], [.07, .22], [.055, .8], [.07, 1.25], [.3, 1.36], [.62, 1.46], [.95, 1.68], [1.1, 2.08], [1.06, 2.09], [.88, 1.7], [.5, 1.48], [0, 1.42]], glass()));
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.085, safe ? .04 : .024, 14, 120), safe ? enamel(0x1fc47c) : metal(GOLD)); rim.rotation.x = Math.PI / 2; rim.position.y = 2.08; g.add(rim);
      if (i < +k) { g.add(liquid(inn, 1.95, "#ffd04a", "#c47a0c", .55)); for (let b = 0; b < 26; b++) { const a = b * 2.4, q = .93 * Math.sqrt((b + .5) / 26), m = new THREE.Mesh(new THREE.SphereGeometry(.022 + (b % 3) * .012, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfffbe6 })); m.position.set(Math.cos(a) * q, 1.965, Math.sin(a) * q); g.add(m); } }
      s.add(g); pts.push([g.position.x, g.position.y + .72, .4]); });
    return { s, W: 1060, H: 1040, eye: [0, 7.6, 34], at: [0, 4.15, 0], fov: 15.4, pts, floor: .3 };
  },
  // bottle_0: champagne bottle tipped to pour, mouth at the lower right (pts = the mouth)
  bottle() {
    const s = new THREE.Group(), b = new THREE.Group(), gold = metal(0xe9bd5a, { roughness: .32 });
    b.add(lathe([[0, 0], [.95, 0], [1.08, .1], [1.1, .3], [1.1, 3.1], [1.02, 3.75], [.72, 4.5], [.46, 5.2], [.38, 5.9], [.36, 7.0], [.36, 7.02], [0, 7.02]], new THREE.MeshPhysicalMaterial({ color: 0x14603a, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.1, emissive: 0x0b3a22, emissiveIntensity: .5 })));
    b.add(lathe([[.5, 5.12], [.42, 5.75], [.405, 6.5], [.405, 6.62], [.47, 6.66], [.47, 6.86], [.41, 6.9], [.4, 7.06], [.32, 7.08], [.3, 6.9]], gold)); b.add(lathe([[1.13, .78], [1.15, .8], [1.15, .9], [1.13, .92]], gold, 128, 0));
    const tx = canvasTex(1400, 560, (c) => { c.fillStyle = "#fff8e8"; c.fillRect(0, 0, 1400, 560); c.strokeStyle = "#c99a48"; c.lineWidth = 14; c.strokeRect(26, 26, 1348, 508); c.fillStyle = "#4d2352"; c.textAlign = "center"; c.font = "400 170px Anton"; c.fillText("THE GAMES ROOM", 700, 300); c.fillStyle = "#b5832c"; c.font = "800 78px 'Open Sans'"; c.fillText("GRAND RESERVE", 700, 430); });
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.75, 120, 1, true, -1.35, 2.7), new THREE.MeshStandardMaterial({ map: tx, roughness: .6, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .25 })); lab.position.y = 2.1; b.add(lab);
    const a = -2.06; b.rotation.z = a; s.add(b); const m = [-Math.sin(a) * 7.05, Math.cos(a) * 7.05]; b.position.set(-m[0] / 2, -m[1] / 2, 0);
    return { s, W: 1000, H: 760, eye: [0, 3, 34], at: [0, 0, 0], fov: 10.6, pts: [[m[0] / 2 - .1, m[1] / 2 - .32, 0]], floor: 0 };
  },
  // bell_<level>: the fairground tower, puck at that level (10 rings the bell)
  bell([k]) {
    const s = new THREE.Group(), n = +k, V10 = [10, 20, 30, 50, 100, 150, 250, 400, 600, "1,000"], bh = .86, y0 = 1.35, pts = [], red = enamel(0xc4142c), g = metal(GOLD);
    s.add(mesh(new RoundedBoxGeometry(5.2, .5, 3, 6, .16), red, 0, .25, .3)); s.add(mesh(new RoundedBoxGeometry(4.4, .42, 2.4, 6, .14), g, 0, .68, .2)); s.add(mesh(new RoundedBoxGeometry(3.5, 9.7, .7, 6, .2), red, 0, 5.6, 0)); s.add(mesh(new RoundedBoxGeometry(2.9, 8.98, .2, 4, .08), g, 0, y0 + 4.29, .32));
    for (let i = 0; i < 10; i++) { const y = y0 + bh * (i + .5), on = i < n, col = ["#2fa8e0", "#2fa8e0", "#23b8a4", "#23b8a4", "#18a765", "#f4c22e", "#f4a62a", "#f28127", "#ec5527", "#e02b3a"][i];
      const tx = canvasTex(640, 200, (c) => { c.fillStyle = col; c.fillRect(0, 0, 640, 200); if (!on) { c.fillStyle = "rgba(20,8,40,.5)"; c.fillRect(0, 0, 640, 200); } c.fillStyle = on ? "#fff" : "rgba(255,255,255,.72)"; c.font = "400 128px Anton"; c.textAlign = "left"; c.fillText(V10[i], 52, 148); });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.72, bh - .06), new THREE.MeshPhysicalMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: on ? .55 : .12, roughness: .4, clearcoat: .6, envMapIntensity: .4 })); m.position.set(0, y, .43); s.add(m); pts.push([1.75, y, .4]);
      for (const x of [-1.6, 1.6]) for (const d of [-.21, .21]) s.add(mesh(new THREE.SphereGeometry(.075, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xffefc0, emissive: 0xffc24a, emissiveIntensity: on ? 1.5 : .12, roughness: .2 }), x, y + d, .37)); }
    s.add(mesh(new RoundedBoxGeometry(.2, 8.7, .1, 4, .04), new THREE.MeshPhysicalMaterial({ color: 0x3a2320, roughness: .5 }), .82, y0 + 4.3, .47));
    const puck = mesh(new THREE.CylinderGeometry(.34, .34, .2, 60), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .2, clearcoat: 1, emissive: 0xffffff, emissiveIntensity: .35 }), .82, y0 + bh * (n - .5), .62); puck.rotation.x = Math.PI / 2; s.add(puck);
    const bell = lathe([[0, 1.18], [.16, 1.16], [.3, 1.06], [.62, .95], [.8, .62], [.9, .22], [1.12, 0], [1.08, -.05], [.8, .2], [.5, .8], [0, 1.0]], g); bell.position.y = 10.72; bell.castShadow = true; s.add(bell); s.add(mesh(new THREE.SphereGeometry(.19, 30, 20), g, 0, 12.0, 0)); s.add(mesh(new THREE.SphereGeometry(.24, 30, 20), g, 0, 10.66, .1));
    return { s, W: 700, H: 1360, eye: [3.2, 8.2, 34], at: [0, 6.02, 0], fov: 22.6, pts, floor: .3 };
  },
  // peak_<climbed>: a model mountain with the route up it
  peak([k]) {
    const s = new THREE.Group(), g = new THREE.PlaneGeometry(15, 8, 460, 250); g.rotateX(-Math.PI / 2); const p = g.attributes.position, c = [], col = (h) => new THREE.Color(h), snow = col(0xffffff), rock = col(0x7d6a8f), dark = col(0x4b3d63), grass = col(0x2f7d5a);
    for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i))); g.computeVertexNormals(); const nn = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i), up = nn.getY(i), j = noise(p.getX(i) * 3, p.getZ(i) * 3), q = dark.clone().lerp(rock, Math.min(1, up * 1.25)); q.lerp(grass, Math.min(1, Math.max(0, (1.0 - y + j * .7) * 1.3)) * Math.min(1, up * 1.2)); q.lerp(snow, Math.min(1, Math.max(0, (y - 2.0 + j * 1.0 + (up - .6) * 1.3) * 1.5))); c.push(q.r, q.g, q.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3));
    const ix = g.index.array, keep = [], inside = (v) => Math.hypot(p.getX(v) / 7.35, p.getZ(v) / 3.87) < 1; for (let i = 0; i < ix.length; i += 3) if (inside(ix[i]) && inside(ix[i + 1]) && inside(ix[i + 2])) keep.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(keep); // a round island, not a square sheet
    s.add(mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, envMapIntensity: .4 })));
    const way = [[-6.0, 1.5], [-4.7, 1.0], [-3.5, 1.25], [-2.3, .55], [-1.1, .75], [.2, .95], [1.2, .35], [2.0, .85], [2.35, .25], [2.7, -.28]], at3 = ([x, z], o = .06) => V(x, ground(x, z) + o, z), path = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) path.push(at3([0, 1].map((q) => way[i][q] + (way[i + 1][q] - way[i][q]) * j / 14))); path.push(at3(way[9]));
    path.forEach((v, i) => { if (i % 3 === 0) { const on = i / 14 <= +k - 1 + .01, m = mesh(new THREE.SphereGeometry(on ? .07 : .055, 14, 10), new THREE.MeshStandardMaterial({ color: on ? 0xffc52e : 0x6a4a9a, emissive: on ? 0xffa800 : 0x2a1450, emissiveIntensity: .7 })); m.position.copy(v); s.add(m); } });
    return { s, W: 1700, H: 900, eye: [0, 6.6, 21], at: [0, 1.75, 0], fov: 19.6, pts: way.map((w) => { const v = at3(w); return [v.x, v.y, v.z]; }), floor: .34, sun: [-7, 8, 6] };
  },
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
  await Promise.all(["400 40px Anton", "700 40px 'Barlow Condensed'", "800 40px 'Open Sans'"].map((f) => document.fonts.load(f).catch(() => {})));
  const [kind, ...a] = name.split("_"), { s, W, H, eye, at, fov, pts = [], floor, sun = [-5, 13, 7], reach = 9, crop } = scenes[kind](a), sc = new THREE.Scene(); sc.environment = env; sc.add(s);
  if (floor) { const f = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: floor })); f.rotation.x = -Math.PI / 2; f.receiveShadow = true; sc.add(f); }
  const d = new THREE.DirectionalLight(0xfff4e2, 2.2); d.position.set(...sun); d.castShadow = true; d.shadow.mapSize.set(4096, 4096); d.shadow.radius = 7; d.shadow.bias = -.0004; d.shadow.normalBias = .02; Object.assign(d.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach }); sc.add(d);
  const cam = new THREE.PerspectiveCamera(fov, W / H, .1, 100); cam.position.set(...eye); cam.lookAt(...at); cam.updateMatrixWorld();
  R.setPixelRatio(1); R.setSize(W, H);
  if (crop) { const v = new THREE.Vector3(...pts[0]).project(cam); cam.setViewOffset(W, H, (v.x + 1) / 2 * W - crop / 2, (1 - v.y) / 2 * H - crop / 2, crop, crop); R.setSize(576, 576); }
  R.render(sc, cam);
  window.pts = pts.map((p) => { const v = new THREE.Vector3(...p).project(cam); return [+((v.x + 1) / 2).toFixed(4), +((1 - v.y) / 2).toFixed(4)]; });
  return R.domElement.toDataURL("image/png");
};
// the oak grain on its own, for the flat board on phones
window.oak = () => { const c = document.createElement("canvas"); c.width = 1024; c.height = 40; c.getContext("2d").drawImage(plank(WOODS.oak, 3).image, 0, 40, 2048, 80, 0, 0, 1024, 40); return c.toDataURL(); };
window.ready = true;
