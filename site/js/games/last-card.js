// LAST CARD! (Classic hub, Kevin 2026-12-12): our own shedding card game with comic-book effects and the chip cast.
// Match the colour or the number, play action cards, shout LAST CARD! when you're down to one. First to empty their
// hand wins the hand and scores the cards left in everyone else's (numbers face value, actions 20, wilds 50).
//  - Solo: you on the TV against 1–3 characters picked in the lobby.
//  - Party: every phone holds its own secret hand (phone/lastcard.js); characters can fill seats too.
// Comic moments (Kevin liked all three styles in the concept clip): A a burst slams onto the table (BLOCK, BOOMERANG,
// DOUBLE TROUBLE, WILDCARD, SWITCHEROO, BUSTED!), B the screen splits into comic panels (KABOOM +4), C a full-screen
// halftone flash (LAST CARD!). Cards and art: lib/lastcard.js. Lines: data/lclines.js.
import { h, shuffle, countdown, lifecycle, getPref, setPref, clear } from "../lib/util.js";
import { shell, intro, finish, nextOrAuto, confetti } from "../lib/ui.js";
import { earn } from "../lib/trophies.js";
import { gamePlayers, isParty, phoneWait, phoneTell, party as P } from "../lib/party.js";
import { chipEl } from "../lib/players.js";
import { CAST } from "../lib/chipcast.js";
import "../lib/spcast.js";
import { CHARS as IJ } from "../lib/ijcast.js";
import { CHARS as BP } from "../lib/bpcast.js";
import { newDeck, canPlay, points, isWild, isNumber, sortHand, cardHTML, burst, word, speed, icon, sfx, COL, COLOURS, SOUND } from "../lib/lastcard.js";
import { LCLINES, LCROOM } from "../data/lclines.js";
import { musicStart, themeSong } from "../lib/music.js";
import { playFilm, warm } from "../lib/film.js";
import { LAST_CAPE_FILM, winFilm } from "../lib/lcfilm.js";
import { brief } from "../lib/brief.js";

const W = 1600, H = 900; // the table is drawn at this size and scaled to fit
const TURN_MS = 45_000, CATCH_MS = 3600;
const SV = {};
let filmShown = false; // the intro film plays once each time the app is opened
for (const c of CAST) SV[c.id] = c.svg;
for (const c of IJ) SV[c.id] = c.svg;
for (const c of BP) SV[c.id] = c.svg;
// The Baron, the villain of the two films (tools/last-card/smug.sh). His collar may stick out past the box.
SV.smug = `<svg viewBox="155 240 890 1015" overflow="visible" aria-hidden="true"><image href="/brand/last-card/baron.webp" x="90" y="245" width="1020" height="1010"/></svg>`;
// The characters at the table and how they play.
export const CPUS = {
  smug: { name: "The Baron", from: "The Last Cape", fav: null, think: 1300, forget: 0.08, catch: 0.75, style: "hoard" },
  don: { name: "The Don", from: "Inside Job", think: 1400, forget: 0.1, catch: 0.7, style: "leader" },
  diva: { name: "The Diva", from: "Sound Check", fav: "boom", think: 1500, forget: 0.15, catch: 0.5, style: "diva" },
  nikki: { name: "Neon Nikki", from: "Spectrum", think: 700, forget: 0, catch: 0.9, style: "fast" },
  beige: { name: "Mr Beige", from: "Spectrum", think: 1700, forget: 0.3, catch: 0.3, style: "safe" },
  dj: { name: "DJ Spin", from: "Sound Check", think: 1100, forget: 0.12, catch: 0.6, style: "boomerang" },
  tina: { name: "Tequila Tina", from: "Beer Pong", think: 1200, forget: 0.25, catch: 0.55, style: "chaos" },
  swatch: { name: "Madame Swatch", from: "Spectrum", think: 1400, forget: 0.1, catch: 0.6, style: "colour" },
};
const CPU_IDS = Object.keys(CPUS);
const rand = (a) => a[Math.floor(Math.random() * a.length)];
const decks = new Map();
/** A line for who/key, dealt from a shuffled deck so it doesn't repeat until they've all been said. */
function lineOf(who, key, v = {}) {
  const src = who === "room" ? LCROOM[key] : LCLINES[who] && LCLINES[who][key];
  if (!src || !src.length) return "";
  const id = who + ":" + key;
  let d = decks.get(id);
  if (!d || !d.length) { d = shuffle(src.slice()); decks.set(id, d); }
  return d.pop().replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
}
const nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const film = !filmShown;
  warm(LAST_CAPE_FILM);
  // When the film is about to sing the song, the start screen has the background tune instead.
  themeSong(film ? "lastcard" : "brandnewcape", "lastcard");
  let picks = (getPref("lc-cpus", "smug,diva,nikki") || "").split(",").filter((x) => CPUS[x]);
  let hands = +getPref("lc-hands", "3") || 3;
  const castRow = h("div", { class: "lc-castpick", role: "group", "aria-label": "Characters at the table" });
  const paintCast = () => castRow.replaceChildren(...CPU_IDS.map((id) => {
    const b = h("button", { type: "button", class: "lc-cpick", "aria-pressed": String(picks.includes(id)), "aria-label": CPUS[id].name, title: CPUS[id].name,
      onclick: () => { picks = picks.includes(id) ? picks.filter((x) => x !== id) : [...picks, id].slice(-3); setPref("lc-cpus", picks.join(",")); paintCast(); } });
    b.innerHTML = SV[id]; b.append(h("small", {}, CPUS[id].name.replace(/^The /, "")));
    return b;
  }));
  paintCast();
  const handRow = h("div", { class: "dd-mode lc-hands", role: "group", "aria-label": "How many hands?" });
  const paintHands = () => handRow.replaceChildren(...[[1, "1 hand", "Quick game"], [3, "3 hands", "The usual"], [5, "5 hands", "Long night"]].map(([n, t, s]) =>
    h("button", { type: "button", class: "dd-mopt", "aria-pressed": String(hands === n), onclick: () => { hands = n; setPref("lc-hands", String(n)); paintHands(); } }, h("b", {}, t), h("small", {}, s))));
  paintHands();
  await intro(ui.body, game, {
    rules: ["Match the top card's colour or number, or play a wild. Can't go? Draw one.",
      "BLOCK skips the next player. BOOMERANG flips the direction. DOUBLE TROUBLE: next player draws 2. KABOOM +4: pick a colour, next player draws 4.",
      "SWITCHEROO swaps your hand with anyone's. WILDCARD picks the colour.",
      "Down to one card? Press LAST CARD! before anyone catches you, or it's BUSTED! and you draw 2.",
      "Empty your hand to win the hand and score everyone else's cards: numbers face value, actions 20, wilds 50."],
    extra: h("div", {}, h("div", { class: "lbl" }, "Who's at the table? (up to 3)"), castRow, h("div", { class: "lbl" }, "How many hands?"), handRow),
  });
  if (!life.alive) return;
  if (film) {
    filmShown = true;
    ui.body.querySelector(".lobby3")?.remove(); // the lounge music plays for as long as a lobby is on the page
    if (P.room) phoneWait("Eyes on the TV. Can anybody fly?");
    await playFilm(LAST_CAPE_FILM, gamePlayers());
    if (!life.alive) return;
  }
  const music = musicStart("lastcard"); // Kevin 2026-12-13 picked Funky Felony, same level as Smug Lounge
  await brief(game); if (!life.alive) return;
  const people = gamePlayers();
  const party = isParty(people);
  let cpus = picks.slice(0, 3);
  if (!party && !cpus.length) cpus = ["diva"];
  if (party && people.length + cpus.length < 2) cpus = ["nikki"];
  cpus = cpus.slice(0, Math.max(0, 8 - people.length));
  const seats = [...people.map((p) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : "local", hand: [], score: 0 })),
    ...cpus.map((id) => ({ id: "cpu:" + id, cpu: id, name: CPUS[id].name, kind: "cpu", hand: [], score: 0 }))];
  if (party) shuffleSeats(seats);
  const T = table(ui, seats, party);
  const G = { T, seats, party, life, hands, handNo: 0 };
  for (let n = 0; n < hands && life.alive; n++) {
    G.handNo = n;
    await playHand(G);
    if (!life.alive) return;
    for (const s of seats) if (s.p) s.p.score = s.score;
    await nextOrAuto(T.overlay.querySelector(".lc-stand") || T.wrap, people, n + 1 < hands ? "Next hand" : "Final scores", 9000);
    T.overlay.replaceChildren();
  }
  if (!life.alive) return;
  T.stop(); music();
  const top = seats.slice().sort((a, b) => b.score - a.score)[0], best = seats.filter((s) => s.p && s.score === top.score).map((s) => s.p);
  if (best.length && top.score > 0) { // a player (not one of the characters) won the table: they get the golden cape
    if (P.room) phoneWait("Eyes on the TV. Somebody’s getting a new cape!");
    await playFilm(winFilm(best), people);
    if (!life.alive) return;
  }
  if (!party && top.kind === "local" && top.score > 0) confetti();
  if (top.score > 0) seats.forEach((s) => best.includes(s.p) && !s.caught && earn("card", s.p));
  finish(ui.body, game, people, { onAgain: () => play(root, game), lines: party ? [] : [`Table winner: ${top.name} with ${top.score}`], end: { winners: top.score > 0 ? best : [] } }); // one of the characters won? Then nobody got the cape
}
function shuffleSeats(seats) { const s = shuffle(seats.slice()); seats.splice(0, seats.length, ...s); }

