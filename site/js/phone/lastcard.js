// LAST CARD! on the phone (Kevin 2026-12-12): your secret hand. The TV sends { t: "lc", step: "hand" } every time the
// table changes; on your go the playable cards lift and glow. Tap one to play it (wilds ask for a colour, SWITCHEROO
// asks who to swap with). LAST CARD! lights up when you're about to go down to one; CATCH! when someone forgot.
import { h, countdown } from "../lib/util.js";
import { feel } from "./kit.js";
import { cardHTML, icon, word, burst, COL, COLOURS, isWild } from "../lib/lastcard.js";

let lastTurn = "";
const cardW = () => {
  const land = innerWidth > innerHeight;
  return Math.round(land ? Math.min(92, innerHeight * 0.24) : Math.min(118, (innerWidth - 40) / 3.2));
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
  const land = innerWidth > innerHeight && innerHeight < 520;
  const k = land ? 0.5 : 0.62;
  const bar = m.ms ? clockBar(m.ms, ctx) : null;
  // comic look to match the TV (Kevin 2026-12-13): status burst, DRAW! card, top card + colour caption, red arcade dome
  const status = html(m.turn
    ? `<div class="lc-pgo"><div class="lc-pgobg">${burst(land ? 120 : 150, "#ffd21f", "#ff4a2e", 14)}</div><div class="lc-pgow">${word(m.drawn >= 0 ? "PLAY IT OR<br>KEEP IT?" : "YOUR GO!", m.drawn >= 0 ? (land ? 20 : 24) : (land ? 30 : 36), "#fff", -6)}</div></div>`
    : `<div class="lc-pcap">${esc(String(m.who || "").toUpperCase())}'S GO</div>`, "lc-pstat");
  const others = (m.others || []).length ? html((m.others || []).map((o, i) => `<span class="lc-pseat${o.name === m.who ? " on" : ""}" style="--pc:${SEATC[i % SEATC.length]}"><b>${esc(String(o.name).toUpperCase())}</b><i>${o.n}</i></span>`).join(""), "lc-pseats") : null;
  const deckBtn = m.turn
    ? h("button", { type: "button", class: "lc-grab glow" + (m.drawn >= 0 ? " keep" : ""), "aria-label": m.drawn >= 0 ? "Keep it" : "Draw a card", onclick: () => send(m.drawn >= 0 ? { t: "lck", id: m.id, play: false } : { t: "lcd", id: m.id }) })
    : h("div", { class: "lc-grab off", "aria-hidden": "true" });
  deckBtn.innerHTML = `<span class="cd"></span>${m.turn ? `<span class="t">${m.drawn >= 0 ? "KEEP<br>IT!" : "DRAW!"}</span>` : ""}`;
  const topCard = html(cardHTML(m.top, Math.round(w * (land ? 0.62 : 0.8)), { paint: isWild(m.top) ? m.colour : null }), "lc-ptopcard");
  const colBox = html(`<div class="lbl">COLOUR</div><div class="lc-colour" style="color:${COL[m.colour][0]}">${icon(m.colour, land ? 22 : 28)}${COL[m.colour][2]}</div>`, "lc-cbx lc-pcbx");
  colBox.style.background = COL[m.colour][1];
  const dome = h("button", { type: "button", class: "lc-dome" + (m.called ? " called" : ""), "aria-label": "Last card!", disabled: !m.call, onclick: () => { feel.good(); ctx.send({ t: "lcl" }); } });
  dome.innerHTML = `<span class="base"></span><span class="top"></span><span class="t">LAST<br>CARD!</span>`;
  const catchBtn = m.catchName ? h("button", { type: "button", class: "lc-pcatch", onclick: () => { feel.buzz(); ctx.send({ t: "lcc" }); } }, `CATCH ${m.catchName.toUpperCase()}!`) : null;
  const cards = m.hand.map((c, i) => {
    const ok = m.turn && m.can[i];
    const b = h("button", { type: "button", class: "lc-phc" + (ok ? " ok" : m.turn ? " no" : ""), disabled: !ok, "aria-label": label(c), onclick: () => play(i) });
    b.innerHTML = cardHTML(c, w);
    return b;
  });
  // the waiting and pick-a-colour screens keep the table's colour too (skins.js puts the felt back on)
  document.body.style.setProperty("--lc1", COL[m.colour][0] + "55"); document.body.style.setProperty("--lc2", dark(COL[m.colour][0]));
  const tint = h("div", { class: "lc-ptint", style: { background: `radial-gradient(circle at 50% 30%, ${COL[m.colour][0]}55 0, ${dark(COL[m.colour][0])} 60%, #071a11 100%)` } });
  ctx.screen(h("div", { class: "lc-p comic" + (land ? " land" : ""), style: { "--k": k } }, tint, bar,
    h("div", { class: "lc-ptop" }, status, others),
    catchBtn,
    h("div", { class: "lc-ptable" }, h("div", { class: "lc-pdeck" }, deckBtn), h("div", { class: "lc-ppile" }, topCard, colBox), h("div", { class: "lc-pdome" }, dome)),
    h("div", { class: "lc-phand row", style: { "--cw": w + "px" } }, cards)));
  // one overlapping row you swipe sideways (Kevin 2026-12-13): bring the first playable card into view
  const first = cards.find((b) => b.classList.contains("ok"));
  if (first) requestAnimationFrame(() => first.scrollIntoView({ inline: "center", block: "nearest" }));
}
const SEATC = ["#ff4a2e", "#1fa8ff", "#6fd12a", "#ffb31f", "#9b5cff", "#ffd21f", "#ff5fa8"];
const dark = (hex) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.2).toString(16).padStart(2, "0")).join("");

function pickColour(ctx, m) {
  return new Promise((res) => {
    ctx.screen(h("div", { class: "lc-p comic" }, html(word("PICK A COLOUR!", 34, "#ffe14d", -4), "lc-phead"),
      h("div", { class: "lc-pcols" }, COLOURS.map((c) => { const b = h("button", { type: "button", class: "lc-colbtn", style: { background: COL[c][0] }, onclick: () => res(c) }); b.innerHTML = icon(c, 56) + `<span class="lc-kw" style="font-size:26px;color:#fff;-webkit-text-stroke:4px #111">${COL[c][2]}</span>`; return b; })),
      h("button", { type: "button", class: "lc-pback", onclick: () => { res(null); hand(m, ctx); } }, "BACK")));
  });
}
function pickTarget(ctx, m) {
  return new Promise((res) => {
    ctx.screen(h("div", { class: "lc-p comic" }, html(word("SWAP HANDS WITH…", 34, "#ffe14d", -4), "lc-phead"),
      h("div", { class: "lc-ptgts" }, m.others.map((o) => h("button", { type: "button", onclick: () => res(o.id) }, h("span", {}, String(o.name).toUpperCase()), h("small", {}, `${o.n} ${o.n === 1 ? "CARD" : "CARDS"}`)))),
      h("button", { type: "button", class: "lc-pback", onclick: () => { res(null); hand(m, ctx); } }, "BACK")));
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
