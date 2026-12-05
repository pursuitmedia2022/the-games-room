// Roulette: a single-zero wheel. Each spin, everyone picks a bet and a stake, then the wheel spins on the TV.
// Red/Black, Odd/Even, 1-18/19-36 pay evens; dozens pay 2 to 1; a single number pays 35 to 1. Play chips only.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, timerBar } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { sitDown, inPlay, placeBets, casinoHud, seat, settle, casinoLines, ROUNDS, FREE } from "../../lib/casino.js";

export const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const colour = (n) => (n === 0 ? "green" : REDS.has(n) ? "red" : "black");
const BETS = [
  { id: "red", label: "Red", style: "red", pays: 1, hit: (n) => colour(n) === "red" },
  { id: "black", label: "Black", style: "black", pays: 1, hit: (n) => colour(n) === "black" },
  { id: "odd", label: "Odd", pays: 1, hit: (n) => n > 0 && n % 2 === 1 },
  { id: "even", label: "Even", pays: 1, hit: (n) => n > 0 && n % 2 === 0 },
  { id: "low", label: "1 to 18", pays: 1, hit: (n) => n >= 1 && n <= 18 },
  { id: "high", label: "19 to 36", pays: 1, hit: (n) => n >= 19 },
  { id: "d1", label: "1st 12", pays: 2, hit: (n) => n >= 1 && n <= 12 },
  { id: "d2", label: "2nd 12", pays: 2, hit: (n) => n >= 13 && n <= 24 },
  { id: "d3", label: "3rd 12", pays: 2, hit: (n) => n >= 25 },
  { id: "num", label: "A number (35 to 1)", style: "alt", pays: 35 },
];
const betName = (p) => (p.pick === "num" ? `Number ${p.num}` : BETS.find((b) => b.id === p.pick).label);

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
    rules: ["Pick a bet: a colour, odd or even, high or low, a dozen, or one lucky number.", "Choose your stake, then watch the wheel spin.", "Evens bets pay 1 to 1, dozens 2 to 1, a single number 35 to 1. " + FREE],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  sitDown(players);
  const ms = party ? 30_000 : 0;
  const history = [];
  let round = 0, turn = 0;
  const wheel = h("div", { class: "rl-wheel" });
  wheel.innerHTML = wheelSvg();
  wheel.append(h("div", { class: "rl-ball" }));
  while (round < ROUNDS && inPlay(players).length && life.alive) {
    round++;
    casinoHud(ui, players, round);
    const table = inPlay(players);
    table.forEach((p) => { p.pick = ""; p.num = null; p.bet = 0; });
    const area = h("div", { class: "tg-table" }), acts = h("div", { class: "tg-actbar" });
    const hist = h("div", { class: "rl-hist", "aria-label": "Last numbers" }, history.slice(-12).map((n) => h("span", { class: colour(n) }, n)));
    const seats = () => h("div", { class: "seats" }, table.map((p) => seat(p, null, p.pick ? betName(p) : "")));
    let seatBox = seats();
    area.append(seatBox, acts);
    ui.body.replaceChildren(h("div", { class: "panel rl-wrap" }, h("div", { class: "tg-center" }, wheel, hist), area));
    const redraw = () => { const n = seats(); seatBox.replaceWith(n); seatBox = n; };
    const b1 = ms ? timerBar() : null; acts.append(b1 ? b1.el : h("span"));
    const picks = await choose(table, acts, { q: "Place your bet", ms, bar: b1, buttons: BETS.map(({ id, label, style }) => ({ id, label, style })) });
    if (!life.alive) return;
    table.forEach((p) => (p.pick = picks.get(p.id) || "red"));
    const numbers = table.filter((p) => p.pick === "num");
    if (numbers.length) {
      acts.replaceChildren(ms ? timerBar().el : h("span"));
      const nums = await choose(numbers, acts, { q: "Pick your number", ms, cls: "nums",
        buttons: [...Array(37).keys()].map((n) => ({ id: String(n), label: String(n), style: "num " + colour(n) })) });
      numbers.forEach((p) => (p.num = Number(nums.get(p.id) ?? 17)));
    }
    redraw();
    acts.replaceChildren(ms ? timerBar().el : h("span"));
    await placeBets(table, acts, { ms, q: "Your stake" });
    if (!life.alive) return;
    redraw();
    acts.replaceChildren(h("p", { class: "tg-sub" }, "No more bets!"));
    phoneWait("No more bets! Watch the wheel…");
    // Spin: the wheel turns so the winning pocket stops under the marker at the top.
    const n = WHEEL[Math.floor(Math.random() * 37)];
    const i = WHEEL.indexOf(n);
    turn += 360 * (5 + Math.floor(Math.random() * 2)) + ((-(i * 360) / 37 - turn) % 360 + 360) % 360;
    const spin = wheel.querySelector(".spin");
    spin.style.transition = "transform 5.5s cubic-bezier(.12,.6,.15,1)";
    spin.style.transform = `rotate(${turn}deg)`;
    await wait(5800);
    if (!life.alive) return;
    history.push(n);
    const wins = new Map();
    for (const p of table) {
      const b = BETS.find((x) => x.id === p.pick);
      const hit = p.pick === "num" ? p.num === n : b.hit(n);
      wins.set(p.id, hit ? p.bet * b.pays : -p.bet);
    }
    const mw = wins.get(table[0].id);
    acts.replaceChildren(h("div", { class: "tg-center" }, h("span", { class: "rl-result " + colour(n) }, n), h("p", { class: "tg-sub" }, `${n} ${colour(n)}`)));
    settle(table, acts, wins, party ? "" : mw > 0 ? `${n} ${colour(n)}! You win ${mw.toLocaleString()} chips!` : `${n} ${colour(n)}. You lose ${-mw} chips.`);
    casinoHud(ui, players, round);
    await nextOrAuto(acts, players, round < ROUNDS ? "Next spin" : "See scores", 6000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: casinoLines(players, round), onAgain: () => play(root, game) });
}
