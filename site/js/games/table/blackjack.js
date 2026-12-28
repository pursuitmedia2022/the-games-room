// BLACKJACK is Club 21 (Kevin's picks 2026-12-26: the VIP Room, with the bar tab along the bottom). Up to eight players at the
// club's marble bar, each behind a gold bucket of champagne, and DJ Black Jack dealing from the booth. Look: css/club21.css.
// Pictures: tools/blackjack/paint.py and tools/profile-chips/blackjack.js.
//  - the total sits on the bucket, the bet beside the chip, name and score on a receipt in a bill folder (the leader's glows)
//  - 21 sets the sparkler off; go over and you're thrown OUT!
//  - the ring round a chip is that player's clock, for bets and for moves
//  - Hit / Stand / Double / Split; pairs split into two hands (up to four), split aces get one card each
// Everyone plays their hands at the same time (phones in parallel, the TV player on the bottom row). Dealer stands
// on all 17s, Blackjack pays 3 to 2, no insurance. Phones: phone/blackjack.js ({ t: "bj" } / { t: "bjb" | "bja" }).
import { h, shuffle, countdown, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, confetti } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, phoneTell, party as P } from "../../lib/party.js";
import { chipEl as playerChip } from "../../lib/players.js";
import { shoe, cardEl, chipEl } from "../../lib/cards.js";
import { optionRow } from "../../lib/tablegame.js";
import { sitDown, settle, casinoLines, FREE } from "../../lib/casino.js";
import { lookFelt } from "../../lib/looks.js";
import { musicStart, musicStop, themeSong } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { CARD_FILM, towerFilm } from "../../lib/club21film.js";
import { play as sound } from "../../lib/fx.js";
import { pile } from "../../lib/chippile.js";
import { brief } from "../../lib/brief.js";
import { withRivals } from "../../lib/rivals.js";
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
const MAX_SEATS = 8, MAX_HANDS = 4;
const W = 1600, H = 900;
const fmt = (n) => Number(n || 0).toLocaleString();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });

const LINES = {
  bets: ["Place your bets, gorgeous.", "Chips down. Beat's about to drop.", "Bets in, party people.", "Show me the money."],
  deal: ["Here comes the drop.", "Cards on the floor!", "Spinning you two each."],
  play: ["One more, or are you cool?", "Hit me with it.", "Feeling lucky?"],
  bj: ["Blackjack! Turn it up!", "Twenty-one, straight in. Champagne!", "Blackjack! Pays three to two."],
  bust: ["Over 21. Bouncer!", "Too many. You're out!", "And there's the door."],
  dbl: ["Double! Big night.", "Double it is. One card."],
  split: ["Split! Two dance floors.", "Splitting the pair. Classy."],
  dbust: ["I'm bust! Drinks on the house!", "House goes over. Everybody dance!"],
  dbj: ["Blackjack for the DJ. Sorry, not sorry."],
  stand: ["{n} for the house.", "I'm staying on {n}."],
  sixteen: ["Ooh. Tough one.", "I wouldn't. Or would I?"],
};
const decks = new Map();
function line(key, n = "") {
  let d = decks.get(key);
  if (!d || !d.length) { d = shuffle(LINES[key].slice()); decks.set(key, d); }
  return d.pop().replace("{n}", n);
}

/* ---------------- the bar (1600 x 900 stage, css/club21.css) ---------------- */
const SEAT_X = [110, 306, 498, 698, 898, 1098, 1294, 1490]; // the middles of the painted gold buckets
const CORK_X = [137, 334, 509, 698, 898, 1091, 1275, 1467]; // and the tips of their sparklers
const SIT = { 1: [3], 2: [3, 4], 3: [2, 3, 4], 4: [2, 3, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6], 7: [0, 1, 2, 3, 4, 5, 6], 8: [0, 1, 2, 3, 4, 5, 6, 7] };
const TV_SIT = [3, 2, 4, 5]; // somebody at the TV sits beside their buttons, with the computer players round them
const CHIP_Y = 580, CARD_Y = 644, SLOT = 184; // SLOT: the room one player's cards have
const BOOTH = { x: 915, y: 180 }, ART = "/brand/club21/";
/** Fetch the pictures while the lobby is up, so the room is there when the doors open. */
const ready = () => Promise.all(["room", "bar", "tab", "dj"].map((n) => { const i = new Image(); i.src = `${ART}${n}.webp`; return i.decode().catch(() => {}); }));

