// Phone controls for Broadside, Motive and Wordsmith (Classic hub). Same shape as phone/table.js looks: look(m, ctx).
import { worth } from "../lib/wordstage.js";
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { FLEET, coord } from "../lib/classic3.js";
import { seaMap, flat } from "../lib/bsmap.js";
import { ART } from "../data/broadsideart.js";
import { CAPTAINS, CAPTAIN } from "../data/bscaptains.js";
import { SUSPECTS, WEAPONS, ROOMS, BY, clueCard, artEl } from "../lib/motiveart.js";
import { N as WN, VAL, BONUS, bonusSvg, readMove } from "../lib/wordsmith.js";

const felt = (name) => { document.body.classList.add("on-felt"); document.body.dataset.felt = name; };
const title = (t, cls = "") => (t ? h("h2", { class: "c3p-title " + cls }, t) : null);
const note = (t) => (t ? h("p", { class: "explain center c3p-note" }, t) : null);
const bigBtn = (label, onclick, cls = "") => h("button", { type: "button", class: "c3p-btn " + cls, onclick }, label);
const cellsOf = (st, len, v) => { const r = Math.floor(st / 10), c = st % 10; if (v ? r + len > 10 : c + len > 10) return null; return Array.from({ length: len }, (_, k) => (v ? st + k * 10 : st + k)); };

/* ---------- Broadside: the captain's map in your hand, with the same sea and ships as the TV ---------- */
const AREAS = { "": [1, 1, 0, 0], b: [1, 4, 0, 1], c: [2, 2, 0, 0], s: [3, 3, 1, 1] }; // rows, columns, and how far up and left of the square you tap it starts
const SPECIAL = { b: ["Broadside", "Four squares in a row"], c: ["Chain shot", "A block of four squares"], s: ["Spyglass", "Peek at nine squares, then fire"] };
const areaOf = (i, k) => { const [hh, w, up, left] = AREAS[k], r = Math.max(0, Math.min(10 - hh, Math.floor(i / 10) - up)), c = Math.max(0, Math.min(10 - w, (i % 10) - left)); return Array.from({ length: hh * w }, (_, n) => (r + Math.floor(n / w)) * 10 + c + (n % w)); };
/** The map with a canvas over it. paint(scene) draws it; square(e) is the square under a finger, or -1. */
function chartPad(room) {
  const C = ART.chart, side = innerWidth > innerHeight, w = Math.round(side ? Math.min(innerWidth * .5, 420, (innerHeight - 118) * C.w / C.h) : Math.min(innerWidth - 70, 420, (innerHeight - room) * C.w / C.h)) /* held sideways the words and buttons stand beside the map */, k = w / C.w, hh = Math.round(C.h * k), q = Math.min(3, devicePixelRatio || 1);
  const canvas = h("canvas", { width: w * q, height: hh * q }), el = h("div", { class: "c3p-chartwrap b2p-map", style: { width: w + "px", height: hh + "px" } }, h("img", { src: "/brand/broadside/chart.webp", alt: "", draggable: "false" }), canvas);
  const map = seaMap(flat(C.x * k, C.y * k, C.s * k)), c = canvas.getContext("2d"); let scene = {};
  const draw = () => { c.setTransform(q, 0, 0, q, 0, 0); c.clearRect(0, 0, w, hh); map.draw(c, performance.now() / 1000, scene); };
  const tick = setInterval(() => { if (!el.isConnected && scene.on) return clearInterval(tick); if (el.isConnected) scene.on = true; draw(); }, 150);
  return { el, paint(s) { scene = { on: scene.on, ...s }; draw(); }, square(e) { const b = canvas.getBoundingClientRect(), x = Math.floor((e.clientX - b.left - C.x * k) / (C.s * k)), y = Math.floor((e.clientY - b.top - C.y * k) / (C.s * k)); return x >= 0 && x < 10 && y >= 0 && y < 10 ? y * 10 + x : -1; } };
}
/** Your ships as little pictures. */
function shipPics(side, fleet = FLEET) {
  const C = ART.crew[side]; return h("div", { class: "c3p-legend b2p-fleet" }, fleet.map(([n, l]) => { const [x, y, w, hh] = C.ships[`${l}h`], z = .19; return h("span", { class: "c3p-leg" }, h("i", { style: { width: w * z + "px", height: hh * z + "px", background: `url(/brand/broadside/ships-${side}.webp) ${-x * z}px ${-y * z}px / ${C.sheet * z}px auto no-repeat` } }), n); }));
}
const bsScreen = (side, ...kids) => h("div", { class: `c3p b2p c-${side}` }, ...kids);

