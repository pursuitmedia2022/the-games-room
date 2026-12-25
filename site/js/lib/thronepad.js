// Outrank: The Empty Throne in your hand: choosing a character, and moving a courtier on a small round board with your own door at the
// bottom. The phones use both (phone/throne.js), and so does the TV page: the chooser at the start, and the board when somebody plays
// on their own on a phone's own screen, where the room is too small to tap.
import { h } from "./util.js";
import { courtier, shield } from "./thronestage.js";
import { COURTIERS, WHO } from "../data/courtiers.js";
import { reach, spotOf, doorTiles, RINGS, THRONE, HAND, TITLE } from "./court.js";

/* ---------- who will you be? ---------- */
/** All eight, as cards. taken: { character: player's name }. tv: a tap picks straight away; otherwise a gold button says yes. onpick(id).
 *  Returns { el, take(taken), pick() -> the one chosen }. */
export function chooser({ title, note = "", taken = {}, tv = false, beaten = "", onpick } = {}) {
  let cur = null, done = false, wake = null;
  const cards = COURTIERS.map((c) => h("button", { type: "button", class: "th-who", style: { "--c": c.col }, "aria-label": c.name, onclick: () => tap(c.id), onfocus: () => tv && look(c.id), onpointerenter: () => tv && look(c.id) }, courtier(c.id, tv ? 118 : 74), h("b", {}, c.name), h("small", {})));
  const hello = h("p", { class: "th-hello" }, note), go = h("button", { type: "button", class: "th-go", disabled: true, onclick: () => cur && yes(cur) }, "Pick one");
  const el = h("div", { class: "th-choose" + (tv ? " tv" : "") }, h("h2", {}, title), h("div", { class: "th-whos" }, cards), hello, tv ? null : go);
  const look = (id) => { if (done) return; hello.textContent = `\u201C${WHO[id].hello}\u201D`; cards.forEach((c, i) => { const on = COURTIERS[i].id === id; c.classList.toggle("on", on); c.firstChild.mood(on ? "talk" : "calm"); }); };
  const yes = (id) => { if (done || taken[id]) return; done = true; onpick?.(id); wake?.(id); };
  function tap(id) { if (taken[id]) return; if (tv) return wake && yes(id); cur = id; look(id); go.disabled = false; go.textContent = `Be ${WHO[id].name}`; }
  function take(t) { taken = { ...t }; cards.forEach((c, i) => { const by = taken[COURTIERS[i].id]; c.classList.toggle("gone", !!by); c.disabled = !!by; c.lastChild.textContent = by || ""; }); if (cur && taken[cur] && !done) { cur = null; go.disabled = true; go.textContent = "Pick one"; hello.textContent = "Too slow. Somebody else got there first."; } }
  take(taken); if (beaten && WHO[beaten]) hello.textContent = `Too slow. Somebody else is ${WHO[beaten].name}.`;
  return { el, take, pick: () => new Promise((r) => { wake = r; cards[0].focus({ preventScroll: true }); addEventListener("gamesroom:leave", () => r(null), { once: true }); }) };
}

