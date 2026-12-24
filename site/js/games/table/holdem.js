// HOLD'EM (Casino hub, Kevin 2026-12-13): Texas Hold'em, no limit, for play chips only.
// Layout picked over five concept rounds (tools/coming-soon/mock.html, scene holdem-a, rail C):
//  - a plain oval printed on the felt (no wooden rim), the Dealer chip at the head of the table on the top line,
//    the pot as a number, the board, and THE GAMES ROOM printed on the felt under the cards
//  - Monopoly Poker style seats: a big avatar ring overlapping the table edge, a compact name + chips plate, a move
//    badge on top; each player's cards and bet (chips with the number above) sit on the felt in front of them
//  - your own two cards rise large from behind the bottom rail; the rail holds Fold / Call / raise slider / All in
//  - a turn timer (gold arc round whoever's betting + seconds) keeps it swift: run out and you check, or fold
//  - speech bubbles now and then off the characters' seats (no floating comments)
// Solo: you against The Shark, Lucky Lou, Tex and Lady Luck. Party: every phone holds its own two cards
// (phone/holdem.js); characters fill the table up to five seats. Engine + brains: lib/holdem.js. Cast: lib/tablecast.js.
import { h, shuffle, countdown, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, confetti } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, phoneTell, party as P } from "../../lib/party.js";
import { chipEl as playerChip } from "../../lib/players.js";
import { deck as newDeck, cardEl } from "../../lib/cards.js";
import { optionRow } from "../../lib/tablegame.js";
import { sitDown, settle, casinoLines, START, FREE } from "../../lib/casino.js";
import { CAST } from "../../lib/tablecast.js";
import { evaluate, handName, odds, pots, brain } from "../../lib/holdem.js";
import { play as sound } from "../../lib/fx.js";

const W = 1600, H = 900;
export const TURN_MS = 20_000; // Kevin: "only get a limited amount of time to bet... keeps it swift"
const BB0 = 20;
const MAX_SEATS = 6;
export const CPUS = {
  shark: { name: "The Shark", style: "shark" },
  lou: { name: "Lucky Lou", style: "lou" },
  tex: { name: "Tex", style: "tex" },
  luck: { name: "Lady Luck", style: "house" },
};
const LINES = {
  shark: { raise: ["I smell chips.", "Raise. Try to keep up.", "Blood in the water."], call: ["I'll take a look.", "Calling. For now."], fold: ["Not worth my teeth.", "Swim along."],
    allin: ["All of it. Every last chip."], win: ["Nice hand. Shame it's mine now.", "Feeding time."], lose: ["Enjoy it. It won't last."] },
  lou: { raise: ["My horseshoe's warm. Raise!", "Feeling lucky. Raise!"], call: ["Can't fold these, they feel lucky.", "I'll ride along."], fold: ["The clover says no.", "Not my lucky hand."],
    allin: ["All in! Don't tell my horseshoe."], win: ["I asked the river nicely.", "Told you. Lucky!"], lose: ["Luck's just resting."] },
  tex: { raise: ["Raise, partner.", "Let's make it interesting."], call: ["I'll see that.", "Reckon I'll call."], fold: ["Fold 'em, partner. Nobody'll know."],
    allin: ["Well butter my biscuit. All in.", "All in. Yeehaw."], win: ["That's how we do it back home."], lose: ["Dang. Saddle up for the next one."] },
  luck: { raise: ["Blow on these, darling. Raise.", "I'm feeling it. Raise."], call: ["I'll stay for the sparkle.", "Call, sweetie."], fold: ["Not tonight, darling."],
    allin: ["All in. Luck's a lady."], win: ["Luck's a lady, darling.", "Did you doubt me?"], lose: ["Even luck takes a night off."] },
  dealer: { deal: ["Cards in the air.", "Shuffle up and deal."], flop: ["Here comes the flop."], turn: ["Here comes the turn."], river: ["Here comes the river. Hold on to something.", "And the river."],
    allin: ["We have an all in! Cards up."], show: ["Cards on their backs. Let's see them."] },
};
const decks = new Map();
function lineOf(who, key) {
  const src = LINES[who] && LINES[who][key];
  if (!src) return "";
  const id = who + key;
  let d = decks.get(id);
  if (!d || !d.length) { d = shuffle(src.slice()); decks.set(id, d); }
  return d.pop();
}
const nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmt = (n) => Number(n || 0).toLocaleString();