/* ---------------- The table ---------------- */
function table(ui, seats, party) {
  const stage = h("div", { class: "lc-stage" });
  const wrap = h("div", { class: "lc-wrap" }, stage);
  const seatsEl = h("div", { class: "lc-seats" });
  const seatsB = h("div", { class: "lc-seats lc-seatsb" });
  const piles = h("div", { class: "lc-piles" });
  const side = h("div", { class: "lc-side" });
  const say = h("div", { class: "lc-say", "aria-live": "polite" });
  const bottom = h("div", { class: "lc-bottom" });
  const overlay = h("div", { class: "lc-ov" });
  const fly = h("div", { class: "lc-fly" });
  stage.append(seatsEl, seatsB, piles, side, say, bottom, fly, overlay);
  // Kevin 2026-12-13 picked the paint splat: a new colour splats out from the pile, then tints the felt
  const bg = h("div", { class: "lc-bg" }), tint = h("div", { class: "lc-tint" }); bg.append(tint); wrap.prepend(bg);
  let lastCol = "";
  const splash = (col) => {
    if (col === lastCol) return; const first = !lastCol; lastCol = col;
    const top = piles.querySelector(".lc-topc"), w = wrap.getBoundingClientRect(), r = top ? top.getBoundingClientRect() : w;
    const x = r.left + r.width / 2 - w.left, y = r.top + r.height / 2 - w.top;
    const n = parseInt(col.slice(1), 16), dark = `rgb(${[16, 8, 0].map((s) => Math.round(((n >> s) & 255) * 0.2)).join(",")})`;
    tint.style.background = `radial-gradient(circle at ${x}px ${y}px, ${clear(col, .333)} 0, ${dark} 55%, #071a11 100%)`;
    if (first) return;
    let p = "", drops = ""; const k = 26, sd = Math.random() * 9;
    for (let i = 0; i < k; i++) { const a = i / k * Math.PI * 2, rr = (i % 2 ? 0.55 : 0.85) + Math.sin(i * 7.3 + sd) * 0.12; p += `${450 + Math.cos(a) * 420 * rr},${450 + Math.sin(a) * 420 * rr} `; }
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + sd, d = 330 + (i % 3) * 50; drops += `<circle cx="${450 + Math.cos(a) * d}" cy="${450 + Math.sin(a) * d}" r="${18 + (i % 4) * 9}" fill="${col}"/>`; }
    const s = h("div", { class: "lc-splat" }); s.style.left = x + "px"; s.style.top = y + "px";
    s.innerHTML = `<svg viewBox="0 0 900 900" width="900" height="900" aria-hidden="true"><polygon points="${p}" fill="${col}" stroke="#111" stroke-width="10" stroke-linejoin="round"/>${drops}</svg>`;
    bg.append(s); setTimeout(() => s.remove(), 1500);
  };
  ui.body.replaceChildren(wrap);
  ui.body.classList.add("lc-body");
  // Kevin 2026-12-13: the table fills the whole window under the header (no scrolling), and on wide screens the
  // table gets wider rather than leaving empty sides, so the side columns sit near the screen edges.
  wrap.classList.add("full");
  let scale = 1, sw = W;
  const fit = () => {
    const hd = document.querySelector("header"), rail = document.querySelector(".grail");
    const top = hd && hd.offsetParent !== null ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    const bot = rail && rail.offsetParent ? rail.offsetHeight : 0;
    wrap.style.top = top + "px"; wrap.style.bottom = bot + "px";
    const aw = window.innerWidth, ah = Math.max(300, window.innerHeight - top - bot);
    scale = Math.min(aw / W, ah / H);
    sw = Math.min(Math.max(W, aw / scale), W * 1.5);
    stage.style.width = sw + "px"; stage.style.marginLeft = -sw / 2 + "px";
    stage.style.top = Math.max(0, (ah - H * scale) / 2) + "px";
    stage.style.transform = `scale(${scale})`;
  };
  fit();
  const ro = new ResizeObserver(fit); ro.observe(wrap);
  window.addEventListener("resize", fit);
  setTimeout(fit, 300);
  return { stage, wrap, seatsEl, seatsB, piles, side, say, bottom, overlay, fly, get scale() { return scale; }, get sw() { return sw; }, splash,
    stop() { ro.disconnect(); window.removeEventListener("resize", fit); } };
}
const portrait = (s, w = 120) => {
  if (s.cpu) return `<div class="lc-char" style="width:${w}px;height:${w * 1.14}px">${SV[s.cpu]}</div>`;
  const c = chipEl(s.p, "lc-pchip"); c.style.width = c.style.height = w * 0.8 + "px";
  return `<div class="lc-char" style="width:${w}px;height:${w * 1.14}px;display:grid;place-items:end center">${c.outerHTML}</div>`;
};
const fanBacks = (n, w) => { const k = Math.min(n, 9); let s = ""; for (let i = 0; i < k; i++) { const t = i - (k - 1) / 2; s += `<div class="lc-fb" style="left:calc(50% + ${t * w * 0.34}px);transform:translateX(-50%) rotate(${t * 18 / Math.max(1, k / 2)}deg)">${cardHTML(null, w, { back: true })}</div>`; } return s; };

