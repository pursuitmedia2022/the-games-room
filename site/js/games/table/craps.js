// CRAPS (Casino hub, Kevin 2026-12-13): picked concept C, a tilted 3D table with a glowing gold back edge (wall 4),
// sitting between the shooter/comment row and the player tiles. Bets are stacked chips drawn in screen space at the
// table angle (they never stretch). The dice fly up the table and hit the glowing back edge.
// Bets: Pass Line, Don't Pass, Field (one roll) and Place bets on 4 5 6 8 9 10. Play chips only.
//  - Solo: you bet and roll on the TV.
//  - Party: everyone bets on their phone (phone/craps.js) while the shooter flicks the dice up their phone.
//    The dice pass to the next player when the shooter sevens out.
// The Stickman calls every roll; Lady Luck and Snake Eyes chip in. Cast: lib/tablecast.js.
import { h, shuffle, countdown, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, confetti } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, phoneTell, party as P } from "../../lib/party.js";
import { chipEl as playerChip } from "../../lib/players.js";
import { dieEl, roll } from "../../lib/cards.js";
import { optionRow } from "../../lib/tablegame.js";
import { sitDown, settle, casinoLines, START, FREE } from "../../lib/casino.js";
import { CAST } from "../../lib/tablecast.js";
import { pile } from "./holdem.js";
import { play as sound } from "../../lib/fx.js";

const W = 1600, H = 900;
export const BET_MS = 15_000, THROW_MS = 12_000;
export const NUMS = [4, 5, 6, 8, 9, 10];
export const CHIPS = [10, 25, 50, 100];
const PLACE = { 4: [9, 5], 10: [9, 5], 5: [7, 5], 9: [7, 5], 6: [7, 6], 8: [7, 6] };
const FIELD = [2, 3, 4, 9, 10, 11, 12];
const WORD = { 2: "TWO", 3: "THREE", 4: "FOUR", 5: "FIVE", 6: "SIX", 7: "SEVEN", 8: "EIGHT", 9: "NINE", 10: "TEN", 11: "YO-LEVEN", 12: "TWELVE" };
export const SPOTS = ["pass", "dp", "field", ...NUMS.map(String)];
export const SPOT_NAME = { pass: "Pass", dp: "Don't Pass", field: "Field", 4: "Place 4", 5: "Place 5", 6: "Place 6", 8: "Place 8", 9: "Place 9", 10: "Place 10" };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const fmt = (n) => Number(n || 0).toLocaleString();
const nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });
const rand = (a) => a[Math.floor(Math.random() * a.length)];

/** Can this bet be changed right now? Line bets only go down (or come off) on the come-out roll. */
export const canBet = (spot, point) => !(point && (spot === "pass" || spot === "dp"));

/**
 * Settle one roll. bets: { pass, dp, field, 4.., 10 } (chips on the table). Returns { back, keep, lines, point, sevenOut }:
 * back = chips paid back to the player's stack (stakes + winnings), keep = the bets still on the table afterwards,
 * lines = [{ spot, amt (+ won / - lost / 0 push), why }].
 */
export function settleRoll(bets, point, a, b) {
  const t = a + b, keep = { ...bets }, lines = [];
  let back = 0;
  const win = (spot, profit, why) => { back += keep[spot] + profit; lines.push({ spot, amt: profit, why }); keep[spot] = 0; };
  const lose = (spot, why) => { lines.push({ spot, amt: -keep[spot], why }); keep[spot] = 0; };
  const push = (spot, why) => { back += keep[spot]; lines.push({ spot, amt: 0, why }); keep[spot] = 0; };
  if (keep.field) { if (FIELD.includes(t)) win("field", keep.field * (t === 2 || t === 12 ? 2 : 1), t === 2 || t === 12 ? `${t} pays double` : `${t} is a field number`); else lose("field", `${t} isn't a field number`); }
  let next = point, sevenOut = false;
  if (!point) {
    if (t === 7 || t === 11) { if (keep.pass) win("pass", keep.pass, "Natural"); if (keep.dp) lose("dp", "Natural"); }
    else if (t === 2 || t === 3) { if (keep.pass) lose("pass", "Craps"); if (keep.dp) win("dp", keep.dp, "Craps"); }
    else if (t === 12) { if (keep.pass) lose("pass", "Craps"); if (keep.dp) push("dp", "12 is a push"); }
    else next = t;
  } else if (t === point) {
    if (keep.pass) win("pass", keep.pass, "Point made");
    if (keep.dp) lose("dp", "Point made");
    if (keep[t]) { const [n, d] = PLACE[t], profit = Math.floor((keep[t] * n) / d); back += profit; lines.push({ spot: String(t), amt: profit, why: `${t} hit` }); }
    next = 0;
  } else if (t === 7) {
    if (keep.pass) lose("pass", "Seven out");
    if (keep.dp) win("dp", keep.dp, "Seven out");
    for (const n of NUMS) if (keep[n]) lose(String(n), "Seven out");
    next = 0; sevenOut = true;
  } else if (PLACE[t] && keep[t]) {
    // a place bet that hits gets paid and stays up
    const [n, d] = PLACE[t], profit = Math.floor((keep[t] * n) / d);
    back += profit; lines.push({ spot: String(t), amt: profit, why: `${t} hit` });
  }
  return { back, keep, lines, point: next, sevenOut };
}

