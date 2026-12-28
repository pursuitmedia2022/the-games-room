// Turn and choice helpers for the table games (Classic, Casino, Drinking hubs).
// One call asks one or more players to pick from a few buttons: on the TV (solo, remote or mouse) or on each phone (party).
import { h, getPref, setPref, countdown } from "./util.js";
import { party, collect, isParty, phoneTell, COLORS } from "./party.js";
import { badge } from "./players.js";
import { ICONS } from "./players.js";
import { think } from "./rivals.js";
import { spareCharacters } from "../data/seats.js";

/**
 * Ask players to pick. buttons: [{ id, label, style? }] or per(p) => buttons (each player can get different ones).
 * Remote players answer on their phones (all at once); a local player answers with TV buttons drawn into `container`.
 * phone(p): extra fields for that player's phone prompt, e.g. { cards, pick } to show their private hand.
 * until(p): a promise that gives up on that phone early (e.g. it left the room).
 * onIn(p): called as each phone or computer player answers.
 * cpu(p): what a computer player picks (lib/rivals.js); without it they are left out.
 * Resolves Map(pid -> chosen id, or null if the clock ran out).
 */
export async function choose(players, container, { q = "", text = "", buttons, per, phone, ms = 0, bar, tvLabel, cls = "", until, onIn, cpu } = {}) {
  const list = (p) => (per ? per(p) : buttons);
  const out = new Map();
  const remote = players.filter((p) => p.remote);
  const local = players.filter((p) => !p.remote && !p.cpu);
  let status = null;
  if (remote.length > 1 && container) { status = h("div", { class: "who-row tg-status", "aria-label": "Who has answered" }); container.append(status); }
  const chips = new Map();
  if (status) status.replaceChildren(...remote.map((p) => { const c = badge(p); chips.set(p.id, c); return c; }));
  // several phones answer at once, so one clock runs the TV's bar for all of them
  const clock = bar && ms && remote.length > 1 ? countdown(ms, (l) => bar.set(l / ms)) : null;
  const jobs = remote.map((p) => collect([p], { kind: "buttons", q, text, buttons: list(p), ...(phone ? phone(p) : {}) }, { ms, bar: remote.length === 1 ? bar : null, until: until && until(p) })
    .then((m) => { const a = m.get(p.id); out.set(p.id, a ? a.value : null); chips.get(p.id)?.classList.add("in"); if (a) onIn?.(p); }));
  for (const p of local) {
    jobs.push(new Promise((resolve) => {
      const row = h("div", { class: "tg-actions " + cls, role: "group", "aria-label": tvLabel || q || "Your move" },
        // Kevin 2026-12-08: a lone action is the gold Start bar, a set of choices are gold outline pills (css/navrail.css)
        list(p).map((b, i, all) => h("button", { class: "btn tg-btn" + (b.style ? " " + b.style : "") + (all.length === 1 && !container.closest?.(".cap-acts") ? " mq" : "") + (String(b.label).length <= 2 ? " tg-n" : ""), disabled: b.disabled || null, onclick: () => { row.remove(); out.set(p.id, b.id); resolve(); } }, b.label)));
      container.append(row);
      const first = row.querySelector("button:not(:disabled)");
      first && first.focus({ preventScroll: true });
      window.addEventListener("gamesroom:leave", () => resolve(), { once: true });
    }));
  }
  const others = cpu ? players.filter((p) => p.cpu) : [], lone = !remote.length && !local.length; let answered = 0, allIn;
  if (others.length && lone) jobs.push(new Promise((resolve) => { allIn = resolve; window.addEventListener("gamesroom:leave", resolve, { once: true }); })); // nobody else to wait for, so they take their time
  const bots = others.length ? think(others, 5000, cpu, { from: lone ? .3 : .2, to: lone ? .4 : .7, onAnswer: (pid) => { onIn?.(others.find((p) => p.id === pid)); if (++answered === others.length) allIn?.(); } }) : null;
  await Promise.all(jobs);
  if (bots) for (const [pid, a] of bots.done()) out.set(pid, a.value);
  clock?.stop();
  status && status.remove();
  return out;
}

/** Show a player's private hand on their phone while it isn't their turn. */
export function phoneHand(p, cards, text = "") {
  if (p.remote) phoneTell(p.id, { t: "hand", cards, text });
}

/**
 * Lobby option chips (e.g. Mild / Spicy, Soft drinks). Remembers the choice per key.
 * Returns an element with .value().
 */
export function optionRow(label, options, key, def) {
  let val = getPref(key, def);
  if (!options.some((o) => o.id === val)) val = def;
  const row = h("div", { class: "tg-opt" }, h("div", { class: "lbl" }, label),
    h("div", { class: "tg-opt-row", role: "group", "aria-label": label }, options.map((o) => {
      const b = h("button", { class: "chip", type: "button", "aria-pressed": String(o.id === val), onclick: () => {
        val = o.id; setPref(key, val);
        row.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      } }, o.label);
      return b;
    })));
  row.value = () => val;
  return row;
}

/** Local players for pass-the-remote games (no phones joined): "Player 1", "Player 2"... */
export function localPlayers(n) {
  return Array.from({ length: n }, (_, i) => ({ id: "p" + i, name: `Player ${i + 1}`, icon: ICONS[(i * 7) % ICONS.length].id, color: COLORS[i % COLORS.length], remote: false, score: 0 }));
}

/**
 * A computer player: one of the characters nobody else is, by name. others = who is playing already; icon = who they were in a saved game.
 * name = a name of the game's own.
 */
export function cpuPlayer(i, others = [], { icon, name } = {}) {
  const spare = spareCharacters(others), who = spare.find((a) => a.id === icon) || spare[Math.floor(Math.random() * spare.length)];
  return { id: "cpu" + i, name: name || who.short, icon: who.id, color: COLORS[(i + 5) % COLORS.length], remote: false, cpu: true, score: 0 };
}

/** Asks how many are playing at this TV (pass the remote). Resolves with that many local players. */
export async function howMany(body, { min = 2, max = 8, q = "How many are playing?" } = {}) {
  const panel = h("div", { class: "panel tg-center" }, h("p", { class: "question center" }, q),
    h("p", { class: "explain" }, "Pass the remote round the room, or open a room from the top bar and play on your phones."));
  body.replaceChildren(panel);
  const pick = await choose([{ id: "me", remote: false }], panel, { buttons: Array.from({ length: max - min + 1 }, (_, i) => ({ id: String(min + i), label: String(min + i) })) });
  return localPlayers(Number(pick.get("me") || min));
}

/** Short pause. */
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Big status line for the table, styled like the answer feedback (good/bad triggers the game-show effects). */
export function verdict(text, kind = "") {
  return h("div", { class: "feedback tg-verdict" + (kind ? " " + kind : "") }, text);
}

/** A seat: a player's badge with a line under it (chips, cards left, etc.). */
export function seatEl(p, sub = "", cls = "") {
  return h("div", { class: "seat " + cls, "data-pid": p.id }, badge(p), h("div", { class: "seat-sub" }, sub));
}

export { isParty, party };
