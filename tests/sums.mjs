// The sums in Sum of the Gods (site/js/lib/sums.js): thousands of each kind, and every one has to have an answer. Usage: node tests/sums.mjs
import { zeusNumber, sumsFor, hydraBlocks, replay, useful, work, LEVELS } from "../site/js/lib/sums.js";
const bad = new Set(), check = (ok, what) => { if (!ok) bad.add(what); }, t0 = Date.now(); let n = 0, slow = 0;
/** Works a printed sum out from its text, so a wrong answer in the generator can't agree with itself. */
const solve = (q) => { const p = /^(\d+)% of (\d+)$/.exec(q); return p ? p[1] * p[2] / 100 : Function(`return ${q.replaceAll("−", "-").replaceAll("×", "*").replaceAll("÷", "/").replaceAll("²", "**2")}`)(); };
for (let i = 0; i < 1200; i++) for (let t = 0; t < 4; t++) {
  const s = performance.now(), z = zeusNumber(t); slow = Math.max(slow, performance.now() - s); n++;
  check(z.blocks.length === 6 && new Set(z.blocks).size === 6, "Zeus: six different blocks"); check(replay(z.blocks, z.how) === z.target, `Zeus: ${z.target} cannot be made from ${z.blocks}`); check(z.target >= [20, 100, 200, 300][t] && z.target <= [99, 300, 600, 900][t], `Zeus: turn ${t} target ${z.target}`);
}
for (let i = 0; i < 4000; i++) { const used = new Set(), seen = []; for (let t = 0; t < 5; t++) { const s = sumsFor(t, used); for (const { id } of LEVELS) { const { q, a } = s[id]; seen.push(q); n++; check(solve(q) === a, `${id}: ${q} is not ${a}`); check(Number.isInteger(a) && a > 0 && a < 1000, `${id}: ${q} = ${a}`); } } check(new Set(seen).size === 15, "the same sum twice in one game"); }
for (let i = 0; i < 400; i++) { const h = hydraBlocks(), on = []; for (let k = 0; k < 7; k++) { const v = h.next(on); n++; check(v && replay(h.blocks, h.how.get(v)) === v, `Hydra: ${v} from ${h.blocks}`); check(!on.includes(v) && !h.blocks.includes(v) && v < 100, `Hydra: ${v} is already there`); on.push(v); } }
check(replay([5, 3], [[5, "+", 5]]) === null, "a block used twice"); check(replay([5, 3], [[3, "−", 5]]) === null, "below zero"); check(replay([7, 2], [[7, "÷", 2]]) === null, "half an answer"); check(replay([5, 3, 2], [[5, "+", 3], [8, "×", 2]]) === 16, "8 x 2"); check(replay([5], "x") === null && replay([5, 3], [null]) === null, "rubbish from a phone"); check(work(6, "÷", 0) === null, "divided by nothing");
check(JSON.stringify(useful([[9, "+", 1], [5, "×", 3], [15, "−", 2]])) === '[[5,"×",3],[15,"−",2]]', "useful steps");
console.log(`${n} sums in ${((Date.now() - t0) / 1000).toFixed(1)} s, the slowest took ${slow.toFixed(0)} ms`); if (bad.size) { console.error([...bad].slice(0, 20).join("\n")); process.exit(1); } console.log("The sums: all good");
