// LAST CARD! on the phone (Kevin 2026-12-12): your secret hand. The TV sends { t: "lc", step: "hand" } every time the
// table changes; on your go the playable cards lift and glow. Tap one to play it (wilds ask for a colour, SWITCHEROO
// asks who to swap with). LAST CARD! lights up when you're about to go down to one; CATCH! when someone forgot.
import { h, countdown } from "../lib/util.js";
import { feel } from "./kit.js";
import { cardHTML, icon, word, COL, COLOURS, isWild } from "../lib/lastcard.js";

let lastTurn = "";
const cardW = () => {
  const land = innerWidth > innerHeight;
  return Math.round(land ? Math.min(92, innerHeight * 0.24) : Math.min(96, (innerWidth - 40) / 4.3));
};
const html = (s, cls = "") => { const el = h("div", { class: cls }); el.innerHTML = s; return el; };

export function lastcard(m, ctx) {
  document.body.classList.remove("on-felt");
  document.body.classList.toggle("lc-playing", m.step === "hand");
  if (m.step === "res") {
    if (m.won) feel.good(); else feel.thunk();
    return ctx.screen(h("div", { class: "lc-pres" }, html(word(m.won ? "KAPOW!" : `${esc(m.winner)} wins`, m.won ? 72 : 44, m.won ? "#ffe14d" : "#fff", -6)),
      h("p", { class: "wait-text" }, m.won ? `You won hand ${m.hand} of ${m.of}! +${m.pts}` : `Hand ${m.hand} of ${m.of} goes to ${m.winner}.`),
      h("div", { class: "pk-res-score" }, `Score ${Number(m.score || 0).toLocaleString()}`)));
  }
  if (m.step !== "hand") return ctx.screen(h("div", { class: "wait" }, h("p", { class: "wait-text" }, m.text || "Watch the TV.")));
  hand(m, ctx);
}

function hand(m, ctx) {
  if (m.turn && m.id !== lastTurn) { feel.good(); lastTurn = m.id; }
  const w = cardW();
  let sent = false;
  const send = (obj) => { if (sent) return; sent = true; feel.thunk(); ctx.send(obj); };
  const play = async (i) => {
    const c = m.hand[i];
    if (m.drawn >= 0 && i === m.drawn) {
      const colour = isWild(c) ? await pickColour(ctx, m) : null; if (isWild(c) && !colour) return;
      const target = c.v === "switch" ? await pickTarget(ctx, m) : null; if (c.v === "switch" && !target) return;
      return send({ t: "lck", id: m.id, play: true, c: colour, target });
    }
    const colour = isWild(c) ? await pickColour(ctx, m) : null; if (isWild(c) && !colour) return;
    const target = c.v === "switch" ? await pickTarget(ctx, m) : null; if (c.v === "switch" && !target) return;
    send({ t: "lcp", id: m.id, i, c: colour, target });
  };
  const top = html(cardHTML(m.top, Math.round(w * (innerWidth > innerHeight && innerHeight < 520 ? 0.45 : 0.62)), { paint: isWild(m.top) ? m.colour : null }));
  const bar = m.ms ? clockBar(m.ms, ctx) : null;
  const btns = [];
  if (m.catchName) btns.push(h("button", { type: "button", class: "lc-btn red", onclick: () => { feel.buzz(); ctx.send({ t: "lcc" }); } }, `CATCH ${m.catchName.toUpperCase()}!`));
  if (m.turn && m.drawn >= 0) btns.push(h("button", { type: "button", class: "lc-btn line", onclick: () => send({ t: "lck", id: m.id, play: false }) }, "KEEP IT"));
  else if (m.turn) btns.push(h("button", { type: "button", class: "lc-btn line", onclick: () => send({ t: "lcd", id: m.id }) }, "DRAW"));
  btns.push(h("button", { type: "button", class: "lc-btn gold" + (m.called ? " called" : ""), disabled: !m.call, onclick: () => { feel.good(); ctx.send({ t: "lcl" }); } }, "LAST CARD!"));
  const cards = m.hand.map((c, i) => {
    const ok = m.turn && m.can[i];
    const b = h("button", { type: "button", class: "lc-phc" + (ok ? " ok" : m.turn ? " no" : ""), disabled: !ok, "aria-label": label(c), onclick: () => play(i) });
    b.innerHTML = cardHTML(c, w);
    return b;
  });
  const land = innerWidth > innerHeight && innerHeight < 520;
  const btnRow = h("div", { class: "lc-pbtns" }, btns);
  ctx.screen(h("div", { class: "lc-p" + (land ? " land" : "") }, bar,
    h("div", { class: "lc-ptop" }, h("span", { class: "lc-pst" + (m.turn ? " go" : "") }, m.turn ? (m.drawn >= 0 ? "Play it or keep it?" : "Your go") : `${m.who}'s go`),
      land ? btnRow : null,
      h("span", { class: "lc-ptopc" }, top, html(icon(m.colour, 26)), h("b", { style: { color: COL[m.colour][0] } }, COL[m.colour][2]))),
    land ? null : btnRow,
    h("div", { class: "lc-phand" }, cards)));
}

function pickColour(ctx, m) {
  return new Promise((res) => {
    ctx.screen(h("div", { class: "lc-p" }, h("div", { class: "lc-pst go", style: { textAlign: "center" } }, "Pick the new colour"),
      h("div", { class: "lc-pcols" }, COLOURS.map((c) => { const b = h("button", { type: "button", class: "lc-colbtn", style: { background: COL[c][0] }, onclick: () => res(c) }); b.innerHTML = icon(c, 56) + `<span class="lc-kw" style="font-size:26px;color:#fff;-webkit-text-stroke:4px #111">${COL[c][2]}</span>`; return b; })),
      h("button", { type: "button", class: "lc-btn line", onclick: () => { res(null); hand(m, ctx); } }, "Back")));
  });
}
function pickTarget(ctx, m) {
  return new Promise((res) => {
    ctx.screen(h("div", { class: "lc-p" }, h("div", { class: "lc-pst go", style: { textAlign: "center" } }, "Swap hands with…"),
      h("div", { class: "lc-ptgts" }, m.others.map((o) => h("button", { type: "button", onclick: () => res(o.id) }, h("span", {}, o.name), h("small", {}, `${o.n} cards`)))),
      h("button", { type: "button", class: "lc-btn line", onclick: () => { res(null); hand(m, ctx); } }, "Back")));
  });
}
function clockBar(ms, ctx) {
  const fill = h("div");
  const bar = h("div", { class: "timer" }, fill);
  ctx.clock(countdown(ms, (l) => { fill.style.width = (l / ms) * 100 + "%"; bar.classList.toggle("low", l / ms < 0.25); }, () => {}));
  return bar;
}
const label = (c) => (isWild(c) ? (c.v === "plus4" ? "KABOOM plus 4" : "Wildcard") : `${COL[c.c][2]} ${c.v === "plus2" ? "Double Trouble" : c.v}`);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
