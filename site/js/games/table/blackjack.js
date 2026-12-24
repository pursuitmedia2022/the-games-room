// BLACKJACK (Casino hub). Redesigned 2026-12-13 from Kevin's concept pick (project files games-room/blackjack,
// bj-a1-flatter-arc + bj-dealer-black-visor):
//  - a real blackjack layout printed on the felt edge to edge: five betting circles on a gentle arc, a gold line,
//    BLACKJACK PAYS 3 TO 2 / DEALER STANDS ON ALL 17s, a chip tray in front of the dealer, the logo in the corners
//  - the Dealer is a black chip with a green visor and a red bow tie; comments come as gold pill bubbles
//  - bets are chip piles with the number above (like Hold'em); each hand's total sits in a pill by its cards
//  - betting has a clock (a gold ring drains round every empty circle) when phones are playing
//  - Hit / Stand / Double / Split; pairs split into two hands (up to four), split aces get one card each
// Everyone plays their hands at the same time (phones in parallel, the TV player on the bottom rail). Dealer stands
// on all 17s, Blackjack pays 3 to 2, no insurance. Phones: phone/blackjack.js ({ t: "bj" } / { t: "bjb" | "bja" }).
import { h, shuffle, countdown, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, confetti } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, phoneTell, party as P } from "../../lib/party.js";
import { chipEl as playerChip } from "../../lib/players.js";
import { shoe, cardEl, chipEl } from "../../lib/cards.js";
import { optionRow } from "../../lib/tablegame.js";
import { sitDown, settle, casinoLines, FREE } from "../../lib/casino.js";
import { CAST } from "../../lib/tablecast.js";
import { play as sound } from "../../lib/fx.js";
import { pile } from "../../lib/chippile.js";
export { pile };

export function value(hand) {
  let t = 0, aces = 0;
  for (const c of hand) { const v = c.r === 1 ? 11 : Math.min(10, c.r); t += v; if (c.r === 1) aces++; }
  while (t > 21 && aces) { t -= 10; aces--; }
  return { total: t, soft: aces > 0 };
}
export const isBJ = (hand) => hand.length === 2 && value(hand).total === 21;
const ten = (c) => Math.min(10, c.r);
/** Can this hand split? Two cards of the same value (10-J-Q-K all count as ten). */
export const canSplit = (hand) => hand.length === 2 && ten(hand[0]) === ten(hand[1]);

export const BET_MS = 15_000, TURN_MS = 15_000;
export const CHIPS = [5, 10, 25, 50, 100, 500];
const MAX_SEATS = 5, MAX_HANDS = 4;
const W = 1600, H = 900;
const fmt = (n) => Number(n || 0).toLocaleString();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });

const LINES = {
  bets: ["Place your bets.", "Chips down, folks.", "Bets in, please.", "Let's see those chips."],
  deal: ["Cards coming out.", "Here we go.", "Good luck, everyone."],
  bj: ["Blackjack! Pays three to two.", "Twenty-one, first two cards. Lovely.", "Blackjack! Somebody's on fire."],
  bust: ["Bust. It happens.", "Over 21. Sorry, friend.", "Too many. Bust."],
  dbl: ["Doubling down. Brave.", "Double it is. One card."],
  split: ["Splitting. Two hands, twice the fun.", "Split them. Good call."],
  dbust: ["Dealer busts! Everybody still in wins.", "Dealer busts. Don't get used to it."],
  dbj: ["Dealer has Blackjack. Sorry, folks."],
  stand: ["Dealer stands on {n}.", "{n}. House stands."],
  sixteen: ["Sixteen against a ten. Brave.", "Fifteen. Hmm."],
};
const decks = new Map();
function line(key, n = "") {
  let d = decks.get(key);
  if (!d || !d.length) { d = shuffle(LINES[key].slice()); decks.set(key, d); }
  return d.pop().replace("{n}", n);
}