/* choose your captain: swipe through the eight cards. Somebody else's captain is dimmed with their name on it */
function bscap(m, ctx) {
  felt("lk-sea"); let taken = m.taken || {}, done = false;
  const free = (id) => !taken[id], start = m.beaten && CAPTAIN[m.beaten] ? m.beaten : CAPTAINS.filter((x) => free(x.id))[Math.floor(Math.random() * CAPTAINS.filter((x) => free(x.id)).length)].id; let cur = CAPTAINS.findIndex((x) => x.id === start);
  const cards = CAPTAINS.map((x, i) => h("div", { class: `b2p-card c-${x.id}`, style: { "--col": x.col }, onclick: () => go(i) }, h("div", { class: "b2p-pic" }, h("img", { alt: "", src: `/brand/broadside/card-${x.id}.webp`, draggable: "false", style: { width: ART.crew[x.id].card.w / 5.8 + "%", marginLeft: (ART.crew[x.id].card.w / 2 - ART.crew[x.id].card.ax) / 5.8 + "%" } }), h("span", {})), h("div", { class: "b2p-name" }, h("b", {}, x.name), h("small", {}, x.kind))));
  const track = h("div", { class: "b2p-track" }, cards), dots = h("div", { class: "b2p-dots", "aria-hidden": "true" }, CAPTAINS.map(() => h("i"))), hello = h("p", { class: "b2p-hello" });
  const sail = bigBtn("", () => { const x = CAPTAINS[cur]; if (done || !free(x.id)) return; done = true; feel.good(); off(); ctx.answer(m.id, x.id); }, "gold big");
  const paint = () => { const x = CAPTAINS[cur]; cards.forEach((c, i) => { const id = CAPTAINS[i].id, d = i - cur; c.className = `b2p-card c-${id}${d ? "" : " on"}${free(id) ? "" : " gone"}`; c.style.transform = `translateX(${d * 108}%) scale(${d ? .84 : 1})`; c.querySelector("span").textContent = free(id) ? "" : `${taken[id]} got there first`; }); [...dots.children].forEach((d, i) => { d.className = i === cur ? "on" : ""; }); hello.className = `b2p-hello c-${x.id}`; hello.textContent = x.hello; sail.textContent = free(x.id) ? `Sail with ${x.short}` : "Taken"; sail.disabled = !free(x.id); };
  const go = (i) => { i = Math.max(0, Math.min(7, i)); if (i === cur || done) return; cur = i; feel.tick(); paint(); };
  let x0 = null; track.addEventListener("pointerdown", (e) => { x0 = e.clientX; }); const up = (e) => { if (x0 == null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 30) go(cur + (d < 0 ? 1 : -1)); }; addEventListener("pointerup", up);
  let slide = 0; const away = () => { const near = CAPTAINS.map((x, i) => i).filter((i) => free(CAPTAINS[i].id)).sort((p, q) => Math.abs(p - cur) - Math.abs(q - cur))[0]; if (!free(CAPTAINS[cur].id) && near != null) go(near); }; // somebody was quicker: a moment to see who, then on to the nearest free captain
  const news = (e) => { taken = e.detail || taken; paint(); clearTimeout(slide); if (!free(CAPTAINS[cur].id)) slide = setTimeout(away, 1600); }, key = (e) => { if (e.key === "ArrowLeft") go(cur - 1); if (e.key === "ArrowRight") go(cur + 1); }, off = () => { removeEventListener("pointerup", up); removeEventListener("bscaps", news); removeEventListener("keydown", key); }; addEventListener("bscaps", news); addEventListener("keydown", key);
  paint(); ctx.screen(h("div", { class: "c3p b2p b2p-choose" }, title("Choose your captain"), track, hello, sail, dots));
}

