// Phony (Party hub, Kevin 2026-12-06): a secret word party game. Every phone shows the same secret word except
// one: the Phony only gets the topic (or nothing, if the lobby says so). Going round the room, everyone says ONE word
// about it out loud. Then the room talks it over and votes. Catch the Phony and they still get one guess at the word.
// Party: cards, clue turns and votes on the phones. No phones (or fewer than three): pass the remote round the TV,
// everyone else looks away while each player peeks at their card. Sounds: lib/sfx-phony.js. Words: data/phony.js.
import { h, lifecycle, shuffle, countdown } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { gamePlayers, isParty, party as P, phoneTell, phoneWait, timerBar } from "../../lib/party.js";
import { choose as chooseT, wait, optionRow, howMany } from "../../lib/tablegame.js";
import { iconFor } from "../../lib/players.js";
import { tableTheme, rail } from "../../lib/classic3.js";
import { lookFelt } from "../../lib/looks.js";
import { table, maskOf, loadMasks } from "../../lib/pnstage.js";
import { playFilm, warm } from "../../lib/film.js";
import { maskFilm } from "../../lib/pnwinfilm.js";
import { GLASSES_FILM } from "../../lib/pnfilm.js";
import { musicStart, musicStop, themeSong } from "../../lib/music.js";
import { TOPICS } from "../../data/phony.js";
import { sfx } from "../../lib/sfx-phony.js";
import { brief } from "../../lib/brief.js";

// TV buttons are the gold-bar buttons (class "mq")
const chooseB = (pl, cont, o = {}) => chooseT(pl, cont, { ...o, buttons: o.buttons && o.buttons.map((b) => ({ ...b, style: ((b.style || "") + " mq").trim() })) });
const TV = { id: "tv", remote: false };
let filmShown = false;

export const MIN = 3, MAX = 8;
export const PTS = { escape: 300, catch: 100, read: 50, steal: 200 };
/** Count votes (Map voter -> accused). Returns the accused id, or null on a tie / no votes. */
export function accusedOf(votes) {
  const n = new Map();
  for (const t of votes.values()) if (t) n.set(t, (n.get(t) || 0) + 1);
  const top = Math.max(0, ...n.values());
  const at = [...n].filter(([, c]) => c === top && top > 0).map(([id]) => id);
  return { accused: at.length === 1 ? at[0] : null, counts: n };
}
/** Points for one round. Caught: voters who named the Phony get 100, a right guess gives the Phony 200.
 *  Not caught: the Phony gets 300, anyone who still named them gets 50. */
export function scoreRound(ids, phonyId, votes, caught, guessed) {
  const pts = new Map(ids.map((id) => [id, 0]));
  for (const [v, t] of votes) if (v !== phonyId && t === phonyId) pts.set(v, pts.get(v) + (caught ? PTS.catch : PTS.read));
  if (!caught) pts.set(phonyId, PTS.escape);
  else if (guessed) pts.set(phonyId, PTS.steal);
  return pts;
}
/** Speaking order: shuffled, and the Phony never goes first. */
export function speakOrder(players, phony) {
  const o = shuffle(players.slice());
  if (o[0] === phony && o.length > 1) { const j = 1 + Math.floor(Math.random() * (o.length - 1)); [o[0], o[j]] = [o[j], o[0]]; }
  return o;
}

