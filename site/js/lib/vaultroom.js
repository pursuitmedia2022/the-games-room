// The vault (Kevin 2026-12-28): "a vault door opening visual when you enter the vault ...", then a room with the four sections on its walls (vaulthall.js), and behind each
// arch its pages (trophywall.js). The door is a film (made with three.js), and its camera flies up to the doorway, which opens up on the room. It only plays on the way in from the table. OK, Enter or a tap skips it.
import { h } from "./util.js";
import { play } from "./fx.js";
import { quietSong } from "./music.js";
import { trophyWall } from "./trophywall.js";
import { vaultHall, PARTS, partName } from "./vaulthall.js";
import { loadTrophies } from "./trophies.js";
import { navBar } from "./remote.js";
import { profile } from "./profile.js";

const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const DOOR = "/brand/vault-door.mp4", STILL = "/brand/vault-door-still.webp", END = 4.75;
const SOUNDS = [["click", .56], ["click", .72], ["click", .84], ["click", .95], ["click", 1.06], ["click", 1.18], ["click", 1.34], ["reelstop", 1.54], ["lockin", 1.64], ["slide", 2.05, .8], ["cage", 1.8, .5]];

/** Where the doorway is on the film at t seconds: its middle and how big it is, in the film's own pixels. The camera is the film's: it starts back at D1, so the door fills three quarters of the height (Kevin 2026-12-28).
 * The room itself never moves: it is full size from the start, and the doorway opens up on it ("I can see all 4 edges ... Let's not do that", Kevin 2026-12-29). */