// Seat spots on the 1600x900 table (Kevin 2026-12-13: players, cards and chips out near the table edge).
// x,y = the seat; tx,ty = their cards + bet on the felt; side = which way the bubble goes.
const SPOT = {
  bc: { x: 690, y: 698, tx: 560, ty: 610, side: "up" },
  bcp: { x: 800, y: 698, tx: 660, ty: 610, side: "up", flip: 1 },
  bl: { x: 270, y: 630, tx: 400, ty: 545, side: "r" },
  tl: { x: 270, y: 236, tx: 400, ty: 330, side: "r" },
  tr: { x: 1330, y: 236, tx: 1200, ty: 330, side: "l", flip: 1 },
  br: { x: 1330, y: 630, tx: 1200, ty: 545, side: "l", flip: 1 },
  bcl: { x: 560, y: 698, tx: 690, ty: 610, side: "up" },
  bcr: { x: 1040, y: 698, tx: 910, ty: 610, side: "up", flip: 1 },
};
// Play goes clockwise as seen from the sofa: bottom, up the left, over the top, down the right.
const LAYOUT = { 2: ["bc", "tl"], 3: ["bc", "tl", "tr"], 4: ["bc", "bl", "tl", "tr"], 5: ["bc", "bl", "tl", "tr", "br"], 6: ["bcl", "bl", "tl", "tr", "br", "bcr"] };

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const len = optionRow("How long?", [{ id: "10", label: "10 hands" }, { id: "20", label: "20 hands" }, { id: "all", label: "Last one standing" }], "he-len", "10");
  await intro(ui.body, game, {
    rules: ["Everyone gets two secret cards. Five shared cards come down in the middle: the flop (3), the turn and the river.",
      "Make the best five-card hand from your two and the five in the middle. Bet, call, raise or fold as the cards come.",
      "You've got 20 seconds to bet. Run out of time and you check, or fold if there's a bet to call.",
      "Blinds are 10 and 20. Biggest stack at the end wins. " + FREE],
    extra: len,
  });
  if (!life.alive) return;
  const people = gamePlayers();
  const party = isParty(people);
  sitDown(people);
  const sitting = people.slice(0, MAX_SEATS);
  for (const p of people.slice(MAX_SEATS)) phoneWait("The table's full (6 seats). Watch this one on the TV!", p.id);
  const want = 5; // characters fill the table up to five seats
  const cpus = Object.keys(CPUS).slice(0, Math.max(0, Math.min(4, want - sitting.length)));
  const seats = [
    ...sitting.map((p, i) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : i === 0 ? "local" : "phone", chips: Math.min(p.score, START) })),
    ...cpus.map((id) => ({ id: "cpu:" + id, cpu: id, name: CPUS[id].name, kind: "cpu", chips: START })),
  ];
  if (party) { const s = shuffle(seats.slice()); seats.splice(0, seats.length, ...s); }
  // the TV player always sits bottom centre so their cards can rise from behind the rail
  const local = seats.find((s) => s.kind === "local");
  if (local) { seats.splice(seats.indexOf(local), 1); seats.unshift(local); }
  const lay = LAYOUT[seats.length] || LAYOUT[5];
  seats.forEach((s, i) => { s.spot = { ...SPOT[lay[i] === "bc" && !local ? "bcp" : lay[i]] }; s.at = lay[i]; });
  const T = table(ui);
  const G = { T, seats, party, life, local, button: -1, hand: 0, bb: BB0, limit: len.value() === "all" ? 999 : +len.value() };
  while (life.alive) {
    const can = seats.filter((s) => s.chips > 0);
    if (can.length < 2) break;
    if (local && local.chips <= 0) break;
    if (party && !seats.some((s) => s.p && s.chips > 0)) break;
    if (G.hand >= G.limit) break;
    G.bb = G.limit === 999 ? BB0 * 2 ** Math.floor(G.hand / 10) : BB0;
    await playHand(G);
    G.hand++;
  }
  if (!life.alive) return;
  T.stop();
  const top = seats.slice().sort((a, b) => b.chips - a.chips)[0];
  if (top && top.kind === "local") confetti();
  const lines = casinoLines(people, G.hand);
  if (top) lines.unshift(top.chips > 0 ? `Biggest stack: ${top.name} with ${fmt(top.chips)} chips.` : "");
  if (local && local.chips <= 0) lines.unshift(`You went bust on hand ${G.hand}.`);
  finish(ui.body, game, people, { onAgain: () => play(root, game), lines: lines.filter(Boolean) });
}

