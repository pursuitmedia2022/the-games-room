// MISCHIEF IN COLOUR (Kevin 2027-01-03), an Art Nouveau race home for an 8 year old and a 30 year old at the same table. Four leadlight windows to choose from; two creatures each.
// You roll two dice and choose which creature takes each one. Land on somebody and it goes back to them, and the window pours out over the screen. Both creatures in the middle first wins.
// The rules: lib/mischiefrules.js. The window: lib/mischiefstage.js over lib/mischiefart.js. Choosing a window: lib/mischiefpick.js. Films: lib/mischieffilm.js. Phones: phone/mischief.js.
// Fewer than four people: characters make it four, because a race for two or three hardly ever has a catch in it. Online (lib/homes.js) everything that decides the game comes from net.
import { shuffle, countdown, lifecycle } from "../lib/util.js";
import { shell, intro, finish } from "../lib/ui.js";
import { earn } from "../lib/trophies.js";
import { gamePlayers, isParty, phoneTell, phoneWait, party as P } from "../lib/party.js";
import { playFilm, warm } from "../lib/film.js";
import { lookFelt } from "../lib/looks.js";
import { musicStart } from "../lib/music.js";
import { roll } from "../lib/cards.js";
import { seatFinder } from "../lib/homes.js";
import { spareCharacters } from "../data/seats.js";
import { KINDS, BOARDS } from "../data/mischief.js";
import { newGame, moves, make, choose, won, homeCount, progress } from "../lib/mischiefrules.js";
import { mischiefStage, windowReady } from "../lib/mischiefstage.js";
import { pickWindow } from "../lib/mischiefpick.js";
import { GALLERY_FILM, loadFinish } from "../lib/mischieffilm.js";
import { loadSounds, dropBits } from "../lib/mischiefart.js";

export const ROLL_MS = 20_000, PICK_MS = 25_000, TABLE = 4;
const RULES = 1, COLORS = ["--p1", "--p2", "--p3", "--p4", "--p5", "--p6", "--p7", "--p8"]; // RULES: change it whenever the way the game is worked out changes (lib/homes.js)
let filmShown = false, lastKind = ""; // the intro film plays once each time the app is opened

