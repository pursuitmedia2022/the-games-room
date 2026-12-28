// Never Have I Ever: The Lift Down (Kevin's pick 2026-12-26). A hotel with heaven in the penthouse and hell in the basement. A confession goes up on the marble sign,
// everyone owns up in secret, and everyone who has takes a sip while their lift goes down. Each "I have" is 10 points: the biggest sinner wins.
// Phones: own up on the phone. No phones: pick out everyone who has with the remote (or, on your own, answer for yourself, against computer players).
import { lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { isParty, phoneWait, phoneTell } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { drinkLobby, dealLevel, seated, softMode, SAFE } from "../../lib/drinks.js";
import { lookFelt } from "../../lib/looks.js";
import { liftStage, SINNER } from "../../lib/liftstage.js";
import { musicStart, themeSong } from "../../lib/music.js";
import { preload } from "../../lib/samples.js";
import { play as sound } from "../../lib/fx.js";
import { playFilm, warm } from "../../lib/film.js";
import { BORING_FILM, prizeFilm } from "../../lib/ldfilm.js";
import { NEVER } from "../../data/drinking.js";
import { LIFT } from "../../data/liftlines.js";
import { brief } from "../../lib/brief.js";
import { withRivals, hasRivals } from "../../lib/rivals.js";

const ROUNDS = 15, MS = 25_000;
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const decks = {};
const lineOf = (key, name = "") => { if (!decks[key]?.length) decks[key] = shuffle(LIFT[key].slice()); return decks[key].pop().replaceAll("{n}", name); };
const any = (l) => l[Math.floor(Math.random() * l.length)];

let filmShown = false; // the intro film plays once per opening of the app

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  themeSong("comeondown", "liftmusic"); // sung once on the start screen
  if (!filmShown) warm(BORING_FILM);
  const opts = drinkLobby({ levels: true, key: game.id });
  preload(["bell", "slide", "choir", "burn", "laugh", "tick"]);
  await intro(ui.body, game, { extra: opts,
    rules: ["Welcome to the hotel. Heaven is in the penthouse, hell is in the basement, and everyone gets their own lift.", "A 'never have I ever' comes up on the sign. Own up in secret on your phone. Be honest!", "If you have, take a sip and your lift goes down. Every 'I have' scores 10.", "The biggest sinner wins."] });
  if (!life.alive) return;
  const film = !filmShown; if (!film) musicStart("liftmusic");
  lookFelt("never"); // the lobby keeps its usual look
  const players = withRivals(await seated(ui.body, 1));
  if (!life.alive) return;
  if (film) { filmShown = true; if (isParty(players)) phoneWait("Eyes on the TV..."); await playFilm(BORING_FILM, players); if (!life.alive) return; musicStart("liftmusic"); } // the film has the song in it
  await brief(game, players); if (!life.alive) return;
  const party = isParty(players), rivals = hasRivals(players), deck = dealLevel(NEVER, "nhie", opts.level(), ROUNDS), rounds = deck.length;
  const T = liftStage(ui, players, rounds), drink = softMode() ? "Take a sip of your soft drink!" : "Take a sip!";
  T.round(1); T.sign("Welcome to the hotel", "Going down?"); T.say(lineOf("start"));
  phoneWait("Step into the lift. Mind the doors.");
  await wait(party ? 3600 : 1800); // the curtain is still opening
  for (let i = 0; i < rounds && life.alive; i++) {
    const q = deck[i];
    T.clear(); T.round(i + 1); T.sign("Never have I ever…", q); T.say(lineOf("ask")); sound("bell");
    let have;
    if (!party && !rivals) { const ids = await T.pick(); have = players.filter((p) => ids.has(p.id)); }
    else {
      const res = await choose(players, party ? null : T.acts, { q: `Never have I ever ${q}`, ms: party ? MS : 0, bar: party ? T.clock(MS) : null, onIn: (p) => { T.answered(p); sound("tick"); },
        cpu: (p) => (Math.random() < .25 + p.skill * .45 ? "have" : "never"),
        buttons: [{ id: "have", label: "I have" }, { id: "never", label: "Never", style: "alt" }], phone: (p) => ({ look: "lift", sins: p.score / 10, of: rounds }) });
      have = players.filter((p) => res.get(p.id) === "have");
    }
    if (!life.alive) return;
    T.acts.replaceChildren();
    const fresh = have.filter((p) => p.score / 10 + 1 === SINNER);
    have.forEach((p) => (p.score += 10));
    T.down(have); T.clock(0);
    const who = names(have.map((p) => p.name));
    T.sign(`Never have I ever ${q}`, !have.length ? "Not one of you? Angels." : have.length === players.length ? "All of you! Everybody sip." : have.length > 4 ? `${have.length} of you have. Sip!` : `${who} ${have.length > 1 ? "have" : "has"}. Sip!`);
    T.say(lineOf(!have.length ? "none" : fresh.length ? "fresh" : have.length === players.length ? "all" : have.length === 1 ? "one" : "some", any(fresh.length ? fresh : have)?.name));
    if (have.length) { sound("slide"); if (fresh.length) sound("burn", { delay: .6 }); else if (have.length === players.length) sound("laugh", { delay: .5 }); } else sound("choir");
    if (party) for (const p of players) phoneTell(p.id, { t: "wait", text: have.includes(p) ? `Going down! ${drink}` : "You’re staying up. For now." });
    await nextOrAuto(T.acts, players, i + 1 < rounds ? "Next" : "Final scores", 4000);
  }
  if (!life.alive) return;
  T.stop();
  const top = Math.max(...players.map((p) => p.score)), worst = players.filter((p) => p.score === top).map((p) => p.name);
  if (top) { if (party) phoneWait("Eyes on the TV! Somebody has won a prize."); await playFilm(prizeFilm(players.filter((p) => p.score === top)), players); if (!life.alive) return; } // the biggest sinner gets the golden grape
  finish(ui.body, game, players, { lines: [top ? `Biggest ${worst.length > 1 ? "sinners" : "sinner"}: ${names(worst)}.` : "Not one sinner. Nobody believes you.", SAFE], onAgain: () => play(root, game) });
}
