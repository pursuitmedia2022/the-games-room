// The Lift Down (Never Have I Ever, Kevin's pick 2026-12-26): the hotel with heaven in the penthouse and hell in the basement, and a lift for everyone.
// Drawn on a 1600 x 900 stage (css/liftdown.css); games/table/never-have-i-ever.js runs the game. Art: tools/lift-down/paint.py.
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { fit } from "./looks.js";

const SHAFTS = [141, 331, 518, 706, 893, 1080, 1269, 1458]; // the middle of each painted shaft
const SPREAD = { 1: [3], 2: [2, 5], 3: [1, 3, 5], 4: [0, 2, 5, 7], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6] }; // few players: not all squashed up on one side
const TOP = 362, DROP = 284; // where a chip starts, and how far down the furnace is
export const SINNER = 4; // from this many the marble name plate becomes a burning one

export function liftStage(ui, players, rounds) {
  const el = (cls, ...kids) => h("div", { class: cls }, ...kids), n = players.length, shaft = (i) => SHAFTS[(SPREAD[n] || SHAFTS.map((_, k) => k))[i]];
  // The first few drop a good way and the last few only a little, so fifteen out of fifteen still ends just above the bottom row.
  const depth = (sins) => TOP + DROP * (1 - (1 - Math.min(sins, rounds) / rounds) ** 1.6);
  const sign = el("ld-sign"), acts = el("ld-acts"), say = h("b", { "aria-live": "polite" }), left = el("ld-end l"), right = el("ld-end r"), glow = el("ld-glow");
  acts.dataset.own = "1"; sign.setAttribute("aria-live", "polite");
  const lifts = new Map(players.map((p, i) => {
    const name = h("span", {}, p.name), num = h("b", {}, "0"), chip = h("button", { type: "button", class: "ld-chip", disabled: true, "aria-label": p.name }, chipEl(p));
    const car = el("ld-car", el("ld-cage"), chip, el("ld-plate", name, num), el("ld-sip", "SIP!"));
    car.style.cssText = `--x:${shaft(i)}px;--y:${depth(0)}px;--i:${i}`; car.dataset.pid = p.id;
    return [p.id, { car, chip, name, num }];
  }));
  const embers = el("ld-embers", ...Array.from({ length: 16 }, (_, i) => h("i", { style: `--ex:${40 + ((i * 397) % 1520)}px;--et:${5 + (i * 7) % 6}s;--ed:${-(i * 13) % 11}s` })));
  const stage = el("ld-stage", el("ld-room"), el("ld-room side l"), el("ld-room side r"), glow, embers, el("ld-cars", ...[...lifts.values()].map((l) => l.car)), sign, acts, el("ld-foot", left, el("ld-say", say), right));
  ui.body.replaceChildren(h("div", { class: "ld", id: "ld" }, stage));
  // The furnace stays on the bottom edge whatever shape the screen is; a squarer screen sees more of heaven.
  const place = () => {
    const x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight - 900 * k}px) scale(${k})`;
  };
  place(); window.addEventListener("resize", place);
  const names = () => { for (const { name, num } of lifts.values()) { const room = name.parentElement.clientWidth - Math.max(44, num.offsetWidth) - 49, size = () => { let z = 21; name.style.fontSize = z + "px"; while (name.offsetWidth > room && z > 11) name.style.fontSize = --z + "px"; return z; }; if (size() < 14 && name.textContent.includes(" ")) { name.textContent = name.textContent.split(" ")[0]; size(); } } }; // a long full name goes by its first name
  names();
  let sizeSign = () => {}, sizeSay = () => {}; document.fonts?.load("30px Limelight").catch(() => {}).then(() => document.fonts.ready).then(() => { names(); sizeSign(); sizeSay(); }); // measured again once the lettering has arrived
  const T = {
    acts,
    stop() { window.removeEventListener("resize", place); },
    round(i) { left.replaceChildren(h("small", {}, "Confession"), `${i} of ${rounds}`); },
    /** The seconds on the right while everyone answers; otherwise it says who is in the most trouble. Returns the bar collect() moves. */
    clock(ms) {
      right.classList.remove("low");
      if (!ms) {
        const top = Math.max(...players.map((p) => p.score / 10)), worst = players.filter((p) => p.score / 10 === top);
        right.replaceChildren(h("small", {}, "Biggest sinner"), h("span", {}, !top ? "Nobody yet" : worst.length > 2 ? `${worst.length} of you, ${top}` : `${worst.map((p) => p.name).join(" and ")}, ${top}`)); fit(right.lastChild, 24, 14); return null;
      }
      const b = h("em", {}), set = (f) => { const s = Math.ceil((f * ms) / 1000); b.textContent = `0:${String(s).padStart(2, "0")}`; right.classList.toggle("low", s <= 5); };
      right.replaceChildren(h("small", {}, "Doors closing"), b); set(1); return { set };
    },
    /** The marble sign: a small line and the big one. */
    sign(small, big) { const b = h("p", {}, big); sign.replaceChildren(el("ld-in", h("small", {}, small), b)); (sizeSign = () => { let z = 41; const lines = () => { b.style.fontSize = z + "px"; return b.offsetHeight / (z * 1.08); }; if (lines() > 1.1) { z = 35; while (lines() > 2.1 && z > 22) z--; } })(); },
    say(text) { say.textContent = text; (sizeSay = () => { let z = 30; say.style.fontSize = z + "px"; while (say.offsetWidth > say.parentElement.clientWidth && z > 17) say.style.fontSize = --z + "px"; })(); say.classList.remove("new"); void say.offsetWidth; say.classList.add("new"); },
    answered(p) { lifts.get(p.id).car.classList.add("in"); },
    clear() { acts.replaceChildren(); glow.classList.remove("on"); for (const { car } of lifts.values()) car.classList.remove("in", "have", "none"); },
    /** No phones: pick out everyone who has, then send them down. */
    pick() {
      return new Promise((done) => {
        const have = new Set(), go = h("button", { type: "button", class: "ld-btn" }, "Nobody has"), all = [...lifts.values()];
        const end = () => { window.removeEventListener("gamesroom:leave", end); for (const { chip } of all) { chip.disabled = true; chip.onclick = null; chip.removeAttribute("aria-pressed"); } acts.replaceChildren(); done(have); };
        for (const p of players) {
          const { car, chip } = lifts.get(p.id); chip.disabled = false; chip.setAttribute("aria-pressed", "false");
          chip.onclick = () => { const on = !have.has(p.id); have[on ? "add" : "delete"](p.id); car.classList.toggle("in", on); chip.setAttribute("aria-pressed", String(on)); go.textContent = have.size ? "Send them down" : "Nobody has"; };
        }
        go.onclick = end; window.addEventListener("gamesroom:leave", end); acts.replaceChildren(go); all[0].chip.focus({ preventScroll: true });
      });
    },
    /** Everyone who has goes down a bit and owes a sip. */
    down(have) {
      for (const p of players) {
        const { car, num } = lifts.get(p.id), sins = p.score / 10; car.classList.remove("in"); if (!have.includes(p)) continue;
        car.classList.add("have"); car.style.setProperty("--y", depth(sins).toFixed(1) + "px"); num.textContent = sins; if (sins >= SINNER) car.classList.add("sinner");
      }
      if (have.length) glow.classList.add("on"); names();
    },
  };
  T.clock(0);
  return T;
}