const HIDE = { dregs: "Hide yer ships, Captain", wigglesworth: "Deploy the fleet, General", gouda: "Park the ships neatly", baguette: "Arrange them beautifully", buck: "MOVE THOSE BOATS, SON!", churro: "Tuck the ships in", olga: "HIDE THE BOATS! LOUDLY!", fondue: "Pop the ships away" };
/* place your fleet: drag a ship to move it, tap it to turn it */
function bsfleet(m, ctx) {
  felt("lk-sea");
  const side = m.side || "dregs", pad = chartPad(330), fleet = m.fleet || FLEET;
  let lay = m.layout.map((x) => x.slice()), sel = null, done = false, preview = null, d = null;
  const okAt = (k, st, v) => { const c = cellsOf(st, fleet[k][1], v); if (!c) return false; const used = new Set(); lay.forEach(([a, vv], j) => { if (j !== k) cellsOf(a, fleet[j][1], !!vv).forEach((x) => used.add(x)); }); return c.every((x) => !used.has(x)); };
  const shipAt = (i) => lay.findIndex(([a, v], k) => cellsOf(a, fleet[k][1], !!v).includes(i));
  const paint = () => {
    const now = (k) => (preview && preview.k === k ? [preview.st, preview.v] : lay[k]);
    pad.paint({ cross: false, aim: sel == null ? [] : cellsOf(now(sel)[0], fleet[sel][1], !!now(sel)[1]), ships: lay.map((_, k) => { const [st, v] = now(k); return { cells: cellsOf(st, fleet[k][1], !!v), len: fleet[k][1], vert: !!v, side, lift: d?.moved && d.k === k ? 6 : 0 }; }) });
  };
  pad.el.addEventListener("pointerdown", (e) => {
    if (done) return;
    const i = pad.square(e), k = i >= 0 ? shipAt(i) : -1; if (k < 0) return;
    sel = k; feel.tick();
    const [a, v] = lay[k];
    d = { k, x0: e.clientX, y0: e.clientY, moved: false, off: v ? Math.floor(i / 10) - Math.floor(a / 10) : (i % 10) - (a % 10), v: !!v };
    pad.el.setPointerCapture(e.pointerId); paint();
  });
  pad.el.addEventListener("pointermove", (e) => {
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 8) return;
    d.moved = true;
    const i = pad.square(e); if (i < 0) return;
    const st = d.v ? i - d.off * 10 : i - d.off;
    if (st >= 0 && st < 100 && (d.v || Math.floor(st / 10) === Math.floor(i / 10)) && okAt(d.k, st, d.v)) { preview = { k: d.k, st, v: d.v }; paint(); }
  });
  const up = (cancel) => {
    if (!d) return; const x = d; d = null;
    if (x.moved) { if (preview && !cancel) { lay[x.k] = [preview.st, preview.v ? 1 : 0]; feel.thunk(); } preview = null; paint(); return; }
    // tap: turn it round its first square (or nudge back so it fits)
    const [a, v] = lay[x.k], nv = !v; const tries = [a, ...[1, 2, 3, 4].map((n) => (nv ? a - n * 10 : a - n))].filter((t) => t >= 0);
    const t = tries.find((st) => okAt(x.k, st, nv) && (nv || Math.floor(st / 10) === Math.floor(a / 10)));
    if (t != null) { lay[x.k] = [t, nv ? 1 : 0]; feel.tap(); } else feel.bad();
    paint();
  };
  pad.el.addEventListener("pointerup", () => up(false));
  pad.el.addEventListener("pointercancel", () => up(true));
  const shuffle = () => { // keep the same ships, new spots
    for (let n = 0; n < 500; n++) { const k = Math.floor(Math.random() * fleet.length), v = Math.random() < .5, st = Math.floor(Math.random() * 100); if (okAt(k, st, v)) lay[k] = [st, v ? 1 : 0]; }
    sel = null; feel.tap(); paint();
  };
  paint();
  ctx.screen(bsScreen(side, title(HIDE[side] || "Hide your ships"), note("Drag a ship to move it. Tap it to turn it."), pad.el, shipPics(side, fleet),
    h("div", { class: "c3p-row" }, bigBtn("Shuffle", shuffle, "line"), bigBtn("Set sail", () => { if (done) return; done = true; feel.good(); ctx.answer(m.id, JSON.stringify(lay)); }, "gold"))));
}

