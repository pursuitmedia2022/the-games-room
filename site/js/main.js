import { BRAND, wordmark } from "./brand.js";
import { GAMES } from "./games/index.js";
import { h, getBest, getPref, setPref } from "./lib/util.js";
import { party } from "./lib/party.js";
import { curtain } from "./lib/curtain.js";
import { roomButton } from "./lib/lobby.js";
import { watch, soundButton } from "./lib/fx.js";
import { backButton } from "./lib/ui.js";

const app = document.getElementById("app");

/* Branding */
document.title = BRAND.name;
const brandEl = document.getElementById("brand");
brandEl.append(wordmark(), h("span", { class: "crumb", id: "crumb" }));
// The subject badge (Geography, Science & Nature...) shows in the header, next to the game's name.
const hdrBadge = h("div", { class: "hdr-badge", id: "hdr-badge" });
brandEl.after(hdrBadge);
function syncBadge() {
  const all = document.body.classList.contains("ingame") ? app.querySelectorAll(".meta .cat-badge") : [];
  const src = all[all.length - 1];
  document.body.classList.toggle("hdr-badged", !!src);
  const cur = hdrBadge.firstElementChild;
  if (!src) { if (cur) hdrBadge.replaceChildren(); return; }
  if (cur && cur.outerHTML === src.outerHTML) return;
  hdrBadge.replaceChildren(src.cloneNode(true));
}
new MutationObserver(syncBadge).observe(app, { childList: true, subtree: true });

function card(g) {
  const best = getBest(g.id);
  return h("a", { class: "card", href: "#/" + g.id, style: { "--c": `var(${g.color})` } },
    h("p", { class: "eyebrow", title: g.kind }, g.kind.split(" · ")[0]),
    g.logo
      ? h("div", { class: "card-logo" }, h("img", { src: g.logo, alt: "", loading: "lazy" }))
      : h("div", { class: "card-top" }, h("div", { class: "icon-tile", "aria-hidden": "true" }, g.emoji)),
    h("h3", { class: g.logo ? "sr-only" : null }, g.name),
    h("p", {}, g.blurb),
    h("div", { class: "card-foot" },
      h("span", { class: "best" }, "Your best: ", h("b", {}, (best ? best.best : 0).toLocaleString()))));
}

function setCrumb(t) { const c = document.getElementById("crumb"); if (c) c.textContent = t; }

function hub() {
  document.title = BRAND.name;
  document.body.classList.add("home");
  document.body.classList.remove("ingame");
  setCrumb("");
  syncBadge();
  app.replaceChildren(
    h("h1", { class: "sr-only" }, BRAND.name),
    h("div", { class: "grid shelf", role: "list", "aria-label": "Games" }, GAMES.map(card)));
}


// Game show sounds and lights for every right and wrong answer, with a mute button in the top bar.
// In a game, the X back to all games sits at the far right of the header.
const closeBtn = backButton(); closeBtn.classList.add("hdr-close");
document.querySelector(".top-actions").append(roomButton(), fullscreenButton(), soundButton(), closeBtn);
watch(app);
// Reopen the room after a reload so phones stay connected.
if (getPref("room", "")) party.start().then(() => window.dispatchEvent(new Event("party:change"))).catch(() => setPref("room", ""));

let session = 0;
async function route() {
  const id = location.hash.replace(/^#\/?/, "");
  const game = GAMES.find((g) => g.id === id);
  const mine = ++session;
  // Tell the running game to stop its timers.
  window.dispatchEvent(new Event("gamesroom:leave"));
  if (!game) return hub();
  // Keep the home layout until the game is ready to draw, so the tiles don't jump to a squished grid while it loads.
  const open = async () => {
    const mod = await game.load();
    if (mine !== session) return;
    document.body.classList.remove("home");
    document.body.classList.add("ingame");
    setCrumb(game.name);
    document.title = `${game.name} · ${BRAND.name}`;
    mod.default(app, game);
    window.scrollTo(0, 0);
  };
  // From the home screen, the curtains close on the game's logo while it loads, then open into the game.
  if (document.body.classList.contains("home") && game.logo)
    curtain({ show: h("img", { class: "curtain-logo", src: game.logo, alt: "" }), hold: 2600, during: open });
  else await open();
}
window.addEventListener("hashchange", route);
route();

/* Remote / arrow-key navigation: arrows move focus to the nearest control in that direction.
   Games that use ← and → themselves (Double Bill, Lie Detector) handle those keys first. */
const DIRS = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
window.addEventListener("keydown", (e) => {
  const d = DIRS[e.key];
  if (!d || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  const active = document.activeElement;
  if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) return;
  if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && document.querySelector(".versus, .answers.big .answer:not(:disabled)")) return;
  const items = [...document.querySelectorAll("a[href], button:not(:disabled)")].filter((el) => el.offsetParent !== null && el.tabIndex !== -1);
  if (!items.length) return;
  e.preventDefault();
  if (!active || !items.includes(active)) { items.find((el) => el.closest("main"))?.focus(); return; }
  const a = active.getBoundingClientRect();
  const ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  let best = null, bestScore = Infinity;
  for (const el of items) {
    if (el === active) continue;
    const r = el.getBoundingClientRect();
    const dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay;
    const along = dx * d[0] + dy * d[1];
    if (along <= 4) continue;
    const across = Math.abs(dx * d[1] + dy * d[0]);
    const score = along + across * 2;
    if (score < bestScore) { bestScore = score; best = el; }
  }
  if (best) { best.focus(); best.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
});

/** Full screen on/off for laptops and TVs (the Android TV app already runs full screen, so it hides there). */
function fullscreenButton() {
  const ICON_ON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  const d = document, el = d.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  const b = h("button", { class: "icon-btn fs-btn", type: "button" });
  const isOn = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const paint = () => { const on = isOn(); b.innerHTML = on ? ICON_OFF : ICON_ON; b.setAttribute("aria-label", on ? "Exit full screen" : "Full screen"); b.title = b.getAttribute("aria-label"); };
  if (!req || /TheGamesRoomTV/.test(navigator.userAgent)) { b.hidden = true; return b; }
  b.addEventListener("click", () => {
    if (isOn()) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    else Promise.resolve(req.call(el)).catch(() => {});
  });
  d.addEventListener("fullscreenchange", paint); d.addEventListener("webkitfullscreenchange", paint);
  paint();
  return b;
}
