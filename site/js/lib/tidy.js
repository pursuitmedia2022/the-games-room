// Keeps the TV from running out of memory (Kevin 2026-12-26: "the game keeps crashing on my tv"). The game modules hold on to
// the pictures they fetch so that nothing blinks while a game is on, and they stay loaded after it's left, so an evening of
// games piled up until the TV gave in. Here every picture made in code is remembered with the screen it was made on. When that
// screen is left its pictures are emptied, and they are filled again when the game is next opened (from the browser's own cache).
// main.js imports this before anything else, so it sees every picture. TVs only: computers have room to spare, and there the
// films are drawn from these pictures.
const EMPTY = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
// Pictures that every game draws, whichever game fetched them first: answers.js keeps its own few in order.
const SHARED = /\/brand\/answers\/|\/brand\/slope\/scenes\/chips\/|\/img\/|^data:|^blob:/;
const sets = new Map(); // screen ("" = the menus) -> the pictures made on it, held loosely so that dropped ones really go
let here = "";

const TV = document.documentElement.classList.contains("tv"), Native = window.Image;
if (TV && typeof WeakRef === "function") {
  const Kept = function Image(w, h) {
    const i = new Native(w, h);
    if (!sets.has(here)) sets.set(here, new Set());
    sets.get(here).add(new WeakRef(i));
    return i;
  };
  Kept.prototype = Native.prototype;
  window.Image = Kept;
}
const each = (id, fn) => { const s = sets.get(id); if (s) for (const r of s) { const i = r.deref(); if (i) fn(i); else s.delete(r); } };
function empty(id) {
  each(id, (i) => { if (i.isConnected || i._full || !i.src || SHARED.test(i.getAttribute("src"))) return; i._full = i.getAttribute("src"); i.src = EMPTY; });
}
function fill(id) { each(id, (i) => { if (i._full) { i.src = i._full; i._full = ""; } }); }

/** The screen has changed to this game ("" = a menu): bring its pictures back, and let the last screen's go once it's out of sight. */
export function onScreen(id) {
  if (id === here) return;
  const last = here;
  here = id; fill(id);
  if (!last || !TV) return;
  setTimeout(() => {
    if (here !== last) empty(last); // the curtains have closed over it by then
    // Most games only notice that their stage has gone, and let go of it, the next time the window changes size. A TV's never does.
    dispatchEvent(new Event("resize"));
  }, 4000);
}
