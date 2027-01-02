// Phones play sideways (Kevin 2026-12-08, landscape concept). When a phone is the main screen the whole
// app runs in landscape: html.lphone switches on the landscape phone layouts (css/landscape.css, the top corner in
// lib/navrail.js). Held upright, a "turn your phone sideways" page covers the app. The phone controller page
// (play.html) is separate and stays upright.
// Touch screens count, and so does a computer showing the app at a phone's size (a small window, or a website that previews phones, which
// has no touch: Kevin 2027-01-02, "some are too zoomed in, some are too zoomed out" on the iPhone Duo). The tests' browsers (Linux) don't.
import { SIGN } from "./welcome.js";

// Kevin 2026-12-08: the upright phone layouts (css/mobile.css) are all still here. To roll back to playing upright,
// set LANDSCAPE_ONLY to false: no "turn sideways" page, and upright phones get the old portrait layouts again.
export const LANDSCAPE_ONLY = true;
// The inside screen of a folding phone counts too (Kevin 2026-12-29, iPhone Duo). Opened out and held sideways it is 951 wide and
// 543 to 669 tall, depending on Safari's bars; held upright it is 669 wide. It also gets html.duo (css/duo.css), for the extra height.
// A TV's own browser can be 960 x 540, so those never count.
const TVISH = /TheGamesRoomTV|Web0S|webOS|Android TV|SMART-TV|SmartTV|BRAVIA|AFT[A-Z]|CrKey|Tizen/i.test(navigator.userAgent);
const FRAMED = (() => { try { return window.self !== window.top; } catch { return true; } })();
const TOUCH = "(pointer: coarse)";
const MOUSE_OK = !TVISH && (FRAMED || /Windows NT|Macintosh|CrOS|iPhone/.test(navigator.userAgent));
const LAND = `(orientation: landscape) and (max-height: ${TVISH ? 500 : 700}px) and (max-width: 1000px)${MOUSE_OK ? "" : " and " + TOUCH}`;
const UPRIGHT = "(orientation: portrait) and (max-width: 700px)" + (FRAMED && !TVISH ? "" : " and " + TOUCH);
export const landQ = matchMedia(LAND);
const duoQ = matchMedia("(min-height: 501px) and (min-width: 800px)");
const upQ = matchMedia(UPRIGHT);
export const isLandPhone = () => landQ.matches;

const TURN = `<svg class="turn-ph" viewBox="0 0 200 200" fill="none" stroke="#e2c07f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <rect class="ghost" x="72" y="40" width="56" height="100" rx="10"/>
  <g class="spin"><rect x="72" y="40" width="56" height="100" rx="10" fill="#0b2a1a"/><path d="M92 128h16"/></g>
  <path class="arc" d="M40 150 A70 70 0 0 1 32 86" stroke-width="4"/><path class="arc" d="M24 96 L32 84 L42 94" stroke-width="4"/></svg>`;

let page = null;
function turnPage() {
  if (page) return page;
  page = document.createElement("div");
  page.className = "turn-page";
  page.setAttribute("role", "dialog");
  page.setAttribute("aria-label", "Turn your phone sideways");
  page.innerHTML = `<div class="turn-in">
    <div class="wsign turn-sign" aria-hidden="true">${SIGN}</div>
    ${TURN}
    <h2 class="turn-t">Turn your phone<br>sideways</h2>
    <p class="turn-p">The Games Room plays in landscape, like a little TV in your hands.</p>
    <div class="turn-box">Playing along with a TV? <b>Use your phone as a controller</b> and stay upright.
      <a class="turn-join" href="/play.html">Join a room</a></div></div>`;
  document.body.append(page);
  return page;
}

/* The step after turning (Kevin 2026-12-29): "Tap to play full screen". A browser only goes full screen from a tap, so the whole page is the
   button. iPhones have no full screen for web pages (only iPads do), so they never see it; nor do TVs, the Android app, the site opened from
   the Home Screen, or a page opened with ?nowelcome (the tests). "Not now" lasts until the browser tab is closed. */
