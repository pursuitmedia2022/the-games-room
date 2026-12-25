// Most Likely To: everyone votes on their phone for who's most likely to... Most votes takes a sip.
// Voting with the room scores 10. Without phones: point on three, then pick who the room chose with the remote.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { isParty, phoneWait, timerBar, roundLine } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { drinkLobby, seated, SAFE } from "../../lib/drinks.js";
import { chipEl } from "../../lib/players.js";
import { lookFelt } from "../../lib/looks.js";
import { dkStage, fitU } from "../../lib/dkstage.js";
import { LIKELY, levelOf } from "../../data/drinking.js";

const ROUNDS = 12;
const STAR = '<svg viewBox="-11 -11 22 22" aria-hidden="true"><path d="M0 -10 L3 -3.4 L10 -2.8 L4.6 1.8 L6.4 9 L0 5 L-6.4 9 L-4.6 1.8 L-10 -2.8 L-3 -3.4Z" fill="#e2a52e" stroke="#b67812" stroke-width=".8" stroke-linejoin="round"/></svg>';
const ROSETTE = `<svg viewBox="-62 -62 124 166" aria-hidden="true"><path d="M-22 26 L-40 92 L-16 80 L0 100 L4 30Z M22 26 L40 92 L16 80 L0 100 L-4 30Z" fill="#a82436"/><g fill="#d63549">${Array.from({ length: 14 }, (_, i) => `<circle cx="${(44 * Math.cos((i * Math.PI) / 7)).toFixed(1)}" cy="${(44 * Math.sin((i * Math.PI) / 7)).toFixed(1)}" r="13"/>`).join("")}<circle r="46"/></g><circle r="35" fill="#fff6dc"/><text y="12" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-weight="700" font-size="36" fill="#b23a48">1st</text></svg>`;
const listNames = (ps) => ps.map((p) => p.name).join(ps.length > 2 ? ", " : " and ");
export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  lookFelt("likely");
  const opts = drinkLobby({ levels: true, key: game.id });
  await intro(ui.body, game, { extra: opts,
    rules: ["A 'who's most likely to' comes up on the TV.", "Everyone votes on their phone (no phones? point on three and pick on the remote).", "Most votes sips. Voting with the room scores 10."] });
  if (!life.alive) return;
  const players = await seated(ui.body, 3);
  if (!life.alive) return;
  const party = isParty(players);
  const deck = shuffle(levelOf(LIKELY, opts.level())).slice(0, ROUNDS);
  for (let i = 0; i < deck.length && life.alive; i++) {
    ui.hud("Round", `${i + 1} of ${deck.length}`);
    const what = deck[i].replace(/^Who's most likely to /, "").replace(/\?$/, "");
    const head = h("div", { class: "yb-head" }, "Most likely to"), text = h("div", { class: "yb-what" }, what), acts = h("div", { class: "yb-acts" });
    const photos = players.map((p, k) => h("button", { type: "button", class: "yb-photo", disabled: true, "aria-label": p.name, style: { "--t": [-2, 1.5, 1.2, -1.5][(k + i) % 4] + "deg" } }, h("span", { class: "yb-pic" }, chipEl(p, "dk-chip")), h("span", { class: "yb-name" }, p.name), h("span", { class: "yb-stars" })));
    const { stage, off } = dkStage(ui.body, "yb-stage", h("div", { class: "yb-cover" }), h("div", { class: "yb-page left" }, h("small", {}, "Class of tonight"), head, text, acts),
      h("div", { class: "yb-page right n" + Math.min(8, players.length) }, photos));
    fitU(head, 82, 40); fitU(text, 62, 34);
    const names = players.map((p) => ({ id: p.id, label: p.name }));
    const count = new Map();
    let picked = [];
    if (party) {
      const bar = timerBar(); off.append(bar.el);
      acts.append(h("p", {}, "Vote on your phone"), h("div", { class: "yb-in" }, players.map((p) => { const c = chipEl(p, "dk-chip"); c.dataset.pid = p.id; return c; })));
      const votes = await choose(players, off, { q: deck[i], ms: 30_000, bar, buttons: names, onIn: (p) => acts.querySelector(`[data-pid="${CSS.escape(String(p.id))}"]`)?.classList.add("in"),
        phone: () => ({ look: "point", people: players.map((x) => ({ id: x.id, name: x.name, icon: x.icon, color: x.color })) }) });
      if (!life.alive) return;
      for (const v of votes.values()) if (v) count.set(v, (count.get(v) || 0) + 1);
      const most = Math.max(0, ...count.values());
      picked = players.filter((p) => most && count.get(p.id) === most);
      const line = new Map(players.filter((p) => votes.get(p.id)).map((p) => {
        const ok = picked.some((x) => x.id === votes.get(p.id));
        if (ok) p.score += 10;
        return [p.id, { ok, pts: ok ? 10 : 0 }];
      }));
      const withRoom = players.filter((p) => line.get(p.id)?.ok);
      acts.replaceChildren(...(most ? [h("p", { class: "sip" }, `${most} vote${most > 1 ? "s" : ""}${picked.length > 1 ? " each" : ""}. Take a sip!`), withRoom.length ? h("p", {}, `+10 for voting with the room: ${listNames(withRoom)}`) : null].filter(Boolean) : [h("p", {}, "Nobody voted")]));
      off.append(roundLine(players, line));
    } else {
      for (const n of ["3", "2", "1", "Point!"]) { acts.replaceChildren(h("p", { class: "yb-count" }, n)); await wait(800); if (!life.alive) return; }
      acts.replaceChildren(h("p", {}, "Who got the most fingers? Pick their photo."));
      const who = await new Promise((resolve) => {
        photos.forEach((b, k) => { b.disabled = false; b.onclick = () => resolve(players[k]); });
        photos[0].focus({ preventScroll: true });
        window.addEventListener("gamesroom:leave", () => resolve(null), { once: true });
      });
      if (!life.alive) return;
      photos.forEach((b) => (b.disabled = true));
      picked = who ? [who] : [];
      picked.forEach((p) => (p.score += 10));
      acts.replaceChildren(h("p", { class: "sip" }, "Take a sip!"));
    }
    if (picked.length) {
      stage.classList.add("done");
      head.textContent = listNames(picked); text.textContent = `${picked.length > 1 ? "are" : "is"} most likely to ${what}`;
      fitU(head, 104, 40); fitU(text, 50, 28);
    }
    photos.forEach((b, k) => {
      const p = players[k], v = count.get(p.id) || 0;
      b.querySelector(".yb-stars").innerHTML = v > 3 ? `${STAR}<b class="yb-count-n">${v} votes</b>` : STAR.repeat(v); // a long row of stars would cover the face
      if (picked.includes(p)) { b.classList.add("won"); b.insertAdjacentHTML("beforeend", `<span class="yb-rosette">${ROSETTE}</span>`); }
    });
    phoneWait("Next one coming up…");
    await nextOrAuto(acts, players, i + 1 < deck.length ? "Next" : "Final scores", 5000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: [party ? "10 points every time you voted with the room." : "10 points every time the room picked you.", SAFE], onAgain: () => play(root, game) });
}
