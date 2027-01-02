// Your profile (Kevin 2026-12-07): display name, character and favourite chip colour, saved per login on the server
// (/api/profile, worker/auth.js) and mirrored into this device's prefs ("name", "icon", "color"), which solo games,
// high scores and the phone join screen already read. Without a login (e.g. `npm run dev:nologin`) it stays on this device.
import { getPref, setPref } from "./util.js";
import { currentId } from "../data/avatars.js";

let current = null;
const local = () => ({ user: "", name: getPref("name", ""), icon: getPref("icon", ""), color: getPref("color", "") });
const mirror = (p) => {
  if (p.name) setPref("name", p.name);
  if (p.icon) setPref("icon", p.icon);
  if (p.color) setPref("color", p.color);
};
const changed = () => window.dispatchEvent(new CustomEvent("gamesroom:profile", { detail: current }));

/** Fetch the signed-in user's profile once (cached). Never throws. */
export async function loadProfile(force = false) {
  if (current && !force) return current;
  try {
    const r = await fetch("/api/profile", { credentials: "same-origin", headers: { accept: "application/json" } });
    if (r.ok) {
      const p = await r.json();
      if (p.ok) {
        p.icon = currentId(p.icon);
        // Nothing saved on the server yet: keep what this device already used, so nobody loses their name.
        const l = local();
        const owner = p.owner === true; // the server decides (worker/presence.js)
        current = p.saved ? { user: p.user, name: p.name, icon: p.icon, color: p.color, server: true, owner }
          : { user: p.user, name: l.name || p.name, icon: l.icon || p.icon, color: l.color || p.color, server: true, owner };
        mirror(current); changed();
        return current;
      }
    }
  } catch { /* offline */ }
  current = { ...local(), server: false };
  return current;
}
export const profile = () => current || { ...local(), server: false };

/** Save a profile. Resolves { ok, error }. */
export async function saveProfile({ name, icon, color }) {
  name = String(name || "").trim().slice(0, 16);
  if (!name) return { ok: false, error: "Please enter a name." };
  current = { ...profile(), name, icon, color };
  mirror(current); changed();
  if (!current.server) return { ok: true, localOnly: true };
  try {
    const r = await fetch("/api/profile", { method: "PUT", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, icon, color }) });
    const p = await r.json().catch(() => ({}));
    return r.ok && p.ok ? { ok: true } : { ok: false, error: p.error || "Couldn't save. Try again." };
  } catch { return { ok: false, error: "You're offline. Saved on this device only." }; }
}
