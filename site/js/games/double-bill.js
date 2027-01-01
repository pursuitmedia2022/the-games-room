// SNAKES ALIVE! (Double Bill until 2026-12-27), the jungle race (Kevin 2026-12-26: "turn this entire game into a snakes and ladders type thing in the jungle... all the players are racing through
// the jungle to get to the aztec temple and the gold treasure first"; "a dice game, not a question game"; map "Lost City" picked 2026-12-27). It replaced the
// rope bridges and their questions. Two dice each turn, a double rolls again, and the first to stop on stone 48 opens the
// temple doors. Roll too many and you walk back again, until round OPEN: after that any roll that gets there will do, so no game goes on for ever.
// Some stones help (green rings) and some send you back or hold you (red rings): SPOTS below. Three relics lie about: the skull sends anybody back, the mask
// stops the next bad thing, the idol swaps you with whoever is just ahead. Every few rounds the ground rumbles and a ladder or a snake moves (GROUPS).
// On your own you press Play and meet people in other homes, four to a table (Kevin 2026-12-29, lib/homes.js): dice, stones and turns come from net.luck
// and the net steps, never from Math.random. The stage: lib/junglestage.js over lib/lostcity.js. Phones: phone/doublebill.js.
import { shuffle, countdown, lifecycle } from "../lib/util.js";
import { shell, intro, finish } from "../lib/ui.js";
import { earn } from "../lib/trophies.js";
import { gamePlayers, isParty, phoneTell, phoneWait, party as P } from "../lib/party.js";
import { playFilm, warm } from "../lib/film.js";
import { LOG_FILM } from "../lib/junglefilm.js";
import { templeFilm } from "../lib/junglewin.js";
import { roll } from "../lib/cards.js";
import { lookFelt } from "../lib/looks.js";
import { musicStart } from "../lib/music.js";
import { jungleStage, boardReady, jungleSfx as sfx, LADDERS, SNAKES, RED, RELICS } from "../lib/junglestage.js";
import { stoneScene, stoneReady, chatScene, chatReady, nextScene } from "../lib/junglescene.js";
import { seatFinder } from "../lib/homes.js";

export const HOME = 48, ROLL_MS = 20_000, AIM_MS = 20_000, SHIFT = 3, CURSE = 7, OPEN = 13;
const RULES = 1; // change this whenever the way the game is worked out changes (lib/homes.js)
/** The stones that always do something. to: where it leaves you. stuck: miss a turn. */
export const SPOTS = {
  4: { how: "trap", to: 1, say: "The flytrap!" }, 10: { how: "sink", stuck: "sunk", say: "Quicksand!" }, 13: { how: "wall", to: 18, up: true, say: "A secret door!" }, 17: { how: "cart", to: 36, up: true, say: "Mine cart!" },
  19: { how: "bridge", to: 7, say: "The bridge snaps!" }, 21: { how: "boulder", to: 14, say: "Boulder!" }, 25: { how: "dash", to: 28, up: true, say: "Run!" }, 27: { how: "dash", to: 31, up: true, say: "Mind the axes!" },
  32: { how: "darts", to: 28, say: "Darts!" }, 39: { how: "swing", to: 44, up: true, say: "Monkey swing!" }, 41: { how: "web", stuck: "webbed", say: "A spider’s web!" }, 43: { how: "snake", to: RED.to, say: "Swallowed!" },
};
/** Which cut scene goes with what a stone does (lib/junglescene.js). Ladders have none. */
const SCENE = { trap: "trap", sink: "sand", wall: "wall", cart: "cart", bridge: "bridge", boulder: "boulder", darts: "darts", swing: "swing", web: "web", snake: "snake" };
export const sceneFor = (n, x) => (x?.how === "dash" ? (n === 25 ? "room" : "axes") : SCENE[x?.how] || "");
/** Each of these is on the board as one or the other, and the jungle swaps them over. */
export const GROUPS = [["la1", "la2"], ["sa1", "sa2"], ["lb1", "lb2"], ["lc1", "lc2"]];
/** What a stone does with this board: null, or { how, to, up, stuck, say, path }. */
export function spotAt(n, on) {
  for (const k of on) { const l = LADDERS[k], s = SNAKES[k]; if (l?.from === n) return { how: "climb", to: l.to, up: true, say: "Up you go!" }; if (s?.from === n) return { how: "snake", to: s.to, say: "Swallowed!", path: s.path }; }
  return SPOTS[n] || null;
}
/** Stones a relic may lie on: nothing else happens there, nobody lands there by ladder, and they are well apart. */
export function relicStones(taken = [], keep = []) {
  const no = new Set([...Object.keys(SPOTS).map(Number), ...GROUPS.flat().flatMap((k) => { const x = LADDERS[k] || SNAKES[k]; return [x.from, x.to]; }), ...taken]), out = [...keep];
  for (const n of shuffle(Array.from({ length: 41 }, (_, i) => i + 3))) if (!no.has(n) && out.every((m) => Math.abs(m - n) > 5)) out.push(n);
  return out.slice(keep.length);
}
/** Where a roll takes you: past the temple you turn round and come back. */
export const after = (at, n, open = false) => (at + n <= HOME ? at + n : open ? HOME : 2 * HOME - at - n);
/** Whoever is next in front of seat i, or -1. */
export function ahead(seats, i) { let best = -1; seats.forEach((s, k) => { if (k !== i && s.at > seats[i].at && (best < 0 || s.at < seats[best].at)) best = k; }); return best; }