/* one big sea, three to eight captains: everybody aims at the same time on the same map, your own ships among them (Kevin 2026-12-25) */
function bsvolley(m, ctx) {
  felt("lk-sea");
  const side = m.side || "dregs", marks = new Map(m.marks), mine = (m.mine || []).map(([a, len, v]) => ({ cells: cellsOf(a, len, !!v), len, vert: !!v, side })), sunk = (m.sunk || []).map(([a, len, v, cap]) => ({ cells: cellsOf(a, len, !!v), len, vert: !!v, side: cap, wreck: true, alpha: .8 }));
  const own = new Set(mine.flatMap((s) => s.cells)), quiet = new Set(sunk.flatMap((s) => s.cells)), pad = chartPad(m.special ? (innerHeight > 600 ? 316 : 300) : 236), CHOICE = ["b", "c"]; let aim = null, done = false, kind = "";
  const fire = bigBtn("Tap a square", () => { if (aim == null || done) return; done = true; feel.thunk(); ctx.answer(m.id, (kind ? kind + ":" : "") + aim); }, "gold big"); fire.disabled = true;
  const say = () => (kind ? SPECIAL[kind][1] : m.special ? "Special shot ready! Choose one, or fire as usual." : m.ghost ? "Your ships are gone, but your ghost can still fire." : "Your ships are on the map. Hit somebody else\u2019s."), hint = note(say());
  const paint = () => {
    const area = aim == null ? [] : areaOf(aim, kind).filter((i) => !marks.has(i)), oops = area.some((i) => own.has(i));
    pad.paint({ marks, ships: [...sunk, ...mine], quiet, aim: aim == null ? [] : areaOf(aim, kind), cross: !kind });
    if (aim != null) { fire.disabled = false; fire.textContent = oops ? "Hit my own ship?" : kind ? `Fire the ${SPECIAL[kind][0].toLowerCase()}` : `Fire at ${coord(aim)}`; }
  };
  pad.el.addEventListener("click", (e) => { if (done) return; const i = pad.square(e); if (i < 0) return; if (marks.has(i)) { feel.bad(); return; } aim = i; feel.tick(); paint(); });
  const picks = m.special ? h("div", { class: "b2p-specials" }, CHOICE.map((id) => { const b = h("button", { type: "button", "aria-pressed": "false", onclick: () => { if (done) return; kind = kind === id ? "" : id; feel.tap(); picks.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b && kind === id))); hint.textContent = say(); paint(); } }, SPECIAL[id][0]); return b; })) : null;
  paint(); ctx.screen(h("div", { class: `c3p b2p b2p-volley c-${side}` }, title(m.ghost ? "Haunt the sea" : "Take aim"), hint, pad.el, picks, fire));
}

