// Outrank phone screens (Kevin 2026-12-06): set up your army in secret, then move/attack from your own side of the
// field. Only your own ranks (and enemy pieces that have fought) are ever shown on your phone.
// rfsetup / rfmove answer the TV's ask; rfIdle(m, screen) is the waiting screen (t: "rf") with the last fight.
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { COLS, ROWS, UNITS, BY, SIDES, TOWERS, ICONS, iconSvg, pieceSvg } from "../lib/rankart.js";
import { randomSetup, cellName } from "../lib/rankfile.js";

const NN = COLS * ROWS;
const felt = () => { document.body.classList.add("on-felt"); document.body.dataset.felt = "slate"; };
const title = (t) => h("h2", { class: "c3p-title" }, t);
const note = (t) => h("p", { class: "explain center c3p-note" }, t);
const btn = (label, onclick, cls = "gold") => h("button", { type: "button", class: "c3p-btn " + cls, onclick }, label);
const cellW = () => Math.max(26, Math.min(40, Math.floor((Math.min(window.innerWidth, 440) - (window.innerHeight > window.innerWidth ? 52 : 28)) / COLS) - 2));
let gid = 0;
const tile = (s, u, w, o = {}) => pieceSvg(s, u, w, { ...o, gid: "p" + gid++ });
const unitLine = (s, u, extra) => {
  const x = BY[u];
  return h("div", { class: "rfp-info" }, h("span", { html: tile(s, u, 40) }), h("div", {}, h("b", {}, `${x.rank ? x.rank + " · " : ""}${x.name}`), h("span", {}, extra || x.tip || "Beats any lower rank. Equal ranks both fall.")));
};

/** The field from this side's point of view (your army at the bottom). */
function field(m, { sel = -1, dests = [], onTap } = {}) {
  const w = cellW(), s = m.side;
  const at = new Map((m.cells || []).map(([i, ps, u, k]) => [i, { s: ps, u, k }]));
  const last = m.last || [];
  const grid = h("div", { class: "rfp-field", style: { gridTemplateColumns: `repeat(${COLS}, ${w}px)`, gridAutoRows: Math.round(w * 1.22) + "px" } });
  for (let v = 0; v < NN; v++) {
    const i = s === 1 ? NN - 1 - v : v, p = at.get(i);
    const cls = ["rfp-cell"];
    if (TOWERS.has(i)) cls.push("tower");
    if (dests.includes(i)) cls.push("dest");
    if (i === sel) cls.push("sel");
    if (last.includes(i)) cls.push("last");
    const c = h("div", { class: cls.join(" "), "data-i": i, html: TOWERS.has(i) ? `<svg viewBox="0 0 100 100" width="${w * .7}" height="${w * .7}" style="color:#e2c07f88">${ICONS.tower}</svg>` : p ? tile(p.s, p.u || null, w - 2, { known: p.k && p.s !== s, sel: i === sel }) : "" });
    grid.append(c);
  }
  if (onTap) grid.addEventListener("click", (e) => { const c = e.target.closest(".rfp-cell"); if (c) onTap(Number(c.dataset.i)); });
  return grid;
}
function tallyEl(m) {
  const t = new Map(m.tally || []);
  return h("div", { class: "rfp-tally" }, UNITS.map((u) => { const n = t.get(u.id) ?? u.n; return h("div", { class: "rf-tl" + (n ? "" : " gone") }, h("span", { html: iconSvg(u.id, 22) }), h("span", {}, u.name), h("em", {}, `${n}/${u.n}`)); }));
}
function duelEl(m) {
  if (!m.duel) return null;
  const [au, du, as, r] = m.duel;
  const aw = r === "a", dw = r === "d";
  return h("div", { class: "rfp-duel" },
    h("span", { class: aw ? "" : "lose", html: tile(as, au, 76) }), h("i", {}, "vs"), h("span", { class: dw ? "" : "lose", html: tile(1 - as, du, 76) }));
}

