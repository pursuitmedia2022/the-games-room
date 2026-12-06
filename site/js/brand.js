// Everything brand-specific lives here and in css/theme.css.
export const BRAND = {
  name: "The Games Room",
  // The wordmark is set in Open Sans like The Collection's: a light word, then the bold gold part.
  light: "The",
  bold: "Games Room",
  // Set to e.g. "/brand/logo.svg" to use an image logo instead of the wordmark.
  logo: "",
  // Short mark used in the browser tab and app icon.
  icon: "/brand/icon.svg",
};

export const DICE = '<svg viewBox="0 0 64 60" fill="none"><defs><mask id="gr-dmask" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="60"><rect width="64" height="60" fill="#fff"/><rect x="6" y="22" width="32" height="32" rx="6.5" transform="rotate(-14 22 38)" fill="#000" stroke="#000" stroke-width="3.4"/></mask></defs><g stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"><g mask="url(#gr-dmask)"><g transform="rotate(16 42 20)"><rect x="27" y="5" width="30" height="30" rx="6.5"/><g fill="currentColor" stroke="none"><circle cx="34" cy="12" r="2.6"/><circle cx="50" cy="12" r="2.6"/><circle cx="50" cy="20" r="2.6"/><circle cx="50" cy="28" r="2.6"/><circle cx="34" cy="28" r="2.6"/><circle cx="34" cy="20" r="2.6"/></g></g></g><g transform="rotate(-14 22 38)"><rect x="6" y="22" width="32" height="32" rx="6.5"/><g fill="currentColor" stroke="none"><circle cx="13.5" cy="29.5" r="2.8"/><circle cx="30.5" cy="29.5" r="2.8"/><circle cx="22" cy="38" r="2.8"/><circle cx="13.5" cy="46.5" r="2.8"/><circle cx="30.5" cy="46.5" r="2.8"/></g></g></g></svg>';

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
  mark.innerHTML = DICE;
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
