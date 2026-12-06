// Slots: three reels of our own symbols. Pick a stake and the reels spin (one press per spin).
// Three of a kind pays by the table; two cherries pay double. Party: players take turns on their phones. Play chips only.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { sitDown, inPlay, casinoHud, settle, casinoLines, START, FREE } from "../../lib/casino.js";
import { badge } from "../../lib/players.js";

const G = "#e2c07f";
const SYM = {
  seven: `<svg viewBox="0 0 100 100"><path d="M22,18 H80 L48,88 H30 L58,34 H22Z" fill="#c8102e" stroke="#7a0c18" stroke-width="4" stroke-linejoin="round"/></svg>`,
  star: `<svg viewBox="0 0 100 100"><path d="M50,8 L61,38 L93,38 L67,57 L77,90 L50,70 L23,90 L33,57 L7,38 L39,38Z" fill="${G}" stroke="#9a7a3e" stroke-width="3" stroke-linejoin="round"/></svg>`,
  dice: `<svg viewBox="0 0 100 100"><rect x="14" y="14" width="72" height="72" rx="16" fill="#111" stroke="${G}" stroke-width="5"/><g fill="${G}"><circle cx="34" cy="34" r="7"/><circle cx="66" cy="34" r="7"/><circle cx="50" cy="50" r="7"/><circle cx="34" cy="66" r="7"/><circle cx="66" cy="66" r="7"/></g></svg>`,
  bell: `<svg viewBox="0 0 100 100"><path d="M50,12 C30,12 26,32 26,48 C26,62 18,68 14,74 H86 C82,68 74,62 74,48 C74,32 70,12 50,12Z" fill="#e0a83a" stroke="#9a6a1a" stroke-width="4"/><circle cx="50" cy="82" r="8" fill="#9a6a1a"/></svg>`,
  gem: `<svg viewBox="0 0 100 100"><path d="M28,18 H72 L90,40 L50,90 L10,40Z" fill="#4f9fd8" stroke="#1d5fbf" stroke-width="4" stroke-linejoin="round"/><path d="M10,40 H90 M28,18 L40,40 L50,90 L60,40 L72,18" fill="none" stroke="#bfe0ff" stroke-width="3"/></svg>`,
  cherry: `<svg viewBox="0 0 100 100"><path d="M34,66 C40,40 52,24 72,14 M66,62 C64,42 66,28 72,14" fill="none" stroke="#2a8a4a" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="72" r="16" fill="#c8102e"/><circle cx="66" cy="70" r="16" fill="#c8102e"/><circle cx="27" cy="67" r="4" fill="#fff" opacity=".6"/><circle cx="61" cy="65" r="4" fill="#fff" opacity=".6"/></svg>`,
};
// How often each symbol turns up on a reel, and what three of them pay (times the stake).
const WEIGHT = { seven: 1, star: 2, dice: 3, bell: 4, gem: 4, cherry: 5 };
const PAY = { seven: 50, star: 25, dice: 15, bell: 10, gem: 8, cherry: 5 };
const BAG = Object.entries(WEIGHT).flatMap(([k, n]) => Array(n).fill(k));
const spinOne = () => BAG[Math.floor(Math.random() * BAG.length)];
export function payout(r) {
  if (r[0] === r[1] && r[1] === r[2]) return PAY[r[0]];
  if (r.filter((x) => x === "cherry").length === 2) return 2;
  return 0;
}
const STAKES = [10, 25, 50, 100];

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["Pick your stake to spin the three reels.", "Three of a kind pays: 7s ×50, stars ×25, dice ×15, bells ×10, gems ×8, cherries ×5. Two cherries pay ×2.", "Solo you get 20 spins; in a party everyone takes 10 turns. " + FREE],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  sitDown(players);
  const ROUNDS = party ? 10 : 20;
  // The machine (Kevin 2026-12-05): a cabinet with the logo up top, three reel windows that visibly spin,
  // a lever, and the prize table down the side.
  const reels = [0, 1, 2].map(() => {
    const strip = h("div", { class: "sl-strip" });
    const r = { el: h("div", { class: "sl-reel" }, strip, h("i", { class: "sl-shade", "aria-hidden": "true" })), strip, list: [spinOne(), spinOne(), spinOne()], sym: null };
    r.sym = r.list[1];
    return r;
  });
  const cellH = () => reels[0].strip.firstElementChild?.getBoundingClientRect().height || 150;
  const setAt = (r, idx) => { const c = cellH(), win = r.el.getBoundingClientRect().height; r.strip.style.transform = `translateY(${-idx * c + (win - c) / 2}px)`; };
  const fill = (r) => { r.strip.innerHTML = r.list.map((k) => `<span>${SYM[k]}</span>`).join(""); };
  reels.forEach(fill);
  const bulbs = (n) => h("div", { class: "sl-bulbs", "aria-hidden": "true" }, Array.from({ length: n }, (_, i) => h("i", { style: { "--i": i } })));
  const payRows = [...Object.keys(PAY).map((k) => h("li", {}, h("span", { class: "syms", html: SYM[k] + SYM[k] + SYM[k] }), h("b", {}, `×${PAY[k]}`))),
    h("li", {}, h("span", { class: "syms", html: SYM.cherry + SYM.cherry }), h("b", {}, "×2"))];
  const lever = h("div", { class: "sl-lever", "aria-hidden": "true" }, h("i", { class: "rod" }), h("i", { class: "knob" }));
  const who = h("div", { class: "sl-who" });
  const acts = h("div", { class: "tg-actbar sl-deck" });
  const machine = h("div", { class: "sl-cabinet" },
    h("div", { class: "sl-top" }, bulbs(14), h("img", { class: "sl-logo", src: game.logo, alt: game.name }), bulbs(14)),
    h("div", { class: "sl-window" }, h("div", { class: "sl-reels" }, reels.map((r) => r.el)), h("i", { class: "sl-line", "aria-hidden": "true" })),
    who, acts, lever);
  ui.body.replaceChildren(h("div", { class: "sl-room" }, machine,
    h("aside", { class: "sl-paytable" }, h("div", { class: "tg-lbl" }, "Prizes"), h("ul", {}, payRows), h("p", { class: "explain small" }, "Times your stake. " + FREE))));
  requestAnimationFrame(() => reels.forEach((r) => setAt(r, 1)));
  async function spin() {
    const out = [spinOne(), spinOne(), spinOne()];
    reels.forEach((r) => r.el.classList.remove("win"));
    lever.classList.remove("pull"); void lever.offsetWidth; lever.classList.add("pull");
    const c = cellH(), win = reels[0].el.getBoundingClientRect().height, off = (win - c) / 2;
    await Promise.all(reels.map(async (r, i) => {
      const old = r.list;
      r.list = [spinOne(), out[i], ...Array.from({ length: 26 + i * 8 }, spinOne), ...old];
      fill(r);
      const from = -(r.list.length - 2) * c + off, to = -1 * c + off;
      r.el.classList.add("spinning");
      const ms = 1500 + i * 550;
      const anim = r.strip.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${to + 18}px)`, offset: 0.92 }, { transform: `translateY(${to}px)` }],
        { duration: ms, easing: "cubic-bezier(.3,.05,.25,1)", fill: "forwards" });
      setTimeout(() => r.el.classList.remove("spinning"), ms * 0.75);
      await anim.finished.catch(() => {});
      r.strip.style.transform = `translateY(${to}px)`;
      anim.cancel();
      r.list = r.list.slice(0, 3);
      fill(r); setAt(r, 1);
      r.sym = out[i];
    }));
    return out;
  }
  let round = 0;
  while (round < ROUNDS && inPlay(players).length && life.alive) {
    round++;
    casinoHud(ui, players, round, ROUNDS);
    for (const p of inPlay(players)) {
      if (!life.alive) return;
      acts.replaceChildren();
      who.replaceChildren(party ? h("div", { class: "tg-sub" }, badge(p), " to spin") : h("span"));
      if (party) phoneWait(`${p.name} is spinning…`);
      const res = await choose([p], acts, { q: "Pick your stake and spin", ms: party ? 30_000 : 0,
        buttons: STAKES.filter((s) => s <= p.score).map((s) => ({ id: String(s), label: `Spin ${s}` })),
        phone: () => ({ look: "slots", text: `You have ${p.score.toLocaleString()} chips` }) });
      if (!life.alive) return;
      p.bet = Number(res.get(p.id)) || STAKES[0];
      acts.replaceChildren();
      const r = await spin();
      if (!life.alive) return;
      const x = payout(r);
      if (x) reels.forEach((rl, i) => (x === 2 ? r[i] === "cherry" : true) && rl.el.classList.add("win"));
      const w = x ? p.bet * x - p.bet : -p.bet;
      const wins = new Map([[p.id, w]]);
      if (party) {
        settle([p], acts, wins);
        await wait(x ? 2600 : 1400);
      } else {
        settle(players, acts, wins, x >= 15 ? `JACKPOT! ×${x}. You win ${(p.bet * x).toLocaleString()} chips!` : x ? `×${x}! You win ${(p.bet * x).toLocaleString()} chips.` : "No win this time.", { quiet: true });
        casinoHud(ui, players, round, ROUNDS);
        await wait(x ? 1800 : 700);
      }
    }
  }
  if (!life.alive) return;
  acts.replaceChildren();
  await nextOrAuto(acts, players, "Final scores", 4000);
  finish(ui.body, game, players, { lines: casinoLines(players, round), onAgain: () => play(root, game) });
}
export { START };