const doc = document, el = doc.documentElement;
const goFull = el.requestFullscreen || el.webkitRequestFullscreen;
const isFull = () => !!(doc.fullscreenElement || doc.webkitFullscreenElement) || matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches;
const canFull = !!goFull && !FRAMED && matchMedia(TOUCH).matches && (doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled ?? true) && !TVISH && !/TheGamesRoomPhone/.test(navigator.userAgent) && !/[?&]nowelcome\b/.test(location.search);
const NOT_NOW = "gamesroom:nofull";
let asked = false, fpage = null;
try { asked = !!sessionStorage.getItem(NOT_NOW); } catch { /* private mode */ }
const holdSideways = () => screen.orientation?.lock?.("landscape").catch(() => {});
function fullPage() {
  if (fpage) return fpage;
  fpage = document.createElement("div");
  fpage.className = "turn-page full-page";
  fpage.setAttribute("role", "dialog");
  fpage.setAttribute("aria-label", "Play full screen");
  fpage.innerHTML = `<button class="full-tap" type="button"><span class="wsign turn-sign" aria-hidden="true">${SIGN}</span>
    <span class="full-say"><svg class="full-ic" viewBox="0 0 120 76" fill="none" stroke="#e2c07f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="36" y="23" width="48" height="30" rx="5" fill="#0b2a1a"/><g class="out"><path d="M22 24V10h16M98 24V10H82M22 52v14h16M98 52v14H82"/></g></svg>
    <span class="turn-t">Tap to play<br>full screen</span></span></button>
    <button class="full-no" type="button">Not now</button>`;
  fpage.querySelector(".full-tap").onclick = () => { asked = true; Promise.resolve(goFull.call(el, { navigationUI: "hide" })).then(holdSideways, () => {}).then(repaint); };
  fpage.querySelector(".full-no").onclick = () => { asked = true; try { sessionStorage.setItem(NOT_NOW, "1"); } catch { /* private mode */ } repaint(); };
  document.body.append(fpage);
  return fpage;
}
let repaint = () => {}, waiting = [];
/** Resolves once neither page ("turn your phone sideways", "tap to play full screen") covers the app: straight away on anything but a phone. */
export const phoneReady = () => new Promise((r) => { waiting.push(r); repaint(); });

/* A game screen never scrolls on a sideways phone: when the page is taller than the screen, the game shrinks to fit
   (the lobbies have their own fit in main.js; Capitalism fits its board itself, so it never needs this). */
let fitT = 0;
function fitPlay() {
  const main = document.querySelector("main#app");
  if (!main) return;
  const b = document.body.classList, on = landQ.matches && b.contains("ingame") && !b.contains("globby");
  const z = parseFloat(main.style.getPropertyValue("--fitz")) || 1;
  // A painted stage scales itself to the screen, so shrinking the page round it would only push it off centre (seen on the iPhone Duo).
  const stage = document.documentElement.classList.contains("duo") && [...main.querySelectorAll("[class*='-stage']")].some((e) => getComputedStyle(e).position === "fixed");
  if (!on || stage) { main.style.removeProperty("--fitz"); return; }
  // Already shrunk and it fits: stop. (A page is never measured shorter than the screen, so this would shrink again on every redraw.)
  if (z < 1 && document.documentElement.scrollHeight <= innerHeight + 1) return;
  const natural = document.documentElement.scrollHeight / z;
  const foot = document.querySelector(".c3-rail") ? 34 : 2; // the classic games' caption strip along the bottom
  const want = Math.max(0.55, Math.min(1, (innerHeight - foot) / natural));
  if (Math.abs(want - z) > 0.02 || (want === 1 && z !== 1)) { if (want === 1) main.style.removeProperty("--fitz"); else main.style.setProperty("--fitz", want.toFixed(3)); }
}
const refit = () => { clearTimeout(fitT); fitT = setTimeout(fitPlay, 160); };

export function landscape() {
  const root = document.documentElement;
  const tall = () => root.style.setProperty("--ih", innerHeight); // css/phone-play.css sizes the games' buttons with it
  tall(); addEventListener("resize", tall);
  const paint = () => {
    root.classList.toggle("lphone", landQ.matches);
    root.classList.toggle("duo", landQ.matches && duoQ.matches);
    const up = LANDSCAPE_ONLY && upQ.matches;
    root.classList.toggle("turn-me", up);
    if (up) { turnPage(); try { asked = !!sessionStorage.getItem(NOT_NOW); } catch { asked = false; } }
    const full = canFull && landQ.matches && !asked && !isFull();
    root.classList.toggle("full-me", full);
    if (full) fullPage();
    if (!up && !full) waiting.splice(0).forEach((r) => r());
    // Installed as an app (or in full screen on Android) the browser can hold the phone sideways by itself.
    if (landQ.matches || up) holdSideways();
  };
  repaint = paint;
  for (const e of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(e, () => { if (isFull()) { asked = true; paint(); } });
  landQ.addEventListener?.("change", () => { paint(); refit(); });
  const main = document.querySelector("main#app");
  if (main) new MutationObserver(refit).observe(main, { childList: true, subtree: true });
  new MutationObserver(refit).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  addEventListener("resize", refit);
  addEventListener("hashchange", () => { main?.style.removeProperty("--fitz"); refit(); });
  upQ.addEventListener?.("change", paint);
  duoQ.addEventListener?.("change", paint);
  paint();
}