/* ---------------- the table ---------------- */
const DICE = `<svg aria-hidden="true" viewBox="0 -3 68 66"><defs><linearGradient id="hegdg" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#fbeac0"/><stop offset=".38" stop-color="#e2c088"/><stop offset=".62" stop-color="#c99f5f"/><stop offset="1" stop-color="#8f6a32"/></linearGradient><mask id="hegdmb" maskUnits="userSpaceOnUse" x="-5" y="-5" width="74" height="70"><rect x="-5" y="-5" width="74" height="70" fill="#fff"/><g transform="rotate(16 46 17)"><circle cx="38" cy="9" r="2.9" fill="#000"/><circle cx="54" cy="9" r="2.9" fill="#000"/><circle cx="54" cy="17" r="2.9" fill="#000"/><circle cx="54" cy="25" r="2.9" fill="#000"/><circle cx="38" cy="25" r="2.9" fill="#000"/><circle cx="38" cy="17" r="2.9" fill="#000"/></g><g transform="rotate(-14 22 38)"><rect x="6" y="22" width="32" height="32" rx="6.5" fill="#000" stroke="#000" stroke-width="6.4"/></g></mask><mask id="hegdmf" maskUnits="userSpaceOnUse" x="-5" y="-5" width="74" height="70"><rect x="-5" y="-5" width="74" height="70" fill="#fff"/><g transform="rotate(-14 22 38)"><circle cx="13.5" cy="29.5" r="3.1" fill="#000"/><circle cx="30.5" cy="29.5" r="3.1" fill="#000"/><circle cx="22" cy="38" r="3.1" fill="#000"/><circle cx="13.5" cy="46.5" r="3.1" fill="#000"/><circle cx="30.5" cy="46.5" r="3.1" fill="#000"/></g></mask></defs><g mask="url(#hegdmb)"><g transform="rotate(16 46 17)"><rect x="31" y="2" width="30" height="30" rx="6.5" fill="url(#hegdg)"/></g></g><g mask="url(#hegdmf)"><g transform="rotate(-14 22 38)"><rect x="6" y="22" width="32" height="32" rx="6.5" fill="url(#hegdg)"/></g></g></svg>`;
const OX = 190, OY = 206, OW = 1220, OH = 456, R = OH / 2;
const ovalPath = (inset = 0) => { const x0 = OX + inset, x1 = OX + OW - inset, y0 = OY + inset, y1 = OY + OH - inset, r = R - inset;
  return `M${x0 + r} ${y0} H${x1 - r} A${r} ${r} 0 0 1 ${x1 - r} ${y1} H${x0 + r} A${r} ${r} 0 0 1 ${x0 + r} ${y0} Z`; };

function table(ui) {
  const stage = h("div", { class: "he-stage" });
  const band = h("div", { class: "he-band" }); // the rail runs the full width of the screen
  const wrap = h("div", { class: "he-wrap" }, band, stage);
  stage.innerHTML = `<svg class="he-oval" viewBox="0 0 1600 900" aria-hidden="true"><path d="${ovalPath(0)}" fill="rgba(0,0,0,.07)" stroke="#c9a466" stroke-width="3"/><path d="${ovalPath(20)}" fill="none" stroke="rgba(226,192,127,.45)" stroke-width="1.5" stroke-dasharray="6 6"/></svg>
    <div class="he-dealer" aria-hidden="true">${CAST.dealer.svg}</div><div class="he-shoe" aria-hidden="true"></div>`;
  const bets = h("div", { class: "he-bets" });
  const mid = h("div", { class: "he-mid" });
  const seatsEl = h("div", { class: "he-seats" });
  const mine = h("div", { class: "he-mine" });
  const bubs = h("div", { class: "he-bubs", "aria-live": "polite" });
  const rail = h("div", { class: "he-rail" });
  stage.append(bets, mid, seatsEl, mine, bubs, rail);
  ui.body.replaceChildren(wrap);
  ui.body.classList.add("he-body");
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
  return { stage, wrap, bets, mid, seatsEl, mine, bubs, rail, get scale() { return scale; },
    stop() { ro.disconnect(); window.removeEventListener("resize", fit); } };
}

