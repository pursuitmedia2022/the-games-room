/* Cast to TV (Kevin 2026-12-07). On Chrome (Android, Windows, Mac, ChromeOS) a Cast button in the top bar sends the
   big-screen game to a Chromecast or Google TV. The TV runs site/cast.html (our Custom Web Receiver), which logs itself in
   with a 5-minute token from /api/cast/token and opens a room; this phone or computer then becomes a controller in that
   room, the same as scanning the QR code. iPhone/iPad browsers (even Chrome there) can't cast, so the button stays hidden.

   APP_ID is the receiver's application ID from the Google Cast SDK Developer Console. Until it's filled in the button
   stays hidden; to try an ID first, open the site once with ?castapp=ABCD1234 (remembered on that device, ?castapp=off clears). */
import { h, getPref } from "./util.js";

const APP_ID = ""; // e.g. "ABCD1234", from cast.google.com/publish → Applications
const NS = "urn:x-cast:online.thegamesroom";
const SDK = "https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1";

const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/><path d="M2 12a9 9 0 0 1 8 8"/><path d="M2 16a5 5 0 0 1 4 4"/><path d="M2 20h.01"/></svg><span class="lbl">Cast to TV</span>';

function appId() {
  try {
    const q = new URLSearchParams(location.search).get("castapp");
    if (q === "off") localStorage.removeItem("grCastApp");
    else if (q && /^[A-Z0-9]{6,12}$/i.test(q)) localStorage.setItem("grCastApp", q.toUpperCase());
    return localStorage.getItem("grCastApp") || APP_ID;
  } catch { return APP_ID; }
}
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isChrome = () => /Chrome|CriOS/.test(navigator.userAgent) && !/Edg\/|OPR\//.test(navigator.userAgent);
const isTvPage = () => document.documentElement.classList.contains("tv") || window.parent !== window;

/** The top-bar button. Returns a hidden button that shows itself once a Cast device is found on the network. */
export function castButton() {
  const btn = h("button", { type: "button", class: "icon-btn cast-btn", title: "Cast to TV", "aria-label": "Cast to TV", hidden: true });
  btn.innerHTML = ICON;
  const id = appId();
  if (!id || isApple() || !isChrome() || isTvPage()) return btn;

  window.__onGCastApiAvailable = (ok) => { if (ok) setup(btn, id); };
  const s = document.createElement("script");
  s.src = SDK; s.async = true;
  document.head.append(s);
  return btn;
}

function setup(btn, id) {
  const fw = window.cast && window.cast.framework;
  if (!fw) return;
  const ctx = fw.CastContext.getInstance();
  ctx.setOptions({ receiverApplicationId: id, autoJoinPolicy: window.chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED });
  const paint = () => {
    const st = ctx.getCastState();
    btn.hidden = st === fw.CastState.NO_DEVICES_AVAILABLE;
    btn.classList.toggle("live", st === fw.CastState.CONNECTED);
    btn.setAttribute("aria-label", st === fw.CastState.CONNECTED ? "Casting to TV" : "Cast to TV");
  };
  ctx.addEventListener(fw.CastContextEventType.CAST_STATE_CHANGED, paint);
  ctx.addEventListener(fw.CastContextEventType.SESSION_STATE_CHANGED, (e) => {
    if (e.sessionState === fw.SessionState.SESSION_STARTED || e.sessionState === fw.SessionState.SESSION_RESUMED) hello(ctx.getCurrentSession());
  });
  paint();
  btn.addEventListener("click", () => {
    const s = ctx.getCurrentSession();
    if (s) hello(s); // already casting: just hop into the room
    else ctx.requestSession().catch(() => { /* picker closed */ });
  });
}

let busy = false;
async function hello(session) {
  if (!session || busy) return;
  busy = true;
  toast("Starting the game on your TV…");
  session.addMessageListener(NS, (_ns, raw) => {
    let m; try { m = JSON.parse(raw); } catch { return; }
    if (m.t === "room" && m.code) {
      toast(`Joining room ${m.code}…`);
      // Become a controller in the TV's room, the same as scanning its QR code.
      location.href = `/play?code=${encodeURIComponent(m.code)}&cast=1`;
    } else if (m.t === "error") { toast(m.text || "The TV couldn't start the game."); busy = false; }
  });
  let token = "";
  try { const r = await fetch("/api/cast/token", { method: "POST", credentials: "same-origin" }).then((x) => x.json()); token = r.token || ""; } catch { /* login off */ }
  session.sendMessage(NS, { t: "hello", token, name: getPref("name", "") }).catch(() => { toast("Couldn't reach the TV. Try casting again."); busy = false; });
}

let toastEl = null;
function toast(text) {
  if (!toastEl) { toastEl = h("div", { class: "cast-toast", role: "status" }); document.body.append(toastEl); }
  toastEl.textContent = text;
  toastEl.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove("on"), 6000);
}
