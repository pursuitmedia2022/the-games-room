// CRAPS, "Let Him Sleep" (Kevin's pick 2026-12-26; before that a tilted gold-edged table). A grumpy volcano naps over the island, and a seven wakes him.
// Bets, under their names here: Stays asleep = Pass Line, Blows his top = Don't Pass, He snores = Field (one roll), and the stones 4 5 6 8 9 10 = Place bets.
// The rules and what each bet pays are plain craps. Play chips only.
//  - Solo: you bet and roll on the TV.
//  - Party: everyone bets on their phone (phone/craps.js) while the shooter flicks the dice up their phone.
//    The dice pass to the next player when the shooter sevens out.
// The island, the canoe and the eruption: lib/volcanostage.js.
import { h, shuffle, countdown, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, confetti } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneTell, phoneWait, party as P } from "../../lib/party.js";
import { roll, chipEl } from "../../lib/cards.js";
import { optionRow } from "../../lib/tablegame.js";
import { sitDown, settle, casinoLines, START, FREE } from "../../lib/casino.js";
import { lookFelt } from "../../lib/looks.js";
import { musicStart, musicStop, themeSong } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { PARTY_FILM, blastOffFilm } from "../../lib/vlfilm.js";
import { volcanoStage, islandReady } from "../../lib/volcanostage.js";
import { play as sound } from "../../lib/fx.js";

let filmShown = false; // the intro film plays before the first game each time the app is opened
export const BET_MS = 15_000, THROW_MS = 12_000;
export const NUMS = [4, 5, 6, 8, 9, 10];
export const CHIPS = [10, 25, 50, 100];
const PLACE = { 4: [9, 5], 10: [9, 5], 5: [7, 5], 9: [7, 5], 6: [7, 6], 8: [7, 6] };
const FIELD = [2, 3, 4, 9, 10, 11, 12];
const WORD = { 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine", 10: "Ten", 11: "Eleven", 12: "Twelve" };
export const SPOTS = ["pass", "dp", "field", ...NUMS.map(String)];
export const SPOT_NAME = { pass: "Stays asleep", dp: "Blows his top", field: "He snores", 4: "Stone 4", 5: "Stone 5", 6: "Stone 6", 8: "Stone 8", 9: "Stone 9", 10: "Stone 10" };
const INFO = { ...Object.fromEntries(SPOTS.map((k) => [k, { name: SPOT_NAME[k] }])), field: { name: SPOT_NAME.field, sub: "2 3 4 9 10 11 12" } };
const an = (n) => (n === 8 || n === 11 ? "an" : "a");
const fmt = (n) => Number(n || 0).toLocaleString();
const nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });
const rand = (a) => a[Math.floor(Math.random() * a.length)];

/** Can this bet be changed right now? Line bets only go down (or come off) on the come-out roll. */
export const canBet = (spot, point) => !(point && (spot === "pass" || spot === "dp"));

/**
 * Settle one roll. bets: { pass, dp, field, 4.., 10 } (chips on the table). Returns { back, keep, lines, point, sevenOut }:
 * back = chips paid back to the player's stack (stakes + winnings), keep = the bets still on the table afterwards,
 * lines = [{ spot, amt (+ won / - lost / 0 back), stake (the bet), why }].
 */
export function settleRoll(bets, point, a, b) {
  const t = a + b, keep = { ...bets }, lines = [];
  let back = 0;
  const win = (spot, profit, why) => { back += keep[spot] + profit; lines.push({ spot, amt: profit, stake: keep[spot], why }); keep[spot] = 0; };
  const lose = (spot, why) => { lines.push({ spot, amt: -keep[spot], stake: keep[spot], why }); keep[spot] = 0; };
  const push = (spot, why) => { back += keep[spot]; lines.push({ spot, amt: 0, stake: keep[spot], why }); keep[spot] = 0; };
  if (keep.field) { if (FIELD.includes(t)) win("field", keep.field * (t === 2 || t === 12 ? 2 : 1), t === 2 || t === 12 ? `${t} pays double` : `${t} is a snore`); else lose("field", `${t} isn't a snore`); }
  let next = point, sevenOut = false;
  if (!point) {
    if (t === 7 || t === 11) { if (keep.pass) win("pass", keep.pass, `${t} straight away`); if (keep.dp) lose("dp", `${t} straight away`); }
    else if (t === 2 || t === 3) { if (keep.pass) lose("pass", `${t} straight away`); if (keep.dp) win("dp", keep.dp, `${t} straight away`); }
    else if (t === 12) { if (keep.pass) lose("pass", `${t} straight away`); if (keep.dp) push("dp", "12 gives it back"); }
    else next = t;
  } else if (t === point) {
    if (keep.pass) win("pass", keep.pass, `${t} again`);
    if (keep.dp) lose("dp", `${t} again`);
    if (keep[t]) { const [n, d] = PLACE[t], profit = Math.floor((keep[t] * n) / d); back += profit; lines.push({ spot: String(t), amt: profit, stake: keep[t], why: `${t} came up` }); }
    next = 0;
  } else if (t === 7) {
    if (keep.pass) lose("pass", "He woke up");
    if (keep.dp) win("dp", keep.dp, "He woke up");
    for (const n of NUMS) if (keep[n]) lose(String(n), "He woke up");
    next = 0; sevenOut = true;
  } else if (PLACE[t] && keep[t]) {
    // a place bet that hits gets paid and stays up
    const [n, d] = PLACE[t], profit = Math.floor((keep[t] * n) / d);
    back += profit; lines.push({ spot: String(t), amt: profit, stake: keep[t], why: `${t} came up` });
  }
  return { back, keep, lines, point: next, sevenOut };
}

