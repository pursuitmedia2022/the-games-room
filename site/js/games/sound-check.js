// Sound Check: an all-music game in three rounds.
//  1. Music Trivia: 5 questions, 15 s each, 20 points.
//  2. Name the Decade: 6 songs, pick the decade, 20 points.
//  3. Who's That?: 3 artists, a new clue every 8 seconds. 60 / 40 / 20 points depending on how many clues you needed.
// Party: everyone answers every question on their phone.
import { h, countdown, timerBar, lifecycle, sleep } from "../lib/util.js";
import { deal } from "../lib/fresh.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../lib/ui.js";
import { gamePlayers, isParty, roundLine, phoneWait } from "../lib/party.js";
import { choiceRound } from "../lib/rounds.js";
import { QUESTIONS } from "../data/questions.js";
import { DECADES, ARTISTS } from "../data/music.js";
import { say as sayNow, big, line, quiet } from "../lib/chipcast.js";

const decadeOf = (y) => Math.floor(y / 10) * 10 + "s";

// Kevin 2026-12-09: DJ Spin opens each round full screen (was a plain "Round n" panel).
async function banner(body, life, title, text, key) {
  quiet();
  body.replaceChildren(h("div", { class: "panel round-banner" }, h("h3", {}, title), h("p", {}, text)));
  await sleep(600);
  if (!life.alive) return false;
  await big("dj", line("dj", key), { eye: `${title} · ${text}`.toUpperCase(), ms: 5200 });
  return life.alive;
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: [
      "Round 1, Music Trivia: 5 questions from across music history.",
      "Round 2, Name the Decade: when did this song come out?",
      "Round 3, Who's That?: guess the artist. A new clue appears every 8 seconds; answer early for more points.",
    ],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  players.forEach((p) => { p.tally = [0, 0, 0]; p.streak = 0; });
  // The cast's comments after each answer (lib/chipcast.js, lines in data/castlines.js). One comment at most, never blocks.
  const roundRight = [0, 0, 0];
  // returns true when a character spoke, so a solo game holds the answer screen long enough to read it
  const react = (round, res, extra) => { const r = react1(round, res, extra); return !!r; };
  const react1 = (round, res, { answer, decade } = {}) => {
    const say = (who, text, o) => sayNow(who, text, { delay: 1300, ...o });
    const rights = players.filter((p) => res.get(p.id)?.ok), wrongs = players.filter((p) => !res.get(p.id)?.ok);
    if (!party && rights.length) roundRight[round]++;
    for (const p of players) p.streak = res.get(p.id)?.ok ? p.streak + 1 : 0;
    const hot = players.find((p) => p.streak === 3 || p.streak === 6);
    const v = { answer, decade };
    if (hot) return say("dj", line("dj", "streak", { ...v, name: hot.name }), { eye: `${hot.streak} IN A ROW` });
    if (round === 1) {
      if (!rights.length) return say("rocker", line("rocker", party ? "nobody" : "wrong", { ...v, name: players[0].name }), { eye: "NAME THE DECADE" });
      if (Math.random() < 0.6) {
        const w = party && wrongs.length && Math.random() < 0.5 ? wrongs[0] : null;
        return w ? say("rocker", line("rocker", "wrong", { ...v, name: w.name }), { eye: "NAME THE DECADE" })
          : say("rocker", line("rocker", "right", { ...v, name: rights[Math.floor(Math.random() * rights.length)].name }), { eye: "NAME THE DECADE" });
      }
      return;
    }
    if (!rights.length) {
      if (party) return say("diva", line("diva", "nobody", v), { eye: "NOBODY GOT IT", sub: `The answer was ${answer}` });
      if (Math.random() < 0.45) return say("diva", line("diva", "soloWrong", v), { eye: "NOT QUITE" });
      return;
    }
    const close = party && rights.find((p) => { const l = res.get(p.id).left; return l > 0 && l < 2000; });
    if (close && Math.random() < 0.4) return say("diva", line("diva", "lastSecond", { ...v, name: close.name }), { eye: "JUST IN TIME" });
  };
  const perfect = (round, n) => { if (!party && roundRight[round] === n) sayNow("dj", line("dj", "perfect"), { eye: "PERFECT ROUND" }); };
  scoreHud(ui, players);
  const award = (res, round, ptsFor) => {
    const line = new Map();
    for (const p of players) {
      const r = res.get(p.id);
      const pts = r.ok ? ptsFor(p) : 0;
      p.score += pts; p.tally[round] += pts;
      line.set(p.id, { ok: r.ok, pts });
    }
    scoreHud(ui, players);
    return line;
  };
  const after = async (stage, panel, res, line, soloMs) => {
    if (party) stage.append(roundLine(players, line));
    else if (res.get(players[0].id).ok) stage.querySelector(".feedback").firstChild.textContent = `Correct! +${line.get(players[0].id).pts}`;
    phoneWait("Next one coming up…");
    await nextOrAuto(panel, players, "Next", 4000, soloMs);
  };

  // Round 1
  phoneWait("Round 1: Music Trivia");
  if (!(await banner(ui.body, life, "Round 1", "Music Trivia", "intro1"))) return;
  const trivia = deal("q", QUESTIONS.music, 5);
  for (let i = 0; i < trivia.length && life.alive; i++) {
    ui.hud("Round", `1 · ${i + 1} of 5`);
    const bar = timerBar(), stage = h("div");
    const panel = h("div", { class: "panel" }, bar.el, stage);
    quiet();
    ui.body.replaceChildren(panel);
    const res = await choiceRound(players, stage, trivia[i], { meta: "Music Trivia", ms: 20_000, bar, life, art: "music", phone: { look: "jukebox" } });
    if (!life.alive) return;
    const line0 = award(res, 0, () => 20);
    const said0 = react(0, res, { answer: trivia[i].a });
    await after(stage, panel, res, line0, said0 ? 4400 : 1200);
  }
  if (!life.alive) return;
  perfect(0, trivia.length);

  // Round 2
  phoneWait("Round 2: Name the Decade");
  if (!(await banner(ui.body, life, "Round 2", "Name the Decade", "intro2"))) return;
  const songs = deal("decade", DECADES, 6);
  for (let i = 0; i < songs.length && life.alive; i++) {
    ui.hud("Round", `2 · ${i + 1} of 6`);
    const s = songs[i];
    const right = Math.floor(s.y / 10) * 10;
    // Offer four neighbouring decades that include the right one.
    let lo = right - 10 * Math.floor(Math.random() * 4);
    lo = Math.max(1950, Math.min(lo, 2020 - 30));
    const opts = [lo, lo + 10, lo + 20, lo + 30].map((d) => d + "s");
    if (!opts.includes(decadeOf(s.y))) opts[0] = decadeOf(s.y);
    const bar = timerBar(), stage = h("div");
    const panel = h("div", { class: "panel" }, bar.el, stage);
    quiet();
    ui.body.replaceChildren(panel);
    if (s.y < 1980 && Math.random() < 0.35) sayNow("rocker", line("rocker", "old"), { eye: "OLD ROCKER", ms: 3600 });
    const res = await choiceRound(players, stage, { q: s.q, a: decadeOf(s.y), w: [], why: `Released in ${s.y}.` },
      { meta: "Name the Decade", big: true, options: opts.sort(), ms: 18_000, bar, life, art: "music", artText: "record " + s.q, phone: { look: "dial", sub: s.q } });
    if (!life.alive) return;
    const line1 = award(res, 1, () => 20);
    const said1 = react(1, res, { answer: decadeOf(s.y), decade: decadeOf(s.y) });
    await after(stage, panel, res, line1, said1 ? 4400 : 1500);
  }
  if (!life.alive) return;
  perfect(1, songs.length);

  // Round 3
  phoneWait("Round 3: Who's That?");
  if (!(await banner(ui.body, life, "Round 3", "Who's That?", "intro3"))) return;
  const artists = deal("artist", ARTISTS, 3, (x) => x.a);
  const CLUE_MS = 8_000;
  for (let i = 0; i < artists.length && life.alive; i++) {
    ui.hud("Round", `3 · ${i + 1} of 3`);
    const ar = artists[i];
    // Kevin 2026-12-06: the clues are three fact cards side by side, face down until they're revealed.
    const slots = ar.clues.map((_, k) => h("li", { class: "clue-card down" }, h("span", { class: "clue-no" }, `Fact ${k + 1}`), h("p", {}, "?")));
    const list = h("ol", { class: "clues clue-cards" }, slots);
    const stage = h("div");
    const worth = h("div", { class: "meta sc-worth" });
    const bar = timerBar();
    const panel = h("div", { class: "panel sc-who" }, bar.el, worth, list, stage);
    quiet();
    ui.body.replaceChildren(panel);
    let shown = 0;
    const showClue = () => {
      if (shown >= ar.clues.length) return;
      reveal(shown++);
      worth.textContent = `Who's That? · worth ${[60, 40, 20][shown - 1]}`;
    };
    function reveal(k) { const c = slots[k]; c.classList.remove("down"); c.classList.add("up"); c.querySelector("p").textContent = ar.clues[k]; }
    showClue();
    let endRound;
    const until = new Promise((r) => (endRound = r));
    const total = CLUE_MS * ar.clues.length;
    let step = 0;
    const t = life.track(countdown(total, (left) => {
      bar.set(left / total);
      const s = Math.floor((total - left) / CLUE_MS);
      while (step < s) { step++; showClue(); }
    }, () => endRound()));
    const cluesAt = new Map();
    const res = await choiceRound(players, stage, { q: "Who is it?", a: ar.a, w: ar.w }, { art: "music", artText: "mystery singer on stage at the microphone", reveal: false, life, until, onBuzz: (pid) => cluesAt.has(pid) || cluesAt.set(pid, shown), onAnswer: (pid) => cluesAt.has(pid) || cluesAt.set(pid, shown),
      phone: () => ({ look: "buzzer", steps: [60, 40, 20], every: CLUE_MS, ms: total }) });
    t.stop();
    if (!life.alive) return;
    // Reveal any clues they didn't need so they learn something.
    while (shown < ar.clues.length) reveal(shown++);
    const line2 = award(res, 2, (p) => [60, 40, 20][(cluesAt.get(p.id) || 3) - 1]);
    const said2 = react(2, res, { answer: ar.a });
    await after(stage, panel, res, line2, said2 ? 4400 : 2200);
  }
  if (!life.alive) return;
  // The send-off: DJ Spin crowns the winner (or the Diva sighs at a low solo score).
  if (party) { const top = players.slice().sort((a, b) => b.score - a.score)[0]; await big("dj", line("dj", "win", { name: top.name }), { eye: "AND THE WINNER IS" }); }
  else if (players[0].score >= 240) await big("dj", line("dj", "soloGood"), { eye: `${players[0].score} POINTS` });
  else if (players[0].score < 100) await big("diva", line("diva", "lowEnd"), { eye: `${players[0].score} POINTS` });
  if (!life.alive) return;
  finish(ui.body, game, players, {
    lines: party ? [] : [`Music Trivia ${players[0].tally[0]} · Name the Decade ${players[0].tally[1]} · Who's That? ${players[0].tally[2]}`],
    onAgain: () => play(root, game),
  });
}
