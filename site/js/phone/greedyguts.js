// Greedy Guts on the phone (games/greedy-guts.js). The TV sends { t: "gg", step: "table", ... } every time something changes: your secret hand, your own pile,
// your saved cards and the four treasure piles. On your turn, tap a card and then where it goes, or drag it there. Playing a 12 brings up the pranks.
import { h } from "../lib/util.js";
import { ANY, PRANKS, spots } from "../lib/greedyrules.js";
import { drag, feel, runClock } from "./kit.js";
import { felt } from "./table.js";

const card = (v, cls = "") => (v === ANY ? h("div", { class: `gt-card any ${cls}` }) : h("div", { class: `gt-card ${cls}` }, h("b", {}, v)));
const label = (v) => (v === ANY ? "Dragon, any number" : String(v)), cards = (n) => `${n} ${n === 1 ? "card" : "cards"}`;
let last = "", what = ""; // the turn we buzzed for, and the prank being aimed

export function greedyguts(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-greedy";
  if (m.step === "end") {
    last = ""; m.won ? feel.good() : feel.thunk();
    return ctx.screen(h("div", { class: "gp gp-mid" }, h("div", { class: "gp-big" }, m.won ? "You win!" : `${m.who} wins!`), h("p", { class: "gp-line" }, m.won ? "Not a card left. Greedy guts!" : `You had ${cards(m.left)} to go.`)));
  }
  if (m.id && m.id !== last) { if (!last || !m.prank) feel.buzz(); last = m.id; what = ""; }
  if (!m.mine) last = "";
  m.prank && m.id ? pranks(m, ctx) : table(m, ctx);
}
const clock = (m, ctx) => { const i = h("i"), bar = h("div", { class: "pk-bar gp-bar" }, i); if (m.ms) ctx.clock(runClock(m.ms, (f) => { i.style.width = f * m.ms / m.all * 100 + "%"; })); else bar.classList.add("off"); return bar; };