// What he mumbles in his sleep, and what he shouts when he's woken.
const SAY = {
  sleep: ["Zzz... five more minutes...", "Zzz... not the goat...", "Zzz... who's got bongos...", "Zzz... turn the sun off...", "Zzz... I'm not snoring, you are..."],
  good: ["Zzzzz... lovely...", "Zzz... best nap ever...", "Zzz... warm lava bath..."],
  poke: ["Mmmf! Who's there?", "Hmph! I heard that!", "Grrr... keep it down..."],
  out: ["WHO ROLLED THAT?!", "I WAS ASLEEP!", "RIGHT! THAT'S IT!", "ONE NAP! I ASKED FOR ONE NAP!", "GET OFF MY ISLAND!"],
};
const decks = new Map();
const lineOf = (key) => { let d = decks.get(key); if (!d || !d.length) { d = shuffle(SAY[key].slice()); decks.set(key, d); } return d.pop(); };

export default async function play(root, game) {
  const life = lifecycle();
  delete document.body.dataset.felt; // the lobby keeps its usual look (Kevin 2026-12-25)
  const loading = islandReady();
  const ui = shell(root, game);
  const film = !filmShown;
  if (film) warm(PARTY_FILM); else themeSong("gonnablow", "donotdisturb"); // sung on the start screen, unless the film is about to sing it
  const len = optionRow("How long?", [{ id: "20", label: "20 rolls" }, { id: "40", label: "40 rolls" }], "cr-len", "20");
  await intro(ui.body, game, {
    rules: ["First roll: a 7 or 11 and he stays asleep, a 2, 3 or 12 and he grumbles. Any other number makes its stone glow.",
      "Then keep rolling. Get the glowing number again and he sleeps on. Roll a 7 and he blows his top.",
      "Bet that he stays asleep or that he blows, on any stone, or on his snores: 2 3 4 9 10 11 12 on the next roll, and 2 or 12 pay double.",
      FREE],
    extra: len,
  });
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  lookFelt("volcano");
  const people = gamePlayers();
  const party = isParty(people);
  if (film) {
    filmShown = true; musicStop(); if (party) phoneWait("Eyes on the TV. The beach party is starting.");
    await playFilm(PARTY_FILM, people); if (!life.alive) return;
  }
  musicStart("donotdisturb");
  sitDown(people);
  const seats = people.slice(0, 8).map((p) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : "local", stack: Math.min(p.score, START), bets: {}, done: false, base: 0 }));
  for (const s of seats) { s.base = s.stack; for (const k of SPOTS) s.bets[k] = 0; }
  const G = { seats, party, life, point: 0, shooter: 0, rolls: 0, limit: +len.value() };
  const T = G.T = volcanoStage(ui, seats, { spots: INFO, onSpot: (spot) => G.tap && G.tap(spot) });
  await game_(G);
  T.stop();
  if (!life.alive) return;
  // anything still on the table comes back at the end
  for (const s of seats) { for (const k of SPOTS) { s.stack += s.bets[k]; s.bets[k] = 0; } }
  payPeople(G);
  const top = seats.slice().sort((a, b) => b.stack - a.stack)[0];
  const champs = party ? seats.filter((s) => s.stack === top.stack) : top.stack > top.base ? [top] : [];
  if (champs.length) { // round the moon and home again
    if (party) phoneWait("Eyes on the TV. Somebody is about to take off.");
    await playFilm(blastOffFilm(champs.map((s) => s.p)), people); if (!life.alive) return;
  }
  if (!party && champs.length) confetti();
  finish(ui.body, game, people, { onAgain: () => play(root, game), lines: casinoLines(people, G.rolls), end: !party && top.stack < top.base ? { winners: [] } : {} }); // solo: down on the night means he won
}