let filmShown = false; // the intro film plays before the first game each time the app is opened

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const loading = ready();
  const film = !filmShown;
  if (film) warm(CARD_FILM); else themeSong("hitme", "viproom"); // sung on the start screen, unless the film is about to sing it
  const len = optionRow("How long?", [{ id: "10", label: "10 hands" }, { id: "20", label: "20 hands" }], "bj-len", "10");
  await intro(ui.body, game, {
    rules: ["Put your chips down, then get closer to 21 than the dealer without going over.",
      "Hit for another card, Stand to stop, Double to double your bet for one more card, or Split a pair into two hands.",
      "Dealer stands on all 17s. Blackjack pays 3 to 2. You've got 15 seconds to bet and to make each move.",
      FREE],
    extra: len,
  });
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  lookFelt("club");
  if (film) musicStop(); else musicStart("viproom");
  const people = withRivals(gamePlayers());
  const party = isParty(people);
  if (film) {
    filmShown = true; if (party) phoneWait("Eyes on the TV. The club is open.");
    await playFilm(CARD_FILM, people); if (!life.alive) return;
    musicStart("viproom");
  }
  await brief(game); if (!life.alive) return;
  sitDown(people);
  const sitting = people.slice(0, MAX_SEATS);
  for (const p of people.slice(MAX_SEATS)) phoneWait("The table's full (8 seats). Watch this one on the TV!", p.id);
  const seats = sitting.map((p) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : p.cpu ? "cpu" : "local", bet: 0, last: 0, hands: [], ready: false }));
  const local = seats.find((s) => s.kind === "local");
  if (!local) { const s = shuffle(seats.slice()); seats.splice(0, seats.length, ...s); }
  seats.forEach((s, i) => { s.at = local ? TV_SIT[i] : SIT[seats.length][i]; s.x = SEAT_X[s.at]; });
  const T = table(ui, seats);
  const G = { T, seats, local, party, life, hand: 0, limit: +len.value(), cards: shoe(6, 60) };
  while (life.alive && G.hand < G.limit) {
    if (!seats.some((s) => s.kind !== "cpu" && s.p.score >= CHIPS[0])) break; // the computer players don't carry on without you
    await playRound(G);
    G.hand++;
  }
  if (!life.alive) return;
  T.stop();
  // the winner's film
  const top = Math.max(...sitting.map((p) => p.score)), won = sitting.filter((p) => p.score === top);
  if (won.length < sitting.length) {
    if (party) phoneWait("Eyes on the TV! Champagne for the winner."); await playFilm(towerFilm(won), sitting); if (!life.alive) return;
  }
  if (!party && won.includes(people[0])) confetti();
  finish(ui.body, game, people, { onAgain: () => play(root, game), lines: casinoLines(people, G.hand) });
}

