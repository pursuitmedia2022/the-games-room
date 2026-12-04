// Sound Check: an all-music game in three rounds.
//  1. Music Trivia: 5 questions, 15 s each, 20 points.
//  2. Name the Decade: 6 songs, pick the decade, 20 points.
//  3. Who's That?: 3 artists, clues revealed one at a time. 60 / 40 / 20 points.
import { h, pick, countdown, timerBar, lifecycle, sleep } from "../lib/util.js";
import { shell, intro, results, askChoice } from "../lib/ui.js";
import { QUESTIONS } from "../data/questions.js";
import { DECADES, ARTISTS } from "../data/music.js";

const decadeOf = (y) => Math.floor(y / 10) * 10 + "s";

async function banner(body, life, title, text) {
  body.replaceChildren(h("div", { class: "panel round-banner" }, h("h3", {}, title), h("p", {}, text)));
  await sleep(1800);
  return life.alive;
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: [
      "Round 1, Music Trivia: 5 questions from across music history.",
      "Round 2, Name the Decade: when did this song come out?",
      "Round 3, Who's That?: guess the artist from clues. Fewer clues, more points.",
    ],
  });
  if (!life.alive) return;
  let score = 0;
  const tally = [0, 0, 0];
  ui.hud("Score", 0);

  // Round 1
  if (!(await banner(ui.body, life, "Round 1", "Music Trivia"))) return;
  const trivia = pick(QUESTIONS.music, 5);
  for (let i = 0; i < trivia.length && life.alive; i++) {
    ui.hud("Round", `1 · ${i + 1}/5`);
    const bar = timerBar(), stage = h("div");
    ui.body.replaceChildren(h("div", { class: "panel" }, bar.el, stage));
    const ask = askChoice(stage, trivia[i], { meta: "Music Trivia" });
    const t = life.track(countdown(15_000, (l) => bar.set(l / 15_000), () => ask.stop()));
    const r = await ask; t.stop();
    if (r.correct) { score += 20; tally[0] += 20; }
    ui.hud("Score", score);
    await sleep(r.correct ? 700 : 1400);
  }
  if (!life.alive) return;

  // Round 2
  if (!(await banner(ui.body, life, "Round 2", "Name the Decade"))) return;
  const songs = pick(DECADES, 6);
  for (let i = 0; i < songs.length && life.alive; i++) {
    ui.hud("Round", `2 · ${i + 1}/6`);
    const s = songs[i];
    const right = Math.floor(s.y / 10) * 10;
    // Offer four neighbouring decades that include the right one.
    let lo = right - 10 * Math.floor(Math.random() * 4);
    lo = Math.max(1950, Math.min(lo, 2020 - 30));
    const opts = [lo, lo + 10, lo + 20, lo + 30].map((d) => d + "s");
    if (!opts.includes(decadeOf(s.y))) opts[0] = decadeOf(s.y);
    const bar = timerBar(), stage = h("div");
    ui.body.replaceChildren(h("div", { class: "panel" }, bar.el, stage));
    const ask = askChoice(stage, { q: s.q, a: decadeOf(s.y), w: [], why: `Released in ${s.y}.` },
      { meta: "Name the Decade", big: true, options: opts.sort() });
    const t = life.track(countdown(12_000, (l) => bar.set(l / 12_000), () => ask.stop()));
    const r = await ask; t.stop();
    if (r.correct) { score += 20; tally[1] += 20; }
    ui.hud("Score", score);
    await sleep(1400);
  }
  if (!life.alive) return;

  // Round 3
  if (!(await banner(ui.body, life, "Round 3", "Who's That?"))) return;
  const artists = pick(ARTISTS, 3);
  for (let i = 0; i < artists.length && life.alive; i++) {
    ui.hud("Round", `3 · ${i + 1}/3`);
    const ar = artists[i];
    const list = h("ol", { class: "clues" });
    const more = h("button", { class: "btn secondary" }, "Show another clue");
    const stage = h("div");
    const worth = h("div", { class: "meta" });
    ui.body.replaceChildren(h("div", { class: "panel" }, worth, list, stage, h("div", { class: "btn-row" }, more)));
    let shown = 0;
    const showClue = () => {
      list.append(h("li", {}, ar.clues[shown++]));
      worth.textContent = `Who's That? · worth ${[60, 40, 20][shown - 1]}`;
      if (shown >= ar.clues.length) more.remove();
    };
    showClue();
    more.onclick = showClue;
    const r = await askChoice(stage, { q: "Who is it?", a: ar.a, w: ar.w });
    more.remove();
    const used = shown;
    // Reveal any clues they skipped so they learn something.
    while (shown < ar.clues.length) list.append(h("li", {}, ar.clues[shown++]));
    const pts = r.correct ? [60, 40, 20][used - 1] : 0;
    score += pts; tally[2] += pts;
    if (pts) stage.querySelector(".feedback").firstChild.textContent = `Correct! +${pts}`;
    ui.hud("Score", score);
    await sleep(2200);
  }
  if (!life.alive) return;
  results(ui.body, game, score, {
    lines: [`Music Trivia ${tally[0]} · Name the Decade ${tally[1]} · Who's That? ${tally[2]}`],
    onAgain: () => play(root, game),
  });
}

