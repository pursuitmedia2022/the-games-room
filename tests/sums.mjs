// The sums in Sum of the Gods (site/js/lib/sums.js): thousands of each kind, and every one has to have an answer. Usage: node tests/sums.mjs
import { flapSum, POT, horseFor, billFor, arrowsFor, prime, suspects, midas, along, timesFirst, tabletFor, fewest, fareFor, slices, sundial, platforms, drawGame, ROUNDS, FINALS, HOST, zeusNumber, sumsFor, PLATES, weigh, liftFor, riddleFor, floodSums, couples, replay, useful, work, LEVELS } from "../site/js/lib/sums.js";
const bad = new Set(), check = (ok, what) => { if (!ok) bad.add(what); }, t0 = Date.now(); let n = 0, slow = 0;
/** Works a printed sum out from its text, so a wrong answer in the generator can't agree with itself. */
const solve = (q) => { const p = /^(\d+)% of (\d+)$/.exec(q); return p ? p[1] * p[2] / 100 : Function(`return ${q.replaceAll("−", "-").replaceAll("×", "*").replaceAll("÷", "/").replaceAll("²", "**2")}`)(); };
for (let i = 0; i < 1200; i++) for (let t = 0; t < 4; t++) {
  const s = performance.now(), z = zeusNumber(t); slow = Math.max(slow, performance.now() - s); n++;
  check(z.blocks.length === 6 && new Set(z.blocks).size === 6, "Zeus: six different blocks"); check(replay(z.blocks, z.how) === z.target, `Zeus: ${z.target} cannot be made from ${z.blocks}`); check(z.target >= [20, 100, 200, 300][t] && z.target <= [99, 300, 600, 900][t], `Zeus: turn ${t} target ${z.target}`);
}
for (let i = 0; i < 4000; i++) { const used = new Set(), seen = []; for (let t = 0; t < 5; t++) { const s = sumsFor(t, used); for (const { id } of LEVELS) { const { q, a } = s[id]; seen.push(q); n++; check(solve(q) === a, `${id}: ${q} is not ${a}`); check(Number.isInteger(a) && a > 0 && a < 1000, `${id}: ${q} = ${a}`); } } check(new Set(seen).size === 15, "the same sum twice in one game"); }
for (let i = 0; i < 3000; i++) {
  const used = new Set(); for (let t = 0; t < 3; t++) { const { target, on } = liftFor(t, used); n++; check(weigh(on) === target && on.length === t + 2 && !PLATES.includes(target), `Hercules: ${target} from ${on}`); } check(used.size === 3, "Hercules: the same weight twice");
  for (let t = 0; t < 4; t++) { const { row, a, how } = riddleFor(t); n++; check(row.length === 4 && [...row, a].every((x) => Number.isInteger(x) && x > 0 && x < 1000) && how, `Athena: ${row}, ${a}`);
    const d = [row[1] - row[0], row[2] - row[1], row[3] - row[2]], e = a - row[3], l = [...row, a], ks = [0, 1, 2].map((k) => row[k + 1] / row[k]); // the answer has to follow from one of the tricks they are told about
    check(e === d[2] * 2 - d[1] || e / d[2] === d[2] / d[1] || l[4] === l[3] + l[2], `Athena: no reason for ${l}`); if (ks[0] === ks[1] && ks[1] === ks[2]) check(a / row[3] === ks[0], `Athena: ${l} looks like times ${ks[0]}`); if (d[0] === d[1] && d[1] === d[2]) check(e === d[0], `Athena: ${l} looks like plus ${d[0]}`); }
  const f = floodSums(); n += f.length; check(f.length === 40 && new Set(f.map(String)).size === 40, "Poseidon: 40 different sums"); for (const s of f) { const v = work(...s); check(v > 0 && v < 200, `Poseidon: ${s} = ${v}`); }
  const c = couples(14).flat(); n += 14; check(new Set(c).size === 28 && c.every((x) => c.filter((y) => x + y === 100).length === 1), `Aphrodite: ${c}`);
}
for (const x of [null, "x", [], [0, 0], [9], [1.5], ["0"], [-1]]) check(weigh(x) === null, `Hercules lifted ${JSON.stringify(x)}`);
check(replay([5, 3], [[5, "+", 5]]) === null, "a block used twice"); check(replay([5, 3], [[3, "−", 5]]) === null, "below zero"); check(replay([7, 2], [[7, "÷", 2]]) === null, "half an answer"); check(replay([5, 3, 2], [[5, "+", 3], [8, "×", 2]]) === 16, "8 x 2"); check(replay([5], "x") === null && replay([5, 3], [null]) === null, "rubbish from a phone"); check(work(6, "÷", 0) === null, "divided by nothing");
check(JSON.stringify(useful([[9, "+", 1], [5, "×", 3], [15, "−", 2]])) === '[[5,"×",3],[15,"−",2]]', "useful steps");
/* the bigger game */
for (let i = 0; i < 2000; i++) {
  const used = new Set(); for (let f = 1; f <= 5; f++) { const { q, a } = flapSum(f, used); n++; check(solve(q) === a && Number.isInteger(a) && a >= 0, `Sun: ${q} = ${a}`); }
  for (let t = 0; t < 5; t++) { const h = horseFor(t); n++; check(h && Object.keys(h).length > 0, "Horse"); const b = billFor(t); check(b && b.rows.length > 1, "Bill"); }
  for (let t = 0; t < 3; t++) { n += 6; const a = arrowsFor(t), s = suspects(t), m = midas(t), tb = tabletFor(t), fare = fareFor(t), sl = slices(t), d = sundial(t); check(a && s && m, "challenges");
    check(solve(tb.nums.map((x, k) => `${k ? tb.signs[k - 1] : ""}${x}`).join("")) === tb.v && along(tb.nums, tb.signs) === tb.v && timesFirst(tb.nums, tb.signs) === tb.v, `Tablet: ${tb.nums} ${tb.signs} = ${tb.v}`);
    check(fewest(fare).reduce((x, y) => x + y, 0) === fare, `Fare: ${fare}`); check(sl.list.every(([p, q], k) => k === sl.best || p / q < sl.list[sl.best][0] / sl.list[sl.best][1]), `Slices: ${JSON.stringify(sl)}`);
    check(new Set(d.list).size === 4 && d.a >= 0 && d.list.every((x) => /^(1[0-2]|[1-9]):[0-5]\d$/.test(x)), `Sundial: ${JSON.stringify(d)}`); }
  for (let t = 0; t < 8; t++) { const p = platforms(t); n++; check(p.list.length === 5 && new Set(p.list).size === 5 && p.list[p.right] === p.a && solve(p.q) === p.a, `Floor: ${JSON.stringify(p)}`); }
  const g = drawGame(), all = [...g.rounds, ...g.trials, g.final], next = drawGame(all); check(g.rounds.length === 2 && g.trials.length === 3 && new Set(all).size === 6 && FINALS.includes(g.final) && new Set(g.trials.map((k) => HOST[k])).size === 3, `Draw: ${all}`); check(next.rounds.every((k) => !g.rounds.includes(k)) && next.final !== g.final, `Two games running the same: ${all} then ${JSON.stringify(next)}`);
}
for (const [x, y] of [[2, true], [9, false], [51, false], [97, true], [91, false]]) check(prime(x) === y, `prime ${x}`);
console.log(`${n} sums in ${((Date.now() - t0) / 1000).toFixed(1)} s, the slowest took ${slow.toFixed(0)} ms`); if (bad.size) { console.error([...bad].slice(0, 20).join("\n")); process.exit(1); } console.log("The sums: all good");