/* ---------------- table geometry (1600 x 900 stage) ---------------- */
// Kevin picked the flatter arc: betting circles on a big circle, every printed line concentric with it.
const AR = 1150, ACY = 676 - AR;
const SPOTS = [0, 1, 2, 3, 4].map((k) => {
  const x = 800 + (k - 2) * 300, y = ACY + Math.sqrt(AR * AR - (x - 800) ** 2);
  const nx = (x - 800) / AR, ny = (y - ACY) / AR;
  return { x, y, nx, ny, cx: x - nx * 96, cy: y - ny * (k === 2 ? 96 : 108) };
});
// Which circles to use for n seats (the TV player takes the middle one).
const LAYOUT = { 1: [2], 2: [2, 1], 3: [2, 1, 3], 4: [2, 1, 3, 0], 5: [2, 1, 3, 0, 4] };
const arcPath = (bottom) => { const r = bottom - ACY; const hw = Math.min(r - 1, 900, Math.sqrt(Math.max(0, r * r - (250 - ACY) ** 2))); const yy = ACY + Math.sqrt(r * r - hw * hw); return `M${800 - hw} ${yy} A${r} ${r} 0 0 0 ${800 + hw} ${yy}`; };
const DICE = `<svg aria-hidden="true" viewBox="0 -3 68 66"><defs><linearGradient id="bjgdg" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#fbeac0"/><stop offset=".38" stop-color="#e2c088"/><stop offset=".62" stop-color="#c99f5f"/><stop offset="1" stop-color="#8f6a32"/></linearGradient><mask id="bjgdmb" maskUnits="userSpaceOnUse" x="-5" y="-5" width="74" height="70"><rect x="-5" y="-5" width="74" height="70" fill="#fff"/><g transform="rotate(16 46 17)"><circle cx="38" cy="9" r="2.9" fill="#000"/><circle cx="54" cy="9" r="2.9" fill="#000"/><circle cx="54" cy="17" r="2.9" fill="#000"/><circle cx="54" cy="25" r="2.9" fill="#000"/><circle cx="38" cy="25" r="2.9" fill="#000"/><circle cx="38" cy="17" r="2.9" fill="#000"/></g><g transform="rotate(-14 22 38)"><rect x="6" y="22" width="32" height="32" rx="6.5" fill="#000" stroke="#000" stroke-width="6.4"/></g></mask><mask id="bjgdmf" maskUnits="userSpaceOnUse" x="-5" y="-5" width="74" height="70"><rect x="-5" y="-5" width="74" height="70" fill="#fff"/><g transform="rotate(-14 22 38)"><circle cx="13.5" cy="29.5" r="3.1" fill="#000"/><circle cx="30.5" cy="29.5" r="3.1" fill="#000"/><circle cx="22" cy="38" r="3.1" fill="#000"/><circle cx="13.5" cy="46.5" r="3.1" fill="#000"/><circle cx="30.5" cy="46.5" r="3.1" fill="#000"/></g></mask></defs><g mask="url(#bjgdmb)"><g transform="rotate(16 46 17)"><rect x="31" y="2" width="30" height="30" rx="6.5" fill="url(#bjgdg)"/></g></g><g mask="url(#bjgdmf)"><g transform="rotate(-14 22 38)"><rect x="6" y="22" width="32" height="32" rx="6.5" fill="url(#bjgdg)"/></g></g></svg>`;
const CHIPC = { 5: "#d4b07a", 10: "#c8102e", 25: "#2a8a4a", 50: "#1d5fbf", 100: "#141416", 500: "#6b2fa0" };

// A stretch of a circle concentric with the gold line, passing through y = bottom under the middle (for the printed text).
const conc = (bottom, hw) => { const r = bottom - ACY; const yy = ACY + Math.sqrt(r * r - hw * hw); return `M${800 - hw} ${yy} A${r} ${r} 0 0 0 ${800 + hw} ${yy}`; };
function printSvg(used) {
  const ink = "#c9a466";
  let s = `<svg class="bj-print" viewBox="0 0 1600 900" aria-hidden="true"><defs><path id="bjt1" d="${conc(424, 560)}"/><path id="bjt2" d="${conc(452, 560)}"/></defs>`;
  s += `<path d="${arcPath(676 - 182)}" fill="none" stroke="${ink}" stroke-width="3"/>`;
  s += `<text font-family="Open Sans, sans-serif" font-weight="800" font-size="27" letter-spacing="8" fill="${ink}" opacity=".85"><textPath href="#bjt1" startOffset="50%" text-anchor="middle">BLACKJACK PAYS 3 TO 2</textPath></text>`;
  s += `<text font-family="Open Sans, sans-serif" font-weight="600" font-size="17" letter-spacing="6" fill="${ink}" opacity=".7"><textPath href="#bjt2" startOffset="50%" text-anchor="middle">DEALER STANDS ON ALL 17s</textPath></text>`;
  // (chip tray removed, Kevin 2026-12-13)
  SPOTS.forEach((p, i) => { const on = used.includes(i); s += `<circle cx="${p.x}" cy="${p.y}" r="46" fill="none" stroke="${ink}" stroke-width="2.5" opacity="${on ? 1 : 0.45}"/><circle cx="${p.x}" cy="${p.y}" r="38" fill="none" stroke="${ink}" stroke-width="1" stroke-dasharray="3 4" opacity="${on ? 0.7 : 0.3}"/>`; });
  return s + `</svg>`;
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const len = optionRow("How long?", [{ id: "10", label: "10 hands" }, { id: "20", label: "20 hands" }], "bj-len", "10");
  await intro(ui.body, game, {
    rules: ["Put chips in your circle, then get closer to 21 than the dealer without going over.",
      "Hit for another card, Stand to stop, Double to double your bet for one more card, or Split a pair into two hands.",
      "Dealer stands on all 17s. Blackjack pays 3 to 2. You've got 15 seconds to bet and to make each move.",
      FREE],
    extra: len,
  });
  if (!life.alive) return;
  const people = gamePlayers();
  const party = isParty(people);
  sitDown(people);
  const sitting = people.slice(0, MAX_SEATS);
  for (const p of people.slice(MAX_SEATS)) phoneWait("The table's full (5 seats). Watch this one on the TV!", p.id);
  const seats = sitting.map((p, i) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : i === 0 ? "local" : "phone", bet: 0, last: 0, hands: [], ready: false }));
  const local = seats.find((s) => s.kind === "local");
  if (local) { seats.splice(seats.indexOf(local), 1); seats.unshift(local); } else if (party) { const s = shuffle(seats.slice()); seats.splice(0, seats.length, ...s); }
  const lay = LAYOUT[seats.length];
  seats.forEach((s, i) => { s.spot = SPOTS[lay[i]]; s.at = lay[i]; });
  const T = table(ui, lay);
  const G = { T, seats, local, party, life, hand: 0, limit: +len.value(), cards: shoe(6, 60) };
  while (life.alive && G.hand < G.limit) {
    if (!seats.some((s) => s.p.score >= CHIPS[0])) break;
    if (local && local.p.score < CHIPS[0] && !seats.some((s) => s !== local && s.p.score >= CHIPS[0])) break;
    await playRound(G);
    G.hand++;
  }
  if (!life.alive) return;
  T.stop();
  if (!party && people[0].score > people[0].start) confetti();
  finish(ui.body, game, people, { onAgain: () => play(root, game), lines: casinoLines(people, G.hand) });
}