/* aim and fire, with a special shot when one is loaded */
function bsfire(m, ctx) {
  felt("lk-sea");
  const side = m.side || "dregs", foe = m.foeCap || "wigglesworth", shots = new Map(m.shots), ship = (sd) => ([a, l, v, k]) => ({ cells: cellsOf(a, l, !!v), len: l, vert: !!v, side: sd, wreck: !!k });
  const sunk = (m.sunk || []).map(([a, l, v]) => ({ ...ship(foe)([a, l, v, 1]), alpha: .8 })), quiet = new Set(sunk.flatMap((s) => s.cells)), pad = chartPad(m.special ? (innerHeight > 600 ? 436 : 412) : 356);
  let aim = null, done = false, kind = "";
  const fire = bigBtn("Tap a square", () => { if (aim == null || done) return; done = true; feel.thunk(); ctx.answer(m.id, (kind ? kind + ":" : "") + aim); }, "gold big");
  fire.disabled = true;
  const hint = note(m.special ? "Special shot ready! Choose one, or fire as usual." : "Tap a square, then fire.");
  const paint = () => {
    pad.paint({ marks: shots, ships: sunk, seen: m.seen || [], quiet, aim: aim == null ? [] : areaOf(aim, kind), cross: !kind });
    if (aim != null) { fire.disabled = false; fire.textContent = kind === "s" ? "Look here" : kind ? `Fire the ${SPECIAL[kind][0].toLowerCase()}` : `Fire at ${coord(aim)}`; }
  };
  pad.el.addEventListener("click", (e) => {
    if (done) return;
    const i = pad.square(e); if (i < 0) return;
    if (shots.has(i)) { feel.bad(); return; }
    aim = i; feel.tick(); paint();
  });
  const picks = m.special ? h("div", { class: "b2p-specials" }, Object.entries(SPECIAL).map(([id, [name, tip]]) => { const b = h("button", { type: "button", "aria-pressed": "false", onclick: () => { if (done) return; kind = kind === id ? "" : id; feel.tap(); picks.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b && kind === id))); hint.textContent = kind ? tip : "Special shot ready! Choose one, or fire as usual."; paint(); } }, name); return b; })) : null;
  paint();
  // your own fleet, small, with the enemy's shots on it
  const small = h("canvas", { width: 330, height: 330 }), c = small.getContext("2d"), mine = seaMap(flat(5, 5, 32)); let seenOnce = false;
  const drawMine = () => { c.clearRect(0, 0, 330, 330); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1.5; for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(5 + i * 32, 5); c.lineTo(5 + i * 32, 325); c.moveTo(5, 5 + i * 32); c.lineTo(325, 5 + i * 32); c.stroke(); } mine.draw(c, 0, { ships: (m.mine || []).map(ship(side)), marks: new Map(m.hitsOnMe || []) }); };
  const tick = setInterval(() => { if (!small.isConnected && seenOnce) return clearInterval(tick); seenOnce ||= small.isConnected; drawMine(); }, 700); drawMine();
  const hits = (m.hitsOnMe || []).filter(([, k]) => k === "h").length, left = (m.mine || []).filter((x) => !x[3]).length;
  ctx.screen(bsScreen(side, title(`Aim at ${m.foe || "their"}\u2019s fleet`), hint, pad.el, picks, fire,
    h("div", { class: "c3p-minerow" }, h("div", { class: "c3p-mine" }, small), h("div", {}, h("b", {}, `${left} ship${left === 1 ? "" : "s"} afloat`), h("p", {}, hits ? `${m.foe} has hit you ${hits} time${hits === 1 ? "" : "s"}.` : "Not a scratch yet.")))));
}


