// MINE'S BIGGER (Kevin 2026-12-26: "an egyptian themed game... build a pyramid for the pharoah using dice"; the same day "lets redo the mines bigger", and he picked "Drop It").
// A contest to see who is the best builder. Every turn one roll of the dice says what everybody's next stone is like, it swings over your tower and you let go. Dead centre lays
// bonus stones, a miss only loses that stone, every tenth floor is gold and holds up all below it. When your tower tips over you are finished, and your tallest counts. It never
// stops by itself: "I want it to just go on and on. Until it tips over." On your own, or with one phone, seven computer builders join in.
// The stage: lib/dropstage.js. The sums: lib/droprules.js. Phones: phone/pyramid.js. What the Pharaoh says: data/pharaohlines.js.
import { shuffle, lifecycle, getPref, setPref } from "../../lib/util.js";
import { shell, intro, finish } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneTell, phoneWait, COLORS, party as P } from "../../lib/party.js";
import { getBoard } from "../../lib/scores.js";
import { lookFelt } from "../../lib/looks.js";
import { themeSong, musicStart } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { DROP_FILM, moonFilm } from "../../lib/dropfilm.js";
import { PHARAOH, speak } from "../../data/pharaohlines.js";
import { DICE } from "../../lib/droprules.js";
import { dropStage, palaceReady } from "../../lib/dropstage.js";
import { brief } from "../../lib/brief.js";

// the computer's builders, and how many units each usually misses by (dead centre is 9)
const HOUSE = { chocs: ["Rita", 17], vader: ["Phil", 16], specs: ["Wizzo", 22], slipper: ["Bea", 13], hammer: ["Bubbles", 27], gauntlet: ["Nana", 14], fin: ["Chum", 15], hover: ["Olaf", 20], shield: ["Dave", 24] };
const nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });

/** Scores are stones since the game became Drop It; the old ones were in the thousands and would sit on top for ever. The worker keeps a new online board (worker/index.js). */
function freshBoard(id) { if (getPref("mb-stones", "") === "1") return; try { localStorage.removeItem("gamesroom:best:" + id); localStorage.removeItem("gamesroom:board:" + id); } catch { /* no storage, nothing to clear */ } setPref("mb-stones", "1"); }

let filmShown = false; // the intro film plays before the first game only

export default async function play(root, game) {
  const life = lifecycle(); freshBoard(game.id);
  delete document.body.dataset.felt; // the lobby keeps its usual look (Kevin 2026-12-25)
  const loading = palaceReady(), ui = shell(root, game), film = !filmShown, board = getBoard(game.id).catch(() => null);
  if (film) warm(DROP_FILM); else themeSong("mightychoir", "wrathofthegods"); // sung on the start screen, unless the film is about to sing it
  await intro(ui.body, game, { rules: ["A stone swings over your tower. Tap to drop it.", "Land it dead centre for bonus stones.", "The dice changes every stone: fast, skinny, or blown about by the wind.", "Every tenth floor is gold. It holds up everything below it.", "Miss and you only lose that stone. Tip over and you’re finished.", "The tallest tower wins."] });
  if (!life.alive) return;
  await loading; if (!life.alive) return;
  lookFelt("pyramid");
  const people = gamePlayers(), party = isParty(people), away = (id) => !P.online().some((x) => x.pid === id);
  const seats = people.slice(0, 8).map((p) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : "local", away: p.remote ? () => away(p.id) : null }));
  if (film) {
    filmShown = true; if (party) phoneWait("Eyes on the TV. The Pharaoh is bored.");
    await playFilm(DROP_FILM, people); if (!life.alive) return;
  }
  musicStart("wrathofthegods"); warm(moonFilm({}));
  await brief(game); if (!life.alive) return;
  if (seats.length < 2) {
    const cols = COLORS.filter((c) => c !== seats[0].p.color), cast = shuffle(Object.keys(HOUSE).filter((id) => id !== seats[0].p.icon)).slice(0, 7);
    cast.forEach((icon, k) => { const [name, skill] = HOUSE[icon]; seats.push({ p: { id: "cpu" + k, name, icon, color: cols[k], cpu: true, score: 0 }, id: "cpu" + k, name, kind: "cpu", skill }); });
    seats.splice(3, 0, seats.shift()); // you build in the middle
  }

  const decks = {}, says = (k, name) => { if (!PHARAOH[k]) return ""; if (!decks[k]?.length) decks[k] = shuffle([...PHARAOH[k]]); return speak(decks[k].pop(), name); };
  const record = (await board)?.scores?.[0]?.score || 0; if (!life.alive) return;
  const tell = (s, msg) => s.kind === "phone" && phoneTell(s.id, { t: "mb", ...msg }), out = new Set(); let id = "", swung = 0;
  const S = dropStage(ui, seats, { says, record, party, hint: party ? "Everybody drops from their phone" : "Tap to drop", on: {
    roll: (round, die) => { id = `${round}-${Math.random().toString(36).slice(2, 6)}`; seats.forEach((s, i) => !out.has(i) && tell(s, { step: "roll", die: DICE[die].name, w: DICE[die].w, n: S.towers[i].n })); },
    swing: () => { swung = performance.now(); seats.forEach((s, i) => !out.has(i) && tell(s, { step: "drop", id, n: S.towers[i].n })); },
    landed: (i, r) => tell(seats[i], { step: "landed", ...r }),
    out: (i, best) => { out.add(i); tell(seats[i], { step: "out", best }); },
  } });
  // A tap says how long after "drop" arrived the finger came down. What is left of the wait was spent on the way there and back, so half of it is how old the tap is.
  const from = (e) => { const { pid, msg } = e.detail || {}; if (msg?.t !== "mbd" || msg.id !== id) return; const i = seats.findIndex((s) => s.id === pid), trip = performance.now() - swung - (+msg.at || 0); if (i >= 0) S.drop(i, Math.max(0, Math.min(250, trip / 2))); };
  P.room?.addEventListener("from", from);
  seats.forEach((s) => tell(s, { step: "wait", text: "Your tower goes here. Watch the TV." }));
  await S.ready; await nap(900); if (!life.alive) return S.stop();
  const rank = await S.run(); P.room?.removeEventListener("from", from); if (!rank || !life.alive) return S.stop();

  const w = seats[rank[0].i], best = rank[0].best, human = w.kind !== "cpu", you = (s) => s.name === "You";
  people.forEach((p) => { p.score = rank.find((r) => seats[r.i].id === p.id)?.best || 0; });
  seats.forEach((s) => tell(s, { step: s === w ? "won" : "over", who: w.name, big: best, n: rank.find((r) => seats[r.i] === s).best }));
  await nap(8600); S.stop(); if (!life.alive) return;
  if (human) { // up past the moon they go
    if (party) phoneWait("Eyes on the TV. The Pharaoh needs a telescope."); await playFilm(moonFilm(w.p), people); if (!life.alive) return;
  }
  finish(ui.body, game, people, {
    lines: [you(w) ? `You built the tallest: ${best} stones.` : `${w.name} built the tallest: ${best} stones.${party ? "" : ` Yours reached ${people[0].score}.`}`],
    onAgain: () => play(root, game), end: { winners: human ? [w.p] : [] },
  });
}