/* ---------- your move ---------- */
const EDGE = [8, 6.64, 5.195, 3.75, 2.344], MID = [7.32, 5.92, 4.47, 3.05];
const SHIELD = "M-.52-.62Q-.26-.56 0-.74Q.26-.56 .52-.62Q.58 .22 0 .7Q-.58 .22-.52-.62Z", CROWN = "M-.28 .14L-.34-.24L-.14-.06L0-.34L.14-.06L.34-.24L.28 .14Z";
/** The board as everybody at this door sees it. v = what the TV sent (view() in games/table/outrank.js). done({ id, to } or null for staying put). */
export function pad(v, done) {
  const g = { doors: v.doors, pieces: v.pcs.map(([id, s, at, n, k]) => ({ id, s, at, n, k: !!k })) }, me = v.me, who = v.who[me], mine = g.pieces.filter((p) => p.s === me), turn = .25 - (v.doors[me] * 4 + 2) / 32;
  let sel = null, to = null, over = false;
  const xy = (R, a) => { const q = (a + turn) * 2 * Math.PI; return [Math.cos(q) * R, Math.sin(q) * R]; }, spot = (t) => (t === THRONE ? [0, 0] : xy(MID[spotOf(t).r], spotOf(t).a)), f = (p) => p.map((x) => x.toFixed(3)).join(" ");
  const ring = (R, r, a, b) => `M${f(xy(R, a))}A${R} ${R} 0 0 1 ${f(xy(R, b))}L${f(xy(r, b))}A${r} ${r} 0 0 0 ${f(xy(r, a))}Z`;
  const tile = (t) => { if (t === THRONE) return "M-2.1 0A2.1 2.1 0 1 1 2.1 0A2.1 2.1 0 1 1-2.1 0Z"; const { r, a } = spotOf(t), w = .5 / RINGS[r]; return ring(EDGE[r] - .04, EDGE[r + 1] + .04, a - w * .98, a + w * .98); };
  const floor = Array.from({ length: 80 }, (_, t) => { const { r, a } = spotOf(t); return `<path d="${tile(t)}" fill="${(Math.floor(a * RINGS[r]) + r) % 2 ? "#f1e4c8" : "#8a2438"}"/>`; }).join("");
  const doors = v.doors.map((d, s) => { const [a] = doorTiles(d); return `<path d="${ring(8.55, 8.05, a / 32, (a + 4) / 32)}" fill="${WHO[v.who[s]].col}"/>`; }).join("");
  const art = h("div", { class: "th-map" }), cards = h("div", { class: "th-row" }), say = h("p", { class: "th-note" });
  const go = h("button", { type: "button", class: "th-go", onclick: () => { if (over || !sel || to == null) return; over = true; done({ id: sel.id, to }); } }), stay = h("button", { type: "button", class: "th-stay", onclick: () => { if (over) return; over = true; done(null); } }, "Stay put");
  const can = (p) => (p ? reach(g, p) : []), foe = (t) => g.pieces.find((p) => p.at === t && p.s !== me);
  function paint() {
    const ways = can(sel), drawn = g.pieces.filter((p) => p.at !== null && p.at !== HAND).map((p) => { const [x, y] = spot(p.at), own = p.s === me, z = p.at === THRONE ? 1.7 : own ? 1.22 : 1.08, c = WHO[v.who[p.s]].col;
      return `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${z})" class="${p === sel ? "sel" : ""}"><path d="${SHIELD}" fill="${p.n ? "#fff6e0" : c}" stroke="${p === sel ? "#fff" : "#e2a93a"}" stroke-width="${p === sel ? .17 : .1}"/>${p.n ? `<text y=".27" text-anchor="middle" fill="${c}">${p.n}</text>` : `<path d="${CROWN}" fill="#ffdf8c"/>`}${own && p.k ? '<circle cx=".46" cy="-.56" r=".2" fill="#d8324a" stroke="#fff" stroke-width=".06"/>' : ""}</g>`; }).join("");
    const [hx, hy] = to != null ? spot(to) : [0, 0];
    art.innerHTML = `<svg viewBox="-8.7 -8.7 17.4 17.4" role="img" aria-label="The board. Your door is at the bottom."><circle r="8.62" fill="#3a1220"/>${floor}<circle r="2.3" fill="#c9962e"/><circle r="2.1" fill="#f7ecd2"/>${doors}<path d="M-.75 1V-.75Q0-1.75 .75-.75V1Z" fill="#c02040" stroke="#e2a93a" stroke-width=".22"/><path d="M-.95 .3V1.05H.95V.3" fill="none" stroke="#e2a93a" stroke-width=".26" stroke-linecap="round"/>${ways.map((t) => `<path class="can${foe(t) ? " foe" : ""}${t === to ? " on" : ""}" d="${tile(t)}"/>`).join("")}${drawn}${to != null ? `<circle class="aim" cx="${hx.toFixed(2)}" cy="${hy.toFixed(2)}" r="${to === THRONE ? 2 : 1}"/>` : ""}</svg>`;
    cards.replaceChildren(...mine.map((p) => { const b = h("button", { type: "button", class: "th-pick" + (p === sel ? " sel" : "") + (p.at === null ? " gone" : p.at >= 0 ? " out" : ""), "aria-label": TITLE[p.n], onclick: () => take(p) }, shield(who, p.n, 54)); b.disabled = !can(p).length; return b; }));
    const T = sel && TITLE[sel.n], rival = to != null && foe(to);
    go.disabled = to == null; go.textContent = !sel ? "Pick a courtier" : to == null ? "Pick a gold tile" : to === THRONE ? `${T} to the throne` : rival ? `Send the ${T} in` : sel.at === HAND ? `Send the ${T}` : `Move the ${T}`;
    say.textContent = rival ? `${v.names[rival.s]}\u2019s ${rival.n ? TITLE[rival.n] : "mystery courtier"} is ${to === THRONE ? "sitting there" : "standing there"}. If they stay, you fight.` : sel?.k ? `Everybody has seen this ${T}.` : sel ? `Only you know this is your ${T}.` : "Tap one of yours, on the board or below.";
  }
  function take(p) { if (over) return; sel = sel === p ? null : p; to = null; paint(); }
  art.addEventListener("pointerdown", (e) => {
    if (over) return; const b = art.getBoundingClientRect(), k = 17.4 / b.width, x = (e.clientX - b.x) * k - 8.7, y = (e.clientY - b.y) * k - 8.7;
    const near = (l, max) => l.map((t) => { const [a, c] = spot(t.at ?? t); return [Math.hypot(a - x, c - y) - ((t.at ?? t) === THRONE ? 1.2 : 0), t]; }).filter(([d]) => d < max).sort((p, q) => p[0] - q[0])[0]?.[1];
    const t = sel && near(can(sel), 1.25); if (t !== undefined && t !== null) { to = t; return paint(); }
    const p = near(mine.filter((q) => q.at !== null && q.at >= 0 && can(q).length), 1.3); if (p) take(p);
  });
  paint();
  return h("div", { class: "th-pad" }, art, h("div", { class: "th-side" }, h("h2", {}, `Your move, ${WHO[who].short}`), say, cards, go, stay));
}
/** The same thing over the TV page, for somebody playing on their own on a phone's own screen. Resolves the move, or null. */
export const movePad = (body, v) => new Promise((r) => { const box = h("div", { class: "th-over-pad" }, pad(v, (m) => fin(m))), fin = (m) => { box.remove(); removeEventListener("gamesroom:leave", bye); r(m); }, bye = () => fin(null); addEventListener("gamesroom:leave", bye); body.append(box); });
