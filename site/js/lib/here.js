// Tells the server this signed-in page is open and which game is on it, once a minute (worker/presence.js). Only the owner
// sees it, in Settings > Who's on (lib/whoson.js). Does nothing on a page without a login.
import { party } from "./party.js";

const EVERY = 60e3, IDLE = 10 * 60e3;
const sid = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");

/** game() = the id of the game on this page, "" on the menus. phone: this is the phone controller, not the main screen. */
export function startHere({ game, phone = false }) {
  let touched = Date.now(), last = 0, was = null, off = false, said = false;
  const touch = () => { touched = Date.now(); };
  for (const e of ["pointerdown", "pointermove", "keydown"]) addEventListener(e, touch, { capture: true, passive: true });
  // A TV is being used while its phones are answering, even if nobody touches the TV itself.
  let room = null;
  const hear = () => { if (party.room && party.room !== room) { room = party.room; room.addEventListener("from", touch); } };

  const post = (body) => fetch("/api/here", { method: "POST", credentials: "same-origin", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ sid, ...body }) });
  async function tick() {
    hear();
    if (off || document.hidden) return;
    const g = game() || "", idle = Date.now() - touched > IDLE, now = g + "|" + idle;
    if (now === was && Date.now() - last < EVERY) return;
    was = now; last = Date.now();
    try {
      const r = await post({ game: g, phone, idle });
      if (r.status === 401 || r.status === 404) off = true; // not signed in, or a server without logins
      else said = r.ok;
    } catch { /* offline: the next beat tries again */ }
  }
  setInterval(tick, 3000);
  setTimeout(tick, 1000);
  addEventListener("pagehide", () => { if (said) { said = false; was = null; post({ bye: true }).catch(() => {}); } });
}
