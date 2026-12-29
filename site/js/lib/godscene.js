// The painted places in Sum of the Gods (Kevin 29 Dec 2026: "all the settings, scenes need to be up on mount olympus"): the sun sky, the courtyard, the bar, the storm
// and the throne. While one is open the columns are away and every god is an actor who can stand, fly, jump or fall anywhere on the stage.
// The stage is 1600 x 900 units. A painting is stretched to cover the screen from the middle, so at(x, y) says where a spot in the painting has ended up.
import { h } from "./util.js";
import { PIX, godEl, popEl } from "./gods.js";

export const MORE = `${PIX}more/`;
/** Carve an answer into a player's name plate, small enough to fit between its gold edges. The plate grows taller by itself (sumgods.css). */
export function carve(t, text = "", cls = "") {
  t.textContent = text; t.style.fontSize = ""; t.className = `sg-tag ${text !== "" ? "on" : ""} ${cls}`;
  const room = (t.previousElementSibling?.offsetWidth || 0) - 20, w = text !== "" && room > 0 ? t.offsetWidth : 0;
  if (w > room) t.style.fontSize = `${Math.max(11, Math.floor(parseFloat(getComputedStyle(t).fontSize) * room / w * 2) / 2)}px`;
}
/** A long name is squeezed until it fits its plate. One that would get too small to read loses its second half: Maximilian L */
export function fitName(el, full, room) {
  const [first, ...rest] = full.trim().split(/\s+/); let k = 1;
  for (const text of new Set([full, `${first} ${(rest[0] || "").slice(0, 1)}`.trim(), first])) { el.textContent = text; if (!el.offsetWidth || room <= 0) return; k = Math.min(1, room / el.offsetWidth); if (k > .7) break; }
  el.style.transform = k < 1 ? `scale(${k.toFixed(3)}, ${Math.max(k, .84).toFixed(3)})` : "";
}
export const pic = (name, cls = "", style = {}) => h("img", { class: `sg-pic ${cls}`, src: `${MORE}${name}.webp`, alt: "", draggable: "false", style });
/** A lightning strike from the top of the stage down to x, y. Drawn as lines, so it is sharp at any size. */
export function strike(stage, x, y, from = 0) {
  const n = Math.max(4, Math.round((y - from) / 70)), pts = Array.from({ length: n + 1 }, (_, i) => `${(x + (i === n ? 0 : (i % 2 ? 1 : -1) * (14 + Math.random() * 34))).toFixed(0)},${(from + (y - from) * i / n).toFixed(0)}`).join(" ");
  const el = h("div", { class: "sg-strike", html: `<svg viewBox="0 0 1600 900">${[["#4f9dff", 26, .35], ["#ffd84a", 13, 1], ["#fff", 6, 1]].map(([c, w, o]) => `<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter" opacity="${o}"/>`).join("")}</svg>` });
  stage.append(el); setTimeout(() => el.remove(), 800);
}

export function makeScene({ stage, mid, slab, players, remote }) {
  const N = players.length, cast = new Map(); let box = null, bg = null, cover = 1, face = null, bubble = null, hush = 0;
  const S = {
    on: false, box: null,
    /** x, y in the painting (as if it were 1600 x 900) to stage units. */
    at: (x, y) => [800 + (x - 800) * cover, 450 + (y - 450) * cover],
    fit(c) { cover = c; if (bg) { bg.style.width = `${1600 * c}px`; bg.style.left = `${800 - 800 * c}px`; bg.style.top = `${450 - 450 * c}px`; } },
    /** bg: the painting. host: who stands on the slab. cls: a class for the stage (where the slab goes). d: how wide a god's chip is. */
    open(name, { bg: file, host = "", cls = "", d = 66 }) {
      S.shut(); S.on = true; stage.classList.add("scening", ...cls.split(" ").filter(Boolean)); S._cls = cls;
      bg = pic(`bg-${file}`, "sg-bg"); S.box = box = h("div", { class: "sg-scene" }, bg, h("div", { class: "sg-dusk" })); S.fit(cover);
      mid.before(box); mid.replaceChildren(h("div", { class: "sg-named" }, name));
      if (host) { face = slab.querySelector(".sg-zeus"); face.hidden = true; const g = godEl(host, "sg-zeus sg-host"); slab.append(g); S._host = g; }
      bubble = h("div", { class: "sg-bubble sg-hostsay" }); slab.append(bubble);
      for (const p of players) {
        const slot = h("span", { class: "sg-slot" }), name = h("span"), tag = h("span", { class: "sg-tag" }), god = godEl(p.god), el = h("div", { class: "sg-act", "data-pid": String(p.id), style: { "--d": `${d}px`, "--c": `var(${p.color})` } }, h("div", { class: "sg-bob" }, slot, god), h("div", { class: "sg-name" }, name), tag);
        box.append(el); const w = Math.min(150, Math.max(100, 1080 / N)); el.style.setProperty("--w", `${w}px`); cast.set(p.id, { el, tag, god, slot, name, x: 0, y: 0 }); fitName(name, p.name, w - 34);
      }
    },
    who: (p) => cast.get(p.id),
    /** Move a god. y is where the bottom of the chip is. ms: how long it takes; turn: degrees. */
    put(p, x, y, { ms = 700, turn = 0, ease = "cubic-bezier(.4,.1,.2,1)" } = {}) { const a = cast.get(p.id); a.x = x; a.y = y; a.el.style.transition = ms ? `transform ${ms}ms ${ease}, opacity .4s` : "none"; a.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; a.god.style.transform = turn ? `rotate(${turn}deg)` : ""; },
    /** Everybody in a row. */
    row(y, { from = 90, to = 1130, ms = 0 } = {}) { const gap = Math.min(150, (to - from) / Math.max(1, N - 1)), x0 = (from + to) / 2 - gap * (N - 1) / 2; players.forEach((p, i) => S.put(p, x0 + i * gap, y, { ms })); },
    act(p, cls) { const { el } = cast.get(p.id); el.classList.remove("hop", "zap"); void el.offsetWidth; el.classList.add(cls); },
    tag(p, text = "", cls = "") { const t = cast.get(p.id).tag; carve(t, text, cls); },
    pop(p, by) { if (!by) return; const e = popEl(by, "act"); e.onanimationend = (x) => { if (x.target === e) e.remove(); }; cast.get(p.id).el.append(e); S.act(p, by > 0 ? "hop" : "zap"); },
    prop(name, x, y, w, cls = "") { const e = pic(name, cls, { left: `${x}px`, top: `${y}px`, width: `${w}px` }); box.append(e); return e; },
    /** What the host says. It goes away by itself, so it never covers anybody for long. */
    say(t, ms = 5200) { clearTimeout(hush); if (!bubble) return; bubble.textContent = t; bubble.classList.remove("on"); void bubble.offsetWidth; bubble.classList.add("on"); hush = setTimeout(() => bubble?.classList.remove("on"), ms); },
    shut() {
      if (!S.on) return; S.on = false; clearTimeout(hush); const old = box; old.classList.add("out"); setTimeout(() => old.remove(), 450); S._host?.remove(); bubble?.remove(); if (face) face.hidden = false; box = bg = face = bubble = S._host = S.box = null; cast.clear(); mid.replaceChildren();
      stage.classList.remove("scening", ...S._cls.split(" ").filter(Boolean));
    },
  };
  return S;
}
