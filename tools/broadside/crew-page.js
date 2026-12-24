// crew.html?v=ships | pirates | generals : the two sides on the Captain's Table
import { R, V, THREE, ship } from "./sea.js";
import { table } from "./table.js";
const P = new URLSearchParams(location.search), v = P.get("v") || "ships"; document.body.append(R.domElement); R.setPixelRatio(devicePixelRatio); await document.fonts.load("400 40px 'IM Fell English SC'"); await document.fonts.load("400 40px Marcellus"); await document.fonts.load("800 20px 'Open Sans'");
let s; if (v === "ships") { s = table({ cam: { fov: 34, eye: [0, 3.2, 10.5], at: [0, 1.15, 0] } }); for (const [t, x, ry] of [["pirate", -2.75, -.35], ["navy", 2.75, Math.PI + .35]]) { const o = ship({ len: 5, team: t, wind: t === "navy" ? -.75 : .75 }); o.position.set(x, .22, 0); o.scale.setScalar(1.15); o.rotation.y = ry; s.S.add(o); } }
else { const { person, PEOPLE } = await import("./people.js"); s = table({ cam: { fov: 30, eye: [0, 2.1, 12.4], at: [0, 1.95, 0] } }); PEOPLE.filter((p) => p.side === (v === "pirates" ? "pirate" : "navy")).forEach((p, i) => { const o = person(p.id); o.position.set((i - 1) * 3.5, 1.2, 0); o.rotation.y = -(i - 1) * .22; s.S.add(o); document.getElementById("ui").insertAdjacentHTML("beforeend", `<div class="t" style="left:${800 + (i - 1) * 470}px;top:752px;width:440px"><b class="${p.side}">${i + 1}. ${p.name}</b><span>${p.role}</span></div>`); }); }
{ const l = new THREE.DirectionalLight(0xfff0dc, 1.5); l.position.set(1, 3, 10); s.S.add(l); }
s.render(); window.ready = 1;