/* ---------- Motive: notebook and cards always to hand; the step on top ---------- */
function motive(m, ctx) {
  felt("wine");
  const known = new Map(m.known || []);
  let done = false;
  const send = (v) => { if (done) return; done = true; feel.thunk(); ctx.answer(m.id, v); };
  let tab = "notes";
  const body = h("div", { class: "mo-pbody" });
  const tabs = h("div", { class: "c3p-row mo-tabs" });
  const notebook = () => h("div", { class: "mo-pnotes" }, [["Who", SUSPECTS], ["With what", WEAPONS], ["Where", ROOMS]].map(([t, list]) => h("div", {},
    h("div", { class: "c3p-lbl" }, t), list.map((x) => { const k = known.get(x.id); return h("div", { class: "mo-prow" + (k ? " x" : "") + (m.room === x.id ? " here" : "") }, artEl(x.id, 22, 5), h("span", {}, x.name), h("small", {}, k === "you" ? "yours" : k || "")); }))));
  const hand = () => h("div", { class: "mo-phand" }, (m.hand || []).map((id) => clueCard(id, { size: 96 })));
  const drawTabs = () => { tabs.replaceChildren(...[["notes", "Notebook"], ["cards", "My cards"]].map(([id, l]) => bigBtn(l, () => { tab = id; drawTabs(); body.replaceChildren(id === "notes" ? notebook() : hand()); }, tab === id ? "gold small" : "line small"))); };
  drawTabs(); body.replaceChildren(notebook());
  let top;
  const pickList = (list, state, key, onChange) => h("div", { class: "mo-plist" }, list.map((x) => {
    const b = h("button", { type: "button", class: "mo-pitem" + (known.has(x.id) ? " known" : ""), "aria-pressed": String(state[key] === x.id), onclick: () => { state[key] = x.id; feel.tick(); b.parentNode.querySelectorAll(".mo-pitem").forEach((y) => y.setAttribute("aria-pressed", String(y === b))); onChange(); } }, artEl(x.id, 30, 4.5), h("span", {}, x.name));
    return b;
  }));
  if (m.step === "move") {
    top = h("div", { class: "mo-step" }, title(`You rolled ${m.roll}`), note("Pick a room to walk to."),
      h("div", { class: "mo-plist" }, [...m.reach.map((id) => BY[id]), { id: "stay", name: `Stay in the ${BY[m.room].name}` }].map((x) =>
        h("button", { type: "button", class: "mo-pitem" + (x.id !== "stay" && known.has(x.id) ? " known" : ""), onclick: () => send(x.id) }, x.id !== "stay" ? artEl(x.id, 30, 4.5) : null, h("span", {}, x.name)))));
  } else if (m.step === "suggest") {
    const st = {}; const go = bigBtn("Pick a suspect and a weapon", () => st.s && st.w && send(`${st.s}|${st.w}`), "gold big"); go.disabled = true;
    const upd = () => { go.disabled = !(st.s && st.w); if (st.s && st.w) go.textContent = "Suggest it"; };
    top = h("div", { class: "mo-step" }, title(`In the ${BY[m.room].name}…`), note("Who did it, and with what? Crossed-off ones are already cleared."),
      h("div", { class: "c3p-lbl" }, "Who"), pickList(SUSPECTS, st, "s", upd), h("div", { class: "c3p-lbl" }, "With what"), pickList(WEAPONS, st, "w", upd), go);
  } else if (m.step === "show") {
    let pick = m.match.length === 1 ? m.match[0] : null;
    const go = bigBtn(pick ? `Show the ${BY[pick].name}` : "Pick a card", () => pick && send(pick), "gold big"); go.disabled = !pick;
    const row = h("div", { class: "mo-phand" }, m.match.map((id) => { const c = clueCard(id, { size: 120, lit: id === pick, onPick: () => { pick = id; feel.tick(); row.querySelectorAll(".mo-card").forEach((x) => x.classList.toggle("lit", x === c)); go.disabled = false; go.textContent = `Show the ${BY[id].name}`; } }); return c; }));
    top = h("div", { class: "mo-step" }, title(`${m.to} thinks it was ${BY[m.trio[0]].name}, with the ${BY[m.trio[1]].name}, in the ${BY[m.trio[2]].name}`, "small"),
      note(`You hold ${m.match.length === 1 ? "one" : m.match.length} of those. Show ${m.to} one. Nobody else will see it.`), row, go);
  } else if (m.step === "seen") {
    feel.good();
    top = h("div", { class: "mo-step" }, title(`${m.from} showed you…`), h("div", { class: "mo-phand" }, clueCard(m.card, { size: 150, lit: true })), note("Crossed off your notebook."), bigBtn("Got it", () => send("ok"), "gold big"));
  } else if (m.step === "accuse") {
    const st = {}; let open = false;
    const box = h("div");
    const go = bigBtn("Accuse!", () => st.s && st.w && st.r && send(`acc|${st.s}|${st.w}|${st.r}`), "gold big"); go.disabled = true;
    const upd = () => { go.disabled = !(st.s && st.w && st.r); };
    if (m.seen) feel.good();
    top = h("div", { class: "mo-step" }, ...(m.seen ? [title(`${m.from} showed you…`, "small"), h("div", { class: "mo-phand" }, clueCard(m.seen, { size: 130, lit: true })), note("Crossed off your notebook.")] : []), title("Make an accusation?"), note("Right and you win. Wrong and you're off the case."),
      h("div", { class: "c3p-row" }, bigBtn("Not yet", () => send("no"), "gold"), bigBtn("Accuse…", () => { if (open) return; open = true; box.replaceChildren(h("div", { class: "c3p-lbl" }, "Who"), pickList(SUSPECTS, st, "s", upd), h("div", { class: "c3p-lbl" }, "With what"), pickList(WEAPONS, st, "w", upd), h("div", { class: "c3p-lbl" }, "Where"), pickList(ROOMS, st, "r", upd), go); }, "line")), box);
  }
  ctx.screen(h("div", { class: "c3p mo-p" }, top, tabs, body));
}

