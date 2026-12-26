// The controls for Sum of the Gods, shared by the phones (phone/sumgods.js) and the TV when you play alone (games/sum-of-the-gods.js).
// sumPad: marble blocks you join together. Tap a block, a sign, then another block, and the two become one. keyPad: a number to type in.
// platePad: Hercules' weights, on and off the bar. heartPad: Aphrodite's hearts, tapped two at a time.
import { h } from "./util.js";
import { OPS, work, say, PLATES } from "./sums.js";

const ago = (n) => n.toLocaleString("en-AU");
/** One marble block with something carved on it. */
export const blockEl = (text, tag = "div", attrs = {}) => h(tag, { ...attrs, class: `sg-blk ${attrs.class || ""}`, "data-len": Math.min(9, String(text).length) }, h("b", {}, String(text)));
const typed = (e) => ({ "+": "+", "-": "−", "*": "×", x: "×", "/": "÷" })[e.key];
/** Listens to the keyboard for as long as el is on the page. */
function keys(el, on) {
  const key = (e) => { if (!el.isConnected) { if (el._was) window.removeEventListener("keydown", key); return; } el._was = true; if (!e.ctrlKey && !e.metaKey && !e.altKey) on(e); };
  window.addEventListener("keydown", key);
}

/**
 * blocks: the numbers.
 * go(value): the words on the send button (value is null until something has been made). onGo(steps) sends; sound(name): "tap", "join" or "no".
 * Returns { el, work, steps(), stop() }. work is the list of sums so far, for the caller to put where it likes.
 */
export function sumPad({ blocks, go, onGo, sound: noise = () => {}, hint = "Tap a block, a sign, then another block." }) {
  let cells = blocks.map((v) => ({ v, t: ago(v) })), steps = [], past = [], first = -1, op = null, off = false;
  const row = h("div", { class: "sg-blocks", style: { "--n": blocks.length } }), lines = h("div", { class: "sg-work", "aria-live": "polite" });
  const signs = OPS.map((o) => h("button", { type: "button", class: "sg-op", "aria-label": { "+": "plus", "−": "minus", "×": "times", "÷": "divided by" }[o], onclick: () => sign(o) }, o));
  const undo = h("button", { type: "button", class: "sg-undo", onclick: back }, "Undo"), send = h("button", { type: "button", class: "sg-go", onclick: () => { if (!off && steps.length) onGo(steps.slice()); } });
  const el = h("div", { class: "sg-pad" }, row, h("div", { class: "sg-ops" }, signs), h("div", { class: "sg-acts" }, undo, send));
  const btns = blocks.map((_, i) => { const b = blockEl("", "button", { type: "button", onclick: () => tap(i) }); row.append(b); return b; });
  let moan = "";
  function paint() {
    cells.forEach((c, i) => { const b = btns[i]; b.classList.toggle("gone", !c); b.classList.toggle("on", i === first); b.classList.toggle("made", !!c?.made); b.disabled = off || !c; const t = c ? c.t : ""; b.firstChild.textContent = t; b.dataset.len = Math.min(9, t.length); });
    signs.forEach((s, i) => { s.classList.toggle("on", OPS[i] === op); s.disabled = off || first < 0; });
    undo.disabled = off || (!past.length && first < 0); send.disabled = off || !steps.length;
    const last = steps[steps.length - 1]; send.textContent = go(last ? work(...last) : null);
    const now = first >= 0 ? `${cells[first].t} ${op || ""}` : "";
    lines.replaceChildren(...steps.slice(-3).map((s) => h("div", {}, say(s))), h("div", { class: moan ? "sg-moan" : "sg-now" }, moan || (now && (op || !steps.length) ? now : steps.length ? "" : hint)));
  }
  function tap(i) {
    if (off || !cells[i]) return; moan = "";
    if (first < 0 || !op) { first = first === i ? -1 : i; noise("tap"); return paint(); }
    if (first === i) { op = null; noise("tap"); return paint(); }
    const a = cells[first], b = cells[i], v = work(a.v, op, b.v);
    if (v === null) { moan = op === "−" ? "You can’t go below zero." : "That doesn’t divide evenly."; op = null; noise("no"); return paint(); }
    past.push([cells.slice(), steps.slice()]); steps.push([a.v, op, b.v]);
    cells[i] = { v, made: true, t: ago(v) }; cells[first] = null; first = i; op = null;
    noise("join"); paint(); btns[i].classList.remove("pop"); void btns[i].offsetWidth; btns[i].classList.add("pop"); if (!el.closest(".phone")) btns[i].focus({ preventScroll: true });
  }
  function sign(o) { if (off || first < 0) return; op = op === o ? null : o; moan = ""; noise("tap"); paint(); }
  function back() { if (off) return; moan = ""; if (op) op = null; else if (first >= 0 && !(past.length && cells[first].made)) first = -1; else if (past.length) { [cells, steps] = past.pop(); first = -1; } noise("tap"); paint(); }
  keys(el, (e) => { const o = typed(e); if (o) { e.preventDefault(); sign(o); } else if (e.key === "Backspace") { e.preventDefault(); back(); } });
  paint();
  return { el, work: lines, steps: () => steps.slice(), stop() { off = true; paint(); } };
}