// A stack of flat chips seen at the table's angle (drawn in screen space so it never stretches).
const CHIPC = { 5: "#d4b07a", 10: "#c8102e", 25: "#2a8a4a", 50: "#1d5fbf", 100: "#141416", 500: "#6b2fa0" };
function chipsFor(n) {
  const out = [];
  for (const v of [500, 100, 50, 25, 10, 5]) while (n >= v && out.length < 9) { out.push(v); n -= v; }
  return out.length ? out : [5];
}
export function pile(amount) {
  const vals = chipsFor(amount), rx = 26, ry = 12, t = 6, Hh = ry * 2 + t * vals.length + 4;
  let g = "";
  vals.forEach((v, i) => {
    const c = CHIPC[v], y = Hh - ry - 2 - t * i, edge = v === 5 ? "#111" : "#fff";
    g += `<path d="M${30 - rx} ${y - t} V${y} A${rx} ${ry} 0 0 0 ${30 + rx} ${y} V${y - t} Z" fill="${c}" style="filter:brightness(.72)"/>`;
    g += `<path d="M${30 - rx} ${y} A${rx} ${ry} 0 0 0 ${30 + rx} ${y}" fill="none" stroke="${edge}" stroke-width="${t}" stroke-dasharray="6 7" transform="translate(0 ${-t / 2})" opacity=".9"/>`;
    g += `<ellipse cx="30" cy="${y - t}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="30" cy="${y - t}" rx="${rx - 3}" ry="${ry - 1.5}" fill="none" stroke="${edge}" stroke-width="3.4" stroke-dasharray="5 6"/><ellipse cx="30" cy="${y - t}" rx="${rx * 0.62}" ry="${ry * 0.62}" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width="1"/>`;
  });
  return `<span class="he-pile"><svg width="60" height="${Hh}" viewBox="0 0 60 ${Hh}" aria-hidden="true"><ellipse cx="30" cy="${Hh - ry + 2}" rx="${rx + 3}" ry="${ry + 1}" fill="rgba(0,0,0,.35)"/>${g}</svg></span>`;
}
const cardH = (c, o = {}) => cardEl(c, o).outerHTML;
const back = (size = "mini") => cardEl(null, { down: true, size }).outerHTML;

