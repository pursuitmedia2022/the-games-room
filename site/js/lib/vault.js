// The Last Million's pieces (games/last-million.js, css/lastmillion.css): the glass tank that fills with money, the falling notes and the sounds.
// The pictures are made by tools/million/build.sh: vault.webp (the room, tank empty), tank0-12.webp (the tank at each level), note*.webp.
import { h } from "./util.js";
import { soundSet } from "./fx.js";

const P = "/brand/last-million/", NOTES = [0, 1, 2, 5], LEVELS = 12, MILLION = 1_000_000;
const load = (src) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = () => done(i); i.src = src; });
/** Every picture the TV needs, so the first money never drops into a half-drawn tank. */
export const vaultReady = () => Promise.all([P + "vault.webp", ...Array.from({ length: LEVELS + 1 }, (_, i) => `${P}tank${i}.webp`), ...NOTES.map((i) => `${P}note${i}.webp`)].map(load));

export const money = (n) => n.toLocaleString("en-AU");
/** Which of the 13 pictures shows this much money: any money at all shows, and only the full million fills the tank. */
export const levelOf = (n) => (n <= 0 ? 0 : n >= MILLION ? LEVELS : Math.max(1, Math.min(LEVELS - 1, Math.round((n / MILLION) * LEVELS))));

const note = (cls, style) => h("img", { class: cls, src: `${P}note${NOTES[Math.floor(Math.random() * 4)]}.webp`, alt: "", style });
/** The tank. el goes on the stage; set(amount) changes the money: it drops in, or is taken out when somebody walks. */
export function tank() {
  const pic = h("img", { class: "lm-tank", alt: "", src: `${P}tank0.webp` }), rain = h("div", { class: "lm-rain", "aria-hidden": "true" });
  const amount = h("div", { class: "lm-amount", role: "status" }, "0"), el = h("div", { class: "lm-tankbox" }, pic, rain, amount);
  let level = 0, shown = 0, timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  function stop() { timers.forEach(clearTimeout); timers = []; }
  function set(n) {
    stop();
    const from = shown, up = n > from, to = levelOf(n), lag = up ? 620 : 0, span = up ? 1500 : 800, steps = 24;
    for (let i = 1; i <= steps; i++) later(() => { shown = i === steps ? n : Math.round((from + (n - from) * (i / steps)) / 100) * 100; amount.textContent = money(shown); }, lag + (span * i) / steps);
    const a = level, d = Math.sign(to - a);
    for (let i = 1; i <= Math.abs(to - a); i++) later(() => { level = a + d * i; pic.src = `${P}tank${level}.webp`; }, lag + (span * i) / Math.abs(to - a));
    if (!up) return;
    const land = 452 - (to / LEVELS) * 300, many = Math.min(46, 12 + Math.round((n - from) / 5000)); // where the notes come to rest
    rain.replaceChildren(...Array.from({ length: many }, () => note("lm-note", { left: `${18 + Math.random() * 280}px`, "--land": `${land + Math.random() * 40}px`, "--turn": `${Math.round(Math.random() * 520 - 260)}deg`, "--sway": `${Math.round(Math.random() * 70 - 35)}px`, animationDelay: `${(Math.random() * 1.1).toFixed(2)}s`, animationDuration: `${(0.75 + Math.random() * 0.5).toFixed(2)}s` })));
    later(() => rain.replaceChildren(), 2600);
  }
  return { el, set, stop };
}
/** Money falling all over the screen, for a big winner. */
export const shower = () => h("div", { class: "lm-shower", "aria-hidden": "true" }, Array.from({ length: 70 }, () => note("", { left: `${(Math.random() * 104 - 4).toFixed(1)}%`, "--turn": `${Math.round(Math.random() * 900 - 450)}deg`, width: `${70 + Math.round(Math.random() * 70)}px`, animationDelay: `${(Math.random() * 3).toFixed(2)}s`, animationDuration: `${(2.6 + Math.random() * 2).toFixed(2)}s` })));

export const vaultSfx = soundSet({ ask: "slide", lock: "lockin", right: "right", wrong: "wrong", cash: [["riffle", 0.35], ["coins", 0.6], ["coins", 1.1, 0.7]], out: [["gasp", 0, 0.8], ["fall", 0.15, 0.7]], choose: "drum",
  walk: "register", stay: "ooh", empty: "awww", million: [["jackpot"], ["fireworks", 0.4], ["applause", 0.8]], win: [["victory"], ["applause", 0.3]] });