/* ---------------- the table ---------------- */
function table(ui, used) {
  const stage = h("div", { class: "bj-stage" });
  const wrap = h("div", { class: "bj-wrap" }, h("div", { class: "bj-band" }), stage);
  stage.innerHTML = printSvg(used) + `<div class="bj-dealer" aria-hidden="true">${CAST.bjdealer.svg}</div><div class="bj-shoe" aria-hidden="true"></div><div class="bj-discard" aria-hidden="true"></div>
    <div class="bj-corner l" aria-hidden="true"><span class="d">${DICE}</span><span class="w"><i>THE</i> GAMES ROOM</span></div><div class="bj-corner r" aria-hidden="true"><span class="d">${DICE}</span><span class="w"><i>THE</i> GAMES ROOM</span></div>`;
  const rings = h("div", { class: "bj-rings" });
  const dealer = h("div", { class: "bj-dhand" });
  const layer = h("div", { class: "bj-layer" });
  const bubs = h("div", { class: "bj-bubs", "aria-live": "polite" });
  const rail = h("div", { class: "bj-rail" });
  stage.append(rings, dealer, layer, bubs, rail);
  ui.body.replaceChildren(wrap);
  ui.body.classList.add("bj-body");
  const band = wrap.firstChild;
  let scale = 1;
  const fit = () => {
    const hd = document.querySelector("header");
    const top = hd && hd.offsetParent !== null ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    wrap.style.top = top + "px";
    const aw = window.innerWidth, ah = Math.max(300, window.innerHeight - top);
    scale = Math.min(aw / W, ah / H);
    const y = Math.max(0, (ah - H * scale) / 2);
    stage.style.top = y + "px";
    stage.style.transform = `scale(${scale})`;
    band.style.top = y + 800 * scale + "px"; band.style.height = 100 * scale + "px";
  };
  fit();
  const ro = new ResizeObserver(fit); ro.observe(wrap);
  window.addEventListener("resize", fit);
  setTimeout(fit, 300);
  return { stage, rings, dealer, layer, bubs, rail, stop() { ro.disconnect(); window.removeEventListener("resize", fit); } };
}