const cl = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), io5 = (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const TAN = Math.tan(17.5 * Math.PI / 180), D0 = 5.76 / TAN, D1 = D0 / .75, SC = .55, PZ = -12, CY = .25;
export function through(t) {
  const c = io5(cl(t, 2.5, 4.7)), z = D1 + (PZ + D0 * SC - D1) * c, near = (z + 2.1) * TAN; if (z < -1.6) return { r: Infinity, x: 0, y: 0 };
  const off = 29.9 / (z + 32), sway = Math.sin(c * Math.PI), px = 540 / near;
  return { r: 4.36 * px, x: -sway * .35 * off * px, y: (sway * .6 * off - 1) * CY * px };
}
/** The doorway as a clip-path, u screen pixels to one of the film's. The open door hides a little of its left side at first. */
function doorway(t, { r, x, y }, u) {
  const left = -r * (1 - .17 * (1 - cl(t, 3.1, 3.6))), at = (v) => (v * u).toFixed(1) + "px";
  return `polygon(${Array.from({ length: 90 }, (_, i) => { const a = i * Math.PI / 45; return `calc(50% + ${at(x + Math.max(left, r * Math.cos(a)))}) calc(50% + ${at(y + r * Math.sin(a))})`; }).join()})`;
}

/** Left and right along the buttons at the top (the way back, the options and your chip) or in the footer. False if none of them is chosen. */
function along(d, bars) {
  const now = document.activeElement; if (!now.closest(bars)) return false;
  const all = [...document.querySelectorAll(".topbar button, .topbar .hdr-close, .nbar button")].filter((b) => b.closest(bars) && b.offsetWidth && getComputedStyle(b).opacity > 0).sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  all[all.indexOf(now) + d]?.focus(); return true;
}

export const VAULT_PARTS = Object.fromEntries(PARTS.map(([id]) => [id, partName(id)]));
let inside = false, game = ""; // already through the door, and the game last looked at
addEventListener("hashchange", () => { if (!location.hash.startsWith("#/vault")) { inside = false; game = ""; quietSong(null); } });

export function vaultRoom(app, { alive, part }) {
  document.body.classList.add("vaultpage"); document.body.classList.toggle("vaultsec", !!part);
  const room = h("div", { class: "tv-room" }), hold = h("div", { class: "tv-hold" });
  room.append(hold); app.replaceChildren(h("h1", { class: "sr-only" }, VAULT_PARTS[part] || "The Vault"), room);
  const off = [];
  addEventListener("gamesroom:leave", () => { off.forEach((f) => f()); document.body.classList.remove("vaultpage", "vaultsec"); }, { once: true });

  /* ---------- a section: arrows move between the trophies, and off the side of them to the next game. Down goes to the logos, where left and right change the game straight away ---------- */
  if (part) return void loadTrophies().then((mine) => {
    if (!alive()) return;
    const W = trophyWall(mine, profile().name, part, game);
    const jewel = (way, cls, label) => h("button", { type: "button", class: "tv-go " + cls, "aria-label": label, tabindex: "-1", html: CHEV, onclick: () => turn(way) });
    W.el.append(jewel(-1, "l", "The game before"), jewel(1, "r", "The next game"));
    const logo = () => W.el.querySelector(".tv-game.on"), onRow = () => document.activeElement?.classList.contains("tv-game");
    const spot = () => { const i = Math.max(0, W.page.slots.findIndex((s) => s.classList.contains("sel"))); return { col: i % W.page.cols, row: Math.floor(i / W.page.cols) }; };
    const choose = (b, quiet) => { if (!b) return; const was = b.classList.contains("sel"); W.pick(b); b.focus({ preventScroll: true }); if (!quiet && !was) play("click", { vol: .7 }); };
    const flat = () => !W.page.slots.length; // a page with nothing to choose on it: the choice stays on the logos
    const toRow = () => { W.pick(null); logo().focus({ preventScroll: true }); };
    const wire = () => W.page.slots.forEach((b) => { b.addEventListener("click", () => choose(b)); b.addEventListener("mouseenter", () => choose(b)); b.addEventListener("focus", () => W.pick(b)); });
    /** way: 1 = the next game, -1 = the one before. The choice stays on the logos if it was there. */
    const turn = (way, to = W.at + way) => { const row_ = onRow(), { row } = spot(); play("slide", { vol: .5 }); W.go(to, way); game = W.pages[W.at].id; quietSong(game); wire(); if (row_ || flat()) toRow(); else choose(W.page.slots[(W.page.slots.length > W.page.cols ? row * W.page.cols : 0) + (way > 0 ? 0 : W.page.cols - 1)], true); };
    W.onlogo = (i) => { if (i === W.at) return toRow(); const n = W.pages.length, d = (i - W.at + n) % n; turn(d <= n / 2 ? 1 : -1, i); };
    const key = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector(".set-sheet, .csh")) return;
      const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], on = W.el.contains(document.activeElement), { col, row } = spot(), cols = W.page.cols, up = e.key === "ArrowUp", down = e.key === "ArrowDown";
      if (!on && d && along(d, ".topbar, .nbar")) return e.preventDefault();
      if (!on && document.activeElement !== document.body && !down) return;
      if (!d && !up && !down) return;
      e.preventDefault();
      if (!on) return flat() ? toRow() : choose(W.page.slots[row * cols + col], true);
      if (onRow()) { if (d) turn(d); else if (up) { if (flat()) document.querySelector(".hdr-close")?.focus(); else choose(W.page.slots[W.page.slots.length - cols]); } return; }
      if (d) { if (col + d < 0 || col + d >= cols) turn(d); else choose(W.page.slots[row * cols + col + d]); }
      else if (down) { if ((row + 1) * cols >= W.page.slots.length) { play("click", { vol: .7 }); toRow(); } else choose(W.page.slots[cols + col]); }
      else if (row) choose(W.page.slots[col]); else document.querySelector(".hdr-close")?.focus();
    };
    addEventListener("keydown", key, true); off.push(() => removeEventListener("keydown", key, true));
    let x0 = null; room.addEventListener("pointerdown", (e) => { x0 = e.clientX; }); room.addEventListener("pointerup", (e) => { const dx = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(dx) > innerWidth * .08) turn(dx < 0 ? 1 : -1); }); // a swipe on a phone
    hold.append(W.el); W.go(W.at); quietSong(W.pages[W.at].id); wire(); if (flat()) toRow(); else choose(W.page.slots[0], true);
  });

  /* ---------- the room: left and right between the arches, OK goes in ---------- */
  hold.classList.add("hall");
  const W = vaultHall((id) => { play("click", { vol: .7 }); location.hash = "#/vault/" + id; }); hold.append(W.el);
  const key = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector(".set-sheet, .csh")) return;
    const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], on = W.el.contains(document.activeElement), i = W.buttons.indexOf(W.sel);
    if (!d && e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    if (!on && d && (along(d, ".nbar") || along(d, ".topbar"))) return e.preventDefault();
    const foot = document.activeElement.closest(".nbar"); if (e.key === "ArrowDown" && (on || foot)) { e.preventDefault(); const bar = document.querySelector(".nbar"); if (!foot && bar.offsetWidth) (i < 2 ? bar.querySelector(".nb-me") : [...bar.querySelectorAll("button")].filter((b) => b.offsetWidth).pop()).focus(); return; } // down to the nearer end of the footer
    if (!on && !foot && document.activeElement !== document.body && e.key !== "ArrowDown") return;
    e.preventDefault();
    if (!on) W.sel.focus({ preventScroll: true });
    else if (d) { const b = W.buttons[i + d]; if (b) { play("click", { vol: .7 }); b.focus({ preventScroll: true }); } }
    else if (e.key === "ArrowUp") document.querySelector(".hdr-close")?.focus();
  };
  addEventListener("keydown", key, true); off.push(() => removeEventListener("keydown", key, true));
  if (inside) { W.sel.focus({ preventScroll: true }); return; }
  inside = true;

  /* ---------- the door ---------- */
  if (!document.createElement("video").canPlayType('video/mp4; codecs="avc1.4d401f"') || matchMedia("(prefers-reduced-motion: reduce)").matches) return void W.sel.focus({ preventScroll: true });
  const video = h("video", { src: DOOR, poster: STILL, playsinline: "", muted: "", preload: "auto" }); video.muted = true; video.disableRemotePlayback = true;
  const still = h("img", { src: STILL, alt: "" }), door = h("div", { class: "tv-door", "aria-hidden": "true" }, video, still);
  room.classList.add("near"); hold.style.opacity = 0; app.append(door); document.body.classList.add("vaultdoor");
  let over = false, raf = 0, hush = [];
  const end = () => {
    if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(slow); hush.forEach((f) => f()); removeEventListener("keydown", skip, true); offBar();
    hold.removeAttribute("style"); room.classList.remove("near"); document.body.classList.remove("vaultdoor"); door.classList.add("off"); setTimeout(() => door.remove(), 400);
    W.sel.focus({ preventScroll: true });
  };
  const skip = (e) => { if (["Enter", " ", "Escape", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); end(); } };
  addEventListener("keydown", skip, true); door.addEventListener("click", end); off.push(() => { end(); door.remove(); });
  const offBar = navBar([{ id: "skip", label: "Skip" }], end);
  let slow = setTimeout(end, 4000); // a video that won't start doesn't keep the door shut
  video.onerror = end; video.onended = end;
  const draw = () => {
    if (over) return; raf = requestAnimationFrame(draw); const t = video.currentTime; if (t >= END) return end();
    const way = through(t), { r, x, y } = way, u = Math.max(innerWidth / 1920, innerHeight / 1080); if (r * u > Math.hypot(innerWidth, innerHeight) / 2 + Math.hypot(x, y) * u) return end(); // the doorway is wider than the screen: we're in
    hold.style.opacity = cl(t, 2.95, 3.35); hold.style.clipPath = doorway(t, way, u);
  };
  video.play().then(() => { if (over) return; clearTimeout(slow); slow = setTimeout(end, 9000); still.remove(); const t = video.currentTime; hush = SOUNDS.map(([id, at, vol = 1]) => play(id, { delay: Math.max(0, at - t), vol })); draw(); }).catch(end);
}
