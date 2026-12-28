// TAKE ME TO YOUR LETTER (Kevin 2026-12-27: "Are we able to design a wheel of fortune style game?", "Lets really lead into the alien abduction theme").
// Aliens have been listening to Earth and can't make sense of it. Flick the saucer, call a letter, and work out the message. Four rounds; the most money wins. Three wedges are ABDUCTED:
// up you go, and this round's money goes with you. Five of the seven powers are on the wheel, a new mix every round ("Love the special power wedges").
// On your own three computer players join in. With phones, everybody plays on their own, and anybody can shout "I know it!" at any time; get it wrong and you miss a go.
// The stage: lib/letterstage.js. The beam-ups: lib/letterscenes.js. The sums: lib/letterrules.js. Phones: phone/letter.js. The words: data/letterphrases.js.
import { shuffle, lifecycle, sleep, countdown, clock } from "../../lib/util.js";
import { shell, intro, finish } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneTell, phoneWait, COLORS, party as P } from "../../lib/party.js";
import { lookFelt } from "../../lib/looks.js";
import { themeSong, musicStart } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { joyride } from "../../lib/letterwin.js";
import { step, died } from "../../lib/trace.js";
import { brief } from "../../lib/brief.js";
import { deal } from "../../lib/fresh.js";
import { ALL_MESSAGES } from "../../data/letterphrases.js";
import { ROUNDS, WEDGES, VOWEL, BONUS, GRAB, VOWELS, CONS, POWERS, newWheel, isPower, isLetter, count, left, solved, blanks, duds, money, cpuLetter, cpuMove, cpuSolves } from "../../lib/letterrules.js";
import { letterStage, farmReady } from "../../lib/letterstage.js";

// "Group Photo" (Kevin 2026-12-27: "1 group photo is fine"): in every photo one more friend is missing, and nobody notices. Filmed from tools/letter/intro.html with film.cjs.
const FILM = { pre: true, look: "abduct", label: "Take Me to Your Letter intro film", song: "groupphoto", length: 12, video: "/brand/letter/film/intro.mp4" };
let filmShown = false; // before the first game only

// the computer players, and how clever they are
const HOUSE = { chocs: ["Rita", .45], vader: ["Phil", .3], specs: ["Wizzo", .6], slipper: ["Bea", .5], hammer: ["Bubbles", .2], gauntlet: ["Nana", .55], fin: ["Chum", .25], hover: ["Olaf", .3], shield: ["Dave", .35] };
const TIME = { act: 25000, letter: 20000, who: 15000, solve: 50000 }; // how long a phone has
const isYou = (s) => s.name === "You", one = (a) => a[Math.floor(Math.random() * a.length)];