/* ---------------- one hand ---------------- */
async function playHand(G) {
  const { T, seats, life, local } = G;
  const n = seats.length;
  const deck = newDeck(1);
  const board = [];
  const st = { turn: -1, turnId: "", ms: 0, left: 0, over: false, reveal: false, odds: null, win: new Set(), boardNew: 0 };
  for (const s of seats) {
    s.hole = []; s.bet = 0; s.total = 0; s.allin = false; s.acted = false; s.base = s.chips;
    s.out = s.chips <= 0; s.folded = s.out; s.badge = s.out ? "OUT" : ""; s.shown = ""; s.won = 0;
  }
  const inHand = () => seats.filter((s) => !s.folded);
  const nextFrom = (i, ok = (s) => !s.out) => { for (let k = 1; k <= n; k++) { const j = (i + k) % n; if (ok(seats[j])) return j; } return i; };
  G.button = nextFrom(G.button < 0 ? Math.floor(Math.random() * n) - 1 + n : G.button);
  const live = seats.filter((s) => !s.out).length;
  const sbI = live === 2 ? G.button : nextFrom(G.button), bbI = nextFrom(sbI);
  const pay = (s, amt) => { const p = Math.max(0, Math.min(amt, s.chips)); s.chips -= p; s.bet += p; s.total += p; if (p) sound("chips"); if (s.chips === 0) s.allin = true; return p; };
  const potNow = () => seats.reduce((t, s) => t + s.total - s.bet, 0);

  /* ---- drawing ---- */
  const portrait = (s) => s.cpu ? `<span class="he-av">${CAST[s.cpu].svg}</span>` : `<span class="he-pc">${playerChip(s.p).outerHTML}</span>`;
  const paintSeats = () => {
    T.seatsEl.innerHTML = seats.map((s, i) => {
      const act = i === st.turn && !st.over, b = s.badge;
      return `<div class="he-seat${act ? " act" : ""}${s.folded ? " out" : ""}${st.win.has(i) ? " win" : ""}" style="left:${s.spot.x}px;top:${s.spot.y}px" data-i="${i}">
        <div class="he-ring">${portrait(s)}</div>
        ${b ? `<span class="he-mv ${b.toLowerCase().replace(/ /g, "")}">${b}</span>` : ""}
        <div class="he-plate"><b>${esc(s.name)}</b><span>${fmt(s.chips)}</span></div>
        ${i === G.button ? `<span class="he-dbtn" aria-label="Dealer button">D</span>` : ""}
        ${act && st.ms ? `<span class="he-tsec">${Math.ceil(st.left / 1000)}</span>` : ""}
        ${s.won ? `<span class="he-won">+${fmt(s.won)}</span>` : ""}</div>`;
    }).join("");
  };
  const paintBets = () => {
    T.bets.innerHTML = seats.map((s, i) => {
      const mineHere = s === local;
      const showCards = !s.folded && s.hole.length && !mineHere;
      if (!showCards && !s.bet) return "";
      const up = st.reveal && !s.folded;
      const cards = showCards ? `<span class="he-cb${up ? " up" : ""}">${s.hole.map((c) => (up ? cardH(c, { size: "mini" }) : back())).join("")}</span>` : "";
      const tag = up && st.odds ? `<span class="he-odd">${Math.round(st.odds.get(i) * 100)}%</span>` : up && s.shown ? `<span class="he-hn">${esc(s.shown)}</span>` : "";
      const bet = s.bet ? `<span class="he-bt"><b>${fmt(s.bet)}</b>${pile(s.bet)}</span>` : "";
      return `<div class="he-tb${s.spot.flip ? " flip" : ""}" style="left:${s.spot.tx}px;top:${s.spot.ty}px" data-i="${i}"><span class="he-cw">${cards}${tag}</span>${bet}</div>`;
    }).join("");
  };
  const paintMid = () => {
    const slots = [0, 1, 2, 3, 4].map((k) => board[k] ? cardH(board[k], { deal: k >= st.boardNew }) : `<span class="he-slot"></span>`).join("");
    st.boardNew = board.length;
    T.mid.innerHTML = `<div class="he-pot"><span class="lbl">Pot</span><b>${fmt(potNow())}</b></div><div class="he-board">${slots}</div>
      <div class="he-logo" aria-hidden="true"><span class="d">${DICE}</span><span class="w"><i>THE</i> GAMES ROOM</span></div>`;
  };
  const paintMine = () => {
    if (!local || !local.hole.length) { T.mine.innerHTML = ""; return; }
    const nm = handName(local.hole, board);
    T.mine.className = "he-mine" + (local.folded ? " folded" : "");
    T.mine.innerHTML = local.hole.map((c) => cardH(c)).join("") + (nm ? `<span class="he-hn">${esc(local.folded ? "Folded" : nm)}</span>` : "");
  };
  const paint = () => { paintSeats(); paintBets(); paintMid(); paintMine(); tellPhones(); };

  /* ---- bubbles off the seats ---- */
  const bubble = (s, text, cls = "") => {
    if (!text) return;
    let x, y, side;
    if (s === "dealer") { x = 866; y = 222; side = "r"; } else { x = s.spot.x; y = s.spot.y; side = s.spot.side; }
    const old = T.bubs.querySelector(`[data-k="${s === "dealer" ? "d" : s.id}"]`); old && old.remove();
    const b = h("div", { class: `he-bub ${side} ${cls}`, "data-k": s === "dealer" ? "d" : s.id }, text);
    if (s === "dealer") { b.style.left = x + "px"; b.style.top = y + "px"; }
    else if (side === "r") { b.style.left = x + 76 + "px"; b.style.top = y - 92 + "px"; }
    else if (side === "l") { b.style.left = x - 76 + "px"; b.style.top = y - 92 + "px"; }
    else { b.style.left = x + "px"; b.style.top = y - 170 + "px"; }
    T.bubs.append(b);
    setTimeout(() => b.classList.add("bye"), 2600);
    setTimeout(() => b.remove(), 3000);
  };
  const say = (s, key, p = 0.5) => { if (s.cpu && Math.random() < p) bubble(s, lineOf(s.cpu, key)); };
  const dealerSay = (key) => bubble("dealer", lineOf("dealer", key));

  /* ---- phones ---- */
  const tellPhones = (extra = {}) => {
    for (const [i, s] of seats.entries()) {
      if (s.kind !== "phone") continue;
      const mine = i === st.turn && !st.over;
      const cur = Math.max(...seats.map((x) => x.bet));
      phoneTell(s.id, { t: "he", step: "hand", id: mine ? st.turnId : "", turn: mine, cards: s.hole, board, chips: s.chips, pot: potNow() + seats.reduce((t, x) => t + x.bet, 0),
        toCall: Math.max(0, Math.min(cur - s.bet, s.chips)), bet: s.bet, minTo: G.minTo || 0, maxTo: s.bet + s.chips, bb: G.bb, ms: mine ? st.ms : 0,
        folded: s.folded, out: s.out, who: st.turn >= 0 && !st.over ? seats[st.turn].name : "", name: handName(s.hole, board), ...extra });
    }
  };

  /* ---- input ---- */
  let pendingLocal = null, phoneAct = null;
  const onFrom = (e) => {
    const { pid, msg } = e.detail || {}; if (!msg || msg.t !== "hea") return;
    const s = seats[st.turn]; if (!s || s.id !== pid || msg.id !== st.turnId || !phoneAct) return;
    phoneAct({ a: msg.a, to: Number(msg.to) || 0 });
  };
  P.room && P.room.addEventListener("from", onFrom);

  const rail = (s, v) => {
    T.rail.replaceChildren();
    const left = h("div", { class: "he-rl" });
    const right = h("div", { class: "he-rr" }, h("div", { class: "he-tline" }, h("i")), h("b", { class: "he-secs" }, ""));
    if (!s) { left.append(h("div", { class: "he-tx" }, h("span", {}, G.limit === 999 ? `Hand ${G.hand + 1}` : `Hand ${G.hand + 1} of ${G.limit}`), h("b", {}, `Blinds ${G.bb / 2} / ${G.bb}`))); right.replaceChildren(); T.rail.append(left, right); return; }
    if (!v) {
      left.append(h("div", { class: "he-tx" }, h("span", {}, s.kind === "phone" ? "On their phone" : "Thinking"), h("b", {}, `${s.name}'s go`)));
      if (s.kind === "cpu") right.replaceChildren(); // the characters don't go on the clock
      T.rail.append(left, h("div", { class: "he-rc" }), right);
      return;
    }
    left.append(h("div", { class: "he-tx" }, h("span", {}, "Your go"), h("b", {}, v.toCall ? `${fmt(v.toCall)} to call` : "Check or bet")));
    const go = (a) => pendingLocal && pendingLocal(a);
    const mid = h("div", { class: "he-rc" });
    mid.append(h("button", { type: "button", class: "mq he-b", onclick: () => go({ a: "fold" }) }, "Fold"));
    mid.append(h("button", { type: "button", class: "mq he-b", onclick: () => go({ a: v.toCall ? "call" : "check" }) }, v.toCall ? (v.toCall >= v.chips ? `Call all in` : `Call ${fmt(v.toCall)}`) : "Check"));
    if (v.maxTo >= v.minTo && v.maxTo > v.bet + v.toCall) {
      const val = h("span", { class: "he-rv" }, fmt(v.minTo));
      const sl = h("input", { type: "range", class: "he-sl", min: String(v.minTo), max: String(v.maxTo), step: String(G.bb / 2), value: String(v.minTo), "aria-label": v.cur ? "Raise to" : "Bet" });
      const fill = () => { const f = (sl.value - v.minTo) / Math.max(1, v.maxTo - v.minTo); sl.style.setProperty("--f", f * 100 + "%"); val.textContent = fmt(sl.value); };
      sl.addEventListener("input", fill); fill();
      mid.append(h("div", { class: "he-raise" }, h("span", { class: "lbl" }, v.cur ? "Raise to" : "Bet"), sl, val,
        h("button", { type: "button", class: "mq he-b on", onclick: () => go({ a: "raise", to: +sl.value }) }, v.cur ? "Raise" : "Bet")));
    }
    if (v.chips > v.toCall) mid.append(h("button", { type: "button", class: "mq he-b", onclick: () => go({ a: "raise", to: v.maxTo }) }, "All in"));
    T.rail.append(left, mid, right);
    const first = mid.querySelector("button:nth-child(2)"); first && first.focus({ preventScroll: true });
  };
  const tick = (left) => {
    st.left = left;
    const f = (left / st.ms) * 100;
    const ring = T.seatsEl.querySelector(".he-seat.act .he-ring"); ring && ring.style.setProperty("--t", f.toFixed(1));
    const sec = T.seatsEl.querySelector(".he-seat.act .he-tsec"); if (sec) sec.textContent = Math.ceil(left / 1000);
    const tl = T.rail.querySelector(".he-tline i"); if (tl) tl.style.width = f + "%";
    const sb = T.rail.querySelector(".he-secs"); if (sb) sb.textContent = Math.ceil(left / 1000);
  };

  async function getMove(i, v) {
    const s = seats[i];
    st.turn = i; st.turnId = Math.random().toString(36).slice(2, 8);
    if (s.kind === "cpu") {
      st.ms = 0; paint(); rail(s, null);
      await nap(700 + Math.random() * 900);
      return brain(CPUS[s.cpu].style, { hole: s.hole, board, opps: inHand().length - 1, toCall: v.toCall, pot: v.pot, chips: s.chips, bet: s.bet, minTo: v.minTo, maxTo: v.maxTo, bb: G.bb });
    }
    st.ms = TURN_MS; st.left = TURN_MS;
    paint();
    rail(s, s.kind === "local" ? v : null);
    if (s.kind === "phone" && P.room && !P.online().some((x) => x.pid === s.id)) { await nap(900); return { a: v.toCall ? "fold" : "check", away: true }; }
    return new Promise((res) => {
      let fin = false;
      const t = life.track(countdown(TURN_MS, tick, () => done({ a: v.toCall ? "fold" : "check", timeout: true })));
      const done = (a) => { if (fin) return; fin = true; t.stop(); pendingLocal = null; phoneAct = null; res(a); };
      if (s.kind === "local") pendingLocal = done; else phoneAct = done;
      window.addEventListener("gamesroom:leave", () => done({ a: "fold" }), { once: true });
    });
  }

  /* ---- chips moving ---- */
  const fly = (html, from, to, ms = 480) => {
    const el = h("div", { class: "he-fly" }); el.innerHTML = html;
    el.style.left = from.x + "px"; el.style.top = from.y + "px";
    T.stage.append(el);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = `left ${ms}ms cubic-bezier(.4,.1,.3,1), top ${ms}ms cubic-bezier(.4,.1,.3,1)`; el.style.left = to.x + "px"; el.style.top = to.y + "px"; }));
    setTimeout(() => el.remove(), ms + 60);
  };
  const POT = { x: 800, y: 312 };
  const collect = async () => {
    const any = seats.filter((s) => s.bet);
    if (!any.length) return;
    for (const s of any) fly(pile(s.bet), { x: s.spot.tx, y: s.spot.ty + 10 }, POT);
    for (const s of seats) s.bet = 0;
    paintBets();
    await nap(520);
    paint();
  };
  const dealCard = async (s) => {
    const to = s === local ? { x: 860, y: 720 } : { x: s.spot.tx, y: s.spot.ty };
    fly(back(), { x: 690, y: 178 }, to, 260);
    sound("dealt", { vol: 2 });
    await nap(170);
  };

  /* ---- a betting round ---- */
  async function betting(first) {
    let cur = Math.max(...seats.map((s) => s.bet));
    let minRaise = G.bb;
    for (const s of seats) s.acted = false;
    let i = first;
    for (let guard = 0; guard < 200 && life.alive; guard++) {
      if (inHand().length <= 1) return;
      const can = seats.filter((s) => !s.folded && !s.allin);
      if (!can.length) return;
      if (can.every((s) => s.acted && s.bet === cur)) return;
      if (can.length === 1 && can[0].bet >= cur && seats.every((s) => s.folded || s.allin || s === can[0])) return;
      const s = seats[i];
      if (!s.folded && !s.allin && !(s.acted && s.bet === cur)) {
        const toCall = Math.min(cur - s.bet, s.chips);
        G.minTo = cur + minRaise;
        const v = { toCall, cur, pot: potNow() + seats.reduce((t, x) => t + x.bet, 0), chips: s.chips, bet: s.bet, minTo: Math.min(cur + minRaise, s.bet + s.chips), maxTo: s.bet + s.chips };
        const m = await getMove(i, v);
        if (!life.alive) return;
        st.turn = -1; st.ms = 0;
        let a = m.a;
        if (a === "check" && toCall > 0) a = "fold";
        if (a === "call" && toCall === 0) a = "check";
        if (a === "raise") {
          const to = Math.max(v.minTo, Math.min(v.maxTo, Math.round(m.to || 0)));
          if (to <= cur) a = toCall ? "call" : "check";
          else {
            const by = to - cur;
            if (by >= minRaise) minRaise = by;
            const wasBet = cur === 0;
            cur = to;
            pay(s, to - s.bet);
            for (const o of seats) if (o !== s) o.acted = false;
            s.badge = s.allin ? "ALL IN" : wasBet ? "BET" : "RAISE";
            say(s, s.allin ? "allin" : "raise", s.allin ? 0.9 : 0.45);
            if (!s.cpu && s.allin) bubble(s, "All in!", "me");
          }
        }
        if (a === "fold") { s.folded = true; s.badge = "FOLD"; say(s, "fold", 0.3); if (m.timeout) bubble(s, "Out of time", "me"); }
        else if (a === "check") { s.badge = "CHECK"; if (m.timeout) bubble(s, "Out of time", "me"); }
        else if (a === "call") { pay(s, toCall); s.badge = s.allin ? "ALL IN" : "CALL"; say(s, s.allin ? "allin" : "call", s.allin ? 0.8 : 0.25); }
        s.acted = true;
        paint();
        await nap(s.cpu ? 350 : 200);
      }
      i = (i + 1) % n;
    }
  }
  const clearBadges = () => { for (const s of seats) if (!s.folded && !s.allin) s.badge = ""; };

  /* ---- play the hand ---- */
  T.bubs.replaceChildren();
  rail(null);
  sound("riffle");
  pay(seats[sbI], G.bb / 2); seats[sbI].badge = "SB";
  pay(seats[bbI], G.bb); seats[bbI].badge = "BB";
  paint();
  dealerSay("deal");
  await nap(500);
  for (let k = 0; k < 2; k++) for (let j = 1; j <= n; j++) {
    const s = seats[(G.button + j) % n];
    if (s.out) continue;
    s.hole.push(deck.pop());
    await dealCard(s);
    paint();
  }
  await nap(300);
  const streets = [["pre", 0], ["flop", 3], ["turn", 1], ["river", 1]];
  let closed = false;
  for (const [name, cards] of streets) {
    if (!life.alive) break;
    if (cards) {
      deck.pop(); // burn
      if (!closed) dealerSay(name);
      for (let k = 0; k < cards; k++) { board.push(deck.pop()); sound("dealt", { vol: 2 }); paint(); await nap(closed ? 900 : 260); }
      if (closed && st.reveal) { st.odds = oddsMap(); paint(); await nap(1300); }
    }
    if (inHand().length <= 1) break;
    if (!closed) {
      if (name !== "pre") clearBadges();
      await betting(name === "pre" ? nextFrom(bbI) : nextFrom(G.button));
      if (!life.alive) break;
      await collect();
      if (inHand().length <= 1) break;
      // everyone left is all in (or one player covers the rest): turn the cards up and run the board out
      if (seats.filter((s) => !s.folded && !s.allin).length <= 1 && board.length < 5) {
        closed = true; st.reveal = true; st.odds = oddsMap();
        dealerSay("allin"); paint(); await nap(1800);
      }
    }
  }
  if (!life.alive) { P.room && P.room.removeEventListener("from", onFrom); return; }
  st.over = true; st.turn = -1;
  for (const s of seats) s.bet = 0;

  /* ---- who wins ---- */
  const alive = inHand();
  let summary = "";
  if (alive.length === 1) {
    const w = alive[0], amt = seats.reduce((t, s) => t + s.total, 0);
    w.chips += amt; w.won = amt; st.win.add(seats.indexOf(w));
    summary = `${w.name} take${w === local ? "" : "s"} ${fmt(amt)}.`.replace(/^You takes/, "You take");
  } else {
    st.reveal = true; st.odds = null;
    if (!closed) dealerSay("show");
    for (const s of alive) s.shown = evaluate([...s.hole, ...board]).name;
    const ranks = new Map(alive.map((s) => [s, evaluate([...s.hole, ...board]).score]));
    for (const pot of pots(seats)) {
      const elig = pot.who.map((i) => seats[i]);
      const best = Math.max(...elig.map((s) => ranks.get(s)));
      // split pots: odd chips go to the first winner left of the button
      const winners = elig.filter((s) => ranks.get(s) === best).sort((a, b) => ((seats.indexOf(a) - G.button + n) % n) - ((seats.indexOf(b) - G.button + n) % n));
      const share = Math.floor(pot.amount / winners.length);
      let odd = pot.amount - share * winners.length;
      for (const w of winners) { const got = share + (odd > 0 ? 1 : 0); odd--; w.chips += got; w.won += got; st.win.add(seats.indexOf(w)); }
    }
    const ws = seats.filter((s) => s.won > 0);
    summary = ws.length === 1 ? `${ws[0].name} win${ws[0] === local ? "" : "s"} ${fmt(ws[0].won)} with ${ws[0].shown.replace(/^(.)/, (c) => c.toLowerCase()).replace(/^pair/, "a pair").replace(/^flush/, "a flush").replace(/^straight/, "a straight").replace(/^full house/, "a full house")}`
      : `Split pot: ${ws.map((s) => s.name).join(" and ")}`;
  }
  for (const s of seats) { s.badge = s.out ? "OUT" : s.folded ? "FOLD" : st.win.has(seats.indexOf(s)) ? "WIN" : s.allin ? "ALL IN" : ""; }
  if (seats.some((s) => s.won)) sound("rake");
  for (const s of seats) if (s.won) fly(pile(s.won), POT, { x: s.spot.x, y: s.spot.y }, 600);
  paint();
  bubble("dealer", summary + (summary.endsWith(".") ? "" : "."), "sum");
  for (const s of seats) if (s.cpu) { if (s.won > G.bb * 4) say(s, "win", 0.7); else if (!s.won && s.base > 0 && s.chips <= 0) say(s, "lose", 0.9); }
  rail(null);
  // pay people (solo with a login: into your wallet), tell the phones
  const people = seats.filter((s) => s.p);
  const wins = new Map(people.map((s) => [s.p.id, s.chips - s.base]));
  settle(people.map((s) => s.p), h("div"), wins, " ", { quiet: true });
  for (const s of people) if (s.kind === "phone") phoneTell(s.id, { t: "he", step: "res", won: s.won, net: s.chips - s.base, chips: s.chips, text: summary });
  for (const s of seats) if (s.chips <= 0 && !s.out && s.base > 0) bubble(s, s.cpu ? lineOf(s.cpu, "lose") : "Bust!", s.cpu ? "" : "me");
  await nap(alive.length > 1 ? 4200 : 2600);
  P.room && P.room.removeEventListener("from", onFrom);

  function oddsMap() {
    const live = inHand();
    const o = odds(live.map((s) => s.hole), board, 400);
    return new Map(live.map((s, k) => [seats.indexOf(s), o[k]]));
  }
}
