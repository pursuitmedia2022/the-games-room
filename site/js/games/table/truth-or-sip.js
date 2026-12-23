// Truth or Sip: players take turns. Your question comes up; answer it honestly (10 points) or take a sip.
// Phones: the question goes to the player whose turn it is. No phones: pass the remote.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { isParty, phoneWait, ladder } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { drinkLobby, seated, SAFE } from "../../lib/drinks.js";
import { chipEl } from "../../lib/players.js";
import { lookFelt } from "../../lib/looks.js";
import { dkStage, fitU } from "../../lib/dkstage.js";
import { TRUTHS, levelOf } from "../../data/drinking.js";

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  lookFelt("truth");
  const opts = drinkLobby({ levels: true, key: game.id });
  await intro(ui.body, game, { extra: opts,
    rules: ["Players take turns. Your question comes up on the TV.", "Answer it out loud, honestly, for 10 points, or take a sip and skip it.", "Three turns each. Most answers wins."] });
  if (!life.alive) return;
  const players = await seated(ui.body, 2);
  if (!life.alive) return;
  const party = isParty(players);
  const turns = players.length * 3;
  const deck = shuffle(levelOf(TRUTHS, opts.level()));
  // Everyone sits round the bottle. It spins, stops at whoever is up, and their question appears.
  const n = players.length;
  const seats = players.map((p, i) => h("div", { class: "ts-seat", style: { "--a": (i * 360) / n + "deg" } }, chipEl(p, "dk-chip")));
  const bottle = h("img", { class: "ts-bottle", src: "/brand/drinks/bottle.webp", alt: "" });
  const over = h("div", { class: "ts-over" }), ask = h("p", { class: "ts-q" }), acts = h("div", { class: "ts-acts" });
  const { stage, off } = dkStage(ui.body, "ts-stage" + (n > 5 ? " many" : ""), h("div", { class: "ts-ring", "aria-hidden": "true" }, bottle, seats), h("div", { class: "ts-side", "aria-live": "polite" }, over, ask), acts);
  if (party) ladder.show(players); // everyone is on it from the first spin, not just who has had a turn
  let turn = 0; // where the bottle points, in degrees from the top, always counting up
  for (let t = 0; t < turns && life.alive; t++) {
    const p = players[t % n];
    const q = deck[t % deck.length];
    ui.hud("Turn", `${t + 1} of ${turns}`);
    seats.forEach((s) => s.classList.remove("hot"));
    stage.classList.remove("told", "sipped");
    over.textContent = "Spinning the bottle"; ask.textContent = ""; acts.replaceChildren(); off.replaceChildren();
    if (party) phoneWait("Watch the bottle…");
    turn = Math.ceil(turn / 360) * 360 + 1080 + ((t % n) * 360) / n;
    bottle.style.transform = `rotate(${turn}deg)`;
    await wait(2700);
    if (!life.alive) return;
    seats[t % n].classList.add("hot");
    over.textContent = `${p.name}, it's pointing at you`;
    ask.textContent = q; fitU(ask, 62, 34);
    if (party) phoneWait(`${p.name} is in the hot seat…`);
    if (p.remote) acts.append(h("span", { class: "ts-pill truth" }, "Truth"), h("span", { class: "ts-pill sip" }, "Sip"));
    const res = await choose([p], acts, { q, cls: "ts-pick", buttons: [{ id: "truth", label: "Truth" }, { id: "sip", label: "Sip", style: "alt" }], phone: () => ({ look: "tos" }) });
    if (!life.alive) return;
    acts.replaceChildren();
    if (res.get(p.id) === "sip") {
      stage.classList.add("sipped"); over.textContent = `${p.name} dodged it`;
      acts.append(h("b", { class: "ts-big sip" }, "Sip!"));
    } else {
      p.score += 10;
      stage.classList.add("told"); over.textContent = `${p.name} told the truth`;
      acts.append(h("b", { class: "ts-big" }, "+10")); off.append(h("div", { class: "feedback good" }, `${p.name} tells the truth! +10`));
    }
    if (party) ladder.show(players);
    await nextOrAuto(acts, players, t + 1 < turns ? "Next turn" : "Final scores", 8000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: ["10 points for every truth told.", SAFE], onAgain: () => play(root, game) });
}