const SAY = {
  stickman: { come: ["Coming out! New shooter!", "Coming out. Get your bets down."], natural: ["Seven! Winner on the come-out!", "Yo-leven! Pay the line!"],
    craps: ["Craps! Line away.", "Craps. Better luck next roll."], point: ["The point is {n}. Bets on.", "{n} is the point. Mark it."],
    made: ["{n}! The point! Pay the line!", "Winner! {n} the hard way home."], out: ["Seven out. Line away.", "Seven out. Next shooter."], roll: ["{w}. {n} on the dice.", "{w}! Roll again."] },
  luck: { made: ["Blow on them, darling. Told you.", "Point made. I felt that."], hard: ["{n} the hard way. I felt that."], big: ["Luck's a lady, darling."] },
  snake: { two: ["Two. Snake eyes. My favourite."], out: ["Sssseven out. Ssssorry. Not sorry.", "Ssseven. Ssso sad."] },
};
const NAMES = { stickman: "The Stickman", luck: "Lady Luck", snake: "Snake Eyes" };
const decks = new Map();
const lineOf = (who, key, v = {}) => {
  const src = SAY[who][key]; const id = who + key;
  let d = decks.get(id); if (!d || !d.length) { d = shuffle(src.slice()); decks.set(id, d); }
  return d.pop().replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
};

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const len = optionRow("How long?", [{ id: "20", label: "20 rolls" }, { id: "40", label: "40 rolls" }], "cr-len", "20");
  await intro(ui.body, game, {
    rules: ["Pass Line wins on a 7 or 11 on the come-out roll and loses on 2, 3 or 12. Any other number becomes the point.",
      "Then the shooter rolls until the point comes again (Pass wins) or a 7 (seven out, Pass loses). Don't Pass is the opposite.",
      "Field is one roll: 2 3 4 9 10 11 12 win, and 2 or 12 pay double. Place a number and it pays every time it rolls, until a 7.",
      FREE],
    extra: len,
  });
  if (!life.alive) return;
  const people = gamePlayers();
  const party = isParty(people);
  sitDown(people);
  const seats = people.slice(0, 8).map((p) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : "local", stack: Math.min(p.score, START), bets: {}, done: false, base: 0 }));
  for (const s of seats) { s.base = s.stack; for (const k of SPOTS) s.bets[k] = 0; }
  const T = table(ui, seats);
  const G = { T, seats, party, life, point: 0, shooter: 0, rolls: 0, limit: +len.value(), fresh: true, dice: [5, 2] };
  await game_(G);
  if (!life.alive) return;
  // anything still on the table comes back at the end
  for (const s of seats) { for (const k of SPOTS) { s.stack += s.bets[k]; s.bets[k] = 0; } }
  payPeople(G);
  T.stop();
  const top = seats.slice().sort((a, b) => b.stack - a.stack)[0];
  if (!party && top.stack > top.base) confetti();
  finish(ui.body, game, people, { onAgain: () => play(root, game), lines: casinoLines(people, G.rolls) });
}

const worth = (s) => s.stack + SPOTS.reduce((t, k) => t + s.bets[k], 0);
/** Pay the change in everyone's chips (stack + bets on the table) since the last call: into p.score, and the wallet solo. */
function payPeople(G) {
  const delta = new Map(G.seats.map((s) => [s.p.id, worth(s) - (s.last ?? s.base)]));
  settle(G.seats.map((s) => s.p), h("div"), delta, " ", { quiet: true });
  for (const s of G.seats) s.last = worth(s);
}