const worth = (s) => s.stack + SPOTS.reduce((t, k) => t + s.bets[k], 0);
/** Pay the change in everyone's chips (stack + bets on the table) since the last call: into p.score, and the wallet solo. */
function payPeople(G) {
  const delta = new Map(G.seats.map((s) => [s.p.id, worth(s) - (s.last ?? s.base)]));
  settle(G.seats.map((s) => s.p), h("div"), delta, " ", { quiet: true });
  for (const s of G.seats) s.last = worth(s);
}

async function game_(G) {
  const { T, seats, life, party } = G;
  const local = seats.find((s) => s.kind === "local");
  let chip = 25;

  /* ---- painting ---- */
  const status = () => {
    const best = seats.slice().sort((a, b) => worth(b) - worth(a))[0], n = Math.min(G.limit, G.rolls + (G.phase === "res" ? 0 : 1));
    if (G.point) T.left(`${G.point} is glowing`, `Another ${G.point} and he sleeps on`); else T.left("No number yet", "The first roll picks one");
    T.right(`Roll ${n} of ${G.limit}`, G.secs ? `Bets close in ${G.secs}` : party ? `${best.name} leads with ${fmt(worth(best))}` : `${fmt(worth(seats[0]) - seats[0].stack)} on the island`);
  };
  const paint = () => { T.bets(); T.point(G.point, SPOTS.filter((k) => !canBet(k, G.point))); T.seats(G.shooter, G.phase === "bet"); status(); tellPhones(); };
  const invite = () => {
    const { name } = seats[G.shooter], you = seats.length === 1;
    if (G.point) T.say(you ? `Get another ${G.point}` : `${name}, get another ${G.point}`, "Roll a 7 and up he goes."); else T.say(you ? "You have the dice" : `${name} has the dice`, "7 or 11 and he stays asleep. 2, 3 or 12 and he grumbles.");
  };

  /* ---- the TV player's controls (solo, or a local player at a party) ---- */
  let localDone = null;
  const ctrl = () => {
    if (!local || G.phase !== "bet") return;
    const rack = h("div", { class: "vs-rack", role: "group", "aria-label": "Chip" }, CHIPS.map((v) => h("button", { type: "button", class: "vs-rk" + (v === chip ? " sel" : ""), "aria-pressed": String(v === chip), "aria-label": `${v} chip`, onclick: () => { chip = v; ctrl(); } }, chipEl(v))));
    T.controls(rack, h("button", { type: "button", class: "mq vs-b", onclick: () => { clearBets(local); paint(); } }, "Clear"),
      h("button", { type: "button", class: "mq vs-b on", onclick: () => localDone && localDone() }, seats[G.shooter] === local || !party ? "Roll" : "Done"));
  };
  const clearBets = (s) => { for (const k of SPOTS) if (canBet(k, G.point)) { s.stack += s.bets[k]; s.bets[k] = 0; } };
  const addBet = (s, spot, v) => {
    if (!SPOTS.includes(spot) || !canBet(spot, G.point)) return false;
    v = Math.min(v, s.stack); if (v <= 0) return false;
    s.stack -= v; s.bets[spot] += v; sound("chips"); return true;
  };
  G.tap = (spot) => { if (local && localDone && G.phase === "bet" && addBet(local, spot, chip)) paint(); };

  /* ---- phones ---- */
  const tellPhones = (extra = {}) => {
    for (const [i, s] of seats.entries()) {
      if (s.kind !== "phone") continue;
      phoneTell(s.id, { t: "cr", step: G.phase === "throw" && i === G.shooter ? "throw" : G.phase === "bet" && !s.done ? "bet" : "wait", id: G.phaseId, ms: G.ms ? Math.round(G.left || G.ms) : 0,
        stack: s.stack, bets: s.bets, point: G.point, shooter: seats[G.shooter].name, me: i === G.shooter, ...extra });
    }
  };
  /** Who gets the dice next: the next player round the canoe with chips. */
  const nextUp = () => { for (let k = 1; k <= seats.length; k++) { const j = (G.shooter + k) % seats.length; if (worth(seats[j]) >= CHIPS[0]) return j; } return G.shooter; };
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

  /* ---- the rounds ---- */
  while (life.alive && G.rolls < G.limit) {
    if (!seats.some((s) => worth(s) >= CHIPS[0])) break;
    // betting
    G.phase = "bet"; G.phaseId = Math.random().toString(36).slice(2, 8);
    for (const s of seats) s.done = s.kind !== "phone" || worth(s) < CHIPS[0];
    const phones = seats.filter((s) => s.kind === "phone" && !s.done);
    G.ms = phones.length ? BET_MS : 0; G.left = BET_MS;
    G.secs = phones.length ? BET_MS / 1000 : 0;
    T.call(); T.nets(seats.map(() => 0)); paint(); invite(); ctrl();
    if (Math.random() < .5) T.mutter(lineOf("sleep"));
    await new Promise((res) => {
      let fin = false;
      const done = () => { if (fin) return; fin = true; t && t.stop(); localDone = null; G.allDone = null; res(); };
      const t = phones.length ? life.track(countdown(BET_MS, (l) => { G.left = l; const n = Math.ceil(l / 1000); if (n !== G.secs) { G.secs = n; status(); } }, done)) : null;
      G.allDone = () => { if (!local || localDoneFlag) done(); };
      let localDoneFlag = !local;
      localDone = () => { localDoneFlag = true; if (!phones.length || phones.every((s) => s.done)) done(); else T.say("Your bets are down", "Waiting for the phones..."); };
      if (!local && !phones.length) done();
      window.addEventListener("gamesroom:leave", done, { once: true });
    });
    if (!life.alive) break;
    G.phase = "throw"; G.phaseId = Math.random().toString(36).slice(2, 8); G.ms = 0;
    G.secs = 0;
    const sh = seats[G.shooter];
    let power = 0.7;
    if (sh.kind === "phone" && P.room && P.online().some((x) => x.pid === sh.id)) {
      G.ms = THROW_MS; G.left = THROW_MS; paint();
      T.say(`${sh.name}, throw the dice`, "Flick them up off your phone.");
      power = await new Promise((res) => {
        let fin = false;
        const t = life.track(countdown(THROW_MS, (l) => { G.left = l; }, () => done(0.6)));
        const done = (p) => { if (fin) return; fin = true; t.stop(); throwNow = null; res(p); };
        throwNow = done;
        window.addEventListener("gamesroom:leave", () => done(0.6), { once: true });
      });
    } else { paint(); invite(); }
    if (!life.alive) break;
    const a = roll(), b = roll();
    await T.throwDice([a, b], G.shooter, power);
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
    const hard = a === b && [4, 6, 8, 10].includes(t), next = seats.length > 1 && sevenOut ? seats[nextUp()] : null, nets = seats.map((s) => results.get(s).lines.reduce((x, l) => x + l.amt, 0));
    G.phase = "res";
    T.call(String(t), WORD[t] + (hard ? ", a matching pair" : ""), sevenOut ? "out" : "");
    T.seats(G.shooter); T.nets(nets);
    if (sevenOut) {
      T.say(`Seven! ${sh.name} woke him up!`, next && next !== sh ? `Blows his top wins. The dice go to ${next.name}.` : "Blows his top wins.");
      T.mutter(lineOf("out"), "loud"); await T.erupt();
    } else if (!wasPoint && (t === 7 || t === 11)) { T.say(`${WORD[t]}! He rolls over and snores on`, "Stays asleep wins."); T.mutter(lineOf("good")); }
    else if (!wasPoint && !newPoint) { T.say(`${WORD[t]}! That made him grumble`, t === 12 ? "Stays asleep loses. Blows his top gets its chips back." : "Blows his top wins."); T.mutter(lineOf("poke")); T.grumble(); }
    else if (!wasPoint) { T.say(`The ${t} stone is glowing`, `Another ${t} and he sleeps on. A 7 and up he goes.`); sound("lights"); }
    else if (t === wasPoint) { T.say(`${WORD[t]} again! Sweet dreams`, "Stays asleep wins."); T.mutter(lineOf("good")); }
    else T.say(`${WORD[t]}. He's still snoring`, `Keep going for ${an(wasPoint)} ${wasPoint}.`);
    if (nets.some((n) => n > 0)) sound("rake", { delay: .5 });
    if (t in { 4: 1, 5: 1, 6: 1, 8: 1, 9: 1, 10: 1 }) T.flash(String(t));
    T.point(sevenOut ? 0 : newPoint, SPOTS.filter((k) => !canBet(k, newPoint))); status();
    T.bets(new Map([...results].map(([s, r]) => [s, r.lines])));
    payPeople(G);
    for (const [s, r] of results) if (s.kind === "phone") {
      const net = r.lines.reduce((x, l) => x + l.amt, 0);
      phoneTell(s.id, { t: "cr", step: "res", dice: [a, b], word: WORD[t] + (hard ? ", a pair" : ""), lines: r.lines.map((l) => ({ name: SPOT_NAME[l.spot], amt: l.amt, why: l.why })), net, stack: s.stack,
        out: sevenOut, text: sevenOut ? `${s === sh ? "You" : sh.name} woke him!${next && next !== sh ? ` The dice go to ${next === s ? "you" : next.name}.` : ""}` : G.point ? `The ${G.point} stone is glowing.` : `${sh.name} keeps the dice.` });
    }
    await nap(sevenOut ? 3600 : 2300);
    if (!life.alive) break;
    if (sevenOut) { G.shooter = nextUp(); T.sleepAgain(); }
  }
  P.room && P.room.removeEventListener("from", onFrom);
}
