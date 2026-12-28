// MINE'S BIGGER (Kevin 2026-12-26: "an egyptian themed game... build a pyramid for the pharoah using dice"; the same day "lets redo the mines bigger", and he picked "Drop It";
// 2026-12-28 real weight, stones of every height, metres, six builders and two dice rolled by the Pharaoh: "This looks good").
// A contest to see who is the best builder. Every turn the Pharaoh rolls two dice: red is everybody's next stone, blue is how fast it swings over your tower. You let go, and its weight
// does the rest. Dead centre lays extra slabs, a stone that misses is only lost, but if anything already built falls down you are finished, and your tallest counts, in metres.
// It never stops by itself: "I want it to just go on and on. Until it tips over." On your own, or with one phone, five computer builders join in.
// The stage: lib/dropstage.js. The physics: lib/weight.js. The stones and speeds: lib/droprules.js. Phones: phone/pyramid.js. What the Pharaoh says: data/pharaohlines.js.
import { shuffle, lifecycle, getPref, setPref } from "../../lib/util.js";
import { shell, intro, finish } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneTell, phoneWait, COLORS, party as P } from "../../lib/party.js";
import { getBoard } from "../../lib/scores.js";
import { lookFelt } from "../../lib/looks.js";
import { themeSong, musicStart } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { DROP_FILM, moonFilm } from "../../lib/dropfilm.js";
import { PHARAOH, speak } from "../../data/pharaohlines.js";
import { metres } from "../../lib/droprules.js";
import { dropStage, palaceReady } from "../../lib/dropstage.js";
import { brief } from "../../lib/brief.js";

// the computer's builders, and how many units each usually misses by (dead centre is 9). The best get to about 60 m, the clumsy ones to 15
const HOUSE = { chocs: ["Rita", 13], vader: ["Phil", 10], specs: ["Wizzo", 16], slipper: ["Bea", 7], hammer: ["Bubbles", 19], gauntlet: ["Nana", 9], fin: ["Chum", 12], hover: ["Olaf", 14], shield: ["Dave", 18] };
const nap = (ms) => new Promise((r) => { const t = setTimeout(r, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); r(); }, { once: true }); });

/** Scores are metres since the stones got real weight; the old ones counted stones. The worker keeps a new online board (worker/index.js). */
function freshBoard(id) { if (getPref("mb-metres", "") === "1") return; try { localStorage.removeItem("gamesroom:best:" + id); localStorage.removeItem("gamesroom:board:" + id); } catch { /* no storage, nothing to clear */ } setPref("mb-metres", "1"); }

let filmShown = false; // the intro film plays before the first game only

export default async function play(root, game) {
  const life = lifecycle(); freshBoard(game.id);
  delete document.body.dataset.felt; // the lobby keeps its usual look (Kevin 2026-12-25)
  const loading = palaceReady(), ui = shell(root, game), film = !filmShown, board = getBoard(game.id).catch(() => null);
  if (film) warm(DROP_FILM); else themeSong("mightychoir", "wrathofthegods"); // sung on the start screen, unless the film is about to sing it
  await intro(ui.body, game, { rules: ["The Pharaoh rolls two dice. Red is your next stone, blue is how fast it swings.", "Tap to drop the stone on your tower.", "Every stone has real weight. If your tower leans, drop the next one on the other side.", "Land it dead centre for an extra metre or two.", "Miss and you only lose that stone. If your tower falls, you’re finished.", "The tallest tower wins."] });
  if (!life.alive) return;
  await loading; if (!life.alive) return;
  lookFelt("pyramid");
  const here = gamePlayers(), people = here.slice(0, 6), party = isParty(people), away = (id) => !P.online().some((x) => x.pid === id);
  const seats = people.map((p) => ({ p, id: p.id, name: p.name, kind: p.remote ? "phone" : "local", away: p.remote ? () => away(p.id) : null }));
  if (film) {
    filmShown = true; if (party) phoneWait("Eyes on the TV. The Pharaoh is bored.");
    await playFilm(DROP_FILM, people); if (!life.alive) return;
  }
  musicStart("wrathofthegods"); warm(moonFilm({}));
  await brief(game); if (!life.alive) return;
  for (const p of here.slice(6)) phoneWait("Six builders are plenty. Watch this one on the TV!", p.id);
  if (seats.length < 2) {
    const cols = COLORS.filter((c) => c !== seats[0].p.color), cast = shuffle(Object.keys(HOUSE).filter((id) => id !== seats[0].p.icon)).slice(0, 5);
    cast.forEach((icon, k) => { const [name, skill] = HOUSE[icon]; seats.push({ p: { id: "cpu" + k, name, icon, color: cols[k], cpu: true, score: 0 }, id: "cpu" + k, name, kind: "cpu", skill }); });
    seats.splice(2, 0, seats.shift()); // you build in the middle
  }

  const decks = {}, says = (k, name) => { if (!PHARAOH[k]) return ""; if (!decks[k]?.length) decks[k] = shuffle([...PHARAOH[k]]); return speak(decks[k].pop(), name); };
  const record = (await board)?.scores?.[0]?.score || 0; if (!life.alive) return;
  const tell = (s, msg) => s.kind === "phone" && phoneTell(s.id, { t: "mb", ...msg }), out = new Set(); let id = "", swung = 0;
  const S = dropStage(ui, seats, { says, record, party, hint: party ? "Everybody drops from their phone" : "Tap to drop", on: {
    roll: (round, sp, swing) => { id = `${round}-${Math.random().toString(36).slice(2, 6)}`; seats.forEach((s, i) => !out.has(i) && tell(s, { step: "roll", name: sp[0], w: sp[1], pic: sp[2], of: sp[3], tall: sp[4], swing, k: S.towers[i].k, n: S.towers[i].n })); },
    swing: () => { swung = performance.now(); seats.forEach((s, i) => !out.has(i) && tell(s, { step: "drop", id, n: S.towers[i].n })); },
    landed: (i, r) => { if (r.what === "miss") seats[i].dropped = true; tell(seats[i], { step: "landed", ...r }); },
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
  if (human && !w.dropped) earn("cat", w.p);
  finish(ui.body, game, people, {
    lines: [you(w) ? `You built the tallest: ${metres(best)}.` : `${w.name} built the tallest: ${metres(best)}.${party ? "" : ` Yours reached ${metres(people[0].score)}.`}`],
    onAgain: () => play(root, game), end: { winners: human ? [w.p] : [] },
  });
}
