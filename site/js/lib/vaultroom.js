// The vault (Kevin 2026-12-28): "a vault door opening visual when you enter the vault but the vault can just be the wall of shelves/spots".
// The door is a film (made with three.js, no trophies in it), and this login's own wall comes towards you through the doorway in step with its
// camera, so what is behind the door is always what you have really won. OK, Enter or a tap skips it.
import { h } from "./util.js";
import { play } from "./fx.js";
import { trophyWall } from "./trophywall.js";
import { loadTrophies } from "./trophies.js";
import { navBar } from "./remote.js";
import { TROPHIES } from "../data/trophies.js";

const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const DOOR = "/brand/vault-door.mp4", STILL = "/brand/vault-door-still.webp", END = 4.75;
const SOUNDS = [["click", .56], ["click", .72], ["click", .84], ["click", .95], ["click", 1.06], ["click", 1.18], ["click", 1.34], ["reelstop", 1.54], ["lockin", 1.64], ["slide", 2.05, .8], ["cage", 1.8, .5], ["right", 4.5, .7]];

/** Where the wall is at t seconds: how big, how far off the middle, and how much of it the doorway shows. The camera is the film's: it starts back at D1, so the door fills three quarters of the height (Kevin 2026-12-28). */
const cl = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), io5 = (x) => (x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const TAN = Math.tan(17.5 * Math.PI / 180), D0 = 5.76 / TAN, D1 = D0 / .75, SC = .55, PZ = -12, CY = .25;
export function through(t) {
  const c = io5(cl(t, 2.5, 4.7)), z = D1 + (PZ + D0 * SC - D1) * c, far = z - PZ, off = 20 / (z + 32) / (far * TAN) * 540;
  return { s: (D0 * SC) / far, x: -Math.sin(c * Math.PI) * .35 * off, y: CY * Math.sin(c * Math.PI) * .6 * off, r: z > -1.6 ? (4.3 * 540) / ((z + 2.1) * TAN) : 0 };
}

export function vaultRoom(app, { alive }) {
  document.body.classList.add("vaultpage");
  const room = h("div", { class: "tv-room" }), hold = h("div", { class: "tv-hold" });
  room.append(hold); app.replaceChildren(h("h1", { class: "sr-only" }, "The Vault"), room);
  const off = []; let W = null;
  addEventListener("gamesroom:leave", () => { off.forEach((f) => f()); document.body.classList.remove("vaultpage"); }, { once: true });

  /* ---------- the wall: arrows move along it, and off the end of a section into the next ---------- */
  const got = loadTrophies().then((won) => {
    if (!alive()) return;
    W = trophyWall(won);
    const step = (d) => { const i = W.secs.indexOf(W.here) + d; if (W.secs[i]) go(W.secs[i], d > 0 ? 0 : W.secs[i].cols - 1, at().row); };
    const left = h("button", { type: "button", class: "tv-go l", "aria-label": "Back along the wall", tabindex: "-1", html: CHEV, onclick: () => step(-1) }), right = h("button", { type: "button", class: "tv-go r", "aria-label": "Further along the wall", tabindex: "-1", html: CHEV, onclick: () => step(1) });
    W.el.append(left, right, h("div", { class: "tv-count" }, `${won.size} of ${TROPHIES.length}`));
    const at = () => { const i = Math.max(0, W.here.slots.findIndex((s) => s.classList.contains("sel"))), c = W.here.cols; return { col: i % c, row: Math.floor(i / c) }; };
    const paint = () => { const i = W.secs.indexOf(W.here); left.hidden = !i; right.hidden = i === W.secs.length - 1; W.secs.forEach((s) => s.slots.forEach((b) => { b.tabIndex = s === W.here ? 0 : -1; })); };
    const choose = (b, quiet) => { if (!b) return; const was = b.classList.contains("sel"); W.pick(b.dataset.id); b.focus({ preventScroll: true }); if (!quiet && !was) play("click", { vol: .7 }); };
    const go = (s, col = 0, row = 0, quiet) => { if (!quiet) play("slide", { vol: .5 }); W.go(s); paint(); choose(s.slots[Math.min(s.slots.length - 1, row * s.cols + Math.min(col, s.cols - 1))], true); };
    W.secs.forEach((s) => s.slots.forEach((b, i) => { b.addEventListener("click", () => (s === W.here ? choose(b) : go(s, i % s.cols, Math.floor(i / s.cols)))); b.addEventListener("mouseenter", () => s === W.here && choose(b)); b.addEventListener("focus", () => s === W.here && W.pick(b.dataset.id)); }));
    const key = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector(".set-sheet, .csh")) return;
      const { col, row } = at(), d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], onWall = W.el.contains(document.activeElement);
      if (e.key === "ArrowDown" && !onWall) { e.preventDefault(); return go(W.here, col, row, true); }
      if (!onWall && document.activeElement !== document.body) return;
      if (d) { e.preventDefault(); const n = col + d; if (n < 0 || n >= W.here.cols) step(d); else choose(W.here.slots[row * W.here.cols + n]); }
      else if (e.key === "ArrowDown") { e.preventDefault(); if (!row) choose(W.here.slots[W.here.cols + col]); }
      else if (e.key === "ArrowUp") { e.preventDefault(); if (row) choose(W.here.slots[col]); else document.querySelector(".hdr-close")?.focus(); }
    };
    addEventListener("keydown", key, true); off.push(() => removeEventListener("keydown", key, true));
    let x0 = null; room.addEventListener("pointerdown", (e) => { x0 = e.clientX; }); room.addEventListener("pointerup", (e) => { const dx = x0 === null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(dx) > innerWidth * .08) step(dx < 0 ? 1 : -1); }); // a swipe on a phone
    hold.append(W.el); go(W.secs[0], 0, 0, true);
  });

  /* ---------- the door ---------- */
  if (!document.createElement("video").canPlayType('video/mp4; codecs="avc1.4d401f"') || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const video = h("video", { src: DOOR, poster: STILL, playsinline: "", muted: "", preload: "auto" }); video.muted = true; video.disableRemotePlayback = true;
  const still = h("img", { src: STILL, alt: "" }), door = h("div", { class: "tv-door", "aria-hidden": "true" }, video, still);
  room.classList.add("near"); hold.style.opacity = 0; app.append(door); document.body.classList.add("vaultdoor");
  let over = false, raf = 0, hush = [];
  const end = () => {
    if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(slow); hush.forEach((f) => f()); removeEventListener("keydown", skip, true); offBar();
    hold.removeAttribute("style"); room.classList.remove("near"); document.body.classList.remove("vaultdoor"); door.classList.add("off"); setTimeout(() => door.remove(), 400);
    W?.el.querySelector(".tv-slot.sel")?.focus({ preventScroll: true });
  };
  const skip = (e) => { if (["Enter", " ", "Escape", "ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); end(); } };
  addEventListener("keydown", skip, true); door.addEventListener("click", end); off.push(() => { end(); door.remove(); });
  const offBar = navBar([{ id: "skip", label: "Skip" }], end);
  let slow = setTimeout(end, 4000); // a video that won't start doesn't keep the door shut
  video.onerror = end; video.onended = end;
  const draw = () => {
    if (over) return; raf = requestAnimationFrame(draw); const t = video.currentTime; if (t >= END) return end();
    const { s, x, y, r } = through(t), u = Math.max(innerWidth / 1920, innerHeight / 1080), k = Math.min(innerWidth / 1920, innerHeight / 1080), f = k + (u - k) * (1 - cl(t, 3.6, 4.7)); // the film fills the screen, the wall fits inside it
    hold.style.opacity = W ? cl(t, 2.95, 3.35) : 0; hold.style.transform = `translate(${x * f}px, ${y * f}px) scale(${s * f / k})`; hold.style.clipPath = r && r < 1600 ? `circle(${(r / s) * k}px at 50% 50%)` : "";
  };
  got.finally(() => video.play().then(() => { if (over) return; clearTimeout(slow); slow = setTimeout(end, 9000); still.remove(); const t = video.currentTime; hush = SOUNDS.map(([id, at, vol = 1]) => play(id, { delay: Math.max(0, at - t), vol })); draw(); }).catch(end));
}
