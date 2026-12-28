// HOLD'EM (Casino hub, Kevin 2026-12-13): Texas Hold'em, no limit, for play chips only.
// The Doghouse (Kevin's pick 2026-12-25): a private poker club run by dogs. Brutus the bulldog deals, up to eight players sit in the
// leather chairs round the far side of the table, and whoever goes bust is sent to one of the two kennels.
//  - each chair: the player's chip, a plate with name + stack, their last move under it, their cards beside them and their bet on the felt
//  - pot and shared cards in the middle; the bottom row says whose go it is, who won, and how long is left
//  - your own two cards rise large from behind the bottom row; the row holds Fold / Call / raise slider / All in
//  - a turn timer (ring round whoever's betting + seconds) keeps it swift: run out and you check, or fold
// Solo: you against four of the club's dogs. Party: every phone holds its own two cards (phone/holdem.js) and the dogs fill the table
// up to five seats. Engine + brains: lib/holdem.js. Look: css/doghouse.css. Pictures: tools/holdem/paint.py, tools/profile-chips.
import { h, shuffle, countdown, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, confetti } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneWait, phoneTell, party as P } from "../../lib/party.js";
import { chipEl as playerChip } from "../../lib/players.js";
import { deck as newDeck, cardEl } from "../../lib/cards.js";
import { optionRow } from "../../lib/tablegame.js";
import { sitDown, settle, casinoLines, START, FREE } from "../../lib/casino.js";
import { lookFelt } from "../../lib/looks.js";
import { musicStart, themeSong } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { GOOD_FILM, walkFilm } from "../../lib/dhfilm.js";
import { evaluate, handName, odds, pots, brain } from "../../lib/holdem.js";
import { play as sound } from "../../lib/fx.js";
import { brief } from "../../lib/brief.js";

const W = 1600, H = 900;
export const TURN_MS = 20_000; // Kevin: "only get a limited amount of time to bet... keeps it swift"
const BB0 = 20;
const MAX_SEATS = 8;
export const CPUS = {
  duchess: { name: "Duchess", style: "shark" },
  lucky: { name: "Lucky", style: "lou" },
  pudge: { name: "Lord Pudge", style: "tex" },
  baron: { name: "The Baron", style: "house" },
};
const LINES = {
  duchess: { raise: ["Raise. Do try to keep up.", "I was groomed for this.", "More chips, darling."], call: ["I'll allow it.", "Calling. How quaint."], fold: ["Beneath me.", "I don't fetch bad cards."],
    allin: ["All in. Mind the pearls."], win: ["Best in show. Again.", "Naturally."], lose: ["I'll be speaking to the kennel club."] },
  lucky: { raise: ["My tail says raise!", "Raise! Raise! Raise!"], call: ["Ooh, me too!", "I'll chase that!"], fold: ["I buried better cards than these.", "Aww. No."],
    allin: ["ALL IN! What does all in mean?"], win: ["I'm a good boy!", "Did I win? I won!"], lose: ["Was that my dinner money?"] },
  pudge: { raise: ["One raises, peasants.", "A royal raise."], call: ["Very well, I call.", "One shall see it."], fold: ["I fold. I'm out of breath.", "Fold. Fetch my cushion."],
    allin: ["All in! For the crown!"], win: ["Bow. Lower.", "Snort. Marvellous."], lose: ["Not the kennel! I'm a lord!"] },
  baron: { raise: ["I smell a bluff. Raise.", "The nose says raise."], call: ["Hmm. Call.", "I'll follow that trail."], fold: ["The trail's gone cold.", "Fold. Elementary."],
    allin: ["All in. Case closed."], win: ["I sniffed it out.", "Solved."], lose: ["I should have seen the clues."] },
  dealer: { deal: ["Sit. Stay. Ante up.", "No chewing the cards.", "Paws on the table."], flop: ["Here comes the flop."], turn: ["Here comes the turn."], river: ["Here comes the river. No swimming.", "And the river."],
    allin: ["All in! Roll over. The cards, not you."], show: ["Show me your paws."], winYou: ["Good dog! Biscuit for you.", "Who's a clever one? You are."], bustYou: ["Bad dog! Kennel!", "In the doghouse with you!"], win: ["Good dog, {n}.", "Who's a clever one? {n}.", "{n} gets the biscuit."], bust: ["{n}! In the doghouse!", "Bad, bad {n}. Kennel!", "Off you go, {n}. Kennel."] },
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

// The eight chairs in the painting, left to right (stage units): the middle of the chip. bx, by = where the bet stands on the felt,
// up = how far to the side the cards lie when they're turned over, clear of the shared ones. Play goes clockwise as seen from the sofa, which is left to right round the far side.
const CHAIR = [
  { x: 80, y: 476, bx: 275, by: 668 }, { x: 236, y: 420, bx: 347, by: 636 }, { x: 415, y: 380, bx: 426, by: 640, up: -30 }, { x: 596, y: 366, bx: 506, by: 589, up: -106 },
];
for (const c of CHAIR.slice().reverse()) CHAIR.push({ x: W - c.x, y: c.y, bx: W - c.bx, by: c.by, up: -(c.up || 0), right: true });
const SIT = { 2: [2, 5], 3: [2, 3, 5], 4: [2, 3, 4, 5], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6], 8: [0, 1, 2, 3, 4, 5, 6, 7] };
// The kennels' doorways, and how many pack into one: [across, up from the straw, size].
const KENNEL = [{ x: 79, y: 352 }, { x: 1522, y: 350 }];
const PACK = { 1: [[0, 34, 62]], 2: [[-20, 25, 46], [20, 25, 46]], 3: [[-20, 24, 42], [20, 24, 42], [0, 62, 42]], 4: [[-20, 23, 40], [20, 23, 40], [-19, 60, 40], [19, 60, 40]] };

