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
  const b = document.createElement("b");
  b.textContent = BRAND.bold;
  el.append(BRAND.light + " ", b);
  el.setAttribute("aria-label", BRAND.name);
  return el;
}
