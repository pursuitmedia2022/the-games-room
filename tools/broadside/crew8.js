// crew8.html?v=row&ids=gouda,baguette,... : captains side by side on the table.  v=cut&id=gouda : one captain, see-through background, for the pick screen.
import { R, V, THREE } from "./sea.js";
import { table } from "./table.js";
import { person } from "./people.js";
const P = new URLSearchParams(location.search), v = P.get("v") || "row"; document.body.append(R.domElement); R.setPixelRatio(devicePixelRatio);
if (v === "row") { const ids = P.get("ids").split(","), n = ids.length, s = table({ cam: { fov: 30, eye: [0, 2.3, 13.2], at: [0, 2.0, 0] } }), l = new THREE.DirectionalLight(0xfff0dc, 1.5); l.position.set(1, 3, 10); s.S.add(l);
  ids.forEach((id, i) => { const o = person(id), k = i - (n - 1) / 2; o.position.set(k * (11.6 / n), 1.2, 0); o.scale.setScalar(n > 3 ? .84 : 1); o.rotation.y = -k * .13; s.S.add(o); }); s.render(); }
else if (v === "ships") { const { ship } = await import("./sea.js"), ids = P.get("ids").split(","), s = table({ cam: { fov: 34, eye: [0, 3.6, 12], at: [0, 1.7, 0] } }), l = new THREE.DirectionalLight(0xfff0dc, 1.5); l.position.set(1, 3, 10); s.S.add(l); ids.forEach((t, i) => { const o = ship({ len: 5, team: t, wind: -.75 }), k = i - (ids.length - 1) / 2; o.position.set(k * 4.5, .22, 0); o.scale.setScalar(1.05); o.rotation.y = Math.PI + .5; s.S.add(o); }); s.render(); }
else { const s = table({ w: +P.get("w") || 700, h: +P.get("h") || 1000, cam: { fov: 24, eye: [0, 1.25, 13.6], at: [0, 1.02, 0] } }), l = new THREE.DirectionalLight(0xfff0dc, 1.5); s.S.traverse((m) => { if (m.isMesh) m.visible = false; }); s.S.background = null; l.position.set(1, 3, 10); s.S.add(l); const o = person(P.get("id")); o.rotation.y = +(P.get("ry") || 0); s.S.add(o); o.userData.pose({ talk: +(P.get("talk") || 0) }); R.setClearColor(0, 0); document.body.style.background = "transparent"; s.render(); }
window.ready = 1;