const ART = "/brand/doghouse/", got = new Map();
/** Fetches the paintings, so the club is there when the lobby closes. */
const clubReady = () => Promise.race([Promise.all(["club", "brutus", ...Object.keys(CPUS)].map((n) => { if (!got.has(n)) { const i = new Image(); i.src = `${ART}${n}.webp`; got.set(n, i); } return got.get(n).decode().catch(() => {}); })), nap(6000)]);
const dog = (id) => `<img class="dh-dog" src="${ART}${id}.webp" alt="">`;
const portrait = (s) => (s.cpu ? dog(s.cpu) : playerChip(s.p).outerHTML);

let filmShown = false; // the intro film plays once per opening of the app

export default async function play(root, game) {
  const life = lifecycle();
  delete document.body.dataset.felt; // the lobby keeps its usual look (Kevin 2026-12-25)
  const loading = clubReady();
  const ui = shell(root, game);
  const film = !filmShown; if (film) warm(GOOD_FILM); else themeSong("badbaddog", "membersonly"); // the film has the song in it, and nothing else plays before it
  const len = optionRow("How long?", [{ id: "10", label: "10 hands" }, { id: "20", label: "20 hands" }, { id: "all", label: "Last one standing" }], "he-len", "10");
  await intro(ui.body, game, {
    rules: ["Everyone gets two secret cards. Five shared cards come down in the middle: the flop (3), the turn and the river.",
      "Make the best five-card hand from your two and the five in the middle. Bet, call, raise or fold as the cards come.",
      "You've got 20 seconds to bet. Run out of time and you check, or fold if there's a bet to call.",
      "Blinds are 10 and 20. Biggest stack at the end wins. " + FREE,
      "Lose all your chips and you're in the doghouse."],
    extra: len,
  });
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  lookFelt("doghouse");
  const people = gamePlayers();
  if (film) { filmShown = true; if (isParty(people)) phoneWait("Eyes on the TV..."); await playFilm(GOOD_FILM, people); if (!life.alive) return; }
  musicStart("membersonly");
  await brief(game); if (!life.alive) return;
  const party = isParty(people);
  sitDown(people);
  const sitting = people.slice(0, MAX_SEATS);
  for (const p of people.slice(MAX_SEATS)) phoneWait("The table's full (8 seats). Watch this one on the TV!", p.id);
  const want = 5; // the club's dogs fill the table up to five seats
  const cpus = Object.keys(CPUS).slice(0, Math.max(0, Math.min(4, want - sitting.length)));
  const seats = [
    ...sitting.map((p, i) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : i === 0 ? "local" : "phone", chips: Math.min(p.score, START) })),
    ...cpus.map((id) => ({ id: "cpu:" + id, cpu: id, name: CPUS[id].name, kind: "cpu", chips: START })),
  ];
  if (party) { const s = shuffle(seats.slice()); seats.splice(0, seats.length, ...s); }
  // the TV player sits near the middle, over their own cards
  const local = seats.find((s) => s.kind === "local");
  if (local) { seats.splice(seats.indexOf(local), 1); seats.splice(Math.floor(seats.length / 2), 0, local); }
  seats.forEach((s, i) => { s.spot = CHAIR[(SIT[seats.length] || SIT[8])[i]]; });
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
  const top = seats.slice().sort((a, b) => b.chips - a.chips || !!b.p - !!a.p)[0];
  if (top && top.kind === "local") confetti();
  const lines = casinoLines(people, G.hand);
  if (top) lines.unshift(top.chips > 0 ? `Biggest stack: ${top.name} with ${fmt(top.chips)} chips.` : "");
  if (local && local.chips <= 0) lines.unshift(`You went bust on hand ${G.hand}.`);
  if (top && top.p && top.chips > 0) { // one of the players beat the dogs: walkies!
    if (party) phoneWait("Eyes on the TV!");
    await playFilm(walkFilm(seats.filter((s) => s.p && s.chips === top.chips).map((s) => s.p)), sitting); if (!life.alive) return;
  }
  // a dog with the most chips means nobody is best in show
  if (top?.p && seats.every((s) => s === top || s.chips <= 0)) earn("dog", top.p);
  finish(ui.body, game, people, { onAgain: () => play(root, game), lines: lines.filter(Boolean), end: { winners: top?.p && top.chips > 0 ? seats.filter((s) => s.p && s.chips === top.chips).map((s) => s.p) : [] } });
}

