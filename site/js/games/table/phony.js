// Phony (Party hub, Kevin 2026-12-06): a secret word party game. Every phone shows the same secret word except
// one: the Phony only gets the topic (or nothing, if the lobby says so). Going round the room, everyone says ONE word
// about it out loud. Then the room talks it over and votes. Catch the Phony and they still get one guess at the word.
// Party: cards, clue turns and votes on the phones. No phones (or fewer than three): pass the remote round the TV,
// everyone else looks away while each player peeks at their card. Sounds: lib/sfx-phony.js. Words: data/phony.js.
import { h, lifecycle, shuffle, countdown } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, party as P, phoneTell, timerBar } from "../../lib/party.js";
import { choose as chooseT, wait, optionRow, howMany } from "../../lib/tablegame.js";
import { badge, iconFor } from "../../lib/players.js";
import { tableTheme, rail } from "../../lib/classic3.js";
import { wordCard, topicCard, cardBack } from "../../lib/phonyart.js";
import { TOPICS } from "../../data/phony.js";
import { sfx } from "../../lib/sfx-phony.js";

// TV buttons are the gold-bar buttons (class "mq")
const chooseB = (pl, cont, o = {}) => chooseT(pl, cont, { ...o, buttons: o.buttons && o.buttons.map((b) => ({ ...b, style: ((b.style || "") + " mq").trim() })) });
const TV = { id: "tv", remote: false };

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
  tableTheme("phony");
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

  /* ---------- the table ---------- */
  const R = rail();
  const stage = h("div", { class: "pn-stage", "aria-live": "polite" });
  const acts = h("div", { class: "tg-actbar pn-acts" });
  const lineup = h("div", { class: "pn-lineup" });
  ui.body.replaceChildren(h("div", { class: "pn-wrap" },
    h("div", { class: "pn-main" }, stage, acts),
    h("div", { class: "pn-right" }, h("div", { class: "pn-lbl" }, "THE LINE-UP"), lineup)), R.el);

  const clean = (kids) => kids.flat().filter((k) => k != null && k !== false && k !== "");
  const say = (...kids) => { stage.replaceChildren(...clean(kids)); stage.classList.remove("in"); void stage.offsetWidth; stage.classList.add("in"); };
  const line = (t, cls = "") => h("p", { class: "pn-say " + cls }, t);
  const sub = (t) => h("p", { class: "pn-sub" }, t);
  const people = (list) => list.map((q) => ({ id: q.id, name: q.name, icon: q.icon || iconFor(q), color: q.color }));
  // a bar that runs down for ms (choose() only drives its own bar for one phone)
  const ticking = (ms) => { const bar = timerBar(); const c = life.track(countdown(ms, (l) => bar.set(l / ms), () => {})); acts.prepend(bar.el); return () => { c.stop(); bar.el.remove(); }; };

  let round = 0, order = [], cur = null, phony = null, counts = null, reveal = false, gained = null;
  function drawLineup() {
    const list = order.length ? order : players;
    lineup.replaceChildren(...list.map((p, i) => {
      const tag = reveal && p === phony ? "PHONY" : "";
      const v = counts && counts.get(p.id) ? `${counts.get(p.id)} vote${counts.get(p.id) > 1 ? "s" : ""}` : "";
      const g = gained && gained.get(p.id) ? `+${gained.get(p.id)}` : "";
      return h("div", { class: "pn-seat" + (p === cur ? " on" : "") + (reveal && p === phony ? " is" : "") },
        h("span", { class: "pn-n" }, String(i + 1)),
        badge(p, "", tag),
        h("span", { class: "pn-v" }, v), h("span", { class: "pn-sc" + (g ? " up" : "") }, g || String(p.score)));
    }));
  }

  // what each phone may know
  let word = "", topic = null;
  const secret = (p) => ({ phony: p === phony, word: p === phony ? "" : word, topic: p !== phony || HINT ? topic.name : "", hint: HINT, round, rounds: ROUNDS });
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
    cur = null; counts = null; reveal = false; gained = null;
    acts.replaceChildren();
    const tc = topicCard(HINT ? topic.name : "Top secret", 300);
    drawLineup();

    /* ----- deal ----- */
    sfx("deal");
    R.set(`ROUND ${round} of ${ROUNDS}`, "CHECK YOUR CARD", "");
    if (party) {
      say(tc, line("Check your phone. One of you is the Phony."), sub(HINT ? "The Phony sees the topic but not the word." : "The Phony doesn't even know the topic."));
      tellAll("");
      await choose(players.filter((p) => p.remote), acts, { q: "Your card", ms: 60000, buttons: [{ id: "ok", label: "Got it" }], phone: (p) => ({ look: "pn", step: "card", ...secret(p) }) });
    } else {
      for (const p of players) {
        if (!life.alive) return;
        cur = p; drawLineup();
        say(cardBack(170), line(`Pass the remote to ${p.name}.`), sub("Everyone else, look away!"));
        await choose([TV], acts, { buttons: [{ id: "show", label: `${p.name}: show my card` }] });
        if (!life.alive) return;
        say(wordCard({ ...secret(p), size: 240 }));
        await choose([TV], acts, { buttons: [{ id: "hide", label: "Hide it and pass on" }] });
      }
      cur = null;
    }
    if (!life.alive) return;

    /* ----- clues ----- */
    for (let lap = 1; lap <= LAPS && life.alive; lap++) {
      for (const p of order) {
        if (!life.alive) return;
        if (away(p)) continue;
        cur = p; drawLineup();
        sfx("turn");
        R.set(`ROUND ${round} of ${ROUNDS}`, `${p.name.toUpperCase()}'S CLUE`, LAPS > 1 ? `CLUE ${lap} of ${LAPS}` : "");
        say(tc, h("div", { class: "pn-who" }, badge(p), h("span", {}, "say ONE word about it")), sub(lap === 1 && p === order[0] ? "Say it out loud. No pointing, no acting, no saying the word." : "Out loud, so everyone hears."));
        tellAll(`${p.name} is giving a clue…`);
        if (party && p.remote) {
          const stop = ticking(30000);
          await choose([p], acts, { q: "Your turn", ms: 30000, buttons: [{ id: "done", label: "Done" }], phone: () => ({ look: "pn", step: "turn", ...secret(p), lap, laps: LAPS }) });
          stop();
        } else await choose([TV], acts, { buttons: [{ id: "done", label: `${p.name} said it` }] });
        sfx("done");
      }
    }
    cur = null; drawLineup();
    if (!life.alive) return;

    /* ----- talk it over ----- */
    sfx("talk");
    R.set(`ROUND ${round} of ${ROUNDS}`, "WHO'S THE PHONY?", "");
    say(tc, line("Talk it over. Who's faking it?"), sub(party ? "Tap Ready to vote on your phone when you've made up your mind." : "Argue it out, then vote."));
    if (party) {
      tellAll("Talk it over. Who's the Phony?");
      const stop = ticking(60000);
      await choose(players.filter((p) => p.remote), acts, { q: "Ready to vote?", ms: 60000, buttons: [{ id: "ready", label: "Ready to vote" }], phone: (p) => ({ look: "pn", step: "ready", ...secret(p) }) });
      stop();
    } else await choose([TV], acts, { buttons: [{ id: "vote", label: "Vote now" }] });
    if (!life.alive) return;

    /* ----- vote ----- */
    let votes = new Map();
    R.set(`ROUND ${round} of ${ROUNDS}`, "VOTE NOW", "");
    if (party) {
      say(tc, line("Vote on your phone: who's the Phony?"));
      tellAll("Votes are in. Eyes on the TV!");
      const others = (p) => players.filter((q) => q !== p);
      const stop = ticking(45000);
      const res = await choose(players.filter((p) => p.remote), acts, { q: "Who's the Phony?", ms: 45000, per: (p) => others(p).map((q) => ({ id: q.id, label: q.name })),
        phone: (p) => ({ look: "pn", step: "vote", people: people(others(p)), ...secret(p) }) });
      stop();
      votes = new Map([...res].filter(([, v]) => v));
    } else {
      tc.style.setProperty("--w", "230px"); // room for up to eight names under it
      say(tc, line("Who does the room accuse?"), sub("Point on three, then pick the most-pointed-at player."));
      const pick = (await choose([TV], acts, { cls: "pn-guess", buttons: players.map((q) => ({ id: q.id, label: q.name })) })).get("tv");
      for (const p of players) if (p.id !== pick) votes.set(p.id, pick);
    }
    if (!life.alive) return;
    sfx("vote");
    const { accused, counts: cnt } = accusedOf(votes);
    const caught = accused === phony.id;
    const acc = players.find((p) => p.id === accused);

    /* ----- reveal ----- */
    sfx("drum");
    counts = party ? cnt : null; drawLineup();
    say(tc, line("The votes are in…"));
    await wait(2300);
    if (!life.alive) return;
    if (!acc) { sfx("wrong"); say(tc, line("It's a tie! Nobody gets accused.", "bad")); await wait(2000); }
    else if (!caught) { sfx("wrong"); say(tc, h("div", { class: "pn-who" }, badge(acc, "good"), h("span", {}, "is NOT the Phony!"))); await wait(2200); }
    if (!life.alive) return;
    reveal = true; drawLineup();
    let guessed = false;
    if (caught) {
      sfx("caught");
      R.set(`ROUND ${round} of ${ROUNDS}`, `${phony.name.toUpperCase()} WAS THE PHONY`, "");
      say(tc, h("div", { class: "pn-who big" }, badge(phony), h("span", {}, "was the Phony. Caught!")), sub(`One last chance: guess the word to steal ${PTS.steal} points.`));
      tellAll(`${phony.name} was the Phony! Now they get one guess at the word…`);
      await wait(1800);
      const options = shuffle([word, ...shuffle(topic.words.filter((w) => w !== word)).slice(0, 7)]);
      let g;
      if (!(party && phony.remote)) tc.style.setProperty("--w", "230px");
      if (party && phony.remote) {
        const stop = ticking(40000);
        g = (await choose([phony], acts, { q: "Guess the word", ms: 40000, buttons: options.map((w) => ({ id: w, label: w })), phone: () => ({ look: "pn", step: "guess", options, topic: topic.name }) })).get(phony.id);
        stop();
      } else {
        say(tc, h("div", { class: "pn-who" }, badge(phony), h("span", {}, "guess the word!")));
        g = (await choose([TV], acts, { cls: "pn-guess", buttons: options.map((w) => ({ id: w, label: w })) })).get("tv");
      }
      if (!life.alive) return;
      guessed = g === word;
      tc.flip(word);
      sfx(guessed ? "steal" : "wrong");
      say(tc, line(guessed ? `${phony.name} guessed it: ${word}! The Phony steals the round.` : `${phony.name} guessed ${g || "nothing"}. Wrong! The room wins this one.`, guessed ? "bad" : "good"));
    } else {
      sfx("escaped");
      tc.flip(word);
      R.set(`ROUND ${round} of ${ROUNDS}`, "THE PHONY GOT AWAY", "");
      say(tc, h("div", { class: "pn-who big" }, badge(phony), h("span", {}, "was the Phony, and got away with it!")));
    }

    /* ----- points ----- */
    gained = scoreRound(players.map((p) => p.id), phony.id, votes, caught, guessed);
    for (const p of players) p.score += gained.get(p.id);
    drawLineup();
    for (const p of players) if (p.remote) phoneTell(p.id, { t: "result", ok: gained.get(p.id) > 0, pts: gained.get(p.id), score: p.score });
    const won = players.filter((p) => gained.get(p.id) > 0);
    acts.replaceChildren(h("div", { class: "pn-pts" }, won.length ? won.map((p) => badge(p, "good", `+${gained.get(p.id)}`)) : h("span", { class: "pn-sub" }, "Nobody scores this round.")));
    await wait(1200);
    if (!life.alive) return;
    tellAll(caught ? (guessed ? `${phony.name} stole it! The word was ${word}.` : `Caught! The word was ${word}.`) : `${phony.name} got away! The word was ${word}.`);
    await nextOrAuto(acts, players, round < ROUNDS ? "Next round" : "Final scores", 12000);
    acts.replaceChildren();
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: [`Catch the Phony: ${PTS.catch} each. Phony gets away: ${PTS.escape}. Caught but guesses the word: ${PTS.steal}.`], onAgain: () => play(root, game) });
}