export default async function play(root, game) {
  const life = lifecycle(), nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });
  delete document.body.dataset.felt; // the lobby keeps its usual look
  const ui = shell(root, game); let film = !filmShown; if (film) warm(GALLERY_FILM); void loadSounds();
  const seat = seatFinder(game, RULES);
  await intro(ui.body, game, {
    find: seat.find,
    rules: ["Pick one of four glass windows. That’s your board.", "You have two creatures. Race them round the window and into the middle.", "Roll two dice, then choose who takes each one.", "Land on somebody else’s creature and it goes right back to the start.", "The first to get both creatures home wins.", "On your own? Press Play and we find people to race."],
  });
  if (!life.alive) return;
  const net = seat.sit(gamePlayers), people = net.players; film = await net.film(film); if (!life.alive) return;
  lookFelt("mischief"); const party = isParty(people);
  if (film) { filmShown = true; if (party) phoneWait("Eyes on the TV. Something’s moving in the gallery."); await playFilm(GALLERY_FILM, people); if (!life.alive) return; dropBits(); }
  musicStart("mischief-in-colour");
  await net.brief(game); if (!life.alive) return;

  /* ---------- the window ---------- */
  if (party) phoneWait("Pick a window on the TV.");
  let kind = globalThis.location?.search.match(/[?&]window=(\w+)/)?.[1]; if (!KINDS.includes(kind)) kind = null; // ?window=lamp for tests
  if (!kind) {
    const mine = await pickWindow(ui, { ms: net.together() ? 12_000 : 0, game: party ? game.id : "" }); if (!life.alive) return;
    kind = await net.agree("window", mine, (all) => { const votes = KINDS.map((k) => all.filter((v) => v === k).length), most = Math.max(...votes); return most ? KINDS.filter((_, i) => votes[i] === most).join(" ") : ""; }, 20_000); if (!life.alive) return;
    const list = (kind || KINDS.filter((k) => k !== lastKind).join(" ")).split(" "); kind = list.length > 1 ? net.luck("which", () => list[Math.floor(Math.random() * list.length)]) : list[0];
  }
  lastKind = kind;

  const all = people.slice(0, 8);
  if (!net.on) { const cast = shuffle(spareCharacters(all)), cols = COLORS.filter((c) => !all.some((p) => p.color === c)); for (let k = 0; all.length < TABLE; k++) all.push({ id: "cpu" + k, name: cast[k].short, icon: cast[k].id, color: cols[k * 2 % cols.length], cpu: true, skill: [.5, .75, .35][k], score: 0 }); }
  const seats = all.map((p) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : p.cpu ? "cpu" : p.away ? "away" : "local", skill: p.skill ?? .6 }));
  net.onGone?.((p) => { seats[p.seat].kind = "cpu"; });
  await windowReady(kind, all); if (!life.alive) return;
  const G = newGame(kind, seats.length), T = await mischiefStage(ui, seats, G); if (!life.alive) return T.stop(); void loadFinish();
  const B = BOARDS[kind], you = (s) => s.p === net.me || (s.kind === "local" && s.name === "You"); let hand = 0, round = 0, turn = -1; const lucky = (fn) => net.luck(`luck${++hand}`, fn), alive = () => life.alive && T.alive;

  /* ---------- the phones ---------- */
  const faces = seats.map((s) => ({ n: s.name, i: s.p.icon, c: s.p.color }));
  const tell = (i, msg) => seats[i].kind === "phone" && phoneTell(seats[i].id, { t: "mc", kind, me: i, at: G.at, seats: faces, turn, ...msg });
  const waitAll = (but = -1) => seats.forEach((_, i) => i !== but && tell(i, { step: "wait" }));
  /** Asks one player for something: on their phone, or at the TV. Resolves with the number they chose, or null when the time is up. */
  function ask(i, ms, msg, tv) {
    const s = seats[i], id = Math.random().toString(36).slice(2, 8), phone = s.kind === "phone", away = phone && !P.online().some((x) => x.pid === s.id), limit = away ? 1200 : ms; tell(i, { ...msg, id, ms });
    return new Promise((done) => {
      let over = false; const t = phone || net.together() ? life.track(countdown(limit, (l) => T.clock(l / limit), () => end(null))) : null;
      const from = (e) => { const { pid, msg: m } = e.detail || {}; if (m?.t === "mcr" && m.id === id && pid === s.id) end(+m.v || 0); }, bye = () => end(null);
      function end(v) { if (over) return; over = true; t?.stop(); P.room?.removeEventListener("from", from); window.removeEventListener("gamesroom:leave", bye); T.clock(null); T.done(); done(v); }
      window.addEventListener("gamesroom:leave", bye); if (phone) P.room?.addEventListener("from", from); else tv(end);
    });
  }
  /** The same, and every home hears the answer. No answer, or not one of `many`: fall(). */
  async function decide(i, ms, msg, tv, many, fall, slow) {
    const s = seats[i], ok = (v) => Number.isInteger(v) && v >= 0 && v < many; let v;
    if (!net.on) { if (s.kind === "cpu") { await nap(slow); return fall(); } v = await ask(i, ms, msg, tv); return ok(v) ? v : fall(); }
    ({ v } = await net.turn(`t${++hand}`, s.p, { ms: ms + 3000, think: slow, mine: () => ask(i, ms, msg, tv), cpu: fall })); return ok(v) ? v : net.luck(`f${hand}`, fall);
  }

  /* ---------- off we go ---------- */
  seats.forEach((_, i) => tell(i, { step: "wait", start: true })); await nap(2100); if (!alive()) return;
  const first = lucky(() => Math.floor(Math.random() * seats.length)), sent = seats.map(() => 0), hurt = seats.map(() => 0); let w = -1; await net.step("ready"); if (!alive()) return;
  race: while (alive()) {
    round++;
    for (let q = 0; q < seats.length; q++) {
      const i = (first + q) % seats.length, s = seats[i]; turn = i; T.turn(i); T.clearDice(); waitAll(i); T.news(you(s) ? "Your turn" : `${s.name}’s turn`);
      await decide(i, ROLL_MS, { step: "roll" }, (end) => T.rollButton(() => end(0)), 1, () => 0, 750); if (!alive()) return; T.done();
      const dice = lucky(() => [roll(), roll()]); tell(i, { step: "rolled", dice }); await T.roll(i, dice); if (!alive()) return;
      for (const j of [0, 1]) {
        const v = dice[j], list = moves(G, i, v); T.light(j); if (!list.length) { await nap(450); if (!alive()) return; T.used(j); continue; }
        let c = 0;
        if (list.length > 1) {
          const human = s.kind !== "cpu", say = "Who takes this?"; if (human && s.kind !== "local") T.choose(i, list, v, say, null);
          const names = list.map((m) => ({ c: m.c, to: m.to, home: m.home, out: !m.from, hit: m.hit ? seats[m.hit[0]].name : "" }));
          c = await decide(i, PICK_MS, { step: "pick", v, next: j ? 0 : dice[1], list: names }, (end) => T.choose(i, list, v, say, end), list.length, () => list.indexOf(choose(G, i, list, s.skill)), 650); if (!alive()) return;
        } else await nap(s.kind === "cpu" ? 250 : 500);
        if (!alive()) return; const m = list[c], foe = make(G, i, m); T.used(j);
        if (foe) { sent[i]++; hurt[foe[0]]++; } tell(i, foe ? { step: "got", who: foe[0], c: foe[1] } : { step: "wait", mine: true }); if (foe) tell(foe[0], { step: "hit", who: i, c: foe[1] });
        await T.move(i, m); if (!alive()) return; if (won(G) >= 0) { w = i; break race; }
      }
      T.clearDice(); await nap(seats.length > 4 ? 150 : 300); if (!alive()) return;
    }
  }
  if (!alive() || w < 0) return;

  /* ---------- home ---------- */
  const s = seats[w], text = you(s) ? "You win!" : `${s.name} wins!`, human = net.on || s.kind !== "cpu", me = net.me || people[0], mine = seats.findIndex((x) => x.p === me); turn = -1; T.news(text);
  seats.forEach((x, i) => { x.p.score = Math.max(0, progress(G, i)) * 4 + sent[i] * 10 + (i === w ? 500 + Math.max(0, 30 - round) * 20 : 0); });
  seats.forEach((_, i) => tell(i, { step: i === w ? "won" : "over", who: w })); await T.win(w, text); if (!alive()) return;
  await T.finish(w, text); if (!life.alive) return;
  if (human && net.mine(s.p)) { if (!hurt[w]) earn("mc-safe", s.p); if (sent[w] >= 4) earn("mc-rascal", s.p); }
  net.close(); const back = people.length === 1 || net.on ? mine : -1, count = back < 0 ? 0 : homeCount(G, back);
  finish(ui.body, game, people, {
    online: net.me,
    lines: [you(s) || (back === w) ? `Both your ${B.many.toLowerCase()} are home, in ${round} rounds.` : `${s.name} got both ${B.many.toLowerCase()} home first${back >= 0 ? `. You got ${count === 1 ? "one" : count ? "two" : "none"} home` : ""}.`],
    onAgain: () => play(root, game), end: human ? { winners: [s.p] } : { winners: [] },
  });
}