/* ---------------- the table ---------------- */
function table(ui) {
  const el = (cls, ...kids) => h("div", { class: cls }, ...kids);
  const bets = el("dh-bets"), mid = el("dh-mid"), seatsEl = el("dh-seats"), ken = el("dh-ken"), mine = el("dh-mine"), rail = el("dh-rail");
  const bubs = h("div", { class: "dh-bubs", "aria-live": "polite" });
  const dealer = el("dh-dealer"); dealer.innerHTML = dog("brutus");
  const stage = el("dh-stage", h("i", { class: "dh-room" }), h("i", { class: "dh-fire" }), ken, seatsEl, dealer, bets, mid, bubs);
  const low = el("dh-low", mine, el("dh-band"), rail); // stays on the bottom edge whatever shape the screen is
  const wrap = h("div", { class: "dh", id: "dh" }, stage, low);
  ui.body.replaceChildren(wrap);
  const fit = () => {
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / W, innerHeight / H), x = x0 + w / 2 - 800 * k;
    stage.style.transform = `translate(${x}px, ${innerHeight / 2 - 450 * k}px) scale(${k})`;
    low.style.transform = `translate(${x}px, 0) scale(${k})`;
  };
  fit();
  window.addEventListener("resize", fit);
  return { stage, wrap, bets, mid, seatsEl, ken, dealer, mine, bubs, rail, stop() { window.removeEventListener("resize", fit); } };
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
const BACK = `<span class="dh-bk"><i></i><i></i></span>`, ONE = `<span class="dh-bk one"><i></i></span>`;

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
  const shows = (s) => st.reveal && !s.folded && s !== local; // cards turned over at the table
  const paintSeats = () => {
    T.seatsEl.innerHTML = seats.map((s, i) => {
      if (s.gone) return "";
      const act = i === st.turn && !st.over, up = shows(s), b = up || s.won ? "" : s.badge, { x, y, right } = s.spot;
      const say = up && st.odds ? Math.round(st.odds.get(i) * 100) + "%" : st.reveal && !s.folded && s.shown ? s.shown.split(",")[0] : fmt(s.chips);
      const cards = !s.hole.length || s.folded || s === local ? "" : up ? `<span class="dh-up${s.seen ? "" : " new"}" style="left:${s.spot.up || 0}px">${s.hole.map((c) => cardH(c)).join("")}</span>` : BACK;
      return `<div class="dh-seat${right ? " right" : ""}${act ? " act" : ""}${s.folded ? " off" : ""}${st.win.has(i) ? " win" : ""}" style="left:${x}px;top:${y}px" data-i="${i}">
        <div class="dh-chip">${portrait(s)}</div>${up ? "" : cards}
        <div class="dh-plate"><span>${esc(s.name)}</span><b>${esc(say)}</b></div>${up ? cards : ""}
        ${b ? `<span class="dh-mv ${b.toLowerCase().replace(/ /g, "")}">${b}</span>` : ""}
        ${i === G.button ? `<span class="dh-btn" aria-label="Dealer button">D</span>` : ""}
        ${s.won ? `<span class="dh-won${up ? " low" : ""}${s.paid ? "" : " new"}" style="left:${up ? s.spot.up || 0 : 0}px">+${fmt(s.won)}</span>` : ""}</div>`;
    }).join("");
    for (const s of seats) { s.seen = shows(s); s.paid = s.won > 0; } // cards and winnings pop up once, not every time the table is redrawn
  };
  const paintBets = () => { T.bets.innerHTML = seats.map((s) => (s.bet ? `<div class="dh-bet" style="left:${s.spot.bx}px;top:${s.spot.by}px"><b>${fmt(s.bet)}</b>${pile(s.bet)}</div>` : "")).join(""); };
  const paintMid = () => {
    const slots = [0, 1, 2, 3, 4].map((k) => board[k] ? cardH(board[k], { deal: k >= st.boardNew }) : `<span class="dh-slot"></span>`).join("");
    st.boardNew = board.length;
    T.mid.innerHTML = `<div class="dh-pot">Pot <b>${fmt(potNow())}</b></div><div class="dh-board">${slots}</div>`;
  };
  const paintMine = () => {
    if (!local || !local.hole.length) { T.mine.innerHTML = ""; return; }
    const nm = handName(local.hole, board);
    T.mine.className = "dh-mine" + (local.folded ? " folded" : "");
    T.mine.innerHTML = local.hole.map((c) => cardH(c)).join("") + (nm ? `<span class="dh-hn">${esc(local.folded ? "Folded" : nm)}</span>` : "");
  };
  const paint = () => { paintSeats(); paintBets(); paintMid(); paintMine(); tellPhones(); };

  /* ---- bubbles off the seats ---- */
  const bubble = (s, text, cls = "") => {
    if (!text) return;
    const d = s === "dealer", k = d ? "d" : s.id, { x, y } = d ? { x: 800, y: 376 } : s.spot;
    const old = T.bubs.querySelector(`[data-k="${k}"]`); old && old.remove();
    const b = h("div", { class: `dh-bub ${cls}`, "data-k": k }, text);
    T.bubs.append(b);
    const half = b.offsetWidth / 2, mid = Math.max(half + 16, Math.min(W - half - 16, x)); // never over the edge
    b.style.left = mid - half + "px"; b.style.top = y - 176 + "px"; b.style.setProperty("--tip", x - mid + half + "px");
    if (d) { T.dealer.classList.remove("talk"); void T.dealer.offsetWidth; T.dealer.classList.add("talk"); }
    setTimeout(() => b.classList.add("bye"), 2600);
    setTimeout(() => b.remove(), 3000);
  };
  const say = (s, key, p = 0.5) => { if (s.cpu && Math.random() < p) bubble(s, lineOf(s.cpu, key)); };
  const dealerSay = (key, who) => bubble("dealer", lineOf("dealer", who && who === local ? key + "You" : key).replace("{n}", who ? who.name : ""));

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

  /** The bottom row. s = whose go it is, v = their choices (only for the player on the TV). With nobody's go: a headline and a line under it. */
  const rail = (s, v, big = "", small = "") => {
    T.rail.replaceChildren();
    const hand = h("div", { class: "dh-tx" }, h("span", {}, G.limit === 999 ? `Hand ${G.hand + 1}` : `Hand ${G.hand + 1} of ${G.limit}`), h("b", {}, `Blinds ${G.bb / 2} / ${G.bb}`));
    const left = h("div", { class: "dh-rl" }), right = h("div", { class: "dh-rr" });
    if (!s || !v) {
      const phone = s && s.kind === "phone", call = s ? Math.min(Math.max(...seats.map((x) => x.bet)) - s.bet, s.chips) : 0;
      if (s) { big = phone ? `${s.name}, your go` : `${s.name} is thinking`; small = !phone ? "" : call >= s.chips ? "All in to stay. The kennel is warm." : call ? `${fmt(call)} to call` : "Check or bet"; }
      if (phone) right.append(h("b", { class: "dh-secs" }));
      left.append(hand);
      T.rail.append(left, h("div", { class: "dh-say", "aria-live": "polite" }, h("b", { class: big.length > 30 ? "long" : "" }, big), small ? h("span", {}, small) : null), right);
      return;
    }
    right.append(h("b", { class: "dh-secs" }));
    left.append(h("div", { class: "dh-tx" }, h("span", {}, "Your go"), h("b", {}, v.toCall ? `${fmt(v.toCall)} to call` : "Check or bet")));
    const go = (a) => pendingLocal && pendingLocal(a);
    const mid = h("div", { class: "dh-rc" });
    mid.append(h("button", { type: "button", class: "mq dh-b", onclick: () => go({ a: "fold" }) }, "Fold"));
    mid.append(h("button", { type: "button", class: "mq dh-b", onclick: () => go({ a: v.toCall ? "call" : "check" }) }, v.toCall ? (v.toCall >= v.chips ? `Call all in` : `Call ${fmt(v.toCall)}`) : "Check"));
    if (v.maxTo >= v.minTo && v.maxTo > v.bet + v.toCall) {
      const val = h("span", { class: "dh-rv" }, fmt(v.minTo));
      const sl = h("input", { type: "range", class: "he-sl", min: String(v.minTo), max: String(v.maxTo), step: String(G.bb / 2), value: String(v.minTo), "aria-label": v.cur ? "Raise to" : "Bet" });
      const fill = () => { const f = (sl.value - v.minTo) / Math.max(1, v.maxTo - v.minTo); sl.style.setProperty("--f", f * 100 + "%"); val.textContent = fmt(sl.value); };
      sl.addEventListener("input", fill); fill();
      mid.append(h("div", { class: "dh-raise" }, h("span", { class: "lbl" }, v.cur ? "Raise to" : "Bet"), sl, val,
        h("button", { type: "button", class: "mq dh-b on", onclick: () => go({ a: "raise", to: +sl.value }) }, v.cur ? "Raise" : "Bet")));
    }
    if (v.chips > v.toCall) mid.append(h("button", { type: "button", class: "mq dh-b", onclick: () => go({ a: "raise", to: v.maxTo }) }, "All in"));
    T.rail.append(left, mid, right);
    const first = mid.querySelector("button:nth-child(2)"); first && first.focus({ preventScroll: true });
  };
  const tick = (left) => {
    st.left = left;
    const ring = T.seatsEl.querySelector(".act .dh-chip"); ring && ring.style.setProperty("--t", ((left / st.ms) * 100).toFixed(1));
    const sb = T.rail.querySelector(".dh-secs"), n = Math.ceil(left / 1000); if (sb) { sb.textContent = `0:${String(n).padStart(2, "0")}`; sb.classList.toggle("low", n <= 5); }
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
    const el = h("div", { class: "dh-fly" }); el.innerHTML = html;
    el.style.left = from.x + "px"; el.style.top = from.y + "px";
    T.stage.append(el);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = `left ${ms}ms cubic-bezier(.4,.1,.3,1), top ${ms}ms cubic-bezier(.4,.1,.3,1)`; el.style.left = to.x + "px"; el.style.top = to.y + "px"; }));
    setTimeout(() => el.remove(), ms + 60);
  };
  const POT = { x: 800, y: 505 };
  const collect = async () => {
    const any = seats.filter((s) => s.bet);
    if (!any.length) return;
    for (const s of any) fly(pile(s.bet), { x: s.spot.bx, y: s.spot.by - 30 }, POT);
    for (const s of seats) s.bet = 0;
    paintBets();
    await nap(520);
    paint();
  };
  const dealCard = async (s) => {
    const to = s === local ? { x: 800, y: 790 } : { x: s.spot.x + (s.spot.right ? -62 : 62), y: s.spot.y + 34 };
    fly(ONE, { x: 800, y: 450 }, to, 260);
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
  rail(null, null, "New hand", G.hand ? "" : "Two secret cards each");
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
      if (!closed) { dealerSay(name); rail(null, null, { flop: "The flop", turn: "The turn", river: "The river" }[name]); }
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
        dealerSay("allin"); rail(null, null, "All in!", "Cards up. Nothing left to do but beg."); paint(); await nap(1800);
      }
    }
  }
  if (!life.alive) { P.room && P.room.removeEventListener("from", onFrom); return; }
  st.over = true; st.turn = -1;
  for (const s of seats) s.bet = 0;

  /* ---- who wins ---- */
  const alive = inHand();
  let summary = "", how = ""; // how: the winning hand, for the line under the headline
  if (alive.length === 1) {
    const w = alive[0], amt = seats.reduce((t, s) => t + s.total, 0);
    w.chips += amt; w.won = amt; st.win.add(seats.indexOf(w));
    summary = `${w.name} take${w === local ? "" : "s"} ${fmt(amt)}`; how = "Everyone else folded";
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
    how = ws.length === 1 ? `with ${ws[0].shown.replace(/^(.)/, (c) => c.toLowerCase()).replace(/^pair/, "a pair").replace(/^flush/, "a flush").replace(/^straight/, "a straight").replace(/^full house/, "a full house")}` : "Split pot";
    summary = ws.length === 1 ? `${ws[0].name} win${ws[0] === local ? "" : "s"} ${fmt(ws[0].won)}` : `${ws.map((s) => s.name).join(" and ")} share it`;
  }
  for (const s of seats) { s.badge = s.out ? "OUT" : s.folded ? "FOLD" : st.win.has(seats.indexOf(s)) ? "WIN" : s.allin ? "ALL IN" : ""; }
  if (seats.some((s) => s.won)) sound("rake");
  for (const s of seats) if (s.won) fly(pile(s.won), POT, { x: s.spot.x, y: s.spot.y }, 600);
  paint();
  const champ = seats.filter((s) => s.won).sort((a, b) => b.won - a.won)[0];
  if (champ) dealerSay("win", champ);
  for (const s of seats) if (s.cpu) { if (s.won > G.bb * 4) say(s, "win", 0.7); else if (!s.won && s.base > 0 && s.chips <= 0) say(s, "lose", 0.9); }
  rail(null, null, summary, how);
  // pay people (solo with a login: into your wallet), tell the phones
  const people = seats.filter((s) => s.p);
  const wins = new Map(people.map((s) => [s.p.id, s.chips - s.base]));
  settle(people.map((s) => s.p), h("div"), wins, " ", { quiet: true });
  for (const s of people) if (s.kind === "phone") phoneTell(s.id, { t: "he", step: "res", won: s.won, net: s.chips - s.base, chips: s.chips, text: `${summary}${how === "Everyone else folded" ? "" : `, ${how.toLowerCase()}`}.` });
  const bust = seats.filter((s) => s.chips <= 0 && !s.out && s.base > 0);
  for (const s of bust) if (!s.cpu) bubble(s, "Bust!", "me");
  await nap(alive.length > 1 ? 4200 : 2600);
  for (const s of bust) if (life.alive) await kennel(s, bust.length > 2 ? .5 : 1);
  P.room && P.room.removeEventListener("from", onFrom);

  /** Out of chips: the dealer points, and the player's chip tumbles into the nearest kennel. */
  async function kennel(s, slow) {
    const side = s.spot.right ? 1 : 0, door = KENNEL[side];
    dealerSay("bust", s);
    rail(null, null, s === local ? "You're in the doghouse!" : `${s.name} is in the doghouse!`, "No more chips");
    await nap(700 * slow);
    const el = h("div", { class: "dh-toss" }); el.innerHTML = portrait(s); el.style.left = s.spot.x + "px"; el.style.top = s.spot.y + "px";
    s.gone = true; T.stage.append(el); paintSeats(); sound("fall");
    const dx = door.x - s.spot.x, dy = door.y - 34 - s.spot.y, turn = side ? 1 : -1;
    const a = el.animate([{ transform: "none" }, { transform: `translate(${dx * .5}px, ${dy * .5 - 130}px) rotate(${turn * 300}deg) scale(.9)`, offset: .5 }, { transform: `translate(${dx}px, ${dy}px) rotate(${turn * 720}deg) scale(.58)` }], { duration: 950, easing: "ease-in-out", fill: "forwards" });
    await Promise.race([a.finished.catch(() => {}), nap(1100)]);
    el.remove(); sound("trapdoor");
    G.kennels ||= [[], []]; G.kennels[side].push(s);
    T.ken.innerHTML = G.kennels.map((list, k) => list.map((x, i) => { const [ax, ay, z] = PACK[Math.min(4, list.length)][i]; return `<span class="dh-in" style="left:${KENNEL[k].x + ax}px;top:${KENNEL[k].y - ay}px;--z:${z / 104}">${portrait(x)}</span>`; }).join("")).join("");
    await nap(1100 * slow);
  }
  function oddsMap() {
    const live = inHand();
    const o = odds(live.map((s) => s.hole), board, 400);
    return new Map(live.map((s, k) => [seats.indexOf(s), o[k]]));
  }
}