let filmShown = false; // the intro film plays once each time the app is opened

export default async function play(root, game) {
  const life = lifecycle(), nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });
  delete document.body.dataset.felt; // the lobby keeps its usual look (Kevin 2026-12-25)
  const loading = boardReady(), ui = shell(root, game);
  let film = !filmShown; if (film) warm(LOG_FILM);
  const seat = seatFinder(game, RULES);
  await intro(ui.body, game, {
    find: seat.find,
    rules: ["Race through the jungle to the temple. The first one there gets the gold.", "Roll two dice and move. A double rolls again.", "You have to land right on the temple. Roll too many and you walk back.", "Green stones help you along: ladders, a mine cart, a secret door.",
      "Red stones don’t: snakes, boulders, quicksand and worse.", "Find the cursed skull to send anybody back, the mask to stay safe, or the golden idol to swap places with whoever’s ahead.", "Watch out: every few rounds, the jungle moves.", "On your own? Press Play and we find people to race."],
  });
  if (!life.alive) return;
  const net = seat.sit(gamePlayers), people = net.players;
  film = await net.film(film); await loading; if (!life.alive) return;
  lookFelt("gorge");
  const party = isParty(people);
  if (film) { filmShown = true; if (party) phoneWait("Eyes on the TV. Take a seat on the log."); await playFilm(LOG_FILM, people); if (!life.alive) return; }
  musicStart("doublebill"); warm(templeFilm({}));
  await net.brief(game); if (!life.alive) return;
  const seats = people.slice(0, 8).map((p) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : p.cpu ? "cpu" : p.away ? "away" : "local", at: 0, mask: false, stuck: "" }));
  net.onGone?.((p) => { seats[p.seat].kind = "cpu"; });
  const on = net.luck("ground", () => GROUPS.map((g) => g[Math.floor(Math.random() * 2)])), T = jungleStage(ui, seats, on), you = (s) => s.p === net.me || (s.kind === "local" && s.name === "You"), lying = {};
  let hand = 0; const lucky = (fn) => net.luck(`luck${++hand}`, fn); // each throw of the dice, the same in every home
  const G = { round: 0, turn: -1, ask: null };

  /* ---------- the phones ---------- */
  const place = (s) => 1 + seats.filter((x) => x.at > s.at).length;
  const tell = (s, msg) => s.kind === "phone" && phoneTell(s.id, { t: "db", n: s.at, home: HOME, place: place(s), of: seats.length, mask: s.mask, ...msg });
  const waitAll = (but = null) => seats.forEach((s, i) => s !== but && tell(s, { step: "wait", mine: i === G.turn, who: G.turn >= 0 ? seats[G.turn].name : "" }));
  /** Asks one player for something: on their phone, or at the TV. Resolves to what `take` makes of it, or null when the time is up. */
  function ask(s, ms, msg, take, tv) {
    const id = Math.random().toString(36).slice(2, 8), phone = s.kind === "phone", away = phone && !P.online().some((x) => x.pid === s.id), wait = away ? 1200 : ms, timed = phone || net.together();
    tell(s, { ...msg, id, ms });
    return new Promise((done) => {
      const t = timed ? life.track(countdown(wait, (l) => { T.clock(l / wait); }, () => end(null))) : null;
      const from = (e) => { const { pid, msg: m } = e.detail || {}; if (!m || m.t !== "dbr" || m.id !== id || pid !== s.id) return; const v = take(m); if (v != null) end(v); }, bye = () => end(null);
      function end(v) { t?.stop(); P.room?.removeEventListener("from", from); window.removeEventListener("gamesroom:leave", bye); T.clock(null); T.rollButton(null); T.aim([], null); done(v); }
      window.addEventListener("gamesroom:leave", bye); if (phone) P.room?.addEventListener("from", from); else tv(end);
    });
  }

  /** The same, and every home hears the answer. Nobody answers, or it isn't one of can: fall. */
  async function decide(i, ms, msg, take, tv, can, fall, slow) {
    const s = seats[i]; if (!net.on) return s.kind === "cpu" ? (await nap(slow), fall) : (await ask(s, ms, msg, take, tv)) ?? fall;
    const { v } = await net.turn(`t${++hand}`, s.p, { ms: ms + 3000, think: slow, mine: () => ask(s, ms, msg, take, tv), cpu: () => fall }); return can.includes(v) ? v : fall;
  }

  /* ---------- the cut scenes of the stones: each plays once a game, after that the board tells it on its own ---------- */
  const seen = new Set(), sceneAt = (s, n) => { const x = spotAt(n, on), q = n >= HOME ? "" : lying[n] || (x && (x.up || !s.mask) ? sceneFor(n, x) : ""); return seen.has(q) ? "" : q; };
  async function close(i, name, title, tone, small) { if (!name || seen.has(name)) return; seen.add(name); await nap(300); if (!life.alive) return; const back = setTimeout(() => { T.L.still = true; }, 1300); await stoneScene(T.stage, name, seats[i].p, shuffle(seats.filter((_, k) => k !== i))[0].p, title, small, tone, sfx, () => { clearTimeout(back); T.L.still = false; }); T.L.still = false; clearTimeout(back); }

  /* ---------- on the way: after two rounds out of three everybody is seen somewhere in the jungle, and two of them talk (lib/junglescene.js) ---------- */
  let next = "";
  async function chat() {
    if (!next) return; const n = next; next = ""; G.turn = -1; T.turn(-1); T.clearDice(); T.label("Meanwhile…"); waitAll();
    const back = setTimeout(() => { T.L.still = true; }, 1300); await chatScene(T.stage, n, seats.map((s) => s.p), sfx, () => { clearTimeout(back); T.L.still = false; }); T.L.still = false; clearTimeout(back); if (life.alive) await nap(300);
  }

  /* ---------- relics ---------- */
  function scatter(kinds) { const spots = lucky(() => relicStones(seats.map((s) => s.at), Object.keys(lying).map(Number))); kinds.forEach((k, i) => { if (spots[i]) lying[spots[i]] = k; }); T.relics(lying); }
  async function relic(i, kind) {
    const s = seats[i]; delete lying[s.at]; await T.pick(i, kind); await close(i, kind, RELICS[kind] + "!", kind === "skull" ? "hexed" : "good", kind === "skull" ? (you(s) ? "You curse somebody" : `${s.name} curses somebody`) : kind === "mask" ? (you(s) ? "The next trap can’t touch you" : `The next trap can’t touch ${s.name}`) : ahead(seats, i) < 0 ? (you(s) ? "You’re already in front" : `${s.name} is already in front`) : (you(s) ? "You swap with " : `${s.name} swaps with `) + seats[ahead(seats, i)].name); if (!life.alive) return;
    if (kind === "mask") { s.mask = true; T.bag(i, true); T.say(i, "The enchanted mask!", "good"); tell(s, { step: "hit", good: true, what: "mask", big: "The enchanted mask!", text: "The next bad thing can’t touch you." }); return nap(1900); }
    if (kind === "idol") {
      const j = ahead(seats, i); T.say(i, "The golden idol!", "good"); await nap(1300);
      if (j < 0) { T.say(i, "Already in front!", "good"); return nap(1500); }
      T.say(j, you(s) ? "You swap places!" : `Swapped with ${s.name}!`, "bad"); const a = s.at, b = seats[j].at; await T.swap(i, j);
      tell(s, { step: "hit", good: true, what: "idol", big: "The golden idol!", text: `You swapped places with ${seats[j].name}.` }); tell(seats[j], { step: "hit", good: false, what: "idol", big: "Swapped!", text: `${s.name} took your place. You’re back on ${a}.` }); void b; return nap(1100);
    }
    const can = seats.map((_, k) => k).filter((k) => k !== i && seats[k].at > 0).sort((a, b) => seats[b].at - seats[a].at); T.say(i, "The cursed skull!", "hexed");
    if (!can.length) { await nap(1500); T.say(i, "Nobody to curse!"); return nap(1400); }
    let at = can[0];
    if (can.length > 1) { T.label(you(s) ? "Curse who?" : `${s.name} curses…`); if (s.kind === "away") T.news(`${s.name} is choosing somebody to send back`); at = await decide(i, AIM_MS, { step: "curse", back: CURSE, list: can.map((k) => ({ id: seats[k].id, name: seats[k].name, n: seats[k].at, icon: seats[k].p.icon, color: seats[k].p.color })) }, (m) => { const k = seats.findIndex((x) => x.id === m.at); return can.includes(k) ? k : null; }, (end) => { T.news("Pick somebody to send back"); T.aim(can, end); }, can, can[0], 1500); T.news(""); } else await nap(1300);
    if (!life.alive) return; const x = seats[at];
    if (x.mask) return guard(at, `${x.name}’s mask blocks it!`);
    const to = Math.max(1, x.at - CURSE); T.say(at, "Cursed!", "hexed"); x.stuck = ""; T.stuck(at, ""); tell(x, { step: "hit", good: false, what: "skull", big: "Cursed!", n: to, text: `${s.name} sent you back to ${to}.` }); await T.hex(at, to); return nap(700);
  }
  async function guard(i, text) { const s = seats[i]; s.mask = false; T.say(i, text, "good"); await T.shield(i); T.bag(i, false); tell(s, { step: "hit", good: true, what: "mask", big: "Safe!", text: "The enchanted mask saved you. It’s used up now." }); return nap(1000); }

  /* ---------- the stone somebody lands on ---------- */
  async function land(i) {
    const s = seats[i]; if (s.at >= HOME) return;
    if (lying[s.at]) return relic(i, lying[s.at]);
    const x = spotAt(s.at, on); if (!x) return;
    if (!x.up && s.mask) return guard(i, "Saved by the mask!");
    await close(i, sceneFor(s.at, x), x.say, x.up ? "good" : "bad", x.stuck ? (you(s) ? "You miss a turn" : `${s.name} misses a turn`) : `${you(s) ? "You go" : s.name + " goes"} ${x.up ? "on" : "back"} to ${x.to}`); if (!life.alive) return;
    T.say(i, x.say, x.up ? "good" : "bad"); const from = s.at;
    if (x.stuck) { s.stuck = x.stuck; tell(s, { step: "hit", good: false, what: x.how, big: x.say, text: "You’re stuck. You miss your next turn." }); await (x.how === "sink" ? T.sink(i) : T.web(i)); return nap(900); }
    if (x.how === "climb") await T.climb(i, x.to); else if (x.how === "snake") { s.bitten = true; await T.snake(i, x.path || RED.path, x.to); } else if (x.how === "swing") { sfx("swing"); await T.fling(i, x.to, { ms: 1100, high: 130, spin: 360 }); } else await T[x.how](i, x.to);
    if (!life.alive) return; tell(s, { step: "hit", good: !!x.up, what: x.how, big: x.say, text: x.up ? `Up from ${from} to ${x.to}.` : `Back from ${from} to ${x.to}.` }); return nap(700);
  }

  /* ---------- off we go ---------- */
  T.label("To the temple!"); seats.forEach((s) => tell(s, { step: "wait", start: true }));
  scatter(["skull", "mask", "idol"]); await nap(700);
  const order = lucky(() => shuffle(seats.map((_, i) => i))); let won = -1; await net.step("ready"); if (!life.alive) return;

  race: while (life.alive) {
    G.round++; if (G.round > 1 && G.round % SHIFT) { next = nextScene(); setTimeout(() => { if (life.alive) void chatReady(next); }, 1500); }
    for (const i of order) {
      const s = seats[i]; G.turn = i; T.turn(i); T.clearDice();
      if (s.stuck) { T.label(you(s) ? "You’re stuck" : `${s.name} is stuck`); waitAll(); T.say(i, s.stuck === "sunk" ? "Glub." : "Still stuck!"); await nap(1700); if (!life.alive) return; s.stuck = ""; T.stuck(i, ""); continue; }
      for (let go = 0; go < 3; go++) { // a double rolls again, twice at the most
        T.label(go ? "Roll again!" : you(s) ? "Your roll" : `${s.name} to roll`); waitAll(s);
        await decide(i, ROLL_MS, { step: "roll", again: go > 0 }, () => 1, (end) => T.rollButton(() => end(1)), [1], 1, go ? 700 : 900);
        if (!life.alive) return;
        const [a, b] = lucky(() => [roll(), roll()]), past = s.at + a + b > HOME && G.round < OPEN, to = after(s.at, a + b, !past); T.label(you(s) ? "You roll" : `${s.name} rolls`); tell(s, { step: "wait", mine: true, rolling: true }); await T.roll(a, b); if (!life.alive) return;
        void stoneReady(sceneAt(s, to)); tell(s, { step: "rolled", a, b, to }); if (a === b) T.say(i, "Double!", "good"); await nap(a === b ? 700 : 350); if (past) { if (s.at < HOME) await T.walk(i, HOME); if (!life.alive) return; T.say(i, "Too far!", "bad"); await nap(600); } await T.walk(i, to); if (!life.alive) return;
        if (s.at >= HOME) { won = i; break race; }
        await nap(250); await land(i); if (!life.alive) return;
        if (a !== b || s.stuck || go === 2) break;
      }
      await nap(seats.length > 4 ? 450 : 700); if (!life.alive) return;
    }
    await chat(); if (!life.alive) return;
    if (G.round === OPEN - 1) { G.turn = -1; T.turn(-1); T.news("The temple’s open! Any big enough roll wins"); await nap(3200); T.news(""); if (!life.alive) return; }
    if (G.round % SHIFT === 0) { // the jungle moves
      G.turn = -1; T.turn(-1); T.clearDice(); T.label("Uh oh…"); T.news("The jungle is moving!"); seats.forEach((s) => tell(s, { step: "wait", rumble: true }));
      const k = (Math.floor(G.round / SHIFT) - 1 + lucky(() => Math.floor(Math.random() * 2))) % GROUPS.length, out = on[k], into = GROUPS[k].find((x) => x !== out); await T.shift(out, into); on[k] = into; if (!life.alive) return;
      const missing = ["skull", "mask", "idol"].filter((r) => !Object.values(lying).includes(r) && !(r === "mask" && seats.some((s) => s.mask))); if (missing.length) scatter(missing);
      await nap(1300); T.news("");
    }
  }
  if (!life.alive || won < 0) return;

  /* ---------- the temple ---------- */
  const w = seats[won], human = net.on || w.kind !== "cpu", me = seats.find((s) => s.p === net.me) || seats[0]; G.turn = -1; T.turn(-1); T.label(you(w) ? "You made it!" : `${w.name} made it!`); sfx(human ? "win" : "lose");
  people.forEach((p) => { const s = seats.find((x) => x.id === p.id); p.score = s ? s.at * 10 + (s === w ? 500 + Math.max(0, 25 - G.round) * 20 : 0) : 0; });
  seats.forEach((s) => tell(s, { step: s === w ? "won" : "over", who: w.name }));
  await nap(900); await T.home(won); if (!life.alive) return;
  if (human) { if (party) phoneWait("Eyes on the TV. Somebody has found the temple."); T.L.rest(); await playFilm(templeFilm(w.p), people); if (!life.alive) return; }
  T.stop();
  if (human && !w.bitten && net.mine(w.p)) earn("snake", w.p);
  net.close();
  finish(ui.body, game, people, {
    online: net.me,
    lines: [you(w) ? `You reached the temple in ${G.round} rounds.` : `${w.name} reached the temple first${party ? `, in ${G.round} rounds` : `. You got to stone ${me.at}`}.`],
    onAgain: () => play(root, game), end: human ? { winners: [w.p] } : { winners: [] },
  });
}