/* ---------------- One hand ---------------- */
async function playHand(G) {
  const { T, seats, life } = G;
  let deck = newDeck();
  const discard = [];
  for (const s of seats) { s.hand = []; s.called = false; }
  const draw = (s, n) => {
    const got = [];
    for (let i = 0; i < n; i++) {
      if (!deck.length) { const top = discard.pop(); deck = shuffle(discard.splice(0)); discard.push(top); if (!deck.length) break; }
      got.push(deck.pop());
    }
    s.hand = sortHand(s.hand.concat(got));
    if (s.hand.length > 1) s.called = false;
    return got;
  };
  for (const s of seats) draw(s, 7);
  // the first card is always a number
  let first;
  while (true) { first = deck.pop(); if (isNumber(first)) break; deck.unshift(first); }
  discard.push(first);
  const st = { top: first, colour: first.c, dir: 1, turn: G.handNo % seats.length, turnId: "", drawn: -1, catchOn: null, over: false, msg: "" };
  const next = (from = st.turn, k = 1) => ((from + st.dir * k) % seats.length + seats.length) % seats.length;
  let pendingLocal = null; // resolves the TV player's action
  let catchHit = null; // resolves the open catch window: { by } or { self }

  /* ---- drawing the table ---- */
  const paintSeats = () => {
    const others = seats.filter((s) => s.kind !== "local");
    // Kevin 2026-12-13: comic panels; with more than 4 players on phones (no TV hand) they go 4 along the top, the rest
    // along the bottom. The player whose go it is gets a comic GO! burst on their panel (no separate "Mike's go" line).
    const split = !seats.some((s) => s.kind === "local") && others.length > 4;
    const rowMax = split ? 4 : others.length, n = rowMax, k = n <= 3 ? 1 : n <= 4 ? .9 : n <= 5 ? .78 : n <= 6 ? .66 : .58;
    const seat = (s, j) => {
      const i = seats.indexOf(s), on = i === st.turn && !st.over, c = s.hand.length;
      return `<div class="lc-seat${on ? " on" : ""}" data-seat="${i}" data-c="${j % 7}">${portrait(s, 112 * k)}
        <div class="lc-info"><span class="nm">${esc(s.name)}</span><div class="lc-fan" style="height:${66 * k}px">${fanBacks(c, 44 * k)}</div>
        <div class="lc-cnt"><b>${c}</b> ${c === 1 ? "CARD" : "CARDS"}${G.party || G.hands > 1 ? `<i>${s.score} pts</i>` : ""}</div></div>
        ${c === 1 ? `<div class="lc-onone">${word("LAST CARD!", 34 * k, "#ffe14d", -10)}</div>` : ""}
        ${on ? `<div class="lc-gotag"><div class="bg">${burst(150 * k, "#ffd21f", "#ff4a2e", 12)}</div><div class="w">${word("GO!", 46 * k, "#fff", -10)}</div></div>${s.kind === "phone" ? `<div class="lc-stbar"><i></i></div>` : ""}` : ""}</div>`;
    };
    T.seatsEl.style.setProperty("--k", k);
    T.seatsEl.innerHTML = others.slice(0, rowMax).map(seat).join("");
    T.seatsB.style.setProperty("--k", k);
    T.seatsB.innerHTML = split ? others.slice(rowMax).map((s, j) => seat(s, j + rowMax)).join("") : "";
  };
  // Kevin 2026-12-13: the draw pile is the DRAW button (it was duplicated by a card in the corner). On your go the top
  // card glows with DRAW!, and after drawing it says KEEP IT! (keep the drawn card instead of playing it).
  const deckHTML = () => {
    const me = seats.find((s) => s.kind === "local"), mine = me && st.turn === seats.indexOf(me) && !st.over && !G.choosing;
    const stack = [4, 3, 2, 1, 0].map((i) => `<div style="position:absolute;left:${-i * 2}px;top:${-i * 3}px">${cardHTML(null, 150, { back: true })}</div>`).join("");
    if (!mine) return `<div class="lc-deck">${stack}</div>`;
    const keep = st.drawn >= 0;
    return `<button type="button" class="lc-deck lc-deckbtn${keep ? " keep" : ""}" data-act="${keep ? "keep" : "draw"}" aria-label="${keep ? "Keep it" : "Draw a card"}">${stack}<span class="lc-dtop"><span class="w">${keep ? "KEEP<br>IT!" : "DRAW!"}</span></span></button>`;
  };
  const paintPiles = () => {
    const col = isWild(st.top) && !COL[st.colour] ? "#ffd21f" : COL[st.colour][0];
    const rx = 270, ry = 165;
    // Kevin 2026-12-13: no ring round the piles, just a curved arrow on each side showing which way play goes (half height)
    const cw = st.dir > 0;
    const arc = (side) => { const L = side === "l", d = L ? (cw ? "M40 110 Q-10 60 40 10" : "M40 10 Q-10 60 40 110") : (cw ? "M10 10 Q60 60 10 110" : "M10 110 Q60 60 10 10");
      return `<svg class="lc-arc ${side}" width="50" height="120" viewBox="0 0 50 120" overflow="visible" aria-hidden="true"><defs><marker id="lc-ah-${side}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="${col}" stroke="#111" stroke-width="1.2"/></marker></defs>
        <path d="${d}" fill="none" stroke="#111" stroke-width="13" stroke-linecap="round" opacity=".55"/><path d="${d}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="18 10" marker-end="url(#lc-ah-${side})"><animate attributeName="stroke-dashoffset" from="28" to="0" dur="1s" repeatCount="indefinite"/></path></svg>`; };
    T.piles.innerHTML = `${arc("l")}${arc("r")}
      ${deckHTML()}
      <div class="lc-disc">${discard.slice(-3, -1).map((c, i) => `<div style="position:absolute;transform:rotate(${[-16, 11][i]}deg) translate(${i * 8 - 10}px,${i * 5 - 6}px)">${cardHTML(c, 150)}</div>`).join("")}<div class="lc-topc" style="position:absolute;transform:rotate(4deg)">${cardHTML(st.top, 150, { paint: isWild(st.top) ? st.colour : null })}</div></div>`;
    T.splash(col);
    // Kevin 2026-12-13: comic caption boxes (option 1)
    T.side.innerHTML = `<div class="lc-cbx tint" style="background:${COL[st.colour] ? COL[st.colour][1] : "#ffe14d"}"><div class="lbl">COLOUR</div><div class="lc-colour" style="color:${col}">${icon(st.colour, 50)}<span>${COL[st.colour][2]}</span></div></div>
      <div class="lc-cbx w"><div class="lbl">DIRECTION</div><div class="lc-dir">${st.dir > 0 ? "Clockwise ↻" : "Anticlockwise ↺"}</div></div>
      ${G.hands > 1 ? `<div class="lc-cbx"><div class="lbl">HAND</div><div class="lc-dir">${G.handNo + 1} of ${G.hands}${seats.some((x) => x.kind === "local") ? ` <span class="lc-mysc">· you ${seats.find((x) => x.kind === "local").score} pts</span>` : ""}</div></div>` : ""}`;
  };
  const local = seats.find((s) => s.kind === "local");
  const paintBottom = () => {
    if (!local) {
      T.bottom.innerHTML = "";
      return;
    }
    const mine = st.turn === seats.indexOf(local) && !st.over;
    const hand = local.hand, n = hand.length;
    const cw = 128, gap = Math.min(cw * 0.74, (Math.min(1080, T.sw - 830) - cw) / Math.max(1, n - 1)); // keep clear of YOUR GO! and the buttons
    const btns = [];
    hand.forEach((c, i) => {
      const ok = mine && (st.drawn >= 0 ? i === st.drawn : canPlay(c, st.top, st.colour)) && !G.choosing;
      const t = i - (n - 1) / 2;
      btns.push(`<button type="button" class="lc-hc${ok ? " ok" : mine ? " no" : ""}" data-i="${i}" ${ok ? "" : "disabled"} aria-label="${esc(cardLabel(c))}" style="left:${t * gap}px;top:${t * t * 1.6}px;transform:translateX(-50%) rotate(${t * Math.min(3, 26 / n)}deg);z-index:${i + 1}">${cardHTML(c, cw)}</button>`);
    });
    const canCall = (mine && n === 2 && !local.called) || (st.catchOn === local);
    const catchBtn = st.catchOn && st.catchOn !== local ? `<button type="button" class="lc-btn red" data-act="catch">CATCH ${esc(st.catchOn.name.toUpperCase())}!</button>` : "";
    // Kevin 2026-12-13: big red arcade LAST CARD! button + a face-down card to grab for DRAW (concepts L1 + D4).
    // Kevin 2026-12-13: comic-book style: a burst with YOUR GO! when it's your turn, and the card count as comic lettering
    T.bottom.innerHTML = `<div class="lc-mine${mine ? " go" : ""}">${mine ? `<div class="lc-minebg">${burst(300, "#ffd21f", "#ff4a2e", 14)}</div>` : ""}<div class="lc-minew">${word(mine ? (st.drawn >= 0 ? "PLAY IT OR KEEP IT?" : "YOUR GO!") : "YOU", mine ? (st.drawn >= 0 ? 34 : 52) : 40, "#fff", -6)}</div><div class="lc-minec">${word(`${n} ${n === 1 ? "CARD" : "CARDS"}`, 34, "#ffe14d", -3)}</div></div>
      <div class="lc-hand">${btns.join("")}</div>
      <div class="lc-acts">${catchBtn}<button type="button" class="lc-dome${local.called && n <= 2 ? " called" : ""}" data-act="call" aria-label="Last card!" ${canCall ? "" : "disabled"}><span class="base"></span><span class="top"></span><span class="t">LAST<br>CARD!</span></button></div>`;
  };
  const pushPhones = () => {
    for (const s of seats) {
      if (s.kind !== "phone") continue;
      const mine = seats[st.turn] === s && !st.over;
      phoneTell(s.id, { t: "lc", step: "hand", id: mine ? st.turnId : "", turn: mine, hand: s.hand, top: st.top, colour: st.colour,
        can: mine ? s.hand.map((c, i) => (st.drawn >= 0 ? i === st.drawn : canPlay(c, st.top, st.colour))) : [], drawn: mine ? st.drawn : -1,
        call: (mine && s.hand.length === 2 && !s.called) || st.catchOn === s, called: !!s.called, catchName: st.catchOn && st.catchOn !== s ? st.catchOn.name : "",
        others: seats.filter((o) => o !== s).map((o) => ({ id: o.id, name: o.name, n: o.hand.length })), who: seats[st.turn].name, ms: mine && !G.noClock ? TURN_MS : 0, score: s.score });
    }
  };
  const paint = () => { paintSeats(); paintPiles(); paintBottom(); pushPhones(); };
  const focusHand = () => { const b = T.bottom.querySelector(".lc-hc.ok") || T.piles.querySelector("[data-act=draw],[data-act=keep]"); b && b.focus({ preventScroll: true }); };

  /* ---- input from the TV player ---- */
  const onClick = async (e) => {
    const b = e.target.closest("button"); if (!b || !(T.bottom.contains(b) || T.piles.contains(b))) return;
    if (b.dataset.act === "call") return callLast(local);
    if (b.dataset.act === "catch") return doCatch(local);
    if (!pendingLocal || seats[st.turn] !== local) return;
    if (b.dataset.act === "draw") return pendingLocal({ type: "draw" });
    if (b.dataset.act === "keep") return pendingLocal({ type: "keep" });
    if (b.dataset.i != null) {
      const i = +b.dataset.i, c = local.hand[i];
      const act = { type: "play", i };
      G.choosing = true;
      if (isWild(c)) act.colour = await chooseColour();
      if (c.v === "switch") act.target = await chooseTarget(local);
      G.choosing = false;
      pendingLocal && pendingLocal(act);
    }
  };
  T.bottom.onclick = onClick; T.piles.onclick = onClick;
  const chooseColour = () => new Promise((res) => {
    const box = h("div", { class: "lc-choose" }, h("div", { class: "lbl" }, "PICK THE NEW COLOUR"),
      h("div", { class: "lc-cols" }, COLOURS.map((c) => { const b = h("button", { type: "button", class: "lc-colbtn", style: { background: COL[c][0] }, onclick: () => { box.remove(); res(c); } }); b.innerHTML = icon(c, 90) + `<span class="lc-kw" style="font-size:34px;color:#fff;-webkit-text-stroke:5px #111">${COL[c][2]}</span>`; return b; })));
    T.overlay.append(box); box.querySelector("button").focus();
  });
  const chooseTarget = (me) => new Promise((res) => {
    const box = h("div", { class: "lc-choose" }, h("div", { class: "lbl" }, "SWAP HANDS WITH…"),
      h("div", { class: "lc-cols" }, seats.filter((s) => s !== me).map((s) => { const b = h("button", { type: "button", class: "lc-tgt", onclick: () => { box.remove(); res(s.id); } }); b.innerHTML = portrait(s, 110) + `<b>${esc(s.name)}</b><small>${s.hand.length} cards</small>`; return b; })));
    T.overlay.append(box); box.querySelector("button").focus();
  });

  /* ---- input from phones ---- */
  let phoneAct = null;
  const onFrom = (e) => {
    const { pid, msg } = e.detail; if (!msg) return;
    const s = seats.find((x) => x.id === pid); if (!s) return;
    if (msg.t === "lcl") return callLast(s);
    if (msg.t === "lcc") return doCatch(s);
    if (seats[st.turn] !== s || msg.id !== st.turnId || !phoneAct) return;
    if (msg.t === "lcd") phoneAct({ type: "draw" });
    else if (msg.t === "lck") phoneAct({ type: msg.play ? "play" : "keep", i: st.drawn, colour: COL[msg.c] ? msg.c : null, target: msg.target });
    else if (msg.t === "lcp") phoneAct({ type: "play", i: msg.i | 0, colour: COL[msg.c] ? msg.c : null, target: msg.target });
  };
  P.room && P.room.addEventListener("from", onFrom);

  /* ---- LAST CARD! calls and catches ---- */
  function callLast(s) {
    if (st.over) return;
    if (st.catchOn === s) { catchHit && catchHit({ self: true }); return; }
    if (seats[st.turn] === s && s.hand.length === 2 && !s.called) { s.called = true; sfx("card"); paint(); }
  }
  function doCatch(s) { if (st.catchOn && st.catchOn !== s && catchHit) catchHit({ by: s }); }

  /* ---- getting a move ---- */
  async function getMove(s) {
    st.turnId = Math.random().toString(36).slice(2, 8);
    if (s.kind === "cpu") { paint(); await nap(CPUS[s.cpu].think * (0.8 + Math.random() * 0.5)); return cpuMove(s, seats, st, next); }
    if (s.kind === "local") {
      paint(); focusHand();
      return new Promise((res) => { pendingLocal = (a) => { pendingLocal = null; res(a); }; window.addEventListener("gamesroom:leave", () => res({ type: "draw" }), { once: true }); });
    }
    paint();
    // that phone has left the room: play its cards for it so the table doesn't wait
    if (P.room && !P.online().some((x) => x.pid === s.id)) { await nap(900); return cpuMove(s, seats, st, next); }
    return new Promise((res) => {
      let fin = false;
      const bar = T.stage.querySelector(".lc-seat.on .lc-stbar i");
      const t = life.track(countdown(TURN_MS, (l) => { if (bar) bar.style.width = (l / TURN_MS) * 100 + "%"; }, () => done(st.drawn >= 0 ? { type: "keep" } : { type: "draw", timeout: true })));
      phoneAct = (a) => done(a);
      window.addEventListener("gamesroom:leave", () => done({ type: "draw" }), { once: true });
      function done(a) { if (fin) return; fin = true; t.stop(); phoneAct = null; res(a); }
    });
  }

  /* ---- the comic moments ---- */
  const shake = () => { T.stage.classList.remove("lc-shake"); void T.stage.offsetWidth; T.stage.classList.add("lc-shake"); };
  // Kevin 2026-12-13: effects use the whole screen, not a square inside the table. A fixed layer over the viewport holds
  // the backdrop and speed lines (out to the screen edges); `inner` sits exactly over the table so effects keep its layout.
  function fxHost(bg = "") {
    const sr = T.stage.getBoundingClientRect(), sc = T.scale;
    const layer = h("div", { class: "lc-fx " + bg }), inner = h("div", { class: "lc-fxin" });
    inner.style.left = sr.left + (T.sw - W) / 2 * sc + "px"; inner.style.top = sr.top + "px"; inner.style.transform = `scale(${sc})`;
    const cx = sr.left + T.sw / 2 * sc, cy = sr.top + 440 * sc;
    layer.style.setProperty("--cx", cx + "px"); layer.style.setProperty("--cy", cy + "px");
    layer.append(inner); document.body.append(layer);
    return { layer, inner, lines(c = "rgba(255,255,255,.45)", n = 56) { const d = h("div", { class: "lc-vlines" }); d.innerHTML = rays(innerWidth, innerHeight, cx, cy, Math.min(innerWidth, innerHeight) * 0.22, c, n); layer.prepend(d); },
      async close(ms = 300) { layer.classList.add("out"); await nap(ms); layer.remove(); } };
  }
  async function slam(text, sub, fill = "#ffd21f", rim = "#ff4a2e", ms = 1500, size = 440) {
    const fx = fxHost(); fx.lines();
    const el = h("div", { class: "lc-slam" });
    el.innerHTML = `<div class="lc-burst">${burst(size, fill, rim, 15)}</div><div class="lc-word">${word(text, size * (text.length > 7 ? 0.22 : 0.3), "#fff", -6)}</div>${sub ? `<div class="lc-sub">${esc(sub)}</div>` : ""}`;
    el.style.setProperty("--sz", size + "px");
    fx.inner.append(el); shake();
    await nap(ms);
    el.classList.add("out"); await fx.close();
  }
  async function panels(att, vic, lineA, lineB, sub) {
    const fx = fxHost("dimbg");
    const el = h("div", { class: "lc-panels" });
    el.innerHTML = `<div class="pp a" style="background:#8e44c9"><div class="ht"></div><div class="pw">${portrait(att, 300)}</div><div class="ln">${esc(lineA)}</div></div>
      <div class="pp b" style="background:#ff4a2e"><div class="sp">${speed(720, 840, "rgba(255,230,120,.55)")}</div><div class="bu">${burst(560, "#ffd21f", "#fff", 16)}</div><div class="wd">${word("KABOOM!", 140, "#fff", -8)}</div><div class="sub">${esc(sub)}</div></div>
      <div class="pp c" style="background:#1fa8ff"><div class="ht"></div><div class="pw">${portrait(vic, 300)}</div><div class="ln">${esc(lineB)}</div></div>`;
    fx.inner.append(el);
    await nap(40); el.classList.add("in"); await nap(520); shake();
    await nap(2600); el.classList.remove("in"); el.classList.add("out"); await nap(380); fx.layer.remove();
  }
  async function flash(s) {
    const fx = fxHost("flashbg"); fx.lines("rgba(255,255,255,.4)", 70);
    const el = h("div", { class: "lc-flash" });
    el.innerHTML = `<div class="wd">${word("LAST CARD!", 230, "#fff", -6)}</div><div class="pw">${portrait(s, 120)}<span>${esc(s.name)} IS ON ONE</span></div>`;
    fx.inner.append(el); shake(); sfx("last");
    await nap(2100); await fx.close(380);
  }
  let sayT = null;
  function say(who, text, sig) {
    if (!text) return;
    clearTimeout(sayT);
    T.say.innerHTML = `${portrait(who === "room" ? { cpu: rand(CPU_IDS) } : { cpu: who }, 104)}<div><div class="ln">${esc(text)}</div><div class="sig">${esc(sig || (CPUS[who] && CPUS[who].name) || "")}</div></div>`;
    T.say.classList.remove("show"); void T.say.offsetWidth; T.say.classList.add("show");
    sayT = setTimeout(() => T.say.classList.remove("show"), 4600);
  }
  // Somebody comments on a moment: the CPU involved, or a character from the cast when it's all people.
  function react(key, s, victim, v = {}) {
    const name = s.name, vname = victim ? victim.name : "";
    if (s.cpu && Math.random() < 0.85) return say(s.cpu, lineOf(s.cpu, key, { name: vname, ...v }));
    if (victim && victim.cpu && key === "hit") return say(victim.cpu, lineOf(victim.cpu, "ouch", { name }));
    const cpuSeat = seats.filter((x) => x.cpu && x !== s);
    if (cpuSeat.length && Math.random() < 0.6) {
      const c = rand(cpuSeat).cpu;
      const k = { hit: "other", colour: "other", last: "other", busted: "other", win: "other" }[key] || "other";
      return say(c, lineOf(c, k, { name, colour: v.colour || "" }));
    }
    const rk = { hit: "hit", last: "last", busted: "busted", win: "win", colour: "colour" }[key];
    if (rk) { const c = rand(CPU_IDS); say(c, lineOf("room", rk, { name, victim: vname, ...v })); }
  }

  /* ---- play it ---- */
  async function flyToPile(fromEl, card) {
    const tgt = T.piles.querySelector(".lc-topc");
    if (!fromEl || !tgt) return;
    const sc = T.scale, sr = T.stage.getBoundingClientRect(), a = fromEl.getBoundingClientRect(), b = tgt.getBoundingClientRect();
    const el = h("div", { class: "lc-flying" }); el.innerHTML = cardHTML(card, 150);
    el.style.left = (a.left - sr.left) / sc + "px"; el.style.top = (a.top - sr.top) / sc + "px"; el.style.transform = "rotate(-18deg) scale(.8)";
    T.fly.append(el); await nap(20);
    el.style.left = (b.left - sr.left) / sc + "px"; el.style.top = (b.top - sr.top) / sc + "px"; el.style.transform = "rotate(4deg)";
    await nap(470); el.remove();
  }
  async function doPlay(s, act) {
    const card = s.hand[act.i];
    if (!card || !canPlay(card, st.top, st.colour)) return false;
    const srcEl = s.kind === "local" ? T.bottom.querySelector(`.lc-hc[data-i="${act.i}"]`) : T.stage.querySelector(`[data-seat="${seats.indexOf(s)}"] .lc-fan`);
    s.hand.splice(act.i, 1);
    st.drawn = -1;
    paintSeats(); if (s.kind === "local") paintBottom();
    await flyToPile(srcEl, card);
    discard.push(card); st.top = card;
    st.colour = isWild(card) ? (COL[act.colour] ? act.colour : bestColour(s.hand, s.cpu)) : card.c;
    sfx(s.hand.length ? "card" : "pow"); // POW! on the card that wins the hand
    paint();
    const nx = seats[next()];
    let skip = false;
    const v = card.v;
    if (v === "block" || (v === "boomerang" && seats.length === 2)) {
      sfx("block"); say_(s, "hit", nx); await slam(SOUND.block, `${nx.name} misses a go`, "#ffe14d", "#ff4a2e"); skip = true;
    } else if (v === "boomerang") {
      st.dir *= -1; paint(); sfx("boomerang"); say_(s, "hit", seats[next()]); await slam(SOUND.boomerang, "Direction flips", "#a9e1ff", "#1fa8ff");
    } else if (v === "plus2") {
      sfx("plus2"); say_(s, "hit", nx); const sl = slam(SOUND.plus2, `${nx.name} draws 2`, "#ffe14d", "#6fd12a");
      await nap(600); draw(nx, 2); sfx("draw"); paint(); await sl; skip = true;
    } else if (v === "plus4") {
      sfx("plus4");
      const la = s.cpu ? lineOf(s.cpu, "hit", { name: nx.name }) : `Four more, ${nx.name}!`;
      const lb = nx.cpu ? lineOf(nx.cpu, "ouch", { name: s.name }) : lineOf("room", "hit", { name: s.name, victim: nx.name });
      await panels(s, nx, la, lb, `${nx.name} draws 4 · colour now ${COL[st.colour][2]}`);
      draw(nx, 4); sfx("draw"); paint(); skip = true;
    } else if (v === "wild") {
      sfx("wild"); if (Math.random() < 0.7) react("colour", s, null, { colour: COL[st.colour][2] });
      await slam(SOUND.wild, `Colour now ${COL[st.colour][2]}`, COL[st.colour][1], "#8e44c9", 1300, 400);
    } else if (v === "switch") {
      const tg = seats.find((x) => x.id === act.target && x !== s) || seats.filter((x) => x !== s).sort((a, b) => a.hand.length - b.hand.length)[0];
      sfx("switch");
      const mine = s.hand; s.hand = sortHand(tg.hand); tg.hand = sortHand(mine);
      s.called = s.hand.length <= 1; tg.called = tg.hand.length <= 1; // nobody gets busted by a swap
      paint();
      if (s.cpu) say(s.cpu, lineOf(s.cpu, "swap", { name: tg.name })); else react("hit", s, tg);
      await slam(SOUND.switch, `${s.name} swaps hands with ${tg.name}`, "#fff1a6", "#ffd21f", 1500, 420);
    }
    if (!life.alive) return true;
    // down to one?
    if (s.hand.length === 1) await lastCardMoment(s);
    if (s.hand.length === 0) st.over = true;
    st.turn = next(st.turn, skip ? 2 : 1);
    return true;
  }
  const say_ = (s, key, victim) => { if (Math.random() < 0.75) react(key, s, victim); };
  async function lastCardMoment(s) {
    if (s.called) { react("last", s); await flash(s); return; }
    // not called: a short window where they can still say it, or anyone can catch them
    st.catchOn = s; paint();
    T.bottom.querySelector("[data-act=catch],[data-act=call]:not(:disabled)")?.focus({ preventScroll: true });
    const timers = [];
    const res = await new Promise((resolve) => {
      catchHit = (r) => { catchHit = null; resolve(r); };
      if (s.cpu) { if (Math.random() < 0.35) timers.push(setTimeout(() => catchHit && catchHit({ self: true }), 300 + Math.random() * 500)); }
      for (const o of seats) if (o.cpu && o !== s && Math.random() < CPUS[o.cpu].catch) timers.push(setTimeout(() => catchHit && catchHit({ by: o }), 1200 + Math.random() * 2000));
      timers.push(setTimeout(() => catchHit && catchHit({}), CATCH_MS));
      window.addEventListener("gamesroom:leave", () => catchHit && catchHit({}), { once: true });
    });
    timers.forEach(clearTimeout);
    st.catchOn = null;
    if (res.self) { s.called = true; react("last", s); paint(); await flash(s); return; }
    if (res.by) {
      s.caught = true;
      sfx("busted");
      if (res.by.cpu && Math.random() < 0.7) say(res.by.cpu, lineOf(res.by.cpu, "catch", { name: s.name }));
      else if (s.cpu) say(s.cpu, lineOf(s.cpu, "busted", {}));
      else react("busted", s);
      const sl = slam("BUSTED!", `${res.by.name} caught ${s.name} · draw 2`, "#fff", "#c8321f", 1700);
      await nap(600); draw(s, 2); sfx("draw"); paint(); await sl;
      return;
    }
    paint(); // got away with it
  }

  /* ---- the turn loop ---- */
  try {
    paint(); sfx("deal"); // WHOOSH! as the hands are dealt
    await nap(700);
    while (!st.over && life.alive) {
      const s = seats[st.turn];
      if (s.hand.length !== 1) s.called = false;
      let act = await getMove(s);
      if (!life.alive) return;
      if (act.type === "play" && s.hand[act.i] && canPlay(s.hand[act.i], st.top, st.colour)) { await doPlay(s, act); continue; }
      // draw one; if it can go, they may play it straight away
      const [got] = draw(s, 1);
      sfx("draw");
      if (s.cpu && Math.random() < 0.25) say(s.cpu, lineOf(s.cpu, "draw"));
      if (got && canPlay(got, st.top, st.colour)) {
        st.drawn = s.hand.indexOf(got);
        if (s.kind === "cpu") { paint(); await nap(700); act = { type: "play", i: st.drawn, colour: bestColour(s.hand.filter((c) => c !== got), s.cpu), target: switchTarget(s, seats) }; }
        else if (act.timeout) act = { type: "keep" };
        else act = await getMove(s);
        if (!life.alive) return;
        if (act.type === "play") { const i = act.i == null || act.i < 0 ? st.drawn : act.i; if (s.hand[i] === got) { await doPlay(s, { ...act, i }); continue; } }
      }
      st.drawn = -1;
      st.turn = next();
      paint();
      await nap(250);
    }
    if (!life.alive) return;
    /* ---- the hand is over ---- */
    const winner = seats.find((s) => !s.hand.length);
    const pts = seats.reduce((t, s) => t + s.hand.reduce((a, c) => a + points(c), 0), 0);
    winner.score += pts;
    st.over = true; paint();
    sfx("win");
    if (winner.cpu) say(winner.cpu, lineOf(winner.cpu, "win")); else react("win", winner);
    const fx = fxHost("dimbg"); fx.lines();
    const el = h("div", { class: "lc-win" });
    el.innerHTML = `<div class="lc-burst">${burst(620, "#ffd21f", "#ff4a2e", 16)}</div><div class="lc-word">${word("KAPOW!", 170, "#fff", -6)}</div><div class="lc-sub">${esc(winner.name)} wins the hand · +${pts}</div>`;
    fx.inner.append(el); shake();
    for (const s of seats) if (s.kind === "phone") phoneTell(s.id, { t: "lc", step: "res", won: s === winner, winner: winner.name, pts: s === winner ? pts : 0, score: s.score, hand: G.handNo + 1, of: G.hands });
    await nap(2600);
    await fx.close();
    T.overlay.append(h("div", { class: "lc-standbg" }), standingsBox(seats, winner, pts, G));
  } finally {
    P.room && P.room.removeEventListener("from", onFrom);
    T.bottom.onclick = null;
  }
}

