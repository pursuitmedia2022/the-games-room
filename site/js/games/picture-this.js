// Picture This: a picture sits under 16 tiles that clear one by one. Answer early for more points (up to 160 a round).
// Party: everyone locks in on their phone; your points depend on how many tiles were left when you locked in.
import { h, shuffle, countdown, lifecycle, tens } from "../lib/util.js";
import { deal } from "../lib/fresh.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../lib/ui.js";
import { gamePlayers, isParty, roundLine, phoneWait } from "../lib/party.js";
import { choiceRound } from "../lib/rounds.js";
import { PICTURES } from "../data/pictures.js";

const ROUNDS = 10;
const TILES = 16;
const TILE_MS = 1400;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["10 pictures, each hidden under 16 tiles.", "A tile clears every second. Lock in your answer early for more points.", "Each tile still covering the picture is worth 10 points."],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  const deck = deal("pic", PICTURES, ROUNDS, (x) => x.a);
  scoreHud(ui, players);

  for (let i = 0; i < deck.length && life.alive; i++) {
    const pic = deck[i];
    ui.hud("Round", `${i + 1} of ${deck.length}`);
    const tiles = Array.from({ length: TILES }, () => h("div", { class: "tile" }));
    const order = shuffle(tiles.map((_, k) => k));
    const stage = h("div");
    const panel = h("div", { class: "panel" },
      h("div", { class: "reveal-wrap", "aria-label": "Hidden picture" },
        h("div", { class: "pic", "aria-hidden": "true" }, pic.img ? h("img", { src: pic.img, alt: "" }) : pic.p),
        h("div", { class: "tiles" }, tiles)),
      stage);
    ui.body.replaceChildren(panel);
    // First tiles clear straight away so there's something to look at.
    let shown = 0;
    const clear = () => { if (shown < TILES) tiles[order[shown++]].classList.add("off"); };
    clear(); clear();
    let lastStep = 0;
    const total = TILE_MS * (TILES + 2);
    let endRound;
    const until = new Promise((r) => (endRound = r));
    const t0 = Date.now();
    const t = life.track(countdown(total, (left) => {
      const step = Math.floor((total - left) / TILE_MS);
      while (lastStep < step) { lastStep++; clear(); }
    }, () => endRound()));
    const hiddenAt = new Map();
    const res = await choiceRound(players, stage, { q: "What's in the picture?", a: pic.a, w: pic.w }, {
      art: false, life, until, onBuzz: (pid) => hiddenAt.has(pid) || hiddenAt.set(pid, TILES - shown), onAnswer: (pid) => hiddenAt.has(pid) || hiddenAt.set(pid, TILES - shown),
      phone: () => ({ look: "buzzer", drain: { pts: 10 * (TILES - shown), step: 10, every: TILE_MS, min: 10 }, ms: total - (Date.now() - t0) }),
    });
    t.stop();
    if (!life.alive) return;
    tiles.forEach((x) => x.classList.add("off"));
    const line = new Map();
    for (const p of players) {
      const r = res.get(p.id);
      const pts = r.ok ? tens(10 * Math.max(1, hiddenAt.get(p.id) || 0)) : 0;
      p.score += pts;
      line.set(p.id, { ok: r.ok, pts });
    }
    if (party) stage.append(roundLine(players, line));
    else if (res.get(players[0].id).ok) stage.querySelector(".feedback").firstChild.textContent = `Correct! +${line.get(players[0].id).pts}`;
    scoreHud(ui, players);
    phoneWait("Next picture coming up…");
    await nextOrAuto(panel, players, i + 1 < deck.length ? "Next" : "Final scores", 4000, 1500);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { onAgain: () => play(root, game) });
}
