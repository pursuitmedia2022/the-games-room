// Timeline: 6 rounds. Tap four events from oldest to newest. 20 points per event in the right slot, +20 for a perfect round.
import { h, shuffle, lifecycle, timerBar } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../lib/ui.js";
import { gamePlayers, isParty, roundLine, phoneWait, collect } from "../lib/party.js";
import { statusRow } from "../lib/rounds.js";
import { answerChip } from "../lib/chips.js";
import { addArt } from "../lib/comic.js";
import { quizSide } from "../lib/qside.js";
import { dress, lookFelt } from "../lib/looks.js";
import { EVENTS, fmtYear } from "../data/timeline.js";

const ROUNDS = 6;

function drawFour(pool) {
  // The first four events in the pool (freshest first) whose years are at least 3 apart, so it's fair.
  const four = [];
  for (const e of pool) {
    if (four.every((x) => Math.abs(x.y - e.y) >= 3)) four.push(e);
    if (four.length === 4) return shuffle(four);
  }
  return shuffle(pool).slice(0, 4);
}

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("time");
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["6 rounds of four events.", "Tap them in order, oldest first (on your phone in a party game). Tap a placed one again to take it back.", "20 points for each one in the right spot, plus 20 for a perfect round."],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  const MS = 45_000;
  players.forEach((p) => (p.perfect = 0));
  let pool = fresh("time", EVENTS, (e) => e.e);
  scoreHud(ui, players);
  const grade = (order, truth) => order.filter((ev, k) => truth[k] === ev).length;

  for (let r = 0; r < ROUNDS && life.alive; r++) {
    ui.hud("Round", `${r + 1} of ${ROUNDS}`);
    if (pool.length < 4) pool = fresh("time", EVENTS, (e) => e.e);
    const four = drawFour(pool);
    markSeen("time", four, (e) => e.e);
    pool = pool.filter((e) => !four.includes(e));
    const truth = four.slice().sort((a, b) => a.y - b.y);
    const picked = [];
    let look = null;
    const lock = h("button", { class: "btn", disabled: true }, "Lock it in");
    // Kevin 2026-12-08: the events are chip answers like the other quizzes (A-D chip, gold order number on the right).
    const rows = four.map((ev, n) => {
      const slot = h("span", { class: "slot" }, "");
      const yr = h("span", { class: "year" }, "");
      const row = h(party ? "div" : "button", { class: "answer tl-ev" + (party ? " static" : "") }, answerChip(n, "key"), h("span", { class: "label" }, ev.e), yr, slot);
      row.onclick = () => {
        if (party) return;
        const at = picked.indexOf(ev);
        if (at >= 0) picked.splice(at, 1); else if (picked.length < 4) picked.push(ev);
        rows.forEach((x) => {
          const k = picked.indexOf(x.ev);
          x.row.classList.toggle("placed", k >= 0);
          x.slot.textContent = k >= 0 ? k + 1 : "";
        });
        lock.disabled = picked.length !== 4;
        look?.place(picked);
      };
      return { ev, row, slot, yr };
    });
    const fb = h("div", { class: "feedback" });
    const status = statusRow();
    const bar = timerBar();
    const panel = h("div", { class: "panel" },
      party ? bar.el : null,
      h("div", { class: "meta" }, "Oldest first"),
      h("p", { class: "question" }, party ? "Put these in order on your phone" : "Put these in order"),
      h("div", { class: "answers events tl-list" }, rows.map((x) => x.row)),
      party ? status : null,
      fb,
      party ? null : h("div", { class: "btn-row" }, lock));
    addArt(panel, "timeline history clock " + four.map((e) => e.e).join(" "), "history"); quizSide(panel, players);
    ui.body.replaceChildren(panel);
    look = dress(panel, "timeline", { players, events: four, rows, party, fmtYear });

    const orders = new Map();
    if (party) {
      const ans = await collect(players, { kind: "order", q: "Oldest first", items: four.map((e) => e.e) }, { ms: MS, status, bar });
      for (const p of players) {
        const a = ans.get(p.id);
        orders.set(p.id, Array.isArray(a?.value) && a.value.length === 4 ? a.value.map((k) => four[k]) : []);
      }
    } else {
      await new Promise((res) => (lock.onclick = res));
      lock.parentElement.remove();
      orders.set(players[0].id, picked.slice());
    }
    if (!life.alive) return;
    // Reveal: years, and the true order.
    rows.forEach((x) => { if (x.row.disabled !== undefined) x.row.disabled = true; x.yr.textContent = fmtYear(x.ev.y); });
    const box = panel.querySelector(".events");
    if (!look?.stage.isConnected) truth.forEach((ev) => box.append(rows.find((x) => x.ev === ev).row));
    const line = new Map();
    for (const p of players) {
      const good = grade(orders.get(p.id), truth);
      const pts = good * 20 + (good === 4 ? 20 : 0);
      if (good === 4) p.perfect++;
      p.score += pts;
      line.set(p.id, { ok: good === 4, pts });
    }
    if (party) {
      rows.forEach((x, k) => x.slot.textContent = truth.indexOf(x.ev) + 1);
      panel.insertBefore(roundLine(players, line), fb);
    } else {
      const mine = orders.get(players[0].id);
      rows.forEach((x) => x.row.classList.add(mine.indexOf(x.ev) === truth.indexOf(x.ev) ? "correct" : "wrong"));
      const good = grade(mine, truth), pts = line.get(players[0].id).pts;
      fb.className = "feedback " + (good === 4 ? "good" : good >= 2 ? "" : "bad");
      fb.textContent = good === 4 ? `Perfect! +${pts}` : `${good} of 4 in the right place. +${pts}`;
    }
    scoreHud(ui, players);
    phoneWait("Next round coming up…");
    await nextOrAuto(panel, players, r + 1 < ROUNDS ? "Next round" : "Final scores", 6000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, {
    lines: party ? [] : [`${players[0].perfect} perfect round${players[0].perfect === 1 ? "" : "s"}.`],
    onAgain: () => play(root, game),
  });
}
