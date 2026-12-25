// Save and resume single-player board games (Kevin 2026-12-06: "allow the user to come back in and resume game").
// Each game stores a small snapshot in localStorage as it goes. In the lobby, a saved game turns the gold Start bar
// into RESUME with a round restart icon beside it. Only solo games save: with phones in the room nothing is stored.
import { intro } from "./ui.js";
import { gamePlayers, isParty } from "./party.js";

const KEY = (id) => "gr:save:" + id;
export function loadSave(id) {
  try { const v = JSON.parse(localStorage.getItem(KEY(id)) || "null"); return v && v.v === 1 ? v.data : null; } catch { return null; }
}
export function storeSave(id, data) {
  try { localStorage.setItem(KEY(id), JSON.stringify({ v: 1, at: Date.now(), data })); } catch { /* storage full or blocked */ }
}
export function clearSave(id) { try { localStorage.removeItem(KEY(id)); } catch { /* ignore */ } }
export const soloNow = () => !isParty(gamePlayers());

/**
 * The game lobby with save/resume. Resolves with the saved snapshot if the player picked RESUME, otherwise null
 * (and any old save is thrown away). Use instead of intro() in a game that saves.
 */
export async function lobbyWithSave(body, game, opts = {}) {
  const saved = soloNow() ? loadSave(game.id) : null;
  let go = false;
  await intro(body, game, { ...opts, resume: saved ? (yes) => (go = yes) : null });
  if (!go || !soloNow()) { clearSave(game.id); return null; }
  return saved;
}

/** A saver for one game: save(data) stores only while playing solo; done() clears it when the game ends. */
export function saver(game, solo) {
  return {
    save: (data) => { if (solo) storeSave(game.id, data); },
    done: () => clearSave(game.id),
  };
}