/** Type a whole number. onGo(number). Returns { el, out, value(), clear(), stop() }; out shows what has been typed. */
export function keyPad({ onGo, sound: noise = () => {}, label = "Send" }) {
  let t = "", off = false; const out = h("div", { class: "sg-typed", "aria-live": "polite" });
  const add = (d) => { if (off || t.length > 4) return; t = t === "0" ? d : t + d; noise("tap"); paint(); }, del = () => { if (off || !t) return; t = t.slice(0, -1); noise("tap"); paint(); }, done = () => { if (!off && t) onGo(+t); };
  const back = h("button", { type: "button", class: "sg-key del", "aria-label": "Delete", onclick: del }, "⌫"), send = h("button", { type: "button", class: "sg-go", onclick: done }, label);
  const el = h("div", { class: "sg-keys" }, [..."1234567890"].map((d) => h("button", { type: "button", class: `sg-key k${d}`, onclick: () => add(d) }, d)), back, send);
  function paint() { out.textContent = t || "?"; out.classList.toggle("empty", !t); send.disabled = off || !t; back.disabled = off || !t; }
  keys(el, (e) => { if (/^\d$/.test(e.key)) { e.preventDefault(); add(e.key); } else if (e.key === "Backspace") { e.preventDefault(); del(); } else if (e.key === "Enter" && t && !(document.activeElement?.matches(".sg-key"))) { e.preventDefault(); done(); } });
  paint();
  return { el, out, value: () => (t ? +t : null), clear() { t = ""; paint(); }, stop() { off = true; el.querySelectorAll("button").forEach((b) => (b.disabled = true)); } };
}

const RUBBER = ["#c8322c", "#1f6fe5", "#c98d10", "#18a04a", "#8a3fe0", "#d6601a", "#55607a"];
/** One weight from the rack: i is its place in PLATES. */
export const plateEl = (i, tag = "div", attrs = {}) => h(tag, { ...attrs, class: `sg-plate ${attrs.class || ""}`, style: { "--k": RUBBER[i] } }, h("b", {}, PLATES[i]));
/** Tap plates on and off the bar. onGo(places of the plates) sends, onChange(places) says what is on the bar now. Returns { el, on(), stop() }. */
export function platePad({ onGo, onChange = () => {}, sound: noise = () => {}, label = "Lift it!" }) {
  const on = []; let off = false;
  const btns = PLATES.map((n, i) => plateEl(i, "button", { type: "button", "aria-label": `${n} kilos`, onclick: () => { if (off) return; const k = on.indexOf(i); k < 0 ? on.push(i) : on.splice(k, 1); noise(k < 0 ? "join" : "tap"); paint(); onChange(on.slice()); } }));
  const send = h("button", { type: "button", class: "sg-go", onclick: () => { if (!off && on.length) onGo(on.slice()); } }, label), el = h("div", { class: "sg-rack" }, h("div", { class: "sg-plates" }, btns), send);
  function paint() { btns.forEach((b, i) => { b.classList.toggle("on", on.includes(i)); b.setAttribute("aria-pressed", on.includes(i)); b.disabled = off; }); send.disabled = off || !on.length; }
  paint(); return { el, on: () => on.slice(), stop() { off = true; paint(); } };
}

const HEART = '<svg viewBox="0 0 118 106" aria-hidden="true"><path class="hp" d="M59 102C18 70 4 52 4 31C4 14 17 4 32 4C44 4 54 11 59 21C64 11 74 4 86 4C101 4 114 14 114 31C114 52 100 70 59 102Z"/><path class="hs" d="M18 30C18 20 26 15 34 15"/></svg>';
/**
 * Eight hearts. onPair(a, b): two of them have been tapped; leave it out for hearts that are only there to look at.
 * set(numbers, how): what is on the board now (null = an empty place). sulk(ms): no tapping for a moment. Returns { el, set, sulk, stop }.
 */
export function heartPad({ onPair = null, sound: noise = () => {} } = {}) {
  let list = [], first = -1, off = false, sulking = 0; const row = h("div", { class: "sg-hearts" });
  const btns = Array.from({ length: 8 }, (_, i) => { const b = h(onPair ? "button" : "div", { class: "sg-heart gone", type: onPair ? "button" : null, onclick: onPair ? () => tap(i) : null }, h("i", { html: HEART }), h("b")); row.append(b); return b; });
  const paint = () => btns.forEach((b, i) => { b.classList.toggle("on", i === first); if (onPair) b.disabled = off || !!sulking || list[i] == null; });
  function tap(i) { if (off || sulking || list[i] == null) return; if (first < 0 || first === i) { first = first === i ? -1 : i; noise("tap"); return paint(); } const a = list[first], b = list[i]; first = -1; paint(); onPair(a, b); }
  return {
    el: row,
    set(next) {
      const had = row.contains(document.activeElement); if (first >= 0 && next[first] !== list[first]) first = -1;
      next.forEach((n, i) => { const b = btns[i], was = list[i] ?? null; if (n === was) return; b.classList.remove("gone", "new", "won"); void b.offsetWidth; if (n === null) b.classList.add("won"); else { b.lastChild.textContent = n; b.classList.add("new"); } });
      list = next.slice(); paint(); if (had && document.activeElement?.disabled !== false) btns.find((b) => !b.disabled)?.focus({ preventScroll: true });
    },
    sulk(ms) { clearTimeout(sulking); row.classList.add("sulk"); sulking = setTimeout(() => { sulking = 0; row.classList.remove("sulk"); paint(); }, ms); paint(); }, stop() { off = true; paint(); },
  };
}