function table(m, ctx) {
  const on = !!m.id && !m.prank, g = { piles: m.piles }; let sel = null, done = false;
  const page = h("div", { class: "gp" }), send = (msg) => { if (done) return; done = true; page.classList.add("sent"); feel.thunk(); ctx.send({ t: "gg", id: m.id, ...msg }); };
  const title = h("div", { class: "gp-title" }, m.mine ? "Your turn" : `${m.who}’s turn`), line = h("p", { class: "gp-line" });
  const go = (s, to) => send({ do: "play", from: s.from, i: s.i, to }), save = (s, to) => send({ do: "save", i: s.i, to });
  const can = (s) => on && s.v !== null && s.v !== undefined && (s.from === "hand" || spots(g, s.v).length > 0);
  const plates = m.piles.map((v, i) => h("button", { type: "button", class: "gp-plate", "data-to": String(i), "aria-label": `Treasure pile ${i + 1}, needs ${v + 1}`, onclick: () => { if (sel && spots(g, sel.v).includes(i)) go(sel, i); } }, h("b", {}, v), h("i", {}, `Needs ${v + 1}`)));
  const src = (s, cls, ...kids) => {
    const b = h("button", { type: "button", class: cls, "aria-label": label(s.v) }, ...kids); b.src = s; if (!can(s)) { b.classList.add("still"); return b; }
    if (spots(g, s.v).length) b.classList.add("go");
    const tap = () => { if (done) return; if (sel && sel.from === "hand" && s.from === "saved") return save(sel, s.i); feel.tap(); if (sel === s) sel = null; else { const at = spots(g, s.v); if (s.from !== "hand" && at.length === 1) return go(s, at[0]); sel = s; } paint(); };
    const under = (e) => { b.style.pointerEvents = "none"; const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-to], [data-save]"); b.style.pointerEvents = ""; if (!el) return null; if (el.dataset.to) return spots(g, s.v).includes(+el.dataset.to) ? el : null; return s.from === "hand" ? el : null; };
    let over = null;
    drag(b, { tap, move(dx, dy, e) { if (done) return; if (sel !== s) { sel = s; paint(); } b.classList.add("drag"); b.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`; const el = under(e); if (el !== over) { over?.classList.remove("over"); el?.classList.add("over"); over = el; if (el) feel.tick(); } },
      end(dx, dy, vx, vy, e) { const el = e && !done ? under(e) : null; over?.classList.remove("over"); over = null; if (el) { b.style.visibility = "hidden"; el.dataset.to ? go(s, +el.dataset.to) : save(s, +el.dataset.save); return; } b.classList.remove("drag"); b.style.transform = ""; sel = null; paint(); } });
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } });
    return b;
  };
  const own = src({ from: "pile", v: m.top }, "gp-own", card(m.top)), kept = m.saved.map(([v, n], i) => { const b = src({ from: "saved", i, v }, "gp-slot", n > 1 ? h("u", {}, n) : null, v === null ? null : card(v)); b.dataset.save = i; if (!can(b.src)) b.addEventListener("click", () => { if (sel?.from === "hand") save(sel, i); }); b.setAttribute("aria-label", `Saved pile ${i + 1}, ${v === null ? "empty" : label(v)}`); return b; });
  const hand = m.hand.map((v, i) => src({ from: "hand", i, v }, "gp-hold", card(v)));
  const paint = () => {
    const at = sel ? spots(g, sel.v) : []; page.classList.toggle("picked", !!sel);
    plates.forEach((b, i) => b.classList.toggle("go", at.includes(i))); kept.forEach((b) => b.classList.toggle("into", sel?.from === "hand"));
    [own, ...kept, ...hand].forEach((b) => b.classList.toggle("sel", b.src === sel));
    line.textContent = !on ? (m.mine ? "Eyes on the TV." : "Plan your next move.") : !sel ? ([own, ...kept, ...hand].some((b) => b.classList.contains("go")) ? "Tap a card, or drag it" : "No card fits. Pick one to save") : sel.from !== "hand" ? "Pick a glowing pile" : at.length ? "Play it, or save it to end your turn" : "Save it to end your turn";
  };
  paint();
  page.append(clock(m, ctx), h("div", { class: "gp-head" }, title, line), h("div", { class: "gp-plates" }, plates),
    h("div", { class: "gp-mine" }, h("div", { class: "gp-lbl", "data-short": `${m.left} left` }, `Your pile: ${m.left} left`), own), h("div", { class: "gp-store" }, h("div", { class: "gp-lbl" }, "Saved for later"), h("div", { class: "gp-row" }, kept)),
    h("div", { class: "gp-cards" }, h("div", { class: "gp-lbl" }, "Your cards"), h("div", { class: "gp-row gp-fan", style: { "--n": m.hand.length } }, hand)));
  page.classList.toggle("wait", !on); ctx.screen(page);
}

function pranks(m, ctx) {
  let done = false; const send = (msg) => { if (done) return; done = true; feel.good(); ctx.send({ t: "gg", id: m.id, do: "prank", ...msg }); };
  const again = () => { feel.tap(); pranks({ ...m, ms: m.ms && Math.max(1000, m.ms - (performance.now() - t0)) }, ctx); }, t0 = performance.now();
  if (!what) return ctx.screen(h("div", { class: "gp gp-mid" }, clock(m, ctx), h("div", { class: "gp-big" }, "You woke him!"), h("p", { class: "gp-line" }, "Pick a prank"),
    h("div", { class: "gp-list" }, m.prank.map((x) => h("button", { type: "button", onclick: () => (x === "draw" ? send({ what: x }) : ((what = x), again())) }, h("strong", {}, PRANKS[x].name), h("small", {}, x === "give" && m.n < 2 ? "Give 1 of your cards to somebody" : PRANKS[x].line))))));
  ctx.screen(h("div", { class: "gp gp-mid" }, clock(m, ctx), h("div", { class: "gp-big" }, what === "give" ? `Who gets ${cards(m.n)}?` : "Swap with who?"), what === "swap" ? h("p", { class: "gp-line" }, `Your top card is ${m.top === ANY ? "a dragon" : m.top}`) : null,
    h("div", { class: "gp-list gp-who" }, m.others.map((o) => h("button", { type: "button", onclick: () => send({ what, at: o.id }) }, what === "swap" ? card(o.top) : null, h("span", {}, h("strong", {}, o.name), h("small", {}, `${o.left} left`))))),
    h("button", { type: "button", class: "gp-back", onclick: () => { what = ""; again(); } }, "Back")));
}