/* ---------------- the table ---------------- */
function table(ui, seats) {
  const local = seats.find((s) => s.kind === "local");
  const el = (cls, ...kids) => h("div", { class: cls }, ...kids);
  const dealer = el("vp-dhand"), layer = el("vp-seats" + (seats.length <= 4 ? " roomy" : "")), rail = el("vp-rail"), tabs = el("vp-tabs"), hand = el("vp-hand");
  const bubs = h("div", { class: "vp-bubs", "aria-live": "polite" });
  const dj = h("div", { class: "vp-dj" }, h("img", { src: ART + "dj.webp", alt: "" }));
  for (const s of seats) {
    const e = s.el = { chip: el("vp-chip", playerChip(s.p)), bet: el("vp-bet"), cards: el("vp-cards"), tots: el("vp-tots"), burst: el("vp-burst"), net: el("vp-net") };
    e.seat = el("vp-seat", e.bet, e.chip, e.cards, e.tots, e.burst, e.net); e.seat.style.left = s.x + "px";
    e.score = h("span"); e.tab = el("vp-tab", h("b", { class: s.name.length > 11 ? "xl" : s.name.length > 8 ? "l" : "" }, s.name), e.score); e.tab.style.left = s.x + "px";
    layer.append(e.seat); if (local && s !== local) { e.tab.classList.add("up"); layer.append(e.tab); } else tabs.append(e.tab); // the buttons need the bar, so the others' bills hang over their heads
  }
  const stage = el("vp-stage", h("i", { class: "vp-room" }), ...CORK_X.map((x, i) => { const g = h("i", { class: "vp-fizz" }); g.style.left = x + "px"; g.style.animationDelay = `${-i * .37}s`; return g; }), dj, dealer, layer, bubs, hand);
  const low = el("vp-low", h("i", { class: "vp-bar" }), tabs, rail); // stays on the bottom edge whatever shape the screen is
  const wrap = h("div", { class: "vp" + (local ? " solo" : ""), id: "club21" }, stage, low);
  ui.body.replaceChildren(wrap);
  const fit = () => {
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / W, innerHeight / H), x = x0 + w / 2 - 800 * k;
    stage.style.transform = `translate(${x}px, ${innerHeight / 2 - 450 * k}px) scale(${k})`;
    low.style.transform = `translate(${x}px, 0) scale(${k})`;
  };
  fit();
  window.addEventListener("resize", fit);
  return { stage, dealer, layer, bubs, rail, dj, hand, stop() { window.removeEventListener("resize", fit); } };
}

