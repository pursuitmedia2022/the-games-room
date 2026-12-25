/* Back to The Collection (Kevin 2026-12-06). The Collection's Games button opens this site with ?from=collection.
   Only those visitors get a film icon in the home menu that takes them back; it's remembered for the browser tab
   (sessionStorage), so it stays while they move around the Games Room. Anyone who comes here directly never sees it. */
import { h } from "./util.js";

const KEY = "grFromCollection";
export const COLLECTION_URL = "https://login.thecollection.workers.dev/";

function cameFromCollection() {
  try {
    const q = new URLSearchParams(location.search);
    if (q.get("from") === "collection") {
      sessionStorage.setItem(KEY, "1");
      q.delete("from"); // tidy the address bar, keep the rest
      const s = q.toString();
      history.replaceState(history.state, "", location.pathname + (s ? "?" + s : "") + location.hash);
    }
    return sessionStorage.getItem(KEY) === "1";
  } catch (e) { return false; }
}

export function forgetCollection() { try { sessionStorage.removeItem(KEY); } catch (e) { /* private mode */ } }

/** The button, or null for anyone who didn't arrive from The Collection. */
export function collectionButton() {
  if (!cameFromCollection()) return null;
  const a = h("a", { class: "icon-btn collection-btn", href: COLLECTION_URL, title: "The Collection", "aria-label": "Back to The Collection" });
  // Our own drawing: a clapperboard.
  a.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 10 3.3 6.6a1 1 0 0 1 .8-1.2l13.6-2.6a1 1 0 0 1 1.2.8L19.5 6 4 10"/><path d="m8.5 5 2.2 3.4M13.4 4.1l2.2 3.4"/></svg><span class="lbl">The Collection</span>';
  return a;
}
