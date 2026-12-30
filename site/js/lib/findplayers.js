// Press Play (Kevin 2026-12-27): the lobby's middle box looks for people to play against for 15 seconds, and regulars (data/seats.js) turn up
// one by one for the seats nobody takes. findPlayers(box, game, version) gives the table (lib/online.js), or null if they changed their mind.
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { play } from "./fx.js";
import { navView, navBar } from "./remote.js";
import { Table } from "./online.js";
import { TABLES, WAIT } from "../data/seats.js";

/** The little poker chip beside a computer player's name, so nobody takes it for a person in another home. */
export const cpuIcon = () => {
  const e = h("i", { class: "cpu-i", role: "img", "aria-label": "Games Room character" });
  e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4.6"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg>';
  return e;
};
const CROSS = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';

export function findPlayers(box, game, version, who) {
  return new Promise((resolve) => {
    const table = new Table(game.id, version, who), count = TABLES[game.id].seats, duel = count === 2;
    box.style.minHeight = `${box.offsetHeight}px`; // the box keeps its size while what's in it changes
    const title = h("div", { class: "lbl" }, duel ? "Finding somebody to play" : "Finding players"), seats = h("div", { class: `fp-seats${duel ? " duel" : count === 4 ? " four" : ""}` }), fill = h("i"), big = h("b", { role: "timer" }), small = h("span", {}, "Until we start");
    const now = h("button", { class: "lobby-start", onclick: () => { now.disabled = true; table.now(); } }, h("i", { "aria-hidden": "true" }, "◆"), "Start", h("i", { "aria-hidden": "true" }, "◆"));
    const stop = h("button", { class: "lobby-howto", "aria-label": "Cancel", title: "Cancel", html: CROSS, onclick: () => end(null) });
    const row = h("div", { class: "btn-row" }, now, stop), page = h("div", { class: "fp" }, title, seats, h("div", { class: "fp-line", "aria-hidden": "true" }, fill), h("p", { class: "fp-say" }, big, small), row);
    box.classList.add("finding"); box.append(page);
    navView({ v: "tv", game: game.id, title: duel ? "Finding somebody to play" : "Finding players", sub: "It starts by itself in a moment." });
    const offBar = navBar([{ id: "now", label: "Start" }, { id: "cancel", label: "Cancel" }], (id) => (id === "now" ? now : stop).click());

    let here = 0, over = false;
    const paint = () => {
      const list = table.seats.map((s, i) => ({ ...s, me: i === table.me })).sort((a, b) => b.me - a.me); // you come first
      if (list.length > Math.max(1, here) && !over) play("join");
      here = list.length;
      if (list.some((s) => s.cpu)) small.replaceChildren(cpuIcon(), "Games Room character"); // who isn't a person in another home
      seats.replaceChildren(...Array.from({ length: count }, (_, i) => {
        const s = list[i];
        return h("div", { class: "fp-seat" + (s ? "" : " empty") }, s ? chipEl(s, "fp-chip") : h("span", { class: "fp-chip", "aria-hidden": "true" }), h("span", { class: "fp-name" }, s?.cpu ? cpuIcon() : null, h("span", {}, !s ? "Looking" : s.me ? "You" : s.name)));
      }));
    };
    const tick = () => { const left = Math.max(0, table.ends - performance.now()), n = Math.ceil(left / 1000); fill.style.transform = `scaleX(${left / WAIT})`; big.textContent = `${n} ${n === 1 ? "second" : "seconds"}`; };
    const timer = setInterval(tick, 200);
    paint(); tick();
    now.focus({ preventScroll: true });

    const key = (e) => { if (["Escape", "GoBack", "BrowserBack"].includes(e.key) && !table.on) { e.preventDefault(); e.stopImmediatePropagation(); end(null); } };
    const gone = () => end(null);
    window.addEventListener("keydown", key, true);
    window.addEventListener("gamesroom:leave", gone);
    table.addEventListener("table", () => { paint(); tick(); });
    table.addEventListener("go", () => {
      clearInterval(timer); offBar(); paint();
      title.textContent = "Everybody is here"; big.textContent = "Here we go!"; fill.style.transform = "scaleX(0)";
      if (!table.seats.some((s) => s.cpu)) small.replaceChildren();
      row.classList.add("off"); now.disabled = stop.disabled = true;
      setTimeout(() => end(table), 2400);
    });
    function end(result) {
      if (over) return;
      over = true;
      clearInterval(timer); offBar();
      window.removeEventListener("keydown", key, true); window.removeEventListener("gamesroom:leave", gone);
      if (!result) { table.close(); page.remove(); box.classList.remove("finding"); box.style.minHeight = ""; }
      resolve(result);
    }
  });
}