/* ---------------- the table ---------------- */
function table(ui, seats) {
  const stage = h("div", { class: "cr-stage" });
  const wrap = h("div", { class: "cr-wrap" }, stage);
  const persp = h("div", { class: "cr-persp" });
  const tbl = h("div", { class: "cr-tbl" });
  const fl = h("div", { class: "cr-fl" });
  const zones = {};
  const zone = (spot, cls, inner) => { const b = h("button", { type: "button", class: "cr-z " + cls, "data-spot": spot, "aria-label": SPOT_NAME[spot] }); b.innerHTML = inner; zones[spot] = b; return b; };
  const nums = h("div", { class: "cr-nums" }, NUMS.map((n) => zone(String(n), "cr-num", `<b>${n}</b>`)));
  fl.append(nums, zone("field", "cr-field", `FIELD <small>2 3 4 9 10 11 12</small>`), zone("dp", "cr-dp", "DON'T PASS"), zone("pass", "cr-pass", "PASS LINE"));
  tbl.append(fl); persp.append(tbl);
  const chips = h("div", { class: "cr-chips" });
  const puck = h("span", { class: "cr-puck" }, "OFF");
  const dice = h("div", { class: "cr-dice" });
  const spark = h("div", { class: "cr-spark" });
  const shooter = h("div", { class: "cr-shooter" });
  const say = h("div", { class: "cr-say", "aria-live": "polite" });
  const call = h("div", { class: "cr-call", "aria-live": "polite" });
  const seatRow = h("div", { class: "cr-seatrow" });
  const ctrl = h("div", { class: "cr-ctrl" });
  stage.append(persp, chips, puck, spark, dice, shooter, say, call, seatRow, ctrl);
  ui.body.replaceChildren(wrap);
  ui.body.classList.add("cr-body");
  let scale = 1;
  const fit = () => {
    const hd = document.querySelector("header");
    const top = hd && hd.offsetParent !== null ? Math.max(0, hd.getBoundingClientRect().bottom) : 0;
    wrap.style.top = top + "px";
    const aw = window.innerWidth, ah = Math.max(300, window.innerHeight - top);
    scale = Math.min(aw / W, ah / H);
    stage.style.top = Math.max(0, (ah - H * scale) / 2) + "px";
    stage.style.transform = `scale(${scale})`;
  };
  fit();
  const ro = new ResizeObserver(fit); ro.observe(wrap);
  window.addEventListener("resize", fit);
  setTimeout(fit, 300);
  /** A zone's box in table (stage) coordinates. */
  const box = (spot) => {
    const sr = stage.getBoundingClientRect(), r = zones[spot].getBoundingClientRect();
    return { l: (r.left - sr.left) / scale, t: (r.top - sr.top) / scale, r: (r.right - sr.left) / scale, b: (r.bottom - sr.top) / scale };
  };
  return { stage, wrap, zones, chips, puck, dice, spark, shooter, say, call, seatRow, ctrl, box, get scale() { return scale; },
    stop() { ro.disconnect(); window.removeEventListener("resize", fit); } };
}