/* ---------- setup: tap two pieces to swap them ---------- */
function rfsetup(m, ctx) {
  felt();
  let lay = m.setup.slice(), sel = -1, done = false;
  const s = m.side, w = Math.min(cellW() - 2, 40);
  const grid = h("div", { class: "rfp-set", style: { gridTemplateColumns: `repeat(${COLS}, ${w}px)` } });
  const info = h("div", { class: "rfp-infobox" });
  const paint = () => {
    grid.replaceChildren(...[2, 1, 0].flatMap((row) => Array.from({ length: COLS }, (_, c) => {
      const k = row * COLS + c;
      return h("button", { type: "button", class: "rfp-sc" + (k === sel ? " sel" : ""), "data-k": k, html: tile(s, lay[k], w, { sel: k === sel }) });
    })));
    info.replaceChildren(sel >= 0 ? unitLine(s, lay[sel], (BY[lay[sel]].tip ? BY[lay[sel]].tip + " " : "") + "Tap another piece to swap.") : h("p", { class: "c3p-note center" }, "Tap a piece, then another to swap them. The front line is at the top."));
  };
  grid.addEventListener("click", (e) => {
    if (done) return;
    const b = e.target.closest(".rfp-sc"); if (!b) return;
    const k = Number(b.dataset.k);
    if (sel < 0) { sel = k; feel.tick(); } else if (sel === k) { sel = -1; feel.tap(); } else { [lay[sel], lay[k]] = [lay[k], lay[sel]]; sel = -1; feel.thunk(); }
    paint();
  });
  paint();
  ctx.screen(h("div", { class: "c3p rfp" }, title("Set up your army"), note(`You are the ${SIDES[s].name} army. Your Banner and Traps never move.`), grid,
    h("div", { class: "c3p-lbl" }, "Your side of the field"), info,
    h("div", { class: "c3p-row" }, btn("Shuffle", () => { if (done) return; lay = randomSetup(); sel = -1; feel.tap(); paint(); }, "line")),
    btn("Ready", () => { if (done) return; done = true; feel.good(); ctx.answer(m.id, JSON.stringify(lay)); }, "gold big")));
}

/* ---------- your move: tap a piece, then where it goes ---------- */
function rfmove(m, ctx) {
  felt();
  const moves = m.moves || [], froms = new Set(moves.map(([f]) => f));
  const at = new Map((m.cells || []).map(([i, s, u, k]) => [i, { s, u, k }]));
  let sel = -1, to = -1, done = false, tab = "field";
  const wrap = h("div", { class: "rfp-wrap" });
  const info = h("div", { class: "rfp-infobox" });
  const go = btn("Pick a piece", () => {
    if (done || sel < 0 || to < 0) return; done = true; feel.thunk(); ctx.answer(m.id, `${sel},${to}`);
  }, "gold big");
  const cancel = btn("Army tally", () => { if (sel >= 0) { sel = -1; to = -1; feel.tap(); } else tab = tab === "field" ? "tally" : "field"; paint(); }, "line");
  const paint = () => {
    const dests = sel >= 0 ? moves.filter(([f]) => f === sel).map(([, t]) => t) : [];
    wrap.replaceChildren(tab === "tally" && sel < 0 ? h("div", {}, h("div", { class: "c3p-lbl center" }, `${m.foe}'s army left`), tallyEl(m)) : field(m, { sel, dests: to >= 0 ? [to] : dests, onTap }));
    go.disabled = to < 0;
    const tgt = to >= 0 ? at.get(to) : null;
    go.textContent = to < 0 ? (sel < 0 ? "Pick a piece" : "Now pick a square") : `${tgt ? "Attack" : "Move to"} ${cellName(to)}`;
    cancel.textContent = sel >= 0 ? "Cancel" : tab === "field" ? "Army tally" : "Back to the field";
    info.replaceChildren(sel >= 0 ? unitLine(m.side, at.get(sel).u, to >= 0 ? (tgt ? (tgt.u ? `Attacks a known ${BY[tgt.u].name} (${BY[tgt.u].rank || "–"}).` : `${cellName(to)} is hidden: attack to find out.`) : `Moves to ${cellName(to)}.`) : null)
      : h("p", { class: "c3p-note center" }, "Tap one of your pieces, then where it goes."));
    if (to >= 0) wrap.querySelector(`[data-i="${to}"]`)?.classList.add("on");
  };
  function onTap(i) {
    if (done) return;
    if (sel >= 0 && moves.some(([f, t]) => f === sel && t === i)) { to = to === i ? -1 : i; feel.tick(); paint(); return; }
    if (froms.has(i)) { sel = sel === i && to < 0 ? -1 : i; to = -1; feel.tick(); paint(); return; }
    feel.bad();
  }
  paint();
  ctx.screen(h("div", { class: "c3p rfp" }, title("Your move"), wrap, info, h("div", { class: "c3p-row" }, cancel, go)));
}

/** Waiting screen: the field, the last fight and what's happening on the TV. */
export function rfIdle(m, screen) {
  felt();
  screen(h("div", { class: "c3p rfp" }, h("div", { class: "c3p-lbl center" }, "OUTRANK · " + (SIDES[m.side]?.name || "").toUpperCase() + " ARMY"),
    duelEl(m), h("p", { class: "wait-text center" }, m.text || "Watch the TV."), (m.cells || []).length ? field(m) : null));
}

export const RF_LOOKS = { rfsetup, rfmove };
