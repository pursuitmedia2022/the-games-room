// Timeline: 6 rounds. Tap four events from oldest to newest. 20 points per event in the right slot, +20 for a perfect round.
import { h, shuffle, lifecycle } from "../lib/util.js";
import { shell, intro, results, nextButton } from "../lib/ui.js";
import { EVENTS, fmtYear } from "../data/timeline.js";

const ROUNDS = 6;

function drawFour(pool) {
  // Four events with distinct years, at least 3 years apart so it's fair.
  for (let tries = 0; tries < 50; tries++) {
    const four = shuffle(pool).slice(0, 4);
    const ys = four.map((e) => e.y).sort((a, b) => a - b);
    if (ys.every((y, i) => i === 0 || y - ys[i - 1] >= 3)) return four;
  }
  return shuffle(pool).slice(0, 4);
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["6 rounds of four events.", "Tap them in order, oldest first. Tap a placed one again to take it back.", "20 points for each one in the right spot, plus 20 for a perfect round."],
  });
  if (!life.alive) return;
  let score = 0, perfect = 0;
  let pool = shuffle(EVENTS);
  ui.hud("Score", 0);

  for (let r = 0; r < ROUNDS && life.alive; r++) {
    ui.hud("Round", `${r + 1}/${ROUNDS}`);
    if (pool.length < 4) pool = shuffle(EVENTS);
    const four = drawFour(pool);
    pool = pool.filter((e) => !four.includes(e));
    const picked = [];
    const lock = h("button", { class: "btn", disabled: true }, "Lock it in");
    const rows = four.map((ev) => {
      const slot = h("span", { class: "slot" }, "");
      const yr = h("span", { class: "year" }, "");
      const row = h("button", { class: "event" }, slot, h("span", {}, ev.e), yr);
      row.onclick = () => {
        const at = picked.indexOf(ev);
        if (at >= 0) picked.splice(at, 1); else if (picked.length < 4) picked.push(ev);
        rows.forEach((x) => {
          const k = picked.indexOf(x.ev);
          x.row.classList.toggle("placed", k >= 0);
          x.slot.textContent = k >= 0 ? k + 1 : "";
        });
        lock.disabled = picked.length !== 4;
      };
      return { ev, row, slot, yr };
    });
    const fb = h("div", { class: "feedback" });
    const panel = h("div", { class: "panel" },
      h("div", { class: "meta" }, "Oldest first"),
      h("p", { class: "question" }, "Put these in order"),
      h("div", { class: "events" }, rows.map((x) => x.row)),
      fb,
      h("div", { class: "btn-row" }, lock));
    ui.body.replaceChildren(panel);

    await new Promise((res) => (lock.onclick = res));
    if (!life.alive) return;
    lock.parentElement.remove();
    const truth = four.slice().sort((a, b) => a.y - b.y);
    let good = 0;
    rows.forEach((x) => {
      x.row.disabled = true;
      const ok = picked.indexOf(x.ev) === truth.indexOf(x.ev);
      if (ok) good++;
      x.row.classList.add(ok ? "correct" : "wrong");
      x.yr.textContent = fmtYear(x.ev.y);
    });
    // Show the true order.
    const box = panel.querySelector(".events");
    truth.forEach((ev) => box.append(rows.find((x) => x.ev === ev).row));
    const pts = good * 20 + (good === 4 ? 20 : 0);
    if (good === 4) perfect++;
    score += pts;
    ui.hud("Score", score);
    fb.className = "feedback " + (good === 4 ? "good" : good >= 2 ? "" : "bad");
    fb.textContent = good === 4 ? `Perfect! +${pts}` : `${good} of 4 in the right place. +${pts}`;
    await nextButton(panel, r + 1 < ROUNDS ? "Next round" : "See score");
  }
  if (!life.alive) return;
  results(ui.body, game, score, { lines: [`${perfect} perfect round${perfect === 1 ? "" : "s"}.`], onAgain: () => play(root, game) });
}
