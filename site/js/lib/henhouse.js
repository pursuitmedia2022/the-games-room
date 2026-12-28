// The sums of Don't Count Your Chickens (games/chickens.js): which prices are in the eggs, how many are cracked before each offer, and what
// the fox offers. No drawing here, so the test can check it on its own.
export const LOW = [1, 2, 5, 10, 20, 50, 100, 200, 300, 500, 750, 1000];
export const HIGH = [2000, 5000, 10_000, 20_000, 30_000, 50_000, 75_000, 100_000, 200_000, 300_000, 500_000, 1_000_000];
export const EGGS = 24, OFFERS = 7;
export const cash = (n) => "$" + n.toLocaleString("en-AU");

// Everybody keeps an egg, and one is left on the shelf for the end. The rest are cracked, fewer and fewer before each of the seven offers.
const SHAPE = [6, 5, 4, 3, 2, 1, 1]; // on your own: 22 eggs
/** How many eggs are cracked before each offer, for this many players. They add up to 23 less the number of players. */
export function rounds(players) {
  const want = EGGS - 1 - players, r = [...SHAPE];
  for (let over = r.reduce((a, b) => a + b, 0) - want; over > 0; over--) r[r.lastIndexOf(Math.max(...r))]--; // off the longest go, so they still get shorter
  return r;
}

const SHARE = [.24, .38, .52, .66, .8, .92, 1]; // the fox starts out mean
/** A price somebody would say out loud: 63,482 is 63,000. */
export function tidy(n) {
  if (n < 10) return Math.max(1, Math.floor(n));
  const step = 10 ** Math.floor(Math.log10(n)) / (n / 10 ** Math.floor(Math.log10(n)) < 2 ? 20 : 10);
  return Math.floor(Math.floor(n / Math.max(1, step)) * Math.max(1, step));
}
/** left = the prices still hidden; no = which offer, from 0; luck 0 to 1 moves it a few per cent. Never more than the best egg left. */
export function offer(left, no, luck = .5) {
  const fair = left.reduce((a, b) => a + b, 0) / left.length;
  return Math.min(tidy(fair * SHARE[no] * (.94 + luck * .12)), Math.max(...left));
}
/** What it means for everybody when this price goes: "million", "ouch" (one of the big ones), "tiny" or "so-so". */
export const sting = (price) => (price === 1_000_000 ? "million" : price >= 200_000 ? "ouch" : price >= 20_000 ? "dear" : price === 1 ? "dollar" : price <= 100 ? "tiny" : "so-so");
