// Phone controls for Broadside, Motive and Wordsmith (Classic hub). Same shape as phone/table.js looks: look(m, ctx).
import { worth } from "../lib/wordstage.js";
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { chartSvg, FLEET, coord, shipSvg } from "../lib/classic3.js";
import { SUSPECTS, WEAPONS, ROOMS, BY, clueCard, artEl } from "../lib/motiveart.js";
import { N as WN, VAL, BONUS, bonusSvg, readMove } from "../lib/wordsmith.js";

const felt = (name) => { document.body.classList.add("on-felt"); document.body.dataset.felt = name; };
const title = (t, cls = "") => (t ? h("h2", { class: "c3p-title " + cls }, t) : null);
const note = (t) => (t ? h("p", { class: "explain center c3p-note" }, t) : null);
const bigBtn = (label, onclick, cls = "") => h("button", { type: "button", class: "c3p-btn " + cls, onclick }, label);
const cellsOf = (st, len, v) => { const r = Math.floor(st / 10), c = st % 10; if (v ? r + len > 10 : c + len > 10) return null; return Array.from({ length: len }, (_, k) => (v ? st + k * 10 : st + k)); };

/* ---------- Broadside: place your fleet (drag a ship to move it, tap it to turn it) ---------- */
function bsfleet(m, ctx) {
  felt("navy");
  let lay = m.layout.map((x) => x.slice()), sel = null, done = false;
  const wrap = h("div", { class: "c3p-chartwrap" });
  const s = Math.floor(Math.min(window.innerWidth - 40, 380, window.innerHeight - 300) / 10.8);
  const okAt = (k, st, v) => { const c = cellsOf(st, FLEET[k][1], v); if (!c) return false; const used = new Set(); lay.forEach(([a, vv], j) => { if (j !== k) cellsOf(a, FLEET[j][1], !!vv).forEach((x) => used.add(x)); }); return c.every((x) => !used.has(x)); };
  const shipAt = (i) => lay.findIndex(([a, v], k) => cellsOf(a, FLEET[k][1], !!v).includes(i));
  let pad = 0, preview = null;
  const paint = () => {
    const ships = lay.map(([a, v], k) => ({ cells: [preview && preview.k === k ? preview.st : a], len: FLEET[k][1], vert: preview && preview.k === k ? preview.v : !!v,
      style: { fill: sel === k ? "rgba(246,220,156,.5)" : "rgba(246,220,156,.22)", stroke: sel === k ? "#fff4d0" : "#e2c07f", sw: sel === k ? 3 : 2 } }));
    const c = chartSvg(s, { ships }); pad = c.pad;
    wrap.innerHTML = c.svg;
  };
  const cellFromPoint = (x, y) => { const r = wrap.firstChild.getBoundingClientRect(), sc = r.width / (s * 10 + pad + 4); const cx = Math.floor(((x - r.left) / sc - pad) / s), cy = Math.floor(((y - r.top) / sc - pad) / s); return cx >= 0 && cx < 10 && cy >= 0 && cy < 10 ? cy * 10 + cx : -1; };
  let d = null;
  wrap.addEventListener("pointerdown", (e) => {
    if (done) return;
    const i = cellFromPoint(e.clientX, e.clientY), k = i >= 0 ? shipAt(i) : -1; if (k < 0) return;
    sel = k; feel.tick();
    const [a, v] = lay[k];
    d = { k, x0: e.clientX, y0: e.clientY, moved: false, off: v ? Math.floor(i / 10) - Math.floor(a / 10) : (i % 10) - (a % 10), v: !!v };
    wrap.setPointerCapture(e.pointerId); paint();
  });
  wrap.addEventListener("pointermove", (e) => {
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 8) return;
    d.moved = true;
    const i = cellFromPoint(e.clientX, e.clientY); if (i < 0) return;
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
  wrap.addEventListener("pointerup", () => up(false));
  wrap.addEventListener("pointercancel", () => up(true));
  const shuffle = () => { // keep the same ships, new spots
    for (let n = 0; n < 500; n++) { const k = Math.floor(Math.random() * 5), v = Math.random() < .5, st = Math.floor(Math.random() * 100); if (okAt(k, st, v)) lay[k] = [st, v ? 1 : 0]; }
    sel = null; feel.tap(); paint();
  };
  paint();
  ctx.screen(h("div", { class: "c3p" }, title("Place your fleet"), note("Drag a ship to move it. Tap it to turn it."), wrap,
    h("div", { class: "c3p-legend" }, FLEET.map(([n, l]) => { const sp = h("span"); sp.innerHTML = `<svg width="${l * 13}" height="14">${shipSvg(l, 13, { y: 0, sw: 1.2 })}</svg>`; return h("span", { class: "c3p-leg" }, sp, n); })),
    h("div", { class: "c3p-row" }, bigBtn("Shuffle", shuffle, "line"), bigBtn("Ready", () => { if (done) return; done = true; feel.good(); ctx.answer(m.id, JSON.stringify(lay)); }, "gold"))));
}

/* ---------- Broadside: aim and fire ---------- */
function bsfire(m, ctx) {
  felt("navy");
  const shots = new Map(m.shots), sunk = (m.sunk || []).map(([a, l, v]) => ({ cells: [a], len: l, vert: !!v, sunk: true }));
  let aim = null, done = false;
  const s = Math.floor(Math.min(window.innerWidth - 40, 380, window.innerHeight - 300) / 10.8);
  const wrap = h("div", { class: "c3p-chartwrap" });
  const fire = bigBtn("Tap a square", () => { if (aim == null || done) return; done = true; feel.thunk(); ctx.answer(m.id, String(aim)); }, "gold big");
  fire.disabled = true;
  let pad = 0;
  const paint = () => { const c = chartSvg(s, { marks: shots, ships: sunk, cross: aim }); pad = c.pad; wrap.innerHTML = c.svg; };
  wrap.addEventListener("click", (e) => {
    if (done) return;
    const r = wrap.firstChild.getBoundingClientRect(), sc = r.width / (s * 10 + pad + 4);
    const cx = Math.floor(((e.clientX - r.left) / sc - pad) / s), cy = Math.floor(((e.clientY - r.top) / sc - pad) / s);
    if (cx < 0 || cx > 9 || cy < 0 || cy > 9) return;
    const i = cy * 10 + cx; if (shots.has(i)) { feel.bad(); return; }
    aim = i; feel.tick(); paint(); fire.disabled = false; fire.textContent = `Fire at ${coord(i)}`;
  });
  paint();
  // your own fleet, small, with the enemy's shots on it
  const mine = h("div", { class: "c3p-mine" });
  const myShips = (m.mine || []).map(([a, l, v, k]) => ({ cells: [a], len: l, vert: !!v, sunk: !!k, style: { sw: 1, fill: "rgba(246,220,156,.2)" } }));
  mine.innerHTML = chartSvg(11, { ships: myShips, marks: new Map(m.hitsOnMe || []), labels: false }).svg;
  const hitsOnMe = (m.hitsOnMe || []).filter(([, k]) => k === "h").length;
  ctx.screen(h("div", { class: "c3p" }, title(`Aim at ${m.foe || "their"}'s fleet`), note("Tap a square, then fire."), wrap, fire,
    h("div", { class: "c3p-minerow" }, mine, h("div", {}, h("div", { class: "c3p-lbl" }, "Your fleet"), h("p", {}, hitsOnMe ? `${m.foe} has hit you ${hitsOnMe} time${hitsOnMe === 1 ? "" : "s"}.` : "Not a scratch yet."), h("p", { class: "dim" }, "Only you can see your ships.")))));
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

export const C3_LOOKS = { bsfleet, bsfire, motive, wsrack };
