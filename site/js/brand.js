// Everything brand-specific lives here and in css/theme.css.
export const BRAND = {
  name: "The Games Room",
  // The wordmark is set in Open Sans like The Collection's: a light word, then the bold gold part.
  light: "The",
  bold: "Games Room",
  // Set to e.g. "/brand/logo.svg" to use an image logo instead of the wordmark.
  logo: "",
  // Short mark used in the browser tab and app icon.
  icon: "/brand/favicon.svg?v=2",
};

// Gold foil dice with the pips cut right through (Kevin 2026-12-15, concept B). Ids are made unique per copy.
const DICE_TPL = '<svg viewBox="0 -3 68 66"><defs><linearGradient id="gdxg" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#fbeac0"/><stop offset=".38" stop-color="#e2c088"/><stop offset=".62" stop-color="#c99f5f"/><stop offset="1" stop-color="#8f6a32"/></linearGradient><mask id="gdxmb" maskUnits="userSpaceOnUse" x="-5" y="-5" width="74" height="70"><rect x="-5" y="-5" width="74" height="70" fill="#fff"/><g transform="rotate(16 46 17)"><circle cx="38" cy="9" r="2.9" fill="#000"/><circle cx="54" cy="9" r="2.9" fill="#000"/><circle cx="54" cy="17" r="2.9" fill="#000"/><circle cx="54" cy="25" r="2.9" fill="#000"/><circle cx="38" cy="25" r="2.9" fill="#000"/><circle cx="38" cy="17" r="2.9" fill="#000"/></g><g transform="rotate(-14 22 38)"><rect x="6" y="22" width="32" height="32" rx="6.5" fill="#000" stroke="#000" stroke-width="6.4"/></g></mask><mask id="gdxmf" maskUnits="userSpaceOnUse" x="-5" y="-5" width="74" height="70"><rect x="-5" y="-5" width="74" height="70" fill="#fff"/><g transform="rotate(-14 22 38)"><circle cx="13.5" cy="29.5" r="3.1" fill="#000"/><circle cx="30.5" cy="29.5" r="3.1" fill="#000"/><circle cx="22" cy="38" r="3.1" fill="#000"/><circle cx="13.5" cy="46.5" r="3.1" fill="#000"/><circle cx="30.5" cy="46.5" r="3.1" fill="#000"/></g></mask></defs><g mask="url(#gdxmb)"><g transform="rotate(16 46 17)"><rect x="31" y="2" width="30" height="30" rx="6.5" fill="url(#gdxg)"/></g></g><g mask="url(#gdxmf)"><g transform="rotate(-14 22 38)"><rect x="6" y="22" width="32" height="32" rx="6.5" fill="url(#gdxg)"/></g></g></svg>';
let diceN = 0;
export function dice() { const id = "gd" + (++diceN).toString(36); return DICE_TPL.replaceAll("gdx", id); }

/** The wordmark as an element: THE GAMES ROOM, with GAMES ROOM in bold gold. */
export function wordmark(tag = "span", cls = "wordmark") {
  const el = document.createElement(tag);
  el.className = cls;
  if (BRAND.logo) {
    const img = document.createElement("img");
    img.className = "logo"; img.src = BRAND.logo; img.alt = BRAND.name;
    el.append(img);
    return el;
  }
  // The two-dice mark in gold, to the left of the words.
  const mark = document.createElement("span");
  mark.className = "wordmark-icon"; mark.setAttribute("aria-hidden", "true");
  mark.innerHTML = dice();
  el.append(mark);
  const b = document.createElement("b");
  b.textContent = BRAND.bold;
  const words = document.createElement("span");
  words.className = "wordmark-text";
  words.append(BRAND.light, b);
  el.append(words);
  el.setAttribute("aria-label", BRAND.name);
  return el;
}
