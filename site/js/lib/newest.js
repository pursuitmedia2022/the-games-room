// Keeps a screen that is left on for days in step with the site, and gets a game open when a file doesn't arrive.
// Kevin 2026-12-28, on the TV: "the alien abduction game doesnt load". One file that failed, or an old copy of the app still open from before an update
// with a new game's files coming in on top, left the curtains shut for good. Now the page starts again by itself, once, straight into the game that was picked.
const AGAIN = "gamesroom:again", wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** Which version of the site is live ("" when nobody can say). */
const live = () => Promise.race([fetch("/api/version", { cache: "no-store" }).then((r) => (r.ok ? r.json() : {})).then((x) => x.id || "").catch(() => ""), wait(1500).then(() => "")]);
const mine = live(); // the one this page came from

/** Start the page again where it is. At most once a minute: false if it has only just been tried. */
export function again() {
  try { if (Date.now() - (+sessionStorage.getItem(AGAIN) || 0) < 60_000) return false; sessionStorage.setItem(AGAIN, Date.now()); } catch { return false; }
  location.reload(); return true;
}
/** A phone that is still open from before an update can't draw what the newer TV asks for, and its player is shut out (Sum of the Gods, 29 Dec 2026). True if it is starting again. */
let asked = 0;
export async function catchUp() { if (Date.now() - asked < 5000) return false; asked = Date.now(); const [was, now] = await Promise.all([mine, live()]); return !!(was && now && was !== now && again()); }
const never = () => new Promise(() => {}); // the page is on its way out: nothing more happens here

/** Get a game's code. Refreshes the app first if there is a newer one, tries again if it doesn't arrive, and resolves with null if there is really no getting it. */
export async function getGame(game) {
  const [was, now] = await Promise.all([mine, live()]);
  if (was && now && was !== now && again()) return never();
  try { return await game.load(); } catch (e) { console.warn("game didn't load", e); }
  await wait(1200);
  try { return await game.load(); } catch { /* the page has to start again */ }
  if (navigator.onLine !== false && again()) return never();
  return null;
}
