// MINE'S BIGGER (Kevin 2026-12-26: "an egyptian themed game, where we are all trying to help build a pyramid for the pharoah using dice"; he picked this one of four
// ideas, and the "A Thousand Torches" look). Everybody builds their own pyramid out of the same dice. One more die than players is rolled, and you take turns
// taking one: 3 to 6 lays that many stones, a 2 sends the cat to steal two of somebody's, a 1 sends the crocodile to eat four. Whoever laid the fewest stones
// picks first in the next round. Reach the golden top (30 stones; 14 in the quick game) and that round is the last: the biggest pyramid wins, and a tie is one
// die each. The sun comes up after 14 rounds. On your own, or with one phone, computer rivals make it four.
// The stage: lib/pyramidstage.js, css/pyramid.css. Phones: phone/pyramid.js. What the Pharaoh says: data/pharaohlines.js.
import { h, shuffle, countdown, lifecycle } from "../../lib/util.js";
import { shell, intro, finish } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneTell, phoneWait, COLORS, party as P } from "../../lib/party.js";
import { roll } from "../../lib/cards.js";
import { optionRow } from "../../lib/tablegame.js";
import { lookFelt } from "../../lib/looks.js";
import { themeSong, musicStart } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { CITY_FILM, chosenFilm } from "../../lib/pyramidfilm.js";
import { PHARAOH, speak } from "../../data/pharaohlines.js";
import { pyramidStage, pyramidsReady, valleyReady, pyramidSfx as sfx, FULL } from "../../lib/pyramidstage.js";

export const CROC = 4, CAT = 2, ROUNDS = 14, PICK_MS = 25_000, NAG_MS = 13_000;
const HOUSE = { chocs: "Rita", vader: "Phil", specs: "Wizzo", slipper: "Bea", hammer: "Bubbles", gauntlet: "Nana" }; // the computer's builders
const nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });

/** What die n would do for seat i: how many stones it lays, takes and knocks off `at`. */
export function effect(stones, n, i, at) {
  if (n > 2) return { lay: n, lose: 0 };
  const lose = at == null ? 0 : Math.min(n === 2 ? CAT : CROC, stones[at]);
  return { lay: n === 2 ? lose : 0, lose };
}
/** Who can be bitten or robbed: anybody else with a stone to their name. */
export const targets = (stones, i) => stones.map((_, k) => k).filter((k) => k !== i && stones[k] > 0);
/** The computer's choice: { d: index into dice, at }. The nearer the leader is to the top, the more it wants to bite. */
export function cpuPick(dice, stones, i, full) {
  const at = targets(stones, i).sort((a, b) => stones[b] - stones[a])[0], near = at != null && stones[at] >= full - 5, ahead = at != null && stones[at] > stones[i];
  const worth = (n) => { if (n > 2) return n; const e = effect(stones, n, i, at); return n === 2 ? e.lose * 1.5 : e.lose * (near ? 1.5 : ahead ? .9 : .5); };
  let best = 0; dice.forEach((n, d) => { if (worth(n) + Math.random() * .8 > worth(dice[best]) + Math.random() * .8) best = d; });
  return { d: best, at: dice[best] > 2 ? null : at ?? null };
}
/** The next round's order: fewest stones laid this round first, then the smaller pyramid, then by chance. */
export const nextOrder = (seats) => shuffle(seats.map((_, i) => i)).sort((a, b) => seats[a].laid - seats[b].laid || seats[a].stones - seats[b].stones);

let filmShown = false; // the intro film plays before the first game only