/* ---------------- one round ---------------- */
async function playRound(G) {
  const { T, seats, local, life } = G;
  const dealerCards = [];
  let hole = true, phase = "bet", phaseId = "";
  const shown = new Set(); // cards already drawn (so only new ones animate in)
  for (const s of seats) { s.bet = 0; s.hands = []; s.ready = false; s.left = 0; s.ms = 0; s.thinking = false; s.net = null; }
  const avail = (s) => phase === "res" ? s.p.score : s.p.score - (s.hands.length ? s.hands.reduce((t, x) => t + x.bet, 0) : s.bet);
  const playing = () => seats.filter((s) => s.hands.length);

  /* ---- drawing ---- */
  const cardHtml = (c, down = false) => {
    const fresh = c && !shown.has(c);
    if (c && !down) shown.add(c);
    return cardEl(down ? null : c, { down, deal: fresh && !down }).outerHTML;
  };
  const handHtml = (cards, left, top, cw, dx = 0.34, dy = -0.15, holeAt = -1) => {
    let s = `<div class="bj-hand" style="left:${left}px;top:${top}px;--hcw:${cw}px">`;
    cards.forEach((c, i) => { s += `<div class="bj-c" style="left:${i * cw * dx}px;top:${i * cw * dy}px">${cardHtml(c, i === holeAt)}</div>`; });
    return s + "</div>";
  };
  const totText = (hd) => {
    const v = value(hd.cards);
    if (hd.res === "bj" || (isBJ(hd.cards) && !hd.split)) return ["BLACKJACK", "bj"];
    if (v.total > 21) return [`BUST ${v.total}`, "bust"];
    const base = `${v.soft && v.total < 21 && !hd.done ? "Soft " : ""}${v.total}`;
    if (hd.res === "win") return [`${base} · WIN`, "win"];
    if (hd.res === "push") return [`${base} · PUSH`, "push"];
    if (hd.res === "lose") return [`${base} · LOSE`, "lose"];
    return [base, hd.doubled ? "dbl" : ""];
  };
  const paintDealer = () => {
    if (!dealerCards.length) { T.dealer.innerHTML = ""; return; }
    const cw = 80, wdt = cw + cw * 0.62 * (dealerCards.length - 1);
    const v = value(hole ? dealerCards.slice(0, 1) : dealerCards);
    const tag = hole ? `Shows ${dealerCards[0].r === 1 ? "Ace" : v.total}` : isBJ(dealerCards) ? "BLACKJACK" : v.total > 21 ? `BUST ${v.total}` : String(v.total);
    const cls = hole ? "" : isBJ(dealerCards) ? "bj" : v.total > 21 ? "bust" : "";
    T.dealer.innerHTML = handHtml(dealerCards, 800 - wdt / 2, 254, cw, 0.62, 0, hole ? 1 : -1) + `<span class="bj-tot ${cls}" style="left:${800 + wdt / 2 + 18}px;top:290px">${tag}</span>`;
  };
  const paintSeats = () => {
    let out = "";
    for (const s of seats) {
      const p = s.spot, n = s.hands.length;
      // bet piles: one per hand, number above
      if (n) s.hands.forEach((hd, j) => { const amt = phase === "res" ? (hd.net < 0 ? 0 : hd.bet + hd.net) : hd.bet; if (!amt) return; const ox = n === 1 ? 0 : (j - (n - 1) / 2) * 44; out += `<div class="bj-bt" style="left:${p.x + ox}px;top:${p.y + 26}px"><b>${fmt(amt)}</b>${pile(amt)}</div>`; });
      else if (s.bet) out += `<div class="bj-bt" style="left:${p.x}px;top:${p.y + 26}px"><b>${fmt(s.bet)}</b>${pile(s.bet)}</div>`;
      // cards + totals
      if (n === 1) {
        const hd = s.hands[0];
        out += handHtml(hd.cards, p.cx - 38, p.cy - 70, 76);
        const [t, c] = totText(hd);
        const tx = p.nx > 0.15 ? p.cx - 50 : p.nx < -0.15 ? p.cx + 76 : p.cx + 64;
        out += `<span class="bj-tot ${c}${p.nx > 0.15 ? " lf" : ""}" style="left:${tx}px;top:${p.cy + 14}px">${t}</span>`;
      } else if (n > 1) {
        const cw = n > 2 ? 50 : 62, gap = n > 2 ? 74 : 96;
        s.hands.forEach((hd, j) => {
          const hx = p.cx + (j - (n - 1) / 2) * gap;
          out += `<div class="bj-split${hd.active ? " on" : ""}" style="left:${hx}px;top:${p.cy - 56}px"></div>`;
          out += handHtml(hd.cards, hx - cw / 2, p.cy - 56, cw, 0.3, 0.3);
          const [t, c] = totText(hd);
          out += `<span class="bj-tot sm ${c}" style="left:${hx}px;top:${p.cy - 92}px">${t.replace(" · ", " ")}</span>`;
        });
      }
      // the seat pill
      const st = s.thinking ? "GO" : s.hands.length && s.hands.every((x) => x.done) && phase === "play" ? (s.hands.some((x) => value(x.cards).total <= 21) ? "DONE" : "BUST") : phase === "bet" && s.ready ? "IN" : "";
      const won = s.net != null && s.net !== 0 ? `<span class="bj-won ${s.net > 0 ? "" : "neg"}">${s.net > 0 ? "+" : "−"}${fmt(Math.abs(s.net))}</span>` : "";
      out += `<div class="bj-seat${s.thinking ? " act" : ""}" data-i="${seats.indexOf(s)}" style="left:${p.x + p.nx * 30}px;top:${p.y + 78}px"><span class="bj-pc">${playerChip(s.p).outerHTML}</span><div><b>${esc(s.name)}</b><span>${fmt(avail(s))}</span></div>${st ? `<i class="bj-st ${st.toLowerCase()}">${st}</i>` : ""}${s.thinking && s.ms ? `<em class="bj-sec">${Math.ceil(s.left / 1000)}</em>` : ""}${won}</div>`;
    }
    T.layer.innerHTML = out;
  };
  const paintRings = () => {
    if (phase !== "bet" || !G.betMs) { T.rings.innerHTML = ""; return; }
    T.rings.innerHTML = seats.filter((s) => !s.ready).map((s) => `<svg class="bj-ring" style="left:${s.spot.x}px;top:${s.spot.y}px" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="rgba(243,220,168,.15)" stroke-width="6"/><circle class="bj-rf" cx="60" cy="60" r="54" fill="none" stroke="#f3dca8" stroke-width="6" stroke-linecap="round" stroke-dasharray="339 339" transform="rotate(-90 60 60)"/></svg>`).join("")
      + `<span class="bj-rsec"></span>`;
  };
  const paint = () => { paintDealer(); paintSeats(); tellPhones(); };

  /* ---- dealer bubbles ---- */
  const say = (text, cls = "") => {
    if (!text) return;
    T.bubs.replaceChildren();
    const b = h("div", { class: "he-bub r " + cls }, text);
    b.style.left = "900px"; b.style.top = "118px";
    T.bubs.append(b);
    setTimeout(() => b.classList.add("bye"), 2800);
    setTimeout(() => b.remove(), 3200);
  };

  /* ---- phones ---- */
  const tellPhone = (s) => {
    if (s.kind !== "phone") return;
    const base = { t: "bj", chips: avail(s) };
    if (phase === "bet") return phoneTell(s.id, s.ready ? { ...base, step: "wait", text: s.bet ? `You're in for ${fmt(s.bet)}. Cards in a moment…` : "Sitting this one out." }
      : { ...base, step: "bet", id: phaseId, ms: G.betMs ? Math.round(G.betLeft || G.betMs) : 0, bet: s.bet, last: s.last, chipsAll: s.p.score });
    if (phase === "play" && s.thinking) {
      const j = s.hands.findIndex((x) => x.active), hd = s.hands[j];
      return phoneTell(s.id, { ...base, step: "play", id: s.turnId, ms: Math.round(s.left || TURN_MS), dealer: dealerCards.slice(0, 1), hi: j,
        hands: s.hands.map((x) => ({ cards: x.cards, total: value(x.cards).total, bet: x.bet, done: x.done })), can: moves(s, hd) });
    }
    if (phase === "res") return; // sent with the result
    const v = s.hands.length ? s.hands.map((x) => value(x.cards).total).join(" and ") : "";
    phoneTell(s.id, { ...base, step: "wait", text: s.hands.length ? `You have ${v}. Watch the dealer…` : "Watch the TV…", hands: s.hands.map((x) => ({ cards: x.cards, total: value(x.cards).total, bet: x.bet })), dealer: hole ? dealerCards.slice(0, 1) : dealerCards });
  };
  const tellPhones = () => seats.forEach(tellPhone);
  let onPhone = null;
  const onFrom = (e) => { const { pid, msg } = e.detail || {}; if (msg && onPhone) onPhone(pid, msg); };
  P.room && P.room.addEventListener("from", onFrom);
  const online = (s) => s.kind !== "phone" || (P.room && P.online().some((x) => x.pid === s.id));

  /* ---- chips + cards flying ---- */
  const fly = (html, from, to, ms = 420) => {
    const el = h("div", { class: "he-fly bj-fly" }); el.innerHTML = html;
    el.style.left = from.x + "px"; el.style.top = from.y + "px";
    T.stage.append(el);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = `left ${ms}ms cubic-bezier(.4,.1,.3,1), top ${ms}ms cubic-bezier(.4,.1,.3,1)`; el.style.left = to.x + "px"; el.style.top = to.y + "px"; }));
    setTimeout(() => el.remove(), ms + 60);
  };
  const SHOE = { x: 955, y: 140 }, TRAY = { x: 800, y: 222 };
  const deal = async (to) => { fly(cardEl(null, { down: true, size: "mini" }).outerHTML, SHOE, to, 240); sound("dealt", { vol: 2 }); await nap(200); };
  const draw = () => { const c = G.cards.draw(); return c; };

  /* ---- 1. bets ---- */
  phase = "bet"; phaseId = Math.random().toString(36).slice(2, 8);
  const phones = seats.filter((s) => s.kind === "phone" && online(s) && s.p.score >= CHIPS[0]);
  for (const s of seats) s.ready = s.p.score < CHIPS[0] || (s.kind === "phone" && !online(s));
  G.betMs = phones.length ? BET_MS : 0; G.betLeft = BET_MS;
  T.bubs.replaceChildren(); T.dealer.innerHTML = "";
  say(line("bets"));
  paintRings(); paint();
  const addBet = (s, v) => { v = Math.max(0, Math.min(v, s.p.score - s.bet)); if (!v) return false; s.bet += v; sound("chips"); return true; };
  await new Promise((res) => {
    let fin = false;
    const done = () => { if (fin) return; fin = true; t && t.stop(); onPhone = null; res(); };
    const check = () => { if (seats.every((s) => s.ready)) done(); };
    const t = G.betMs ? life.track(countdown(G.betMs, (l) => {
      G.betLeft = l; const f = l / G.betMs;
      T.rings.querySelectorAll(".bj-rf").forEach((c) => { c.setAttribute("stroke-dasharray", `${(f * 339).toFixed(1)} 339`); c.setAttribute("stroke", l < 3000 ? "#ff6d82" : "#f3dca8"); });
      const sec = T.rail.querySelector(".bj-secs"); if (sec) sec.textContent = Math.ceil(l / 1000);
      const tl = T.rail.querySelector(".he-tline i"); if (tl) tl.style.width = f * 100 + "%";
    }, done)) : null;
    onPhone = (pid, msg) => {
      const s = seats.find((x) => x.id === pid); if (!s || s.ready || msg.t !== "bjb" || msg.id !== phaseId) return;
      if (msg.op === "add") addBet(s, Math.max(0, Math.min(500, msg.v | 0)));
      else if (msg.op === "clear") s.bet = 0;
      else if (msg.op === "rebet") { s.bet = 0; addBet(s, s.last); }
      else if (msg.op === "done") { s.ready = true; paintRings(); }
      paintSeats(); tellPhone(s); check();
    };
    if (local && !local.ready) betRail(local, () => { local.ready = true; paintRings(); paintSeats(); railWait(); check(); }, () => paintSeats());
    else railWait();
    check();
    window.addEventListener("gamesroom:leave", done, { once: true });
  });
  if (!life.alive) return finishUp();
  phase = "deal"; T.rings.innerHTML = "";
  const inRound = seats.filter((s) => s.bet > 0);
  if (!inRound.length) { say("No bets? Let's go again."); railInfo(); paint(); await nap(1600); return finishUp(); }
  for (const s of inRound) { s.last = s.bet; s.hands = [{ cards: [], bet: s.bet, done: false }]; }

  /* ---- 2. deal ---- */
  railInfo();
  say(line("deal"));
  if (G.hand % 4 === 0) { sound("riffle"); await nap(900); } // a fresh shuffle every few hands
  for (let k = 0; k < 2; k++) {
    for (const s of inRound) { await deal({ x: s.spot.cx, y: s.spot.cy }); s.hands[0].cards.push(draw()); paint(); }
    await deal({ x: 800, y: 310 }); dealerCards.push(draw()); paint();
  }
  await nap(300);
  const dealerBJ = isBJ(dealerCards);
  const peek = ten(dealerCards[0]) === 10 || dealerCards[0].r === 1;
  if (dealerBJ && peek) { hole = false; paint(); say(line("dbj")); await nap(1400); }
  else {
    for (const s of inRound) if (isBJ(s.hands[0].cards)) { s.hands[0].done = true; s.hands[0].res = "bj"; }
    if (inRound.some((s) => s.hands[0].res === "bj")) { say(line("bj"), "sum"); paint(); await nap(900); }

    /* ---- 3. everyone plays at once ---- */
    phase = "play";
    onPhone = (pid, msg) => { if (msg.t !== "bja") return; const who = seats.find((x) => x.id === pid); if (who && who.answer && msg.id === who.turnId) who.answer(String(msg.a)); };
    await Promise.all(inRound.map((s) => playSeat(s)));
    if (!life.alive) return finishUp();
    railInfo();
    /* ---- 4. dealer ---- */
    phase = "dealer";
    hole = false; paint(); await nap(800);
    const live = inRound.some((s) => s.hands.some((x) => value(x.cards).total <= 21 && x.res !== "bj"));
    while (live && value(dealerCards).total < 17 && life.alive) { await deal({ x: 800 + dealerCards.length * 25, y: 310 }); dealerCards.push(draw()); paint(); await nap(500); }
    const d = value(dealerCards).total;
    if (live) say(d > 21 ? line("dbust") : line("stand", d), d > 21 ? "sum" : "");
    await nap(900);
  }
  if (!life.alive) return finishUp();

  /* ---- 5. settle ---- */
  phase = "res";
  const d = value(dealerCards).total, dBJ = isBJ(dealerCards);
  const wins = new Map();
  for (const s of inRound) {
    let net = 0;
    for (const hd of s.hands) {
      const t = value(hd.cards).total, bj = isBJ(hd.cards) && !hd.split;
      let w;
      if (bj) w = dBJ ? 0 : Math.floor(hd.bet * 1.5);
      else if (dBJ) w = -hd.bet;
      else if (t > 21) w = -hd.bet;
      else if (d > 21 || t > d) w = hd.bet;
      else if (t === d) w = 0;
      else w = -hd.bet;
      hd.res = bj && !dBJ ? "bj" : w > 0 ? "win" : w === 0 ? "push" : "lose";
      hd.net = w; net += w;
    }
    s.net = net; wins.set(s.p.id, net);
  }
  // chips move: losses to the tray, wins out of it
  for (const s of inRound) s.hands.forEach((hd) => { if (hd.net < 0) fly(pile(hd.bet), { x: s.spot.x, y: s.spot.y }, TRAY, 520); else if (hd.net > 0) fly(pile(hd.net), TRAY, { x: s.spot.x, y: s.spot.y }, 520); });
  sound(inRound.some((s) => s.net > 0) ? "rake" : "chips");
  settle(seats.map((s) => s.p), h("div"), wins, " ", { quiet: true });
  for (const s of inRound) s.bet = 0;
  paint();
  const me = local && inRound.includes(local) ? local : null;
  if (me) { const n = me.net; say(me.hands.some((x) => x.res === "bj") && n > 0 ? `Blackjack! You win ${fmt(n)}.` : n > 0 ? `You win ${fmt(n)}.` : n < 0 ? `You lose ${fmt(-n)}.` : "Push. Your chips come back.", "sum"); }
  for (const s of inRound) if (s.kind === "phone") {
    const n = s.net;
    phoneTell(s.id, { t: "bj", step: "res", net: n, chips: s.p.score, dealer: dealerCards, dtotal: d, hands: s.hands.map((x) => ({ cards: x.cards, total: value(x.cards).total, res: x.res, bet: x.bet })),
      text: dBJ ? "Dealer has Blackjack." : d > 21 ? `Dealer busts with ${d}.` : `Dealer has ${d}.` });
  }
  railInfo(`Hand ${G.hand + 1} of ${G.limit}`, dBJ ? "Dealer Blackjack" : d > 21 ? `Dealer bust ${d}` : `Dealer ${d}`);
  await nap(3400);
  return finishUp();

  function finishUp() { P.room && P.room.removeEventListener("from", onFrom); onPhone = null; }

  /* ---- one player's hands (runs alongside everyone else's) ---- */
  function moves(s, hd) {
    const spare = s.p.score - s.hands.reduce((t, x) => t + x.bet, 0);
    return { double: hd.cards.length === 2 && spare >= hd.bet && !(hd.split && hd.cards[0].r === 1),
      split: canSplit(hd.cards) && s.hands.length < MAX_HANDS && spare >= hd.bet && !(hd.split && hd.cards[0].r === 1) };
  }
  async function playSeat(s) {
    for (let j = 0; j < s.hands.length && life.alive; j++) {
      const hd = s.hands[j];
      hd.active = true;
      while (!hd.done && life.alive) {
        if (hd.cards.length === 1) { await deal({ x: s.spot.cx, y: s.spot.cy }); hd.cards.push(draw()); paint(); if (hd.split && hd.cards[0].r === 1) { hd.done = true; break; } }
        if (value(hd.cards).total >= 21) { hd.done = true; if (value(hd.cards).total > 21) { if (s === local || Math.random() < 0.5) say(line("bust")); } break; }
        const a = await ask(s, hd);
        if (!life.alive) break;
        const can = moves(s, hd);
        if (a === "hit") { await deal({ x: s.spot.cx, y: s.spot.cy }); hd.cards.push(draw()); }
        else if (a === "double" && can.double) { hd.bet *= 2; hd.doubled = true; await deal({ x: s.spot.cx, y: s.spot.cy }); hd.cards.push(draw()); hd.done = true; if (Math.random() < 0.6) say(line("dbl")); }
        else if (a === "split" && can.split) {
          const nh = { cards: [hd.cards.pop()], bet: hd.bet, done: false, split: true };
          hd.split = true;
          s.hands.splice(j + 1, 0, nh);
          if (Math.random() < 0.7) say(line("split"));
        } else hd.done = true; // stand (or a move that isn't allowed)
        paint();
        await nap(180);
      }
      hd.active = false;
      paint();
    }
    s.thinking = false; s.ms = 0;
    paint();
    if (s === local) railWait();
  }
  function ask(s, hd) {
    s.thinking = true; s.turnId = Math.random().toString(36).slice(2, 8); s.ms = TURN_MS; s.left = TURN_MS;
    if (!online(s)) { s.thinking = false; return nap(500).then(() => "stand"); }
    paint();
    if (s === local) playRail(s, hd);
    return new Promise((res) => {
      let fin = false;
      const t = life.track(countdown(TURN_MS, (l) => {
        s.left = l;
        const sec = T.layer.querySelector(`.bj-seat[data-i="${seats.indexOf(s)}"] .bj-sec`); if (sec) sec.textContent = Math.ceil(l / 1000);
        if (s === local) { const b = T.rail.querySelector(".bj-secs"); if (b) b.textContent = Math.ceil(l / 1000); const tl = T.rail.querySelector(".he-tline i"); if (tl) tl.style.width = (l / TURN_MS) * 100 + "%"; }
      }, () => done("stand")));
      const done = (a) => { if (fin) return; fin = true; t.stop(); s.answer = null; s.thinking = false; res(a); };
      s.answer = done;
      window.addEventListener("gamesroom:leave", () => done("stand"), { once: true });
    });
  }

  /* ---- the bottom rail ---- */
  function railRight(sec = "") { return h("div", { class: "he-rr" }, h("div", { class: "he-tline" }, h("i")), h("b", { class: "bj-secs" }, sec)); }
  function railInfo(a = `Hand ${G.hand + 1} of ${G.limit}`, b = phase === "play" || phase === "deal" ? "Cards are out" : phase === "dealer" ? "Dealer's go" : "") {
    T.rail.replaceChildren(h("div", { class: "he-rl" }, h("div", { class: "he-tx" }, h("span", {}, a), h("b", {}, b))));
  }
  function railWait() {
    const waiting = seats.filter((s) => (phase === "bet" ? !s.ready : s.thinking) && s.kind === "phone").length;
    T.rail.replaceChildren(h("div", { class: "he-rl" }, h("div", { class: "he-tx" }, h("span", {}, `Hand ${G.hand + 1} of ${G.limit}`),
      h("b", {}, phase === "bet" ? (waiting ? "Place your bets on your phones" : "Bets are in") : waiting ? "Waiting for the phones…" : "Dealer's go"))),
      G.betMs && phase === "bet" ? railRight(String(Math.ceil((G.betLeft || G.betMs) / 1000))) : h("span"));
  }
  function betRail(s, onDone, onChange) {
    const tx = h("b", {}, "");
    const deal = h("button", { type: "button", class: "mq bj-b on" }, "Deal");
    const rebet = h("button", { type: "button", class: "mq bj-b" }, "");
    const sync = () => {
      tx.textContent = s.bet ? `Bet ${fmt(s.bet)}` : "Tap chips to bet";
      deal.disabled = !s.bet;
      rebet.textContent = s.last ? `Rebet ${fmt(s.last)}` : "Clear";
      onChange();
    };
    rebet.onclick = () => { if (s.last && s.bet !== s.last) { s.bet = 0; addBet(s, s.last); } else s.bet = 0; sync(); };
    deal.onclick = () => { if (s.bet) onDone(); };
    const rack = h("div", { class: "bj-rack", role: "group", "aria-label": "Chips" }, CHIPS.map((v) => {
      const b = h("button", { type: "button", class: "bj-chip", "aria-label": `Add ${v}`, disabled: v > s.p.score ? true : null, onclick: () => { addBet(s, v); sync(); } });
      b.append(chipEl(v)); return b;
    }));
    const clear = h("button", { type: "button", class: "mq bj-b" }, "Clear");
    clear.onclick = () => { s.bet = 0; sync(); };
    T.rail.replaceChildren(h("div", { class: "he-rl" }, h("div", { class: "he-tx" }, h("span", {}, "Place your bet"), tx)),
      h("div", { class: "he-rc" }, rack, s.last ? rebet : clear, deal), G.betMs ? railRight(String(Math.ceil(G.betMs / 1000))) : h("span"));
    sync();
    rack.querySelector("button:not(:disabled)")?.focus({ preventScroll: true });
  }
  function playRail(s, hd) {
    const can = moves(s, hd), v = value(hd.cards);
    const go = (a) => s.answer && s.answer(a);
    const multi = s.hands.length > 1 ? `Hand ${s.hands.indexOf(hd) + 1} of ${s.hands.length} · ` : "";
    const b = (id, label, ok = true, on = false) => h("button", { type: "button", class: "mq bj-b" + (on ? " on" : ""), disabled: ok ? null : true, onclick: () => go(id) }, label);
    const up = value(dealerCards.slice(0, 1)).total;
    T.rail.replaceChildren(h("div", { class: "he-rl" }, h("div", { class: "he-tx" }, h("span", {}, multi + "Your go"), h("b", {}, `${v.soft && v.total < 21 ? "Soft " : ""}${v.total} vs a ${up === 11 ? "Ace" : up}`))),
      h("div", { class: "he-rc" }, b("hit", "Hit", true, true), b("stand", "Stand"), b("double", "Double", can.double), b("split", "Split", can.split)), railRight("15"));
    T.rail.querySelector(".he-rc button")?.focus({ preventScroll: true });
    if (v.total >= 15 && v.total <= 16 && up >= 10 && Math.random() < 0.35) say(line("sixteen"));
  }
}
