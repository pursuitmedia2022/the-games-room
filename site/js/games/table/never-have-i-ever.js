// Never Have I Ever: a confession comes up on the TV. Everyone taps "I have" or "Never" on their phone.
// Everyone who has, sips. Each "I have" scores 10 (the most experienced player wins). Solo: answer for yourself.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, timerBar, roundLine } from "../../lib/party.js";
import { choose } from "../../lib/tablegame.js";
import { drinkLobby, SAFE } from "../../lib/drinks.js";
import { chipEl } from "../../lib/players.js";
import { lookFelt } from "../../lib/looks.js";
import { dkStage, fitU } from "../../lib/dkstage.js";
import { NEVER, levelOf } from "../../data/drinking.js";

const ROUNDS = 15;
const DRINKS = ["rocks", "coupe", "high", "hurricane"]; // everyone keeps the same drink all game
export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  lookFelt("never");
  const opts = drinkLobby({ levels: true, key: game.id });
  await intro(ui.body, game, { extra: opts,
    rules: ["A 'never have I ever' comes up on the TV.", "Tap I have or Never on your phone. Be honest!", "Everyone who has, takes a sip. Every 'I have' scores 10."] });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  const deck = shuffle(levelOf(NEVER, opts.level())).slice(0, ROUNDS);
  for (let i = 0; i < deck.length && life.alive; i++) {
    ui.hud("Round", `${i + 1} of ${deck.length}`);
    scoreHud(ui, players);
    const text = h("p", { class: "nv-q" }, deck[i].replace(/^Never have I ever /, "").replace(/\.$/, "")), acts = h("div", { class: "nv-acts" });
    const spots = players.map((p, k) => h("div", { class: "nv-spot", "data-pid": p.id }, h("div", { class: "nv-glass " + DRINKS[k % 4] }, h("img", { class: "low", src: `/brand/drinks/${DRINKS[k % 4]}-low.webp`, alt: "" }), h("img", { class: "full", src: `/brand/drinks/${DRINKS[k % 4]}-full.webp`, alt: "" })), chipEl(p, "dk-chip"), h("div", { class: "nv-say" })));
    const { off } = dkStage(ui.body, "nv-stage" + (players.length > 4 ? " many" : ""), h("div", { class: "nv-over" }, "Never have I ever"), text, h("div", { class: "nv-bar" }), h("div", { class: "nv-row" }, spots), acts);
    fitU(text, 70, 40);
    const bar = party ? timerBar() : null; if (bar) off.append(bar.el);
    const res = await choose(players, party ? off : acts, { q: deck[i], ms: party ? 25_000 : 0, bar, onIn: (p) => spots[players.indexOf(p)].classList.add("in"),
      buttons: [{ id: "have", label: "I have" }, { id: "never", label: "Never", style: "alt" }], phone: (p) => ({ look: "glass", count: p.score / 10, drink: DRINKS[players.indexOf(p) % 4] }) });
    if (!life.alive) return;
    acts.replaceChildren();
    const have = players.filter((p) => res.get(p.id) === "have");
    have.forEach((p) => (p.score += 10));
    spots.forEach((s, k) => {
      const a = res.get(players[k].id);
      s.classList.remove("in");
      s.classList.add(a === "have" ? "have" : a ? "never" : "none");
      s.querySelector(".nv-say").replaceChildren(...(a === "have" ? ["I have. Sip!", h("b", {}, "+10")] : [a ? "Never!" : "No answer"]));
    });
    if (party) off.append(roundLine(players.filter((p) => res.get(p.id)), new Map(players.map((p) => [p.id, { ok: res.get(p.id) === "have", pts: res.get(p.id) === "have" ? 10 : 0 }])), { phone: false }));
    scoreHud(ui, players);
    phoneWait("Next one coming up…");
    await nextOrAuto(acts, players, i + 1 < deck.length ? "Next" : "Final scores", 4000);
  }
  if (!life.alive) return;
  const top = players.slice().sort((a, b) => b.score - a.score)[0];
  finish(ui.body, game, players, { lines: [party ? `Most experienced: ${top.name}.` : `You've done ${top.score / 10} of ${deck.length}.`, SAFE], onAgain: () => play(root, game) });
}