/* ---------------- the computer players (lib/rivals.js) ---------------- */
/** A bet to suit their chips: the better they play, the steadier they are. */
function cpuBet(s) {
  const want = s.p.score * (.05 + Math.random() * (.16 - s.p.skill * .1));
  return Math.max(CHIPS[0], Math.round(want / 5) * 5);
}
/** What the book says, most of the time. */
function cpuPlay(s, hd, can, dealt) {
  const { total: t, soft } = value(hd.cards), up = dealt.r === 1 ? 11 : ten(dealt), weak = up >= 2 && up <= 6;
  if (t >= 12 && t <= 17 && !soft && Math.random() < .25 * (1 - s.p.skill)) return Math.random() < .5 ? "hit" : "stand"; // a hunch
  if (can.split && (hd.cards[0].r === 1 || ten(hd.cards[0]) === 8 || (weak && [2, 3, 6, 7, 9].includes(ten(hd.cards[0]))))) return "split";
  if (can.double && !soft && (t === 11 || (t === 10 && up < 10) || (t === 9 && weak))) return "double";
  if (soft) return t <= 17 || (t === 18 && up >= 9) ? "hit" : "stand";
  return t <= 11 || (t === 12 && up < 4) || (t <= 16 && !weak) ? "hit" : "stand";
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

  /* ---- drawing: a part is only redrawn when what it shows has changed, so nobody else's move cuts an animation short ---- */
  const put = (el, key, html) => { if (el.dataset.k !== key) { el.dataset.k = key; el.innerHTML = key ? html() : ""; } };
  const keyOf = (cards) => cards.map((c) => c.r + c.s).join();
  /** Cards from the left edge x, overlapping to fit the width. */
  const cardsHtml = (cards, x, cw, room, holeAt = -1, step = cw * 0.55, down = 0) => {
    const dx = down ? 0 : Math.min(step, (room - cw) / Math.max(1, cards.length - 1)), dy = down ? Math.min(cw * 0.42, down / Math.max(1, cards.length - 1)) : 0, w = cw + dx * (cards.length - 1);
    return cards.map((c, i) => {
      const fresh = !shown.has(c) && i !== holeAt; if (i !== holeAt) shown.add(c);
      return `<div class="vp-c" style="left:${x - w / 2 + i * dx}px;top:${i * dy}px;--vcw:${cw}px;rotate:${down ? 0 : (i - (cards.length - 1) / 2) * 4}deg">${cardEl(i === holeAt ? null : c, { down: i === holeAt, deal: fresh }).outerHTML}</div>`;
    }).join("");
  };
  const totCls = (hd) => { const t = value(hd.cards).total; return t > 21 || hd.res === "lose" ? "bust" : hd.res === "win" || hd.res === "bj" ? "win" : t === 21 ? "top" : ""; };
  const paintDealer = () => {
    const n = dealerCards.length, v = value(hole ? dealerCards.slice(0, 1) : dealerCards), bj = !hole && isBJ(dealerCards);
    put(T.dealer, n ? keyOf(dealerCards) + hole : "", () => { const cw = 76, step = n > 2 ? 56 : 84, w = Math.min(330, cw + step * (n - 1));
      return cardsHtml(dealerCards, w / 2, cw, 330, hole ? 1 : -1, step) + `<span class="vp-tot ${bj ? "top" : v.total > 21 ? "bust" : ""}" style="left:${w / 2}px">${bj ? "Blackjack" : v.total > 21 ? `Bust ${v.total}` : v.total}</span>`; });
  };
  const paintSeats = () => {
    const lead = Math.max(...seats.map((s) => s.p.score)), leaders = seats.filter((s) => s.p.score === lead).length;
    const cw = seats.length <= 4 ? 72 : 63;
    for (const s of seats) {
      const e = s.el, n = s.hands.length, out = n > 0 && s.hands.every((x) => value(x.cards).total > 21), stake = n ? s.hands.reduce((t, x) => t + (phase === "res" ? Math.max(0, x.net < 0 ? 0 : x.bet + x.net) : x.bet), 0) : s.bet;
      const bj = n === 1 && s.hands[0].cards.length === 2 && !s.hands[0].split && isBJ(s.hands[0].cards);
      e.seat.classList.toggle("turn", !!(s.thinking || (phase === "bet" && !s.ready && G.betMs)));
      e.seat.classList.toggle("away", phase !== "bet" && !n);
      e.chip.classList.toggle("out", out);
      e.chip.classList.toggle("won", phase === "res" && s.net > 0);
      put(e.bet, stake ? String(stake) : "", () => `<b>${fmt(stake)}</b>${pile(stake)}`);
      put(e.cards, s.hands.map((x) => keyOf(x.cards) + (x.active && n > 1 ? "*" : "")).join("|"), () => n === 1 ? cardsHtml(s.hands[0].cards, 0, cw, SLOT) : s.hands.map((hd, j) => {
        const slot = SLOT / n, w = n === 2 ? 52 : 40, x = (j - (n - 1) / 2) * slot;
        return `<div class="vp-split${hd.active ? " on" : ""}" style="left:${x}px;width:${slot - 4}px"></div>` + cardsHtml(hd.cards, x, w, slot - 10, -1, w * 0.4, n > 2 ? 44 : 0);
      }).join(""));
      put(e.tots, s.hands.map((x) => value(x.cards).total + totCls(x) + x.cards.length).join("|"), () => s.hands.map((hd) => hd.cards.length ? `<span class="vp-tot ${totCls(hd)}">${value(hd.cards).total}</span>` : "").join(""));
      put(e.burst, out ? "out" : bj && phase !== "deal" ? "bj" : "", () => `<b class="${out ? "" : "gold"}">${out ? "OUT!" : "21!"}</b>`);
      put(e.net, s.net == null ? (phase === "bet" && s.ready && s.bet ? "in" : "") : String(s.net), () => s.net == null ? `<b class="in">I'm in</b>` : `<b class="${s.net > 0 ? "win" : s.net < 0 ? "lose" : ""}">${s.net > 0 ? "+" + fmt(s.net) : s.net < 0 ? "−" + fmt(-s.net) : "Push"}</b>`);
      e.score.textContent = fmt(avail(s));
      e.tab.classList.toggle("best", seats.length > 1 && leaders < seats.length && s.p.score === lead);
      s.hands.forEach((hd) => { if (!hd.lit && value(hd.cards).total === 21) { hd.lit = true; sparkle(s); } });
    }
    T.hand.textContent = `Hand ${G.hand + 1} of ${G.limit}`;
  };
  const paint = () => { paintDealer(); paintSeats(); tellPhones(); };
  const setClock = (s, f) => s.el.seat.style.setProperty("--t", (f * 100).toFixed(1));
  /** 21: that player's sparkler goes up. */
  const sparkle = (s) => {
    const x = CORK_X[s.at];
    for (let i = 0; i < 46; i++) {
      const p = h("i", { class: "vp-spark" }), a = (Math.random() - .5) * 2.1, r = 90 + Math.random() * 190, dx = Math.sin(a) * r, up = -Math.cos(a) * r;
      p.style.left = x + "px"; T.stage.append(p);
      p.animate([{ transform: `rotate(${a}rad) scale(1)`, opacity: 1 }, { transform: `translate(${dx}px, ${up}px) rotate(${a}rad)`, opacity: 1, offset: .6, easing: "ease-in" }, { transform: `translate(${dx * 1.25}px, ${up + 70}px) rotate(${a * 1.6}rad) scale(.3)`, opacity: 0 }],
        { duration: 700 + Math.random() * 500, delay: Math.random() * 1100, easing: "cubic-bezier(.1,.7,.4,1)", fill: "both" }).onfinish = () => p.remove();
    }
  };

  /* ---- what the DJ says ---- */
  const say = (text) => {
    if (!text) return;
    const b = h("div", { class: "vp-say" }, text);
    T.bubs.replaceChildren(b);
    T.dj.classList.remove("talk"); void T.dj.offsetWidth; T.dj.classList.add("talk");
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
    const el = h("div", { class: "vp-fly" }); el.innerHTML = html;
    el.style.left = from.x + "px"; el.style.top = from.y + "px";
    T.stage.append(el);
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transition = `left ${ms}ms cubic-bezier(.4,.1,.3,1), top ${ms}ms cubic-bezier(.4,.1,.3,1)`; el.style.left = to.x + "px"; el.style.top = to.y + "px"; }));
    setTimeout(() => el.remove(), ms + 60);
  };
  const TRAY = { x: 802, y: 240 }, quick = seats.length > 5 ? 110 : 200;
  const betAt = (s) => ({ x: s.x + 74, y: 612 }), cardsAt = (s) => ({ x: s.x, y: 690 });
  const deal = async (to) => { fly(cardEl(null, { down: true, size: "mini" }).outerHTML, BOOTH, to, 260); sound("dealt", { vol: 2 }); await nap(quick); };
  const draw = () => { const c = G.cards.draw(); return c; };

  /* ---- 1. bets ---- */
  phase = "bet"; phaseId = Math.random().toString(36).slice(2, 8);
  const phones = seats.filter((s) => s.kind === "phone" && online(s) && s.p.score >= CHIPS[0]);
  for (const s of seats) s.ready = s.p.score < CHIPS[0] || (s.kind === "phone" && !online(s));
  G.betMs = phones.length ? BET_MS : 0; G.betLeft = BET_MS;
  T.bubs.replaceChildren(); seats.forEach((s) => setClock(s, 1));
  say(line("bets"));
  paint();
  const addBet = (s, v) => { v = Math.max(0, Math.min(v, s.p.score - s.bet)); if (!v) return false; s.bet += v; sound("chips"); return true; };
  await new Promise((res) => {
    let fin = false;
    const done = () => { if (fin) return; fin = true; t && t.stop(); onPhone = null; res(); };
    const check = () => { if (seats.every((s) => s.ready)) done(); };
    const t = G.betMs ? life.track(countdown(G.betMs, (l) => {
      G.betLeft = l; const f = l / G.betMs;
      for (const s of seats) if (!s.ready) setClock(s, f);
      const sec = T.rail.querySelector(".vp-secs"); if (sec) sec.textContent = Math.ceil(l / 1000);
    }, done)) : null;
    onPhone = (pid, msg) => {
      const s = seats.find((x) => x.id === pid); if (!s || s.ready || msg.t !== "bjb" || msg.id !== phaseId) return;
      if (msg.op === "add") addBet(s, Math.max(0, Math.min(500, msg.v | 0)));
      else if (msg.op === "clear") s.bet = 0;
      else if (msg.op === "rebet") { s.bet = 0; addBet(s, s.last); }
      else if (msg.op === "done") { s.ready = true; }
      paintSeats(); tellPhone(s); check();
    };
    if (local && !local.ready) betRail(local, () => { local.ready = true; paintSeats(); railWait(); check(); }, () => paintSeats());
    else railWait();
    for (const s of seats) if (s.kind === "cpu" && !s.ready) nap(700 + Math.random() * 2200).then(() => { if (fin || !life.alive) return; addBet(s, cpuBet(s)); s.ready = true; paintSeats(); check(); });
    check();
    window.addEventListener("gamesroom:leave", done, { once: true });
  });
  if (!life.alive) return finishUp();
  phase = "deal";
  const inRound = seats.filter((s) => s.bet > 0);
  if (!inRound.length) { say("No bets? Let's go again."); railInfo(); paint(); await nap(1600); return finishUp(); }
  for (const s of inRound) { s.last = s.bet; s.hands = [{ cards: [], bet: s.bet, done: false }]; }

  /* ---- 2. deal ---- */
  railInfo();
  say(line("deal"));
  if (G.hand % 4 === 0) { sound("riffle"); await nap(900); } // a fresh shuffle every few hands
  for (let k = 0; k < 2; k++) {
    for (const s of inRound) { await deal(cardsAt(s)); s.hands[0].cards.push(draw()); paint(); }
    await deal({ x: 953 + dealerCards.length * 70, y: 180 }); dealerCards.push(draw()); paint();
  }
  await nap(300);
  const dealerBJ = isBJ(dealerCards);
  const peek = ten(dealerCards[0]) === 10 || dealerCards[0].r === 1;
  if (dealerBJ && peek) { hole = false; paint(); say(line("dbj")); await nap(1400); }
  else {
    for (const s of inRound) if (isBJ(s.hands[0].cards)) { s.hands[0].done = true; s.hands[0].res = "bj"; }
    if (inRound.some((s) => s.hands[0].res === "bj")) { say(line("bj")); paint(); await nap(900); }

    /* ---- 3. everyone plays at once ---- */
    phase = "play"; say(line("play"));
    onPhone = (pid, msg) => { if (msg.t !== "bja") return; const who = seats.find((x) => x.id === pid); if (who && who.answer && msg.id === who.turnId) who.answer(String(msg.a)); };
    await Promise.all(inRound.map((s) => playSeat(s)));
    if (!life.alive) return finishUp();
    railInfo();
    /* ---- 4. dealer ---- */
    phase = "dealer";
    hole = false; paint(); await nap(800);
    const live = inRound.some((s) => s.hands.some((x) => value(x.cards).total <= 21 && x.res !== "bj"));
    while (live && value(dealerCards).total < 17 && life.alive) { await deal({ x: 953 + dealerCards.length * 56, y: 180 }); dealerCards.push(draw()); paint(); await nap(500); }
    const d = value(dealerCards).total;
    if (live) say(d > 21 ? line("dbust") : line("stand", d));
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
  for (const s of inRound) s.hands.forEach((hd) => { if (hd.net < 0) fly(pile(hd.bet), betAt(s), TRAY, 520); else if (hd.net > 0) fly(pile(hd.net), TRAY, betAt(s), 520); });
  sound(inRound.some((s) => s.net > 0) ? "rake" : "chips");
  settle(seats.map((s) => s.p), h("div"), wins, " ", { quiet: true });
  for (const s of inRound) s.bet = 0;
  paint();
  const me = local && inRound.includes(local) ? local : null;
  if (me) { const n = me.net; say(me.hands.some((x) => x.res === "bj") && n > 0 ? `Blackjack! You win ${fmt(n)}.` : n > 0 ? `You win ${fmt(n)}.` : n < 0 ? `You lose ${fmt(-n)}.` : "Push. Your chips come back."); }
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
        if (hd.cards.length === 1) { await deal(cardsAt(s)); hd.cards.push(draw()); paint(); if (hd.split && hd.cards[0].r === 1) { hd.done = true; break; } }
        if (value(hd.cards).total >= 21) { hd.done = true; if (value(hd.cards).total > 21) { if (s === local || Math.random() < 0.5) say(line("bust")); } break; }
        const a = await ask(s, hd);
        if (!life.alive) break;
        const can = moves(s, hd);
        if (a === "hit") { await deal(cardsAt(s)); hd.cards.push(draw()); }
        else if (a === "double" && can.double) { hd.bet *= 2; hd.doubled = true; await deal(cardsAt(s)); hd.cards.push(draw()); hd.done = true; if (Math.random() < 0.6) say(line("dbl")); }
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
    if (s.kind === "cpu") { paint(); return nap(800 + Math.random() * 900).then(() => { s.thinking = false; return cpuPlay(s, hd, moves(s, hd), dealerCards[0]); }); }
    if (!online(s)) { s.thinking = false; return nap(500).then(() => "stand"); }
    paint();
    if (s === local) playRail(s, hd);
    return new Promise((res) => {
      let fin = false;
      const t = life.track(countdown(TURN_MS, (l) => {
        s.left = l;
        setClock(s, l / TURN_MS);
        if (s === local) { const b = T.rail.querySelector(".vp-secs"); if (b) b.textContent = Math.ceil(l / 1000); }
      }, () => done("stand")));
      const done = (a) => { if (fin) return; fin = true; t.stop(); s.answer = null; s.thinking = false; res(a); };
      s.answer = done;
      window.addEventListener("gamesroom:leave", () => done("stand"), { once: true });
    });
  }

  /* ---- the TV player's buttons, beside their bill (nobody at the TV in a party: the phones have the buttons) ---- */
  function railRight(sec = "") { return h("div", { class: "vp-clock" }, h("b", { class: "vp-secs" }, sec)); }
  function railText(a, b) { return h("div", { class: "vp-tx" }, h("span", {}, a), h("b", {}, b)); }
  function railInfo(a = "", b = "") { if (local) T.rail.replaceChildren(b ? railText(a, b) : ""); }
  function railWait() { railInfo(); }
  function betRail(s, onDone, onChange) {
    const tx = railText("Place your bet", ""), big = tx.querySelector("b");
    const deal = h("button", { type: "button", class: "vp-b on" }, h("span", {}, "Deal"));
    const word = h("span", {}, s.last ? `Rebet ${fmt(s.last)}` : "Clear"), rebet = h("button", { type: "button", class: "vp-b" }, word);
    const chips = CHIPS.map((v) => { const b = h("button", { type: "button", class: "bj-chip", "aria-label": `Add ${v}`, onclick: () => { addBet(s, v); sync(); } }, chipEl(v)); b.v = v; return b; });
    const sync = () => {
      big.textContent = s.bet ? `Bet ${fmt(s.bet)}` : "Tap chips to bet";
      deal.disabled = !s.bet;
      if (s.last) word.textContent = s.bet === s.last ? "Clear" : `Rebet ${fmt(s.last)}`;
      for (const b of chips) b.disabled = b.v > s.p.score - s.bet;
      onChange();
    };
    rebet.onclick = () => { if (s.last && s.bet !== s.last) { s.bet = 0; addBet(s, s.last); } else s.bet = 0; sync(); };
    deal.onclick = () => { if (s.bet) onDone(); };
    T.rail.replaceChildren(tx, h("div", { class: "vp-go" }, h("div", { class: "vp-rack", role: "group", "aria-label": "Chips" }, chips), rebet, deal));
    sync();
    chips.find((b) => !b.disabled)?.focus({ preventScroll: true });
  }
  function playRail(s, hd) {
    const can = moves(s, hd), v = value(hd.cards), up = value(dealerCards.slice(0, 1)).total;
    const b = (id, label, ok = true, on = false) => h("button", { type: "button", class: "vp-b" + (on ? " on" : ""), disabled: ok ? null : true, onclick: () => s.answer && s.answer(id) }, h("span", {}, label));
    T.rail.replaceChildren(railText(s.hands.length > 1 ? `Hand ${s.hands.indexOf(hd) + 1} of ${s.hands.length}` : "Your go", `${v.soft && v.total < 21 ? "Soft " : ""}${v.total} vs ${up === 11 ? "an Ace" : up === 8 ? "an 8" : `a ${up}`}`),
      h("div", { class: "vp-go" }, b("hit", "Hit", true, true), b("stand", "Stand"), b("double", "Double", can.double), b("split", "Split", can.split), railRight(String(Math.ceil(s.left / 1000)))));
    T.rail.querySelector(".vp-go button")?.focus({ preventScroll: true });
    if (v.total >= 15 && v.total <= 16 && up >= 10 && Math.random() < 0.35) say(line("sixteen"));
  }
}