/* ---------- Wordsmith: your rack, the board; tap a tile then a square (or drag it there) ---------- */
function wsrack(m, ctx) {
  felt("lk-words");
  let rack = m.rack.slice(), sel = null, done = false;
  const pend = new Map(); // board idx -> rack index
  const last = new Set(m.last || []);
  const boardEl = h("div", { class: "ws-pboard" });
  const rackEl = h("div", { class: "ws-prack" });
  const info = h("div", { class: "ws-pinfo" });
  const playBtn = bigBtn("Play", () => { if (done) return; const place = [...pend].map(([i, k]) => [i, rack[k]]); done = true; feel.thunk(); ctx.answer(m.id, "play|" + JSON.stringify(place)); }, "gold small");
  const tile = (l, cls = "") => h("span", { class: `ws-tile v${worth(l)} ${cls}` }, l, h("small", {}, String(VAL[l])));
  const placeAt = (i, k) => { if (m.board[i] || pend.has(i)) return false; for (const [j, kk] of pend) if (kk === k) pend.delete(j); pend.set(i, k); feel.tick(); return true; };
  const paint = () => {
    boardEl.replaceChildren(...m.board.map((l, i) => {
      const k = pend.get(i), b = BONUS[i];
      return h("div", { class: "ws-sq" + (b && !l ? " b-" + b : ""), "data-i": i },
        l ? tile(l, last.has(i) ? "last" : "") : k != null ? tile(rack[k], "pend") : b === "star" ? h("span", { class: "ws-star" }) : b ? (() => { const el = h("span", { class: `ws-bonus ${b}` }); el.innerHTML = bonusSvg(b); return el; })() : null);
    }));
    const used = new Set(pend.values());
    rackEl.replaceChildren(...rack.map((l, k) => used.has(k) ? h("span", { class: "ws-slot" }) : (() => { const t = tile(l, "big" + (sel === k ? " sel" : "")); t.dataset.k = k; return t; })()));
    const r = pend.size ? readMove(m.board, [...pend].map(([i, k]) => [i, rack[k]])) : null;
    playBtn.disabled = !(r && r.ok);
    playBtn.textContent = r && r.ok ? `Play +${r.score}` : "Play";
    info.replaceChildren(...[m.err ? h("p", { class: "ws-err" }, m.err) : null, r && !r.ok ? h("p", { class: "ws-err soft" }, r.error) : null, r && r.ok ? h("p", { class: "ws-preview" }, r.words.map((w) => w.word).join(", ")) : null].filter(Boolean));
  };
  const sqAt = (x, y) => document.elementFromPoint(x, y)?.closest?.(".ws-pboard .ws-sq");
  // Zoom: pinch with two fingers, or the + / − buttons. The board scrolls inside its frame when zoomed.
  const view = h("div", { class: "ws-pview" }, boardEl);
  let z = 1;
  const setZoom = (nz, cx, cy) => {
    nz = Math.max(1, Math.min(2.6, nz)); if (Math.abs(nz - z) < 0.01) return;
    const vr = view.getBoundingClientRect(); const px = (cx ?? vr.left + vr.width / 2) - vr.left, py = (cy ?? vr.top + vr.height / 2) - vr.top;
    const fx = (view.scrollLeft + px) / z, fy = (view.scrollTop + py) / z;
    z = nz; boardEl.style.setProperty("--z", z);
    view.scrollLeft = fx * z - px; view.scrollTop = fy * z - py;
    zoomBtns.classList.toggle("in", z > 1);
  };
  const zoomBtns = h("div", { class: "ws-zoom" },
    h("button", { type: "button", "aria-label": "Zoom in", onclick: () => { feel.tap(); setZoom(z < 1.5 ? 1.8 : 2.6); } }, "+"),
    h("button", { type: "button", "aria-label": "Zoom out", onclick: () => { feel.tap(); setZoom(z > 2 ? 1.8 : 1); } }, "−"));
  const touches = new Map(); let pinch = null;
  view.addEventListener("pointerdown", (e) => { if (e.pointerType !== "touch") return; touches.set(e.pointerId, e); if (touches.size === 2) { const [p1, p2] = [...touches.values()]; pinch = { d: Math.hypot(p1.clientX - p2.clientX, p1.clientY - p2.clientY), z }; drag = null; ghost?.remove(); ghost = null; } });
  view.addEventListener("pointermove", (e) => {
    if (!touches.has(e.pointerId)) return; touches.set(e.pointerId, e);
    if (pinch && touches.size === 2) { const [p1, p2] = [...touches.values()]; const d = Math.hypot(p1.clientX - p2.clientX, p1.clientY - p2.clientY); setZoom(pinch.z * d / pinch.d, (p1.clientX + p2.clientX) / 2, (p1.clientY + p2.clientY) / 2); }
  });
  const lift = (e) => { touches.delete(e.pointerId); if (touches.size < 2) pinch = null; };
  view.addEventListener("pointerup", lift); view.addEventListener("pointercancel", lift);
  // Tap a rack tile then a square; tap a tile you've put down to pick it up again (then tap another square, or the rack to put it back).
  boardEl.addEventListener("click", (e) => {
    if (done || pinch || justDragged) return;
    const sq = e.target.closest(".ws-sq"); if (!sq) return; const i = Number(sq.dataset.i);
    if (pend.has(i)) { sel = pend.get(i); pend.delete(i); feel.tap(); paint(); return; }
    if (sel != null && placeAt(i, sel)) { sel = null; paint(); }
  });
  // Drag a tile from the rack, or one already on the board, to any empty square (or back to the rack).
  let drag = null, ghost = null, justDragged = false;
  const startDrag = (e, k, from) => { if (done || pinch) return; drag = { k, from, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId }; };
  rackEl.addEventListener("pointerdown", (e) => { const t = e.target.closest(".ws-tile"); if (t) startDrag(e, Number(t.dataset.k), null); });
  boardEl.addEventListener("pointerdown", (e) => { const t = e.target.closest(".ws-tile.pend"); if (!t) return; const i = Number(t.parentNode.dataset.i); startDrag(e, pend.get(i), i); });
  const ac = new AbortController(), sig = { signal: ac.signal };
  window.addEventListener("pointermove", (e) => {
    if (!boardEl.isConnected) { ac.abort(); return; }
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved) { if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 8) return; drag.moved = true; ghost = tile(rack[drag.k], "ws-ghost"); document.body.append(ghost); if (drag.from != null) { pend.delete(drag.from); paint(); } }
    e.preventDefault();
    ghost.style.left = e.clientX + "px"; ghost.style.top = e.clientY - 40 + "px";
  }, { passive: false, signal: ac.signal });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return; const x = drag; drag = null;
    if (!x.moved) { if (x.from == null) { sel = sel === x.k ? null : x.k; feel.tick(); paint(); } return; }
    ghost?.remove(); ghost = null; justDragged = true; setTimeout(() => (justDragged = false), 50);
    const sq = e.type === "pointerup" && sqAt(e.clientX, e.clientY - 40);
    if (!(sq && placeAt(Number(sq.dataset.i), x.k)) && x.from != null && e.type !== "pointerup") pend.set(x.from, x.k);
    sel = null; paint();
  };
  window.addEventListener("pointerup", endDrag, sig); window.addEventListener("pointercancel", endDrag, sig);
  rackEl.addEventListener("click", (e) => { if (e.target.closest(".ws-tile") || sel == null || done) return; sel = null; feel.tap(); paint(); });
  paint();
  const scores = h("div", { class: "ws-pscores" }, (m.scores || []).map(([n, sc]) => h("span", {}, n + " ", h("b", {}, String(sc)))));
  ctx.screen(h("div", { class: "c3p ws-p" }, scores, h("div", { class: "ws-pframe" }, view, zoomBtns), info, rackEl,
    h("div", { class: "c3p-row" }, bigBtn("Shuffle", () => { pend.clear(); sel = null; rack = rack.map((l) => [Math.random(), l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); feel.tap(); paint(); }, "line small"),
      bigBtn(pend.size ? "Take back" : "Swap", () => { if (pend.size) { pend.clear(); paint(); return; } if (done || m.bag < 7) { feel.bad(); return; } done = true; ctx.answer(m.id, "swap"); }, "line small"),
      bigBtn("Pass", () => { if (done) return; done = true; ctx.answer(m.id, "pass"); }, "line small"), playBtn)));
}

export const C3_LOOKS = { bscap, bsfleet, bsfire, bsvolley, motive, wsrack };