export default async function play(root, game) {
  const life = lifecycle();
  delete document.body.dataset.felt; // the lobby keeps its usual look (Kevin 2026-12-25)
  const loading = valleyReady(), ui = shell(root, game), film = !filmShown;
  if (film) warm(CITY_FILM); else themeSong("mightychoir", "wrathofthegods"); // sung on the start screen, unless the film is about to sing it
  const len = optionRow("How big?", [{ id: "full", label: "Full pyramid" }, { id: "quick", label: "Quick one" }], "mb-size", "full");
  await intro(ui.body, game, {
    rules: ["Everyone shares the same dice. Take turns to pick one.", "3, 4, 5 or 6: lay that many stones on your pyramid.", "2: the cat steals two stones from anyone you like.", "1: the crocodile eats four stones off anyone you like.",
      "Whoever lays the fewest stones picks first in the next round.", "When somebody finishes theirs, it’s the last round. The biggest pyramid wins."],
    extra: len,
  });
  if (!life.alive) return;
  const size = len.value(), full = FULL[size];
  await Promise.all([loading, pyramidsReady(size)]);
  if (!life.alive) return;
  lookFelt("pyramid");
  const people = gamePlayers(), party = isParty(people), seats = people.slice(0, 8).map((p) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : "local", stones: 0, laid: 0 }));
  if (film) {
    filmShown = true; if (party) phoneWait("Eyes on the TV. The Pharaoh has something to ask you.");
    await playFilm(CITY_FILM, people); if (!life.alive) return;
  }
  musicStart("wrathofthegods"); chosenFilm({}).load();
  if (seats.length < 2) {
    const used = new Set(seats.map((s) => s.p.icon)), cols = COLORS.filter((c) => c !== seats[0].p.color), cast = shuffle(Object.keys(HOUSE).filter((id) => !used.has(id))).slice(0, 3);
    cast.forEach((id, k) => { const p = { id: "cpu" + k, name: HOUSE[id], icon: id, color: cols[(k * 2 + 1) % cols.length], cpu: true, score: 0 }; seats.push({ p, id: p.id, name: p.name, kind: "cpu", stones: 0, laid: 0 }); });
  }
  const T = pyramidStage(ui, seats, { size }), stones = () => seats.map((s) => s.stones), you = (s) => s.kind === "local" && s.name === "You";
  const decks = {}, says = (k, s, cross) => { if (!decks[k]?.length) decks[k] = shuffle([...PHARAOH[k]]); T.says(speak(decks[k].pop(), s ? s.name : ""), cross); };
  const G = { round: 0, last: false, phase: "", turn: -1, id: "", dice: [], taken: [] };

  /* ---------- the phones ---------- */
  const board = () => seats.map((s) => ({ id: s.id, name: s.name, n: s.stones, icon: s.p.icon, color: s.p.color }));
  const tell = (s, msg) => s.kind === "phone" && phoneTell(s.id, { t: "mb", size, full, n: s.stones, ...msg });
  const tellAll = () => seats.forEach((s, i) => { const mine = i === G.turn && G.phase === "pick"; tell(s, mine ? { step: "pick", id: G.id, ms: Math.max(1000, Math.round(G.left || PICK_MS)), dice: G.dice.map((n, d) => ({ n, gone: !!G.taken[d] })), board: board().filter((_, k) => k !== i) } : { step: "wait", who: G.turn >= 0 ? seats[G.turn].name : "", mine: i === G.turn, big: Math.max(...stones()), last: G.last }); });

  /* ---------- one pick: { d, at } ---------- */
  const best = () => { let d = -1; G.dice.forEach((n, k) => { if (!G.taken[k] && (d < 0 || n > G.dice[d])) d = k; }); const at = targets(stones(), G.turn).sort((a, b) => seats[b].stones - seats[a].stones)[0]; return { d, at: G.dice[d] > 2 ? null : at ?? null }; };
  async function choice(s, i) {
    if (s.kind === "cpu") {
      await nap(1100 + Math.random() * 700);
      const open = G.dice.map((_, d) => d).filter((d) => !G.taken[d]), c = cpuPick(open.map((d) => G.dice[d]), stones(), i, full);
      return { d: open[c.d], at: c.at };
    }
    G.id = Math.random().toString(36).slice(2, 8); G.left = PICK_MS; G.phase = "pick"; tellAll();
    const phone = s.kind === "phone", away = phone && !P.online().some((x) => x.pid === s.id), ms = away ? 1500 : PICK_MS;
    const got = await new Promise((done) => {
      let nagged = false;
      const t = phone ? life.track(countdown(ms, (l) => { G.left = l; T.clock(l / ms); if (!nagged && !away && l < ms - NAG_MS) { nagged = true; says("slow", s, true); } }, () => end(null))) : null;
      const from = (e) => {
        const { pid, msg } = e.detail || {}; if (!msg || msg.t !== "mbp" || msg.id !== G.id || pid !== s.id) return;
        const d = msg.die | 0, n = G.dice[d]; if (!n || G.taken[d]) return;
        const at = seats.findIndex((x) => x.id === msg.at), can = targets(stones(), i); if (n < 3 && can.length && !can.includes(at)) return;
        end({ d, at: n < 3 && can.length ? at : null });
      };
      const bye = () => end(null);
      function end(v) { t?.stop(); P.room?.removeEventListener("from", from); window.removeEventListener("gamesroom:leave", bye); T.pickable(null); T.aim([], null); T.clock(null); done(v); }
      window.addEventListener("gamesroom:leave", bye);
      if (phone) { P.room?.addEventListener("from", from); return; }
      const ask = () => { T.left("Your pick", "Big ones build. Small ones bite."); T.pickable((d) => {
        const n = G.dice[d], can = targets(stones(), i); if (n > 2 || !can.length) return end({ d, at: null });
        if (can.length === 1) return end({ d, at: can[0] });
        T.pickable(null); T.left(n === 1 ? "Who gets eaten?" : "Who gets robbed?", n === 1 ? "The crocodile eats four stones." : "The cat brings you two stones."); T.aim(can, (at) => end({ d, at }));
      }); };
      ask();
    });
    G.phase = "";
    return got || best();
  }

  /* ---------- the building ---------- */
  const status = () => T.right(G.last ? "Last round" : `Round ${G.round}`, G.last ? "The biggest one wins" : G.round > ROUNDS - 3 ? (G.round === ROUNDS ? "The sun is nearly up" : `${ROUNDS - G.round} more till sunrise`) : `${full} stones to finish`);
  T.left(party ? "Pyramids!" : "Your pyramid", "Biggest one wins"); T.right("Round 1", `${full} stones to finish`);
  says("start"); seats.forEach((s) => tell(s, { step: "wait", who: "", start: true }));
  await nap(3600);
  let order = shuffle(seats.map((_, i) => i)), leader = -1, patio = 0;

  while (life.alive && !G.last && G.round < ROUNDS) {
    G.round++; G.turn = -1; if (G.round === ROUNDS) G.last = true;
    seats.forEach((s) => { s.laid = 0; }); status(); T.turn(-1); T.dawn(Math.max(0, G.round - ROUNDS + 4) / 5);
    T.left("Here come the dice", `${seats.length + 1} dice, one each`);
    if (G.round > 1) says(G.round > ROUNDS - 3 ? "dawn" : "round");
    G.dice = Array.from({ length: seats.length + 1 }, roll).sort((a, b) => b - a); G.taken = G.dice.map(() => null);
    await T.roll(G.dice); if (!life.alive) return;

    for (const i of order) {
      const s = seats[i], before = s.stones; G.turn = i; T.turn(i); sfx("turn");
      if (s.kind !== "local") T.left(`${s.name}, take your pick`, "Big ones build. Small ones bite.");
      const { d, at } = await choice(s, i); if (!life.alive) return;
      const n = G.dice[d], e = effect(stones(), n, i, at), from = T.die(d), hit = at == null ? null : seats[at];
      G.taken[d] = s; T.take(d, i);
      seats.forEach((x, k) => tell(x, { step: "wait", who: s.name, mine: k === i }));
      if (n > 2) {
        s.stones += n; s.laid += n;
        T.left(you(s) ? `You lay ${n} stones` : `${s.name} lays ${n} stones`, s.stones >= full ? "All the way to the top!" : `${full - s.stones} to go`);
        await T.build(i, n, from);
      } else if (!e.lose) { T.left(n === 1 ? "Nothing to eat" : "Nothing to steal", "Nobody has a stone yet"); says("hungry", s); await nap(1300); }
      else if (n === 1) {
        T.left(you(hit) ? "It’s coming for you" : `Watch out, ${hit.name}`, `The crocodile eats ${e.lose === 1 ? "a stone" : e.lose + " stones"}`); says("croc", hit); hit.stones -= e.lose;
        await T.croc(at, e.lose); tell(hit, { step: "hit", what: "croc", by: s.name, lose: e.lose });
      } else {
        T.left(you(s) ? `You rob ${hit.name}` : `${s.name} robs ${you(hit) ? "you" : hit.name}`, `The cat takes ${e.lose === 1 ? "a stone" : e.lose + " stones"}`); says("cat", hit); hit.stones -= e.lose; s.stones += e.lose; s.laid += e.lose;
        await T.cat(at, i, e.lose); tell(hit, { step: "hit", what: "cat", by: s.name, lose: e.lose });
      }
      if (!life.alive) return;
      // what he makes of it
      const top = Math.max(...stones()), tops = seats.filter((x) => x.stones === top), low = Math.min(...stones()), layers = size === "full" ? [16, 25, 29] : [9, 13];
      if (s.stones >= full && before < full) { if (!G.last) { G.last = true; status(); } sfx("cap"); says("cap", s); await nap(1500); }
      else if (n > 2 && layers.some((l) => before < l && s.stones >= l)) { sfx("layer"); says("layer", s); }
      else if (n > 2) {
        if (tops.length === 1 && tops[0] === s && leader !== i && top > full / 4) says("lead", s);
        else if (n === 6) says("six", s);
        else if (n === 3) says("three", s);
        else if (s.stones === low && top - low >= full / 3 && G.round - patio > 2) { patio = G.round; says("last", s); }
        else if (Math.random() < .5) says("build", s);
      }
      leader = tops.length === 1 ? seats.indexOf(tops[0]) : -1;
      seats.forEach((x) => x !== hit && tell(x, { step: "wait", who: "", mine: false }));
      await nap(s.kind === "cpu" || seats.length < 5 ? 1300 : 900); if (!life.alive) return;
    }
    if (G.last && G.round < ROUNDS && Math.max(...stones()) < full) { G.last = false; } // bitten back below the top: the building goes on
    order = nextOrder(seats);
    if (!G.last) { T.turn(-1); const f = seats[order[0]]; T.left(you(f) ? "You pick first" : `${f.name} picks first`, "Fewest stones this round"); await nap(1700); }
  }
  if (!life.alive) return;

  /* ---------- the biggest ---------- */
  G.turn = -1; T.turn(-1); T.clear();
  const top = Math.max(...stones()); let won = seats.map((_, i) => i).filter((i) => seats[i].stones === top);
  const tied = won.length > 1;
  if (tied) { says("tie"); T.left(`${won.length} the same size`, "One die each. Highest wins."); T.right("Roll-off", `${top} stones each`); await nap(2600); }
  while (won.length > 1 && life.alive) { const v = won.map(roll), hi = Math.max(...v); await T.rollOff(won, v); won = won.filter((_, k) => v[k] === hi); await nap(1500); }
  if (!life.alive) return;
  const w = seats[won[0]], human = w.kind !== "cpu", me = seats[0];
  people.forEach((p) => { const s = seats.find((x) => x.id === p.id); p.score = s ? s.stones * 100 + (s === w ? 500 + (ROUNDS - G.round) * 50 : 0) : 0; });
  T.win(won[0]); sfx(human ? "win" : "lose");
  if (human) says("win", w); else says("rival", me);
  T.left(you(w) ? "Yours is biggest!" : `${w.name} wins!`, `${top} stones${tied ? ", and the roll-off" : ""}`); T.right("Finished", `${G.round} rounds`);
  seats.forEach((s) => tell(s, { step: s === w ? "won" : "over", who: w.name, big: top }));
  await nap(human ? 4200 : 6200); if (!life.alive) return;
  T.stop();
  if (human) { // the Pharaoh has chosen, and up goes the Sphinx
    if (party) phoneWait("Eyes on the TV. The Pharaoh has chosen."); await playFilm(chosenFilm(w.p), people); if (!life.alive) return;
  }
  finish(ui.body, game, people, {
    lines: [you(w) ? `Yours was biggest: ${top} stones.` : `${w.name}’s was biggest: ${top} stones.${party ? "" : ` Yours had ${me.stones}.`}`],
    onAgain: () => play(root, game), end: human ? { winners: [w.p] } : { winners: [] },
  });
}