async function game_(G) {
  const { T, seats, life, party } = G;
  const local = seats.find((s) => s.kind === "local");
  let chip = 25;

  /* ---- painting ---- */
  const paintChips = () => {
    const out = [];
    for (const spot of SPOTS) {
      const who = seats.filter((s) => s.bets[spot] > 0);
      if (!who.length) continue;
      const b = T.box(spot), w = b.r - b.l;
      who.forEach((s, k) => {
        const SLOT = [0.22, 0.78, 0.36, 0.64, 0.12, 0.88, 0.5, 0.29];
        const x = NUMS.includes(+spot) ? b.l + w * 0.66 + (k - (who.length - 1) / 2) * 26 : b.l + SLOT[k % SLOT.length] * w;
        const y = b.b - (NUMS.includes(+spot) ? 14 : 10);
        out.push(`<div class="cr-bet" style="left:${x}px;top:${y}px">${pile(s.bets[spot])}<b>${party ? `<i class="cr-who">${playerChip(s.p).outerHTML}</i>` : ""}${fmt(s.bets[spot])}</b></div>`);
      });
    }
    T.chips.innerHTML = out.join("");
    // the puck: ON on the point number, OFF in the corner
    if (G.point) { const b = T.box(String(G.point)); T.puck.textContent = "ON"; T.puck.className = "cr-puck on"; T.puck.style.left = b.r - 22 + "px"; T.puck.style.top = b.t + 18 + "px"; }
    else { T.puck.textContent = "OFF"; T.puck.className = "cr-puck"; T.puck.style.left = "246px"; T.puck.style.top = "300px"; }
    for (const spot of SPOTS) T.zones[spot].classList.toggle("locked", !canBet(spot, G.point));
  };
  const paintShooter = () => {
    const s = seats[G.shooter];
    T.shooter.innerHTML = `<span class="cr-sh-chip">${playerChip(s.p).outerHTML}</span><div><span class="lbl">Shooter</span><b>${esc(s.name)}</b><i>${G.point ? `Point is ${G.point} · rolling for it` : "Coming out"}</i></div>
      <div class="cr-left"><span class="lbl">Rolls left</span><b>${G.limit - G.rolls}</b></div>`;
  };
  const paintSeats = () => {
    T.seatRow.innerHTML = seats.map((s, i) => `<div class="cr-plate${i === G.shooter ? " act" : ""}${s.done && G.phase === "bet" ? " done" : ""}">${playerChip(s.p).outerHTML}<div><b>${esc(s.name)}</b><span>${fmt(s.stack)}</span></div>${i === G.shooter ? `<em class="cr-dtag">DICE</em>` : ""}</div>`).join("");
  };
  const paint = () => { paintChips(); paintShooter(); paintSeats(); tellPhones(); };
  const say = (who, text) => {
    if (!text) return;
    T.say.innerHTML = `<span class="cr-sav">${CAST[who].svg}</span><p>${esc(text)}<small>${NAMES[who]}</small></p>`;
    T.say.classList.remove("in"); void T.say.offsetWidth; T.say.classList.add("in");
  };

  /* ---- the TV player's controls (solo, or a local player at a party) ---- */
  let localDone = null;
  const ctrl = () => {
    T.ctrl.replaceChildren();
    if (!local || G.phase !== "bet") return;
    const isShooter = seats[G.shooter] === local;
    const rack = h("div", { class: "cr-rack", role: "group", "aria-label": "Chip" }, CHIPS.map((v) => {
      const b = h("button", { type: "button", class: "cr-rk" + (v === chip ? " sel" : ""), "aria-pressed": String(v === chip), "aria-label": `${v} chip`, onclick: () => { chip = v; ctrl(); } });
      b.innerHTML = pile(v).replace("he-pile", "he-pile cr-rkp");
      return b;
    }));
    T.ctrl.append(h("div", { class: "cr-hint" }, "Pick a chip, then tap the table"), rack,
      h("button", { type: "button", class: "mq cr-btn", onclick: () => { clearBets(local); paint(); } }, "Clear"),
      h("button", { type: "button", class: "mq cr-btn on", onclick: () => localDone && localDone() }, isShooter || !party ? "Roll" : "Done"));
  };
  const clearBets = (s) => { for (const k of SPOTS) if (canBet(k, G.point)) { s.stack += s.bets[k]; s.bets[k] = 0; } };
  const addBet = (s, spot, v) => {
    if (!SPOTS.includes(spot) || !canBet(spot, G.point)) return false;
    v = Math.min(v, s.stack); if (v <= 0) return false;
    s.stack -= v; s.bets[spot] += v; sound("chips"); return true;
  };
  for (const [spot, z] of Object.entries(T.zones)) z.addEventListener("click", () => { if (local && G.phase === "bet" && addBet(local, spot, chip)) paint(); });

  /* ---- phones ---- */
  const tellPhones = (extra = {}) => {
    for (const [i, s] of seats.entries()) {
      if (s.kind !== "phone") continue;
      phoneTell(s.id, { t: "cr", step: G.phase === "throw" && i === G.shooter ? "throw" : G.phase === "bet" && !s.done ? "bet" : "wait", id: G.phaseId, ms: G.ms ? Math.round(G.left || G.ms) : 0,
        stack: s.stack, bets: s.bets, point: G.point, shooter: seats[G.shooter].name, me: i === G.shooter, ...extra });
    }
  };
  let throwNow = null;
  const onFrom = (e) => {
    const { pid, msg } = e.detail || {}; if (!msg) return;
    const s = seats.find((x) => x.id === pid); if (!s) return;
    if (msg.t === "crb" && G.phase === "bet" && msg.id === G.phaseId) {
      if (msg.op === "add") addBet(s, String(msg.spot), Math.max(0, Math.min(1000, msg.v | 0)));
      else if (msg.op === "clear") clearBets(s);
      else if (msg.op === "done") { s.done = true; if (seats.filter((x) => x.kind === "phone").every((x) => x.done)) G.allDone && G.allDone(); }
      paint();
    } else if (msg.t === "crt" && G.phase === "throw" && msg.id === G.phaseId && seats[G.shooter] === s && throwNow) throwNow(Math.max(0.3, Math.min(1, +msg.power || 0.6)));
  };
  P.room && P.room.addEventListener("from", onFrom);

  /* ---- the dice ---- */
  const throwDice = async (power = 0.7) => {
    const a = roll(), b = roll();
    G.dice = [a, b]; sound("cup");
    T.dice.replaceChildren();
    const land = [[560 + Math.random() * 420, 425 + Math.random() * 25], [0, 0]];
    land[1] = [land[0][0] + 80 + Math.random() * 30, land[0][1] + 18 + Math.random() * 20];
    const back = 268; // the glowing back edge
    [a, b].forEach((n, k) => {
      const d = dieEl(n); d.style.setProperty("--ds", "70px"); d.classList.add("cr-die");
      const [x, y] = land[k]; d.style.left = x + "px"; d.style.top = y + "px";
      T.dice.append(d);
      const rot = (Math.random() * 60 - 30) + (k ? 30 : -20);
      d.animate([
        { transform: `translate(${800 - x + (k ? 40 : -40)}px, ${880 - y}px) rotate(0deg) scale(1.5)`, offset: 0 },
        { transform: `translate(${(x - 800) * 0.15}px, ${back - y - 6}px) rotate(${540 + rot}deg) scale(1.05)`, offset: 0.62 },
        { transform: `translate(0, -16px) rotate(${700 + rot}deg) scale(1)`, offset: 0.82 },
        { transform: `translate(0, 0) rotate(${720 + rot}deg) scale(1)`, offset: 1 },
      ], { duration: 1100 / Math.max(0.6, power), easing: "cubic-bezier(.25,.6,.3,1)", fill: "backwards" });
      d.style.transform = `rotate(${rot}deg)`;
    });
    setTimeout(() => { T.spark.style.left = land[0][0] + 40 + "px"; T.spark.classList.remove("on"); void T.spark.offsetWidth; T.spark.classList.add("on"); }, 650 / Math.max(0.6, power));
    await nap(1150 / Math.max(0.6, power));
    return [a, b];
  };

  /* ---- the rounds ---- */
  say("stickman", lineOf("stickman", "come"));
  while (life.alive && G.rolls < G.limit) {
    if (!seats.some((s) => worth(s) >= CHIPS[0])) break;
    // betting
    G.phase = "bet"; G.phaseId = Math.random().toString(36).slice(2, 8);
    for (const s of seats) s.done = s.kind !== "phone" || worth(s) < CHIPS[0];
    const phones = seats.filter((s) => s.kind === "phone" && !s.done);
    G.ms = phones.length ? BET_MS : 0; G.left = BET_MS;
    T.call.innerHTML = ""; T.call.className = "cr-call";
    paint(); ctrl();
    await new Promise((res) => {
      let fin = false;
      const done = () => { if (fin) return; fin = true; t && t.stop(); localDone = null; G.allDone = null; res(); };
      const t = phones.length ? life.track(countdown(BET_MS, (l) => { G.left = l; const tl = T.stage.querySelector(".cr-clock i"); if (tl) tl.style.width = (l / BET_MS) * 100 + "%"; }, done)) : null;
      if (phones.length) T.call.innerHTML = `<span class="lbl">Bets close</span><div class="cr-clock"><i></i></div>`;
      G.allDone = () => { if (!local || localDoneFlag) done(); };
      let localDoneFlag = !local;
      localDone = () => { localDoneFlag = true; if (!phones.length || phones.every((s) => s.done)) done(); else { T.ctrl.replaceChildren(h("div", { class: "cr-hint" }, "Waiting for the phones…")); } };
      if (!local && !phones.length) done();
      window.addEventListener("gamesroom:leave", done, { once: true });
    });
    if (!life.alive) break;
    G.phase = "throw"; G.phaseId = Math.random().toString(36).slice(2, 8); G.ms = 0;
    T.ctrl.replaceChildren(); T.call.innerHTML = "";
    const sh = seats[G.shooter];
    let power = 0.7;
    if (sh.kind === "phone" && P.room && P.online().some((x) => x.pid === sh.id)) {
      G.ms = THROW_MS; G.left = THROW_MS; paint();
      T.call.innerHTML = `<span class="lbl">${esc(sh.name)}</span><b>Flick the dice on your phone</b>`;
      power = await new Promise((res) => {
        let fin = false;
        const t = life.track(countdown(THROW_MS, (l) => { G.left = l; }, () => done(0.6)));
        const done = (p) => { if (fin) return; fin = true; t.stop(); throwNow = null; res(p); };
        throwNow = done;
        window.addEventListener("gamesroom:leave", () => done(0.6), { once: true });
      });
      T.call.innerHTML = "";
    } else paint();
    if (!life.alive) break;
    const [a, b] = await throwDice(power);
    if (!life.alive) break;
    G.rolls++;
    const t = a + b, wasPoint = G.point;
    // pay out
    const results = new Map();
    let sevenOut = false, newPoint = G.point;
    for (const s of seats) {
      const r = settleRoll(s.bets, G.point, a, b);
      s.stack += r.back; s.bets = r.keep; results.set(s, r); sevenOut = r.sevenOut; newPoint = r.point;
    }
    G.point = newPoint;
    // the call
    const hard = a === b && [4, 6, 8, 10].includes(t);
    const word = WORD[t] + (hard ? " THE HARD WAY" : "");
    T.call.className = "cr-call big" + (sevenOut ? " out" : "");
    T.call.innerHTML = `<b>${t}</b><span>${word}</span>`;
    if (!wasPoint && (t === 7 || t === 11)) say("stickman", lineOf("stickman", "natural"));
    else if (!wasPoint && [2, 3, 12].includes(t)) { if (t === 2 && Math.random() < 0.6) say("snake", lineOf("snake", "two")); else say("stickman", lineOf("stickman", "craps")); }
    else if (!wasPoint) say("stickman", lineOf("stickman", "point", { n: t }));
    else if (t === wasPoint) { if (Math.random() < 0.45) say("luck", lineOf("luck", hard ? "hard" : "made", { n: t })); else say("stickman", lineOf("stickman", "made", { n: t })); }
    else if (sevenOut) { if (Math.random() < 0.55) say("snake", lineOf("snake", "out")); else say("stickman", lineOf("stickman", "out")); }
    else if (hard && Math.random() < 0.4) say("luck", lineOf("luck", "hard", { n: t }));
    else say("stickman", lineOf("stickman", "roll", { n: t, w: WORD[t].charAt(0) + WORD[t].slice(1).toLowerCase() }));
    // winnings float up off the table
    G.phase = "res";
    if ([...results.values()].some((r) => r.lines.some((l) => l.amt > 0))) sound("rake", { delay: .5 });
    const floats = [];
    for (const [s, r] of results) for (const ln of r.lines) {
      if (!ln.amt) continue;
      const bx = T.box(ln.spot);
      floats.push(`<span class="cr-float ${ln.amt > 0 ? "w" : "l"}" style="left:${(bx.l + bx.r) / 2}px;top:${bx.t + 10}px">${ln.amt > 0 ? "+" : "−"}${fmt(Math.abs(ln.amt))}${party ? ` ${esc(s.name)}` : ""}</span>`);
    }
    paint();
    T.chips.insertAdjacentHTML("beforeend", floats.join(""));
    payPeople(G);
    for (const [s, r] of results) if (s.kind === "phone") {
      const net = r.lines.reduce((x, l) => x + l.amt, 0);
      phoneTell(s.id, { t: "cr", step: "res", dice: [a, b], word, lines: r.lines.map((l) => ({ name: SPOT_NAME[l.spot], amt: l.amt, why: l.why })), net, stack: s.stack,
        text: sevenOut ? `Seven out. The dice pass on.` : G.point ? `Point is ${G.point}.` : `${seats[G.shooter].name} keeps the dice.` });
    }
    await nap(sevenOut ? 2600 : 2000);
    if (sevenOut) {
      // the dice move to the next player with chips
      for (let k = 1; k <= seats.length; k++) { const j = (G.shooter + k) % seats.length; if (worth(seats[j]) >= CHIPS[0] || k === seats.length) { G.shooter = j; break; } }
      if (seats.length > 1) say("stickman", lineOf("stickman", "come"));
    }
  }
  P.room && P.room.removeEventListener("from", onFrom);
}
