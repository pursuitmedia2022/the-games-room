// Roulette: a single-zero wheel and the whole betting table on the TV (Kevin 2026-12-05).
// Everyone places as many chips as they like, on numbers, columns, dozens or the even-money boxes,
// and the chips show up on the table in each player's colour as they go down. Then the wheel spins.
// Numbers pay 35 to 1, columns and dozens 2 to 1, the rest evens. Play chips only.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, timerBar, collect, party } from "../../lib/party.js";
import { wait } from "../../lib/tablegame.js";
import { chipEl } from "../../lib/cards.js";
import { badge } from "../../lib/players.js";
import { sitDown, inPlay, casinoHud, settle, casinoLines, ROUNDS, FREE } from "../../lib/casino.js";
import { SPOT, SPOTS, boardEl, colour, spotName } from "../../lib/rboard.js";

export const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
export { colour };
const CHIPS = [10, 25, 50, 100];
const BET_MS = 60_000;
const staked = (p) => [...p.bets.values()].reduce((a, b) => a + b, 0);

function wheelSvg() {
  const seg = 360 / 37, R = 100;
  const pt = (a, r) => [R + r * Math.sin((a * Math.PI) / 180), R - r * Math.cos((a * Math.PI) / 180)];
  let s = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="99" fill="#3a2414" stroke="#c9a466" stroke-width="2"/><g class="spin">`;
  WHEEL.forEach((n, i) => {
    const a0 = i * seg - seg / 2, a1 = a0 + seg;
    const [x0, y0] = pt(a0, 92), [x1, y1] = pt(a1, 92), [x2, y2] = pt(a1, 64), [x3, y3] = pt(a0, 64);
    const fill = colour(n) === "red" ? "#c8102e" : colour(n) === "black" ? "#111" : "#1d7a43";
    s += `<path d="M${x0},${y0} A92,92 0 0 1 ${x1},${y1} L${x2},${y2} A64,64 0 0 0 ${x3},${y3}Z" fill="${fill}" stroke="#c9a466" stroke-width=".5"/>`;
    const [tx, ty] = pt(i * seg, 81);
    s += `<text x="${tx}" y="${ty}" fill="#fff" font-size="7" font-weight="700" font-family="Open Sans, sans-serif" text-anchor="middle" dominant-baseline="central" transform="rotate(${i * seg} ${tx} ${ty})">${n}</text>`;
  });
  s += `<circle cx="100" cy="100" r="64" fill="#5a3a20"/><circle cx="100" cy="100" r="46" fill="#3a2414" stroke="#c9a466" stroke-width="1.5"/>`;
  for (let k = 0; k < 8; k++) { const [x, y] = pt(k * 45, 40); s += `<line x1="100" y1="100" x2="${x}" y2="${y}" stroke="#c9a466" stroke-width="3" stroke-linecap="round"/>`; }
  s += `<circle cx="100" cy="100" r="9" fill="#e2c07f"/></g><path d="M100,4 l-5,-4 h10z" fill="#e2c07f"/></svg>`;
  return s;
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["Pick a chip, then put it on the table: a number, a column, a dozen, red or black, odd or even, high or low. Bet as many spots as you like.", "Everyone's chips show on the table in their colour. Press Spin (or Done on your phone) when you're set.", "Numbers pay 35 to 1, columns and dozens 2 to 1, everything else evens. " + FREE],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const partyMode = isParty(players);
  sitDown(players);
  const history = [];
  let round = 0, turn = 0;
  const wheel = h("div", { class: "rl-wheel" });
  wheel.innerHTML = wheelSvg();
  wheel.append(h("div", { class: "rl-ball" }));

  while (round < ROUNDS && inPlay(players).length && life.alive) {
    round++;
    casinoHud(ui, players, round);
    const table = inPlay(players);
    table.forEach((p) => { p.bets = new Map(); p.chip = 25; p.ready = false; });
    const me = partyMode ? null : table[0];
    let win = null;
    const boardBox = h("div", { class: "rl-board" });
    const seats = h("div", { class: "seats rl-seats" });
    const acts = h("div", { class: "tg-actbar" });
    const hist = h("div", { class: "rl-hist", "aria-label": "Last numbers" }, history.slice(-10).map((n) => h("span", { class: colour(n) }, n)));
    ui.body.replaceChildren(h("div", { class: "panel rl-wrap" }, h("div", { class: "tg-center" }, wheel, hist), h("div", { class: "tg-table" }, boardBox, seats, acts)));
    const chipsOnTable = () => {
      const m = new Map();
      for (const p of table) for (const [id, amt] of p.bets) { if (!m.has(id)) m.set(id, []); m.get(id).push({ c: `var(${p.color})`, amt }); }
      return m;
    };
    const place = (p, id) => {
      if (!SPOT[id] || staked(p) + p.chip > p.score) return false;
      p.bets.set(id, (p.bets.get(id) || 0) + p.chip);
      return true;
    };
    const draw = (onSpot) => {
      boardBox.replaceChildren(boardEl({ chips: chipsOnTable(), onSpot, win }));
      seats.replaceChildren(...table.map((p) => h("div", { class: "seat" + (p.ready ? " done" : "") }, badge(p),
        h("div", { class: "seat-sub" }, staked(p) ? `${staked(p).toLocaleString()} on ${p.bets.size} spot${p.bets.size > 1 ? "s" : ""}` : "No bets yet", p.ready ? h("span", { class: "seat-note" }, " · Ready") : null))));
    };

    // ---- bets ----
    if (me) {
      await new Promise((resolve) => {
        const chipRow = h("div", { class: "rl-chips", role: "group", "aria-label": "Chip value" });
        const spin = h("button", { class: "btn tg-btn", disabled: true, onclick: () => resolve() }, "Spin");
        const clear = h("button", { class: "btn tg-btn alt", onclick: () => { me.bets.clear(); refresh(); } }, "Clear bets");
        const paintChips = () => chipRow.replaceChildren(h("span", { class: "tg-lbl" }, "Chip"), ...CHIPS.map((v) => chipEl(v, { sel: v === me.chip, onPick: () => { me.chip = v; paintChips(); } })));
        const refresh = () => { draw((id) => { if (place(me, id)) refresh(); }); spin.disabled = !me.bets.size; };
        paintChips();
        acts.replaceChildren(chipRow, h("div", { class: "tg-actions" }, clear, spin));
        refresh();
        boardBox.querySelector(".rspot")?.focus({ preventScroll: true });
        window.addEventListener("gamesroom:leave", () => resolve(), { once: true });
      });
    } else {
      draw(null);
      const bar = timerBar(); acts.replaceChildren(bar.el, h("p", { class: "tg-sub" }, "Place your bets on your phone"));
      // Each phone sends its bets as they change, so the chips land on the TV's table straight away.
      const onLive = (e) => {
        const { pid, msg } = e.detail;
        const p = table.find((x) => x.id === pid);
        if (!p || !msg || msg.t !== "bets" || p.ready) return;
        p.bets = new Map();
        for (const [id, amt] of Object.entries(msg.bets || {})) if (SPOT[id] && amt > 0 && staked(p) + amt <= p.score) p.bets.set(id, Math.round(amt));
        draw(null);
      };
      party.room.addEventListener("from", onLive);
      await Promise.all(table.map((p, k) => collect([p], { kind: "rboard", q: "Place your bets", chips: CHIPS, score: p.score }, { ms: BET_MS, bar: k ? null : bar, onAnswer: (pid, v) => {
        onLive({ detail: { pid, msg: { t: "bets", bets: v } } }); p.ready = true; draw(null);
      } })));
      party.room.removeEventListener("from", onLive);
    }
    if (!life.alive) return;
    if (!table.some((p) => p.bets.size)) { acts.replaceChildren(h("p", { class: "tg-sub" }, "No bets this spin.")); }
    draw(null);
    acts.replaceChildren(h("p", { class: "tg-sub" }, "No more bets!"));
    phoneWait("No more bets! Watch the wheel…");
    // Spin: the wheel turns so the winning pocket stops under the marker at the top.
    const n = WHEEL[Math.floor(Math.random() * 37)];
    const i = WHEEL.indexOf(n);
    turn += 360 * (5 + Math.floor(Math.random() * 2)) + ((-(i * 360) / 37 - turn) % 360 + 360) % 360;
    const spinG = wheel.querySelector(".spin");
    spinG.style.transition = "transform 5.5s cubic-bezier(.12,.6,.15,1)";
    spinG.style.transform = `rotate(${turn}deg)`;
    await wait(5800);
    if (!life.alive) return;
    history.push(n);
    win = n;
    draw(null);
    const wins = new Map();
    for (const p of table) {
      let w = 0;
      for (const [id, amt] of p.bets) w += SPOT[id].hit(n) ? amt * SPOT[id].pays : -amt;
      if (p.bets.size) wins.set(p.id, w);
    }
    const hits = me ? [...me.bets.keys()].filter((id) => SPOT[id].hit(n)).map(spotName) : [];
    const mw = me ? wins.get(me.id) || 0 : 0;
    acts.replaceChildren(h("div", { class: "tg-center" }, h("span", { class: "rl-result " + colour(n) }, n)));
    settle(table, acts, wins, partyMode ? "" : mw > 0 ? `${n} ${colour(n)}! ${hits.join(", ")} won. You're up ${mw.toLocaleString()} chips!` : mw < 0 ? `${n} ${colour(n)}.${hits.length ? ` ${hits.join(", ")} won, but` : ""} You're down ${(-mw).toLocaleString()} chips.` : `${n} ${colour(n)}. You broke even.`);
    casinoHud(ui, players, round);
    await nextOrAuto(acts, players, round < ROUNDS ? "Next spin" : "See scores", 7000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: casinoLines(players, round), onAgain: () => play(root, game) });
}
export { SPOTS };
