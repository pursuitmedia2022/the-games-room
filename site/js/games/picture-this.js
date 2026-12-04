// Picture This: a picture sits under 16 tiles that clear one by one. Answer early for more points (up to 160 a round).
import { h, shuffle, countdown, lifecycle, sleep, tens } from "../lib/util.js";
import { shell, intro, results, askChoice } from "../lib/ui.js";
import { PICTURES } from "../data/pictures.js";

const ROUNDS = 10;
const TILES = 16;
const TILE_MS = 900;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["10 pictures, each hidden under 16 tiles.", "A tile clears every second. Lock in your answer early for more points.", "Each tile still covering the picture is worth 10 points."],
  });
  if (!life.alive) return;
  const deck = shuffle(PICTURES).slice(0, ROUNDS);
  let score = 0, right = 0;
  ui.hud("Score", 0);

  for (let i = 0; i < deck.length && life.alive; i++) {
    const pic = deck[i];
    ui.hud("Round", `${i + 1}/${deck.length}`);
    const tiles = Array.from({ length: TILES }, () => h("div", { class: "tile" }));
    const order = shuffle(tiles.map((_, k) => k));
    const stage = h("div");
    ui.body.replaceChildren(h("div", { class: "panel" },
      h("div", { class: "reveal-wrap", "aria-label": "Hidden picture" },
        h("div", { class: "pic", "aria-hidden": "true" }, pic.img ? h("img", { src: pic.img, alt: "" }) : pic.p),
        h("div", { class: "tiles" }, tiles)),
      stage));
    // First tiles clear straight away so there's something to look at.
    let shown = 0;
    const clear = () => { if (shown < TILES) tiles[order[shown++]].classList.add("off"); };
    clear(); clear();
    let lastStep = 0;
    const ask = askChoice(stage, { q: "What's in the picture?", a: pic.a, w: pic.w });
    const total = TILE_MS * (TILES + 2);
    const t = life.track(countdown(total, (left) => {
      const step = Math.floor((total - left) / TILE_MS);
      while (lastStep < step) { lastStep++; clear(); }
    }, () => ask.stop()));
    const r = await ask;
    t.stop();
    if (!life.alive) return;
    const hidden = TILES - shown;
    tiles.forEach((x) => x.classList.add("off"));
    if (r.correct) {
      const pts = tens(10 * Math.max(1, hidden));
      score += pts; right++;
      stage.querySelector(".feedback").textContent = `Correct! +${pts}`;
    }
    ui.hud("Score", score);
    await sleep(1500);
  }
  if (!life.alive) return;
  results(ui.body, game, score, { lines: [`${right} of ${deck.length} pictures named.`], onAgain: () => play(root, game) });
}