function standingsBox(seats, winner, pts, G) {
  const rows = seats.slice().sort((a, b) => b.score - a.score);
  const box = h("div", { class: "lc-stand" });
  box.innerHTML = `<div class="lbl">HAND ${G.handNo + 1} OF ${G.hands}</div><div class="lc-sthead">${word(`${esc(winner.name)} wins!`, 64, "#ffe14d", -3)}</div>
    <div class="lc-strows">${rows.map((s) => `<div class="lc-strow${s === winner ? " won" : ""}">${portrait(s, 64)}<span class="nm">${esc(s.name)}</span><small>${s === winner ? `+${pts}` : `${s.hand.length} left`}</small><b>${s.score}</b></div>`).join("")}</div>`;
  return box;
}

/* ---------------- The characters' brains ---------------- */
function bestColour(hand, cpu) {
  if (cpu === "diva" && Math.random() < 0.7) return CPUS.diva.fav;
  const n = {}; for (const c of hand) if (!isWild(c)) n[c.c] = (n[c.c] || 0) + 1;
  const best = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
  return best ? best[0] : rand(COLOURS);
}
function switchTarget(s, seats) { return seats.filter((x) => x !== s).sort((a, b) => a.hand.length - b.hand.length)[0].id; }
function cpuMove(s, seats, st, next) {
  const cpu = CPUS[s.cpu] || { forget: 0, style: "plain" }, style = cpu.style;
  const nx = seats[next()];
  const others = seats.filter((x) => x !== s);
  const fewest = Math.min(...others.map((x) => x.hand.length));
  const leaderNext = nx.hand.length === fewest;
  const counts = {}; for (const c of s.hand) if (!isWild(c)) counts[c.c] = (counts[c.c] || 0) + 1;
  let best = null, bestScore = -Infinity;
  s.hand.forEach((c, i) => {
    if (!canPlay(c, st.top, st.colour)) return;
    let sc;
    if (isNumber(c)) sc = 10 + c.v;
    else if (c.v === "wild") sc = 2;
    else if (c.v === "plus4") sc = 1 + (nx.hand.length <= 2 ? 50 : 0);
    else if (c.v === "switch") sc = fewest < s.hand.length - 1 ? 45 : -40;
    else sc = 14 + (nx.hand.length <= 3 ? 20 : 0);
    if (!isWild(c)) sc += (counts[c.c] || 0) * (style === "colour" ? 3 : 1);
    if (style === "hoard" && c.v === "plus4") sc += nx.hand.length <= 3 ? 30 : -10;
    if (style === "leader" && leaderNext && (c.v === "block" || c.v === "plus2")) sc += 25;
    if (style === "safe" && !isNumber(c)) sc -= 15;
    if (style === "boomerang" && c.v === "boomerang") sc += 20;
    if (style === "chaos") { sc += Math.random() * 30; if (c.v === "switch" && fewest < s.hand.length) sc += 20; }
    if (style === "fast") sc += Math.random() * 6;
    if (sc > bestScore) { bestScore = sc; best = i; }
  });
  if (best == null) return { type: "draw" };
  const card = s.hand[best];
  const rest = s.hand.filter((_, i) => i !== best);
  // about to go down to one: most of them remember to say it
  if (s.hand.length === 2 && Math.random() > cpu.forget) s.called = true;
  return { type: "play", i: best, colour: isWild(card) ? bestColour(rest, s.cpu) : null, target: card.v === "switch" ? switchTarget(s, seats) : null };
}

/** Speed lines from (cx, cy) out past the screen's edges, w x h px. */
function rays(w, hh, cx, cy, r1, c, n) {
  const far = Math.hypot(w, hh) * 1.1;
  let s = `<svg width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}" aria-hidden="true">`;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (i % 3) * 0.03, da = 0.01 + (i % 4) * 0.006, r = r1 * (1 + (i % 5) * 0.12);
    s += `<polygon points="${cx + Math.cos(a) * r},${cy + Math.sin(a) * r} ${cx + Math.cos(a - da) * far},${cy + Math.sin(a - da) * far} ${cx + Math.cos(a + da) * far},${cy + Math.sin(a + da) * far}" fill="${c}"/>`; }
  return s + "</svg>";
}
window.addEventListener("gamesroom:leave", () => document.querySelectorAll(".lc-fx").forEach((e) => e.remove()));
const cardLabel = (c) => (isWild(c) ? (c.v === "plus4" ? "KABOOM plus 4" : "Wildcard") : isNumber(c) ? `${COL[c.c][2]} ${c.v}` : `${COL[c.c][2]} ${c.v === "plus2" ? "Double Trouble" : c.v === "switch" ? "Switcheroo" : c.v}`);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
