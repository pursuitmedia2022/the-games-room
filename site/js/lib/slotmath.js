// SLOTS maths (Kevin 2026-12-13): 5 reels x 3 rows, 10 lines (Old Silver: 3 reels, 1 line). Pure functions so they can be tested.
// Wild substitutes, coins pay arcade coins anywhere (3+), BONUS (Big Wheel) spins the wheel, jackpots drop at random.
const SPECIAL = new Set(["wild", "coin", "bonus"]);
const ROYAL = /^[AKQJT]$/;
export const LINES = [[1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2], [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [1, 0, 1, 2, 1]];
export const BETS = [10, 20, 50, 100, 250];
// Line pays for 3/4/5 in a row, best symbol first (times the bet per line).
const P5 = [[25, 75, 250], [20, 50, 150], [12, 30, 100], [10, 25, 60], [6, 15, 40], [5, 12, 25], [4, 10, 20], [3, 8, 15], [3, 6, 12]];
const W5 = [2, 3, 4, 5, 6, 7, 8, 9, 10];
// Old Silver: three of a kind pays (times the bet); any two cherries pay 2, one cherry pays 1.
const C3 = { seven: 100, bar2: 40, chipRed: 30, bar1: 20, bell: 15, cherry: 10 };
const CW = { seven: 2, bar2: 3, chipRed: 3, bar1: 4, bell: 5, cherry: 5 };
export const COIN_PAY = [0, 0, 0, 1, 3, 10]; // arcade coins for 3, 4, 5+ coin symbols anywhere
export const JP_ODDS = [1 / 40000, 1 / 6000, 1 / 900, 1 / 120]; // GRAND, MAJOR, MAXI, MINI at the biggest bet

export function model(t) {
  if (t.shape === "classic") {
    const syms = Object.keys(C3);
    return { classic: true, syms, weight: syms.map((k) => CW[k]), pay: Object.fromEntries(syms.map((k) => [k, [C3[k]]])), order: syms };
  }
  const reg = t.syms.filter((k) => !SPECIAL.has(k));
  const order = [...reg.filter((k) => !ROYAL.test(k)), ...reg.filter((k) => ROYAL.test(k))];
  const pay = {}, wt = {};
  order.forEach((k, r) => { pay[k] = P5[Math.min(r, P5.length - 1)]; wt[k] = W5[Math.min(r, W5.length - 1)]; });
  wt.wild = 2; // every 5-reel machine has a wild
  if (t.syms.includes("coin")) wt.coin = 1.2;
  if (t.syms.includes("bonus")) wt.bonus = 2.2;
  const syms = Object.keys(wt);
  return { classic: false, syms, weight: syms.map((k) => wt[k]), pay, order, scale: 1 };
}

const pickW = (m, rnd) => { const tot = m.weight.reduce((a, b) => a + b, 0); let x = rnd() * tot; for (let i = 0; i < m.syms.length; i++) { x -= m.weight[i]; if (x <= 0) return m.syms[i]; } return m.syms[0]; };
/** A fresh grid: grid[reel][row]. */
export function spinGrid(m, rnd = Math.random) {
  return Array.from({ length: m.classic ? 3 : 5 }, () => Array.from({ length: 3 }, () => pickW(m, rnd)));
}

/** Wins for a grid at a total bet. Returns { chips, coins, bonus, lines: [{ line, rows, n, sym, pay }] }. */
export function evaluate(m, g, bet) {
  const out = { chips: 0, coins: 0, bonus: false, lines: [] };
  if (m.classic) {
    const r = g.map((c) => c[1]);
    let x = 0;
    if (r[0] === r[1] && r[1] === r[2]) x = m.pay[r[0]][0];
    else { const ch = r.filter((k) => k === "cherry").length; x = ch === 2 ? 2 : ch === 1 && r[0] === "cherry" ? 1 : 0; }
    if (x) { out.chips = Math.round(bet * x * (m.scale || 1)); out.lines.push({ line: 0, rows: [1, 1, 1], n: 3, sym: r[0], pay: out.chips }); }
    return out;
  }
  const lb = bet / LINES.length;
  LINES.forEach((L, li) => {
    const cells = L.map((row, c) => g[c][row]);
    let sym = cells.find((k) => k !== "wild");
    if (sym === undefined) sym = m.order[0];
    if (SPECIAL.has(sym) && sym !== "wild") return;
    let n = 0;
    while (n < 5 && (cells[n] === sym || cells[n] === "wild")) n++;
    if (n >= 3 && m.pay[sym]) { const p = Math.round(m.pay[sym][n - 3] * lb * (m.scale || 1)); if (p > 0) { out.chips += p; out.lines.push({ line: li, rows: L, n, sym, pay: p }); } }
  });
  const coins = g.flat().filter((k) => k === "coin").length;
  out.coins = COIN_PAY[Math.min(5, coins)] || 0;
  out.coinCells = coins >= 3;
  out.bonus = g.flat().filter((k) => k === "bonus").length >= 3;
  return out;
}

/** Tune a machine's pays so line wins return about `target` of what's bet (jackpots and coins come on top). */
export function tune(m, target = 0.9, spins = 20000) {
  let s = 1234567;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  m.scale = 1;
  let back = 0;
  for (let i = 0; i < spins; i++) back += evaluate(m, spinGrid(m, rnd), 100).chips;
  m.scale = back ? target / (back / (spins * 100)) : 1;
  return m;
}

/** Did a jackpot drop on this spin? Returns the tier index (0 GRAND .. 3 MINI) or -1. Bigger bets, better odds. */
export function jackpotRoll(bet, rnd = Math.random) {
  const f = bet / BETS[BETS.length - 1];
  for (let i = 0; i < 4; i++) if (rnd() < JP_ODDS[i] * f) return i;
  return -1;
}