export default async function play(root, game) {
  const life = lifecycle();
  delete document.body.dataset.felt; // the lobby keeps its usual look (Kevin 2026-12-25)
  const fell = died(game.id), at = (s) => step(game.id, s), film = !filmShown && fell !== "film"; // a TV that gave up last time gets a lighter evening
  if (film) warm(FILM); else themeSong("barndance", "cropcircle"); // sung on the start screen, unless the film is about to play
  const loading = farmReady(), ui = shell(root, game);
  await intro(ui.body, game, { rules: ["Flick the saucer and see what you land on.", "Call a letter. You’re paid for every one in the message.", `Vowels cost ${money(VOWEL)}.`, "Land on ABDUCTED and you go up, with this round’s money.", "The purple wedges are powers. Use them on your friends.", "Work out the message for a big bonus. The most money after four rounds wins."] });
  if (!life.alive) return; await loading; if (!life.alive) return;
  lookFelt("letter");
  const people = gamePlayers(), party = isParty(people), away = (id) => !P.online().some((x) => x.pid === id);
  const seats = people.slice(0, 8).map((p) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : "local", gone: p.remote ? () => away(p.id) : () => false }));
  if (film) { filmShown = true; if (party) phoneWait("Eyes on the TV. Everybody say cheese!"); at("film"); await playFilm(FILM, people); if (!life.alive) return; }
  at("page"); musicStart("cropcircle"); warm(joyride({})); await brief(game); if (!life.alive) return;
  if (seats.length < 2) {
    const cols = COLORS.filter((c) => c !== seats[0].p.color), cast = shuffle(Object.keys(HOUSE).filter((id) => id !== seats[0].p.icon)).slice(0, 3);
    cast.forEach((icon, k) => { const [name, skill] = HOUSE[icon]; seats.push({ p: { id: "cpu" + k, name, icon, color: cols[k * 2], cpu: true, score: 0 }, id: "cpu" + k, name, kind: "cpu", skill, gone: () => false }); });
  }
  const N = seats.length, S = (at("stage"), letterStage(ui, seats, { party, light: !!fell && !["lobby", "film", "page"].includes(fell), at })), bank = seats.map(() => 0), purse = seats.map(() => 0), cow = seats.map(() => false), ice = seats.map(() => 0), hush = seats.map(() => false), puppet = seats.map(() => -1);
  const deck = deal("letter", ALL_MESSAGES, ROUNDS, (m) => m.text); let round = 0, text = "", head = "", wheel = [], shown = new Set(), tried = new Set(), turn = -1, buzz = -1, waiting = null, quiet = 0;
  const alive = () => life.alive && S.alive, nap = async (ms) => { await sleep(ms); while (clock.paused && alive()) await sleep(200); }, who = (i) => seats[i].name, total = (i) => bank[i] + purse[i], show = (i, note) => S.setMoney(i, total(i), note);

  /* ---------- the phones ---------- */
  const cells = () => [...text].map((c) => (isLetter(c) && !shown.has(c) ? "_" : c)).join("");
  const news = (extra = {}) => ({ t: "ly", head, cells: cells(), purse: 0, round, rounds: ROUNDS, tried: [...tried].join(""), ...extra });
  const tell = (i, msg) => seats[i].kind === "phone" && phoneTell(seats[i].id, news({ purse: purse[i], total: total(i), ...msg }));
  const canBuzz = (i) => !hush[i] && !ice[i] && puppet[i] < 0;
  const all = (except = -1) => seats.forEach((s, i) => i !== except && tell(i, { step: "watch", who: turn >= 0 ? who(turn) : "", mine: turn === i, buzz: turn >= 0 && turn !== i && canBuzz(i), ice: !!ice[i], hush: hush[i], cow: cow[i] }));
  const from = (e) => {
    const { pid, msg } = e.detail || {}, i = seats.findIndex((s) => s.id === pid); if (i < 0 || !msg) return;
    if (msg.t === "lya" && waiting?.id === msg.id && waiting.i === i) waiting.end(msg.v);
    else if (msg.t === "lyb" && msg.round === round && turn >= 0 && turn !== i && buzz < 0 && canBuzz(i)) { buzz = i; if (waiting?.stop) waiting.end({ buzz: i }); }
  };
  P.room?.addEventListener("from", from); const over = () => { P.room?.removeEventListener("from", from); waiting?.end(null); S.stop(); };
  window.addEventListener("gamesroom:leave", over, { once: true });

  /** Puts something to a player, wherever they are. Resolves with the answer, null when there is none, or { buzz } when somebody else shouts out. */
  async function ask(i, q, { stop = false, cpu } = {}) {
    if (!alive()) return null; if (stop && buzz >= 0) return { buzz };
    const s = seats[i], id = Math.random().toString(36).slice(2, 8);
    return new Promise((done) => {
      let timer = null; const end = (v) => { if (waiting !== me) return; waiting = null; timer?.stop(); clearTimeout(me.t); S.take(); done(v); }, me = { id, i, stop, end }; waiting = me;
      if (s.kind === "local") S.ask(q).then((v) => { if (waiting === me && v !== null) end(v); });
      else if (s.kind === "cpu") me.t = setTimeout(async () => { while (clock.paused && alive()) await sleep(200); end(cpu()); }, 1100 + Math.random() * 900);
      else if (s.gone()) me.t = setTimeout(() => end(null), 700);
      else { tell(i, { step: q.kind, id, ms: TIME[q.kind], can: q.can, vowel: q.vowel, title: q.title, list: q.list?.map((k) => [k, who(k), money(q.of === "purse" ? purse[k] : total(k))]), keep: q.keep }); timer = countdown(TIME[q.kind], null, () => end(null)); }
    });
  }

  /* ---------- what can happen ---------- */
  const pay = (i, n, note) => { purse[i] = Math.max(0, purse[i] + n); show(i, note); };
  /** A letter goes up. Resolves with how many there were. */
  async function call(i, c) {
    tried.add(c); S.tryLetter(c); const k = count(text, c); S.shout(c, "", 700);
    if (k) { shown.add(c); await nap(350); S.hear("found"); await S.reveal(c); quiet = 0; S.quip(k > 1 ? "some" : "one", { c, k }); } else { await nap(450); S.hear("none"); S.quip("none", { c }); await nap(1000); }
    all(); return k;
  }
  /** Somebody says the whole thing. True if they are right. */
  async function solve(i, shouted) {
    if (shouted) { S.hear("buzz"); S.shout(isYou(seats[i]) ? "You know it?" : `${who(i)} knows it!`, "", 1700); await nap(900); } S.turn(i); all(i);
    S.say(isYou(seats[i]) ? "Go on, then. Fill in the gaps." : `Go on, ${who(i)}. What does it say?`);
    const n = blanks(text, shown), v = await ask(i, { kind: "solve" }, { cpu: () => { const right = n.map((k) => text[k]).join(""); if (cpuSolves(text, shown, seats[i].skill)) return right; const m = [...right], at = Math.floor(Math.random() * m.length); m[at] = m[at] === "P" ? "G" : "P"; return m.join(""); } });
    if (!alive()) return false; const guess = typeof v === "string" ? v.toUpperCase().replace(/[^A-Z]/g, "").slice(0, n.length) : ""; let j = 0; const said = [...text].map((c) => (isLetter(c) && !shown.has(c) ? guess[j++] || "" : c)).join("");
    if (guess && seats[i].kind !== "local") { S.guess(guess); await nap(1500); if (!alive()) return false; } S.clear();
    if (guess.length === n.length && solved(text, said)) return true;
    S.hear("wrong"); S.shout("Wrong!", !shouted ? "That’s your go over" : isYou(seats[i]) ? "You miss a go" : `${who(i)} misses a go`, 1900); S.quip("wrong"); hush[i] = true; if (shouted) ice[i] = Math.max(ice[i], 1); await nap(2000); return false;
  }
  /** Up they go. Super Cow takes their place if they have her. True if the player is gone. */
  async function beamUp(i) {
    if (cow[i]) { cow[i] = false; S.cow(i, false); await S.abduct(i, true); S.quip("cow", { n: who(i) }); await nap(1100); return false; }
    S.quip("up", { n: who(i) }); tell(i, { step: "up", lost: money(purse[i]) }); await S.abduct(i, false); if (!alive()) return true; if (purse[i]) { purse[i] = 0; show(i); S.hear("cash"); } await nap(900); return true;
  }
  /** One of the powers, used by player i. */
  async function power(i, w) {
    const p = POWERS[w], others = seats.map((_, k) => k).filter((k) => k !== i), n = (k) => (isYou(seats[k]) ? "you" : who(k)), me = isYou(seats[i]); S.shout(p.name + (/!$/.test(p.name) ? "" : "!"), p.does, 2300); await nap(1500); if (!alive()) return;
    const choose = (title, list, of, keep, cpu) => { S.say(title); return ask(i, { kind: "who", title, list, of, keep }, { cpu }); }, richest = (list, f) => [...list].sort((a, b) => f(b) - f(a))[0];
    if (w === "grab") {
      const list = others.filter((k) => total(k) > 0); if (!list.length) { S.shout("Nobody has any!", `Here’s ${money(GRAB)} from the aliens`, 1900); pay(i, GRAB); return nap(1700); }
      let k = await choose("Whose cash do we take?", list, "", "", () => richest(list, total)); if (!list.includes(k)) k = richest(list, total); if (!alive()) return; const m = Math.min(GRAB, total(k)), a = Math.min(m, purse[k]);
      S.hear("beam"); S.ray(k); const [x, y] = S.at(k), [x2, y2] = S.at(i); purse[k] -= a; bank[k] -= m - a; show(k); await S.cashFly(x, y, 400, 334); S.hear("cash"); await S.cashFly(400, 334, x2, y2); pay(i, m); S.shout("Got it!", `${money(m)} off ${n(k)}. Sorry${isYou(seats[k]) ? "" : `, ${who(k)}`}.`, 1900); all(); return nap(1700);
    }
    if (w === "zap") { const d = duds(text, tried); await S.zap(d); d.forEach((c) => { tried.add(c); S.tryLetter(c); }); S.say(d.length ? `No ${d.slice(0, -1).join(", no ")}${d.length > 1 ? " and no " : ""}${d.at(-1)}. You’re welcome.` : "Nothing left to blast."); all(); return nap(1500); }
    if (w === "cow") { cow[i] = true; S.hear("cow"); S.cow(i, true); S.say(`She’ll look after ${me ? "you" : who(i)}.`); all(); return nap(1500); }
    if (w === "freeze") { let k = await choose("Who shall we freeze?", others, "", "", () => richest(others, total)); if (!others.includes(k)) k = richest(others, total); if (!alive()) return; await S.ray(k, "120,215,255"); S.hear("freeze"); ice[k] += 1; S.ice(k, true); S.shout("Brrr!", isYou(seats[k]) ? "You miss a go" : `${who(k)} misses a go`, 1800); all(); return nap(1700); }
    if (w === "swap") {
      // half of it, not a straight swap (Kevin 2026-12-28: "lets just make it half the money")
      const list = others.filter((k) => purse[k] > 1); if (!list.length) { S.shout("Half of nothing!", `Here’s ${money(GRAB)} from the aliens`, 1900); pay(i, GRAB); return nap(1700); }
      const best = richest(list, (k) => purse[k]); let k = await choose("Take half of whose money?", list, "purse", "", () => best); if (!alive()) return; if (!list.includes(k)) k = best; const m = Math.floor(purse[k] / 2);
      S.hear("swap"); await S.ray(k, "255,90,220"); purse[k] -= m; show(k); const [x, y] = S.at(k), [x2, y2] = S.at(i); await S.cashFly(x, y, x2, y2); S.hear("cash"); pay(i, m); S.shout("Halfwit!", `${me ? "You take" : `${who(i)} takes`} ${money(m)} off ${n(k)}`, 1900); all(); return nap(1700);
    }
    if (w === "crop") {
      const list = VOWELS.filter((c) => !tried.has(c)); if (!list.length || !left(text, shown).vowels) { S.shout("No vowels left!", `Have ${money(GRAB)} instead`, 1800); pay(i, GRAB); return nap(1600); }
      S.hear("crop"); S.say("Pick a vowel. It’s on us."); let c = await ask(i, { kind: "letter", vowel: true }, { cpu: () => cpuLetter(text, shown, tried, seats[i].skill, true) }); if (!list.includes(c)) c = one(list); if (alive()) await call(i, c); return;
    }
    if (w === "mind") { let k = i; do k = (k + 1) % N; while (seats[k].gone() && k !== i); if (k === i) return; puppet[k] = i; S.hear("mind"); await S.ray(k, "255,90,220"); S.mind(k, true); S.say(isYou(seats[k]) ? `Your next spin is for ${who(i)}.` : `${who(k)} spins for ${me ? "you" : who(i)} next.`); all(); return nap(1700); }
  }
  /** Fling it round. Resolves with what it stopped on, and where. */
  async function spin(p) { const at = Math.floor(Math.random() * WEDGES); S.say(""); await S.spin(at, p); return [wheel[at], at]; }
  const pickLetter = async (i, vowel, stop) => { const ok = (vowel ? VOWELS : CONS).filter((c) => !tried.has(c)), c = await ask(i, { kind: "letter", vowel }, { stop, cpu: () => cpuLetter(text, shown, tried, seats[i].skill, vowel) }); return c?.buzz !== undefined ? c : ok.includes(c) ? c : null; };

  /** One player's go. Resolves with the player who has finished the message, or -1. */
  async function go(i) {
    turn = i; S.turn(i); S.stakes("");
    if (ice[i]) { ice[i]--; S.ice(i, true); S.quip("frozen", { n: who(i) }); all(); await nap(1900); if (!ice[i]) S.ice(i, false); hush[i] = false; return -1; }
    hush[i] = false; const boss = puppet[i], gets = boss >= 0 ? boss : i;
    /** Somebody has shouted out. -2: they were wrong, so on we go. */
    const shout = async () => { const b = buzz; buzz = -1; const r = await solve(b, true); if (r) return b; if (!alive()) return -1; S.ice(b, true); turn = i; S.turn(i); return -2; };
    for (;;) {
      if (!alive()) return -1; const l = left(text, shown); if (!l.all) return gets;
      const can = { spin: l.cons > 0 && CONS.some((c) => !tried.has(c)), vowel: boss < 0 && l.vowels > 0 && purse[i] >= VOWEL, solve: boss < 0 }; if (boss >= 0 && !can.spin) { puppet[i] = -1; S.mind(i, false); return -1; }
      all(i); S.say(boss >= 0 ? `${isYou(seats[i]) ? "You spin" : `${who(i)} spins`} for ${isYou(seats[boss]) ? "you" : who(boss)}!` : isYou(seats[i]) ? "Your go, human." : `${who(i)}, it’s your go.`);
      const a = await ask(i, { kind: "act", can }, { stop: true, cpu: () => ({ a: boss >= 0 ? "spin" : cpuMove(text, shown, tried, purse[i], seats[i].skill, can), p: Math.random() }) }); if (!alive()) return -1;
      if (a?.buzz !== undefined) { const r = await shout(); if (r !== -2) return r; continue; }
      if (!a || !can[a.a]) { S.quip("slow", { n: who(i) }); await nap(1700); return -1; }
      if (a.a === "solve") return (await solve(i, false)) ? i : -1;
      if (a.a === "vowel") {
        S.say("Which vowel?"); let c = await pickLetter(i, true, true); if (!alive()) return -1; if (c?.buzz !== undefined) { const r = await shout(); if (r !== -2) return r; continue; } if (!c) { S.quip("slow", { n: who(i) }); await nap(1500); return -1; }
        pay(i, -VOWEL); if (!await call(i, c)) return -1; await nap(500); continue;
      }
      tell(i, { step: "spinning" }); let [w, at] = await spin(Math.max(0, Math.min(1, +a.p || 0))); if (!alive()) return -1;
      if (w === "abducted") { const gone = await beamUp(i); if (!alive()) return -1; if (gone || boss >= 0) { puppet[i] = -1; S.mind(i, false); return -1; } continue; }
      if (isPower(w)) {
        if (boss < 0) { await power(i, w); if (!alive()) return -1; wheel[at] = GRAB * (round === ROUNDS ? 2 : 1); S.wedge(at, wheel[at]); continue; }
        w = GRAB; // under mind control a power is only worth its money
      }
      S.stakes(w === "x2" ? "Double this round’s money" : `${money(w)} a letter`); S.shout(w === "x2" ? "Double!" : money(w), "", 1100); await nap(500);
      let c; for (;;) { S.say(isYou(seats[i]) ? "Pick a letter." : `Pick a letter, ${who(i)}.`); c = await pickLetter(i, false, true); if (!alive()) return -1; if (c?.buzz === undefined) break; const r = await shout(); if (r !== -2) return r; }
      if (!c) { S.stakes(""); S.quip("slow", { n: who(i) }); await nap(1700); return -1; }
      const k = await call(i, c); S.stakes(""); if (!alive()) return -1; if (k) { const win = w === "x2" ? Math.max(GRAB, purse[gets]) : w * k; if (boss >= 0) { const [x, y] = S.at(i), [x2, y2] = S.at(gets); await S.cashFly(x, y, x2, y2); } pay(gets, win); S.hear("cash"); } if (boss >= 0) { puppet[i] = -1; S.mind(i, false); await nap(1400); return left(text, shown).all ? -1 : gets; }
      if (!k) return -1; await nap(1000);
    }
  }

  /* ---------- four rounds ---------- */
  seats.forEach((_, i) => tell(i, { step: "watch", who: "" })); await S.ready;
  for (round = 1; round <= ROUNDS; round++) {
    ({ text, head } = deck[round - 1]); wheel = newWheel(round, N); shown = new Set(); tried = new Set(); buzz = -1; turn = -1; quiet = 0; purse.fill(0); hush.fill(false); ice.fill(0); puppet.fill(-1); seats.forEach((_, i) => { S.ice(i, false); S.mind(i, false); });
    S.turn(-1); all(); await S.round(wheel, text, head, round, ROUNDS); if (!alive()) return;
    if (round === ROUNDS) { S.shout("Last round!", "Everything is worth double", 2300); await nap(2100); } else if (round === 1) S.quip("start"); await nap(1300);
    let i = (round - 1) % N, won = -1;
    for (let laps = 0; won < 0; i = (i + 1) % N) {
      if (!alive()) return; if (seats[i].gone() && seats.some((s) => !s.gone())) { await nap(60); continue; }
      won = await go(i); if (!alive()) return; if (won >= 0) break; quiet++; if (laps++ > 400) break;
      if (quiet >= N + 1 && quiet % N === 1) { const h = [...new Set(text)].filter((c) => isLetter(c) && !shown.has(c)); if (h.length > 1) { S.say("You’re all hopeless. Have one on us."); await nap(900); const c = one(h); tried.add(c); shown.add(c); S.tryLetter(c); await S.reveal(c); quiet = 1; await nap(500); } } // nobody is getting anywhere
    }
    if (!alive()) return; S.turn(won); S.stakes(""); turn = -1; const bonus = BONUS * (round === ROUNDS ? 2 : 1);
    if (won >= 0) { S.quip("solve", { n: who(won) }); if (seats[won].p && [...text].filter((c) => shown.has(c)).length <= 5) earn("ufo", seats[won].p); pay(won, bonus); shown = new Set([...text].filter(isLetter)); all(); seats.forEach((_, k) => tell(k, { step: "solved", who: who(won), mine: k === won, text, bonus: money(bonus) })); await Promise.all([S.solved(true), (async () => { await nap(500); S.hear("chips"); })()]); }
    if (!alive()) return; purse.forEach((m, k) => { bank[k] += m; purse[k] = 0; }); await nap(won >= 0 ? 700 : 100);
  }
  at("end"); const best = Math.max(...bank), winners = seats.filter((_, i) => bank[i] === best); people.forEach((p) => { p.score = bank[seats.findIndex((s) => s.id === p.id)] || 0; });
  if (!alive()) return; S.turn(seats.indexOf(winners[0])); S.lights(3); S.hear("solved"); S.shout(isYou(winners[0]) ? "You win!" : winners.length > 1 ? "It’s a draw!" : `${winners[0].name} wins!`, money(best), 3600); if (party) phoneWait("That’s the end of the message. Eyes on the TV."); await nap(3600); if (!alive()) return;
  window.removeEventListener("gamesroom:leave", over); over(); const human = winners.filter((s) => s.kind !== "cpu");
  if (human.length) { if (party) phoneWait("Eyes on the TV. Somebody left the keys in."); await playFilm(joyride(one(human).p), people); if (!life.alive) return; } // "Learner Driver", his pick of three
  finish(ui.body, game, people, { lines: [isYou(winners[0]) ? `You won with ${money(best)}.` : `${winners[0].name} won with ${money(best)}.${party ? "" : ` You had ${money(people[0].score)}.`}`], onAgain: () => play(root, game), end: { winners: human.map((s) => s.p) } });
}