export default async function play(root, game) {
  const life = lifecycle();
  // Phones that drop out (closed, flat, left the room) are skipped after a few seconds, so nobody waits out every clock.
  // A phone that comes back simply joins in again at the next step.
  let players = null;
  const AWAY_MS = 6000, lost = new Map(), waiting = new Set();
  const away = (p) => p.remote && lost.has(p.id) && Date.now() - lost.get(p.id) >= AWAY_MS;
  const watch = setInterval(() => {
    const on = new Set(P.online().map((o) => o.pid));
    for (const p of players || []) if (p.remote) { if (on.has(p.id)) lost.delete(p.id); else if (!lost.has(p.id)) lost.set(p.id, Date.now()); }
    for (const w of [...waiting]) if (!life.alive || away(w.p)) { waiting.delete(w); w.done(); }
    if (!life.alive) clearInterval(watch);
  }, 500);
  const choose = async (pl, cont, o = {}) => {
    const mine = [];
    const r = await chooseB(pl, cont, { ...o, until: (p) => new Promise((done) => { const w = { p, done }; mine.push(w); waiting.add(w); }) });
    mine.forEach((w) => waiting.delete(w));
    return r;
  };
  const ui = shell(root, game);
  tableTheme("phony"); // the lobby keeps its usual purple felt; the ballroom comes in with the game
  loadMasks();
  const film = !filmShown; if (film) warm(GLASSES_FILM); // the intro, once a visit (Kevin 2026-12-26: "Give phony one as well"); it sings the song, so the first start screen keeps it back
  themeSong(film ? "menu" : "everybodyslovely", film ? "menu" : "guesswho"); // sung on the start screen, then the game's own waltz
  const optRounds = optionRow("Rounds", [{ id: "3", label: "3" }, { id: "5", label: "5" }, { id: "8", label: "8" }], "phony:rounds", "5");
  const optLaps = optionRow("Clues each", [{ id: "1", label: "One" }, { id: "2", label: "Two" }], "phony:laps", "2");
  const optHint = optionRow("The Phony sees the topic", [{ id: "yes", label: "Yes" }, { id: "no", label: "No (harder)" }], "phony:hint", "yes");
  await intro(ui.body, game, {
    extra: h("div", { class: "pn-opts" }, optRounds, optLaps, optHint),
    rules: ["Everyone's phone shows the same secret word, except one. That player is the Phony.",
      "Take turns saying ONE word about it. Too obvious and the Phony catches on. Too vague and you look like the Phony.",
      "Talk it over, then vote. Catch the Phony for points, but they can still steal the round by guessing the word."],
  });
  if (!life.alive) return;
  if (film) musicStop(); else musicStart("guesswho");
  ui.body.querySelector(".lobby3")?.remove();
  lookFelt("masque");
  const ROUNDS = Number(optRounds.value()), LAPS = Number(optLaps.value()), HINT = optHint.value() !== "no";

  players = gamePlayers().slice(0, MAX);
  let party = isParty(players);
  if (party && players.length < MIN) {
    const box = h("div", { class: "panel tg-center" }, h("p", { class: "question center" }, `Phony needs ${MIN} or more players`),
      h("p", { class: "explain" }, `${players.length} phone${players.length > 1 ? "s" : ""} joined. Get more phones in with the room code, or pass the remote round the room instead.`));
    ui.body.replaceChildren(box);
    const r = (await choose([TV], box, { buttons: [{ id: "pass", label: "Pass the remote" }, { id: "back", label: "Back to games", style: "alt" }] })).get("tv");
    if (!life.alive) return;
    if (r === "back") { location.hash = "#/hub/classic"; return; }
    party = false;
  }
  if (!party) players = await howMany(ui.body, { min: MIN, max: MAX, q: "How many are playing Phony?" });
  if (!life.alive) return;
  players.forEach((p) => { p.score = 0; p.icon = p.icon || iconFor(p); });
  if (film) {
    filmShown = true; phoneWait("Eyes on the TV. Nice nose.");
    await playFilm(GLASSES_FILM, players); if (!life.alive) return;
    musicStart("guesswho");
  }

  await brief(game, players); if (!life.alive) return;
  /* ---------- the table ---------- */
  const R = rail();
  const T = table(players, LAPS);
  const acts = h("div", { class: "tg-actbar pn-acts", "data-own": "1" }); // the one button of the moment, in the middle of the bottom row
  const mid = h("span", { class: "pn-st" });
  R.set("", [mid, acts], "");
  ui.body.replaceChildren(T.el, R.el);

  const people = (list) => list.map((q) => ({ id: q.id, name: q.name, icon: q.icon || iconFor(q), color: q.color }));
  // a bar that runs down for ms (choose() only drives its own bar for one phone)
  const ticking = (ms) => { const bar = T.bar; bar.el.hidden = false; const c = life.track(countdown(ms, (l) => bar.set(l / ms), () => {})); return () => { c.stop(); bar.el.hidden = true; }; };
  const named = (n) => ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"][n];

  let round = 0, order = [], phony = null;
  const row = (status, right = "") => { mid.textContent = status; R.set(`ROUND ${round} OF ${ROUNDS}`, null, right); };

  // what each phone may know
  let word = "", topic = null;
  const secret = (p) => ({ phony: p === phony, word: p === phony ? "" : word, topic: p !== phony || HINT ? topic.name : "", hint: HINT, round, rounds: ROUNDS, me: { mask: maskOf(p), icon: p.icon, color: p.color } });
  const tellAll = (text) => { if (party) for (const p of players) if (p.remote) phoneTell(p.id, { t: "pn", text, ...secret(p) }); };

  const topics = shuffle(TOPICS.slice());
  const bag = [];
  for (round = 1; round <= ROUNDS && life.alive; round++) {
    topic = topics[(round - 1) % topics.length];
    word = shuffle(topic.words.slice())[0];
    if (!bag.length) bag.push(...shuffle(players.slice()));
    phony = bag.pop();
    while (away(phony) && bag.length) phony = bag.pop(); // never deal the Phony to a phone that has left
    if (away(phony)) phony = shuffle(players.filter((p) => !away(p)))[0] || phony;
    order = speakOrder(players, phony);
    acts.replaceChildren();
    T.round(order);
    const onIn = (p) => T.ready(p);

    /* ----- deal ----- */
    sfx("deal");
    row("CHECK YOUR CARD");
    if (party) {
      T.frame("THE TOPIC", HINT ? topic.name : "Top secret");
      T.say("One of you is the Phony", HINT ? "Check your phone. The Phony sees the topic, but not the word." : "Check your phone. The Phony doesn't even know the topic.");
      tellAll("");
      await choose(players.filter((p) => p.remote), acts, { q: "Your card", ms: 60000, buttons: [{ id: "ok", label: "Got it" }], onIn, phone: (p) => ({ look: "pn", step: "card", ...secret(p) }) });
    } else {
      for (const p of players) {
        if (!life.alive) return;
        T.on(p);
        T.frame("PASS THE REMOTE TO", p.name);
        T.say("Everyone else, look away!");
        await choose([TV], acts, { buttons: [{ id: "show", label: `${p.name}: show my card` }] });
        if (!life.alive) return;
        // the same card for everyone, so a glance at the screen gives nothing away
        if (p === phony) T.frame("YOU'RE THE", "Phony", HINT ? `Topic: ${topic.name}` : "No topic. Good luck!"); else T.frame("THE WORD", word, `Topic: ${topic.name}`);
        T.say(p === phony ? "Blend in. Nobody can know." : "Don't say it. One of you is faking.");
        await choose([TV], acts, { buttons: [{ id: "hide", label: "Hide it and pass on" }] });
        T.ready(p);
      }
    }
    if (!life.alive) return;
    T.unready();

    /* ----- clues ----- */
    T.frame("THE TOPIC", HINT ? topic.name : "Top secret");
    for (let lap = 1; lap <= LAPS && life.alive; lap++) {
      for (const p of order) {
        if (!life.alive) return;
        if (away(p)) continue;
        T.on(p);
        sfx("turn");
        row(`${p.name.toUpperCase()}'S CLUE`, LAPS > 1 ? `CLUE ${lap} OF ${LAPS}` : "");
        T.say(`${p.name}, say ONE word!`, lap === 1 && p === order[0] ? "Out loud. No pointing, no acting, and never the word itself." : "");
        tellAll(`${p.name} is giving a clue…`);
        if (party && p.remote) {
          const stop = ticking(30000);
          await choose([p], acts, { q: "Your turn", ms: 30000, buttons: [{ id: "done", label: "Done" }], phone: () => ({ look: "pn", step: "turn", ...secret(p), lap, laps: LAPS }) });
          stop();
        } else await choose([TV], acts, { buttons: [{ id: "done", label: `${p.name} said it` }] });
        T.clue(p, lap);
        sfx("done");
      }
    }
    T.on(null);
    if (!life.alive) return;

    /* ----- talk it over ----- */
    sfx("talk");
    row("WHO'S THE PHONY?");
    T.say("Talk it over. Who's faking it?", party ? "Tap Ready to vote on your phone when you've made up your mind." : "Argue it out, then vote.");
    if (party) {
      tellAll("Talk it over. Who's the Phony?");
      const stop = ticking(60000);
      await choose(players.filter((p) => p.remote), acts, { q: "Ready to vote?", ms: 60000, buttons: [{ id: "ready", label: "Ready to vote" }], onIn, phone: (p) => ({ look: "pn", step: "ready", ...secret(p) }) });
      stop();
      T.unready();
    } else await choose([TV], acts, { buttons: [{ id: "vote", label: "Vote now" }] });
    if (!life.alive) return;

    /* ----- vote ----- */
    let votes = new Map();
    row("VOTE NOW");
    if (party) {
      T.say("Vote on your phone", "Who's the Phony?");
      tellAll("Votes are in. Eyes on the TV!");
      const others = (p) => players.filter((q) => q !== p);
      const stop = ticking(45000);
      const res = await choose(players.filter((p) => p.remote), acts, { q: "Who's the Phony?", ms: 45000, onIn, per: (p) => others(p).map((q) => ({ id: q.id, label: q.name })),
        phone: (p) => ({ look: "pn", step: "vote", people: people(others(p)), ...secret(p) }) });
      stop();
      T.unready();
      votes = new Map([...res].filter(([, v]) => v));
    } else {
      T.say("Point on three: who does the room accuse?", "Then pick the player with the most fingers pointing at them.");
      const job = choose([TV], T.pick, { cls: "pn-hits", buttons: order.map((q) => ({ id: q.id, label: q.name })) });
      T.placeHits();
      const pick = (await job).get("tv");
      for (const p of players) if (p.id !== pick) votes.set(p.id, pick);
    }
    if (!life.alive) return;
    sfx("vote");
    const { accused, counts: cnt } = accusedOf(votes);
    const caught = accused === phony.id;
    const acc = players.find((p) => p.id === accused);

    /* ----- reveal ----- */
    sfx("drum");
    row("MASKS OFF");
    T.dim(true);
    T.frame(party ? "THE VOTES ARE IN" : "THE ROOM HAS SPOKEN", "Masks off");
    T.say(!acc ? "It's too close to call…" : party ? `${named(cnt.get(acc.id))} vote${cnt.get(acc.id) > 1 ? "s" : ""} for ${acc.name}…` : `Everyone points at ${acc.name}…`);
    T.tremble(acc, party ? votes : null);
    await wait(2600);
    if (!life.alive) return;
    T.still();
    if (!acc) { sfx("wrong"); T.say("It's a tie! Nobody gets accused."); await wait(2000); }
    else if (!caught) { sfx("wrong"); T.unmask(acc, "good"); T.say(`${acc.name} is NOT the Phony!`); await wait(2200); }
    if (!life.alive) return;
    T.unmask(phony, "bad");
    let guessed = false;
    if (caught) {
      sfx("caught");
      row(`${phony.name.toUpperCase()} WAS THE PHONY`);
      T.frame("THE PHONY WAS", phony.name);
      T.say(`${phony.name} is unmasked!`, `One last chance: guess the word to steal ${PTS.steal} points.`);
      tellAll(`${phony.name} was the Phony! Now they get one guess at the word…`);
      await wait(2200);
      if (!life.alive) return;
      const options = shuffle([word, ...shuffle(topic.words.filter((w) => w !== word)).slice(0, 7)]);
      let g;
      T.frame("THE TOPIC", topic.name);
      T.say(`${phony.name}, guess the word!`, `Get it right and steal ${PTS.steal} points.`);
      if (party && phony.remote) {
        const stop = ticking(40000);
        g = (await choose([phony], acts, { q: "Guess the word", ms: 40000, buttons: options.map((w) => ({ id: w, label: w })), phone: (p) => ({ look: "pn", step: "guess", options, ...secret(p), topic: topic.name }) })).get(phony.id);
        stop();
      } else {
        T.arc(false);
        g = (await choose([TV], T.pick, { cls: "pn-guess", buttons: options.map((w) => ({ id: w, label: w })) })).get("tv");
        T.arc(true);
      }
      if (!life.alive) return;
      guessed = g === word;
      T.frame("THE WORD WAS", word);
      sfx(guessed ? "steal" : "wrong");
      T.say(guessed ? `${phony.name} guessed it and steals the round!` : `${phony.name} ${g ? `said ${g}` : "ran out of time"}. The room wins!`);
    } else {
      sfx("escaped");
      T.frame("THE WORD WAS", word);
      row("THE PHONY GOT AWAY");
      T.say(`${phony.name} was the Phony, and got away!`);
    }

    /* ----- points ----- */
    if (!caught || guessed) earn("mask", phony);
    const gained = scoreRound(players.map((p) => p.id), phony.id, votes, caught, guessed);
    for (const p of players) p.score += gained.get(p.id);
    T.points(gained);
    for (const p of players) if (p.remote) phoneTell(p.id, { t: "result", ok: gained.get(p.id) > 0, pts: gained.get(p.id), score: p.score });
    await wait(1200);
    if (!life.alive) return;
    tellAll(caught ? (guessed ? `${phony.name} stole it! The word was ${word}.` : `Caught! The word was ${word}.`) : `${phony.name} got away! The word was ${word}.`);
    await nextOrAuto(acts, players, round < ROUNDS ? "Next round" : "Final scores", 12000);
    acts.replaceChildren();
    T.dim(false);
  }
  if (!life.alive) return;
  // the winner's film, for everybody with the top score
  const top = Math.max(...players.map((p) => p.score)), best = top > 0 ? players.filter((p) => p.score === top) : [];
  if (best.length) {
    if (party) phoneWait("Eyes on the TV! The masks are coming off.");
    await playFilm(maskFilm(best), players); if (!life.alive) return;
  }
  finish(ui.body, game, players, { lines: [`Catch the Phony: ${PTS.catch} each. Phony gets away: ${PTS.escape}. Caught but guesses the word: ${PTS.steal}.`], onAgain: () => play(root, game) });
}
