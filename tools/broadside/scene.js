// Just the 3D picture: scene.html?look=sunset|lagoon|storm|table&r=0 (the chart) | 1 (the big moment) | phone=1
import { sea, R, ship, V, drawChart, clearFoam, wake, float, island, waveAt, puffs, cell, rng, THREE, ringFoam, blast, plume, gun, chips, ball } from "./sea.js";
import { table } from "./table.js";
const P = new URLSearchParams(location.search), look = P.get("look") || "sunset", r = +(P.get("r") || 0), t = +(P.get("t") || 3), PH = P.get("phone") === "1", w = PH ? 390 : 1600, h = PH ? 844 : 900;
document.body.append(R.domElement); R.setPixelRatio(devicePixelRatio); await Promise.all(["800 20px 'Open Sans'"].map((f) => document.fonts.load(f)));
const MISS = [12, 27, 61, 75, 48, 83, 6, 50], HIT = [33, 34], AIM = 35;
let s; const F = [];
const CAM = { fov: 40, eye: [1.75, 11.2, 11.6], at: [1.75, 0, 1.0] }, PCAM = { fov: 30, eye: [0, 47, 8], at: [0, 0, 1.5] };
const put = (o, x, z, y = 0, sink = 0) => { o.position.set(x, waveAt(x, z, t, s.L.amp) * .6 + .02 - sink, z); o.rotation.order = "YXZ"; o.rotation.y = y; o.rotation.x = Math.sin(t + x) * .05 * s.L.amp; o.rotation.z = Math.cos(t * .8 + z) * .03 * s.L.amp; s.S.add(o); o.updateMatrixWorld(true); return o; };
const fires = (l) => l.forEach((f, i) => s.u.fires.value[i].set(...f));
if (look === "table") {
  const sunk = r === 1; s = table({ w, h, cam: PH ? PCAM : { ...CAM, eye: [1.75, 12.4, 11.4], at: [1.75, 0, .95] }, aim: sunk ? null : AIM, misses: MISS, hits: sunk ? [33, 34, 35, 36] : HIT });
  if (!PH) { (sunk ? [5, 4] : [5, 4, 2]).forEach((l, i) => s.model(l, "blue", [8.6, 8.4, 8.2][i], [4.9, 2.9, 1.0][i], -.2)); }
  if (sunk) { const o = s.model(4, "red", 0, -1.5, 0); o.rotation.x = .1; for (let i = 0; i < 4; i++) blast(F, [-1.5 + i, .35, -1.5], 1.6 + i * .3, { k: 1.05, seed: i + 2 }); chips(s, [.5, .4, -1.5], .45, { k: 1.4 }); const l = new THREE.PointLight(0xff7a20, 90, 14, 1.6); l.position.set(0, 1.6, -1); s.S.add(l); }
} else if (PH) { s = sea(look, { w, h, cam: PCAM }); s.u.sheen.value = 0; if (look !== "storm") { s.su.mid.value.set(look === "sunset" ? 0x1c4a70 : 0x2a86b8); s.su.top.value.set(look === "sunset" ? 0x1c3a66 : 0x1f7fbc); s.su.low.value.set(look === "sunset" ? 0x3a5a78 : 0x4ab0d0); s.su.cover.value = 2; } drawChart(s, { aim: AIM, hits: HIT, a: .6 }); clearFoam(s); MISS.forEach((i) => float(s, i, t)); HIT.forEach((i, n) => { const [x, z] = cell(i); blast(F, [x, .05, z], 6 + n, { k: .5, seed: n + 3, smoke: .5 }); }); }
else if (!r || look === "lagoon") {
  s = sea(look, { cam: CAM, bend: .03, bendZ: -5.7, horizon: .62 }); const sunk = r === 1;
  drawChart(s, { aim: sunk ? null : AIM, hits: sunk ? [] : HIT }); clearFoam(s); MISS.forEach((i) => float(s, i, t));
  const a = put(ship({ len: 5, team: "blue" }), 7.9, 3.6, -.3); wake(s, a, 5); if (!sunk) wake(s, put(ship({ len: 3, team: "blue" }), 7.7, .8, -.3), 3);
  if (look === "lagoon") { island(s, -6.4, -5.7, 1.3, { palms: 5, seed: 4 }); island(s, 6.7, -4.4, 1.15, { palms: 4, seed: 9 }); island(s, -7.6, 2.6, .8, { palms: 2, seed: 14 }); }
  if (!sunk) HIT.forEach((i, n) => { const [x, z] = cell(i); blast(F, [x, .05, z], 6 + n, { k: .62, seed: n + 3 }); });
  else { const o = put(ship({ len: 4, team: "red", torn: true }), 0, -1.5, 0, .1); o.rotation.z = -.16; o.rotation.x = .22; [33, 34, 35, 36].forEach((i, n) => { const [x, z] = cell(i); ringFoam(s, x, z, .62, .7); blast(F, [x, .35, z], n === 2 ? .75 : 2 + n * .4, { k: n === 2 ? 1.35 : .85, seed: n + 2 }); }); chips(s, [.5, .3, -1.5], .5, { k: 1.5, n: 40 }); fires([[-1, -1, 0, .5], [.5, -.9, 0, 1.1]]); }
} else if (look === "sunset") {
  s = sea(look, { cam: { fov: 36, eye: [.6, 1.25, 7.6], at: [.35, 1.12, 0] } }); clearFoam(s);
  const a = put(ship({ len: 5, team: "blue" }), -2.35, -1.7, -.42), b = put(ship({ len: 4, team: "red", torn: true }), 2.3, 1.9, 2.95); b.rotation.x -= .14; wake(s, a, 5); wake(s, b, 4);
  a.userData.muzzles.forEach((m, i) => { if (m.z < 0) return; const p = a.localToWorld(m.clone()), d = V(.12, .03, 1).applyEuler(a.rotation).normalize(), k = Math.floor(i / 2); gun(F, p.toArray(), d.toArray(), [.8, .5, .28, .13, .09, .06, .03][k], { k: 1.0, seed: k + 1 }); });
  [[-.7, .55, .25, 1.0], [.45, .4, .3, .7], [1.0, .35, .2, 2.3]].forEach(([x, y, z, k], i) => { const p = b.localToWorld(V(x, y, z)); blast(F, p.toArray(), [2.2, .55, 3][i], { k: k * .75, seed: i + 4, wind: -.35 }); }); const hp = b.localToWorld(V(.45, .4, .3)); chips(s, hp.toArray(), .42, { k: .9, n: 44 });
  plume(F, [.35, 0, 2.6], .55, { k: .62, seed: 2, c: [1, .86, .76] }); plume(F, [4.3, 0, .4], .8, { k: .7, seed: 6, c: [1, .84, .74] });
  [[-.6, 1.25, .1], [.25, 1.3, .9], [-1.3, .95, -.4]].forEach((p) => ball(s, p, .045)); fires([[2.2, 2.5, 0, 1.2], [-1.6, -.6, 0, .9], [1.2, 2.2, 0, .6]]); const l = new THREE.PointLight(0xff8a30, 14, 6, 1.6); l.position.set(2.0, .9, 2.9); s.S.add(l);
} else {
  s = sea(look, { cam: { fov: 36, eye: [.4, 1.35, 7.4], at: [.1, 1.2, 0] } }); clearFoam(s); s.su.bolt.value = .16;
  const b = put(ship({ len: 5, team: "red", torn: true }), 1.7, 1.2, 2.75, .28); b.rotation.x = -.42; b.rotation.z = .24; const a = put(ship({ len: 4, team: "blue" }), -3.4, -3.4, -.35); wake(s, a, 4); for (let i = 0; i < 9; i++) ringFoam(s, 1.7 + Math.cos(2.75) * (i - 4) * .5, 1.2 - Math.sin(2.75) * (i - 4) * .5, .75, .85);
  [[-.5, .5, .2, 1.1, 2.6], [.7, .5, .2, .8, 1.9]].forEach(([x, y, z, k, g], i) => blast(F, b.localToWorld(V(x, y, z)).toArray(), g, { k: k * .85, seed: i + 8, wind: .7 })); plume(F, [3.7, 0, 1.9], .5, { k: .7, seed: 3 }); plume(F, [.1, 0, 2.3], .75, { k: .55, seed: 5 }); fires([[1.8, 1.9, 0, 1.1]]);
  const l = new THREE.PointLight(0xff8a30, 6, 6, 1.6); l.position.set(1.6, 1, 2.3); s.S.add(l);
  // the lightning
  const q = rng(12), bolt = (p, d, len, w0, dep) => { const pts = [p.clone()]; let c = p.clone(); for (let i = 0; i < len; i++) { c = c.clone().add(V(d + (q() - .5) * 1.5, -.9 - q() * .5, 0)); pts.push(c); if (dep < 2 && q() < .22) bolt(c, d + (q() - .5) * 1.6, Math.floor(len * .4), w0 * .5, dep + 1); } for (const [k, o] of [[1, 1], [4, .16], [11, .05]]) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0), pts.length * 3, w0 * k, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3.6, 4.4), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false })); m.layers.set(1); s.S.add(m); } }; bolt(V(-4.5, 23, -40), .12, 21, .07, 0);
}
puffs(s)(F); s.render(t);
const [x0, y0] = s.proj(-5, 0, -5), P4 = [s.proj(-5, 0, -5), s.proj(5, 0, -5), s.proj(5, 0, 5), s.proj(-5, 0, 5)]; window.grid = { corners: P4, cols: Array.from({ length: 10 }, (_, i) => s.proj(-4.5 + i, 0, -5.42)), rows: Array.from({ length: 10 }, (_, i) => s.proj(-5.45, 0, -4.5 + i)) };
/* ---------- the words on top ---------- */
import { shell, labels, captain, at, phone } from "./ui.js";
const ui = document.getElementById("ui"), top = r === 0 || look === "lagoon" || look === "table";
if (PH) { ui.className = "ph"; ui.innerHTML = phone(look, window.grid); }
else if (!r) ui.innerHTML = shell("SHOT 12", "KEVIN TAKES AIM", "0:14") + (look === "table" ? "" : labels(window.grid)) + at(1226, 128, captain(0, true) + captain(1, false, [4]));
else { const T = { sunset: ["DIRECT HIT!", "Three hits in a row. Kevin’s big guns are loaded."], lagoon: ["FRIGATE<br>SUNK!", "Two of Ann’s ships are gone."], storm: ["GALLEON SUNK!", "Ann has one ship left, and the storm has rolled in."], table: ["FRIGATE<br>SUNK!", "Two of Ann’s ships are gone."] }[look];
  ui.innerHTML = shell("SHOT 13", look === "sunset" ? "KEVIN HITS D6" : "KEVIN SINKS THE " + (look === "storm" ? "GALLEON" : "FRIGATE"), "+60") + (look === "lagoon" ? labels(window.grid) : "") + (look === "lagoon" || look === "table" ? at(1190, 118, `<div class="big" style="font-size:96px">${T[0]}</div><div class="sub" style="font-size:25px;margin-top:10px">${T[1]}</div>`, "width:370px") : at(100, 112, `<div class="big">${T[0]}</div><div class="sub" style="margin-top:12px;width:${look === "sunset" ? 800 : 800}px">${T[1]}</div>`)); }
await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); await document.fonts.ready; window.ready = 2;
