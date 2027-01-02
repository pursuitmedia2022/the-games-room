// A fold-out phone held sideways (the iPhone Duo's inside screen, 951 x 543 to 669) used as a paired phone.
// The page is laid out like any phone held sideways, just under 500 high, and the browser enlarges it to fill the screen,
// so every game's own sideways layout fits with bigger words and buttons. Ordinary phones are never touched.
const meta = document.querySelector('meta[name="viewport"]');
const usual = meta?.content;
const TALL = 496; // the games' sideways layouts are for screens up to 500 high
let on = 0;
function look() {
  const w = innerWidth, height = innerHeight, shape = w / height;
  const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || "");
  if (typing && (on ? shape >= 1.8 : !/iPhone/.test(navigator.userAgent))) return; // that's the keyboard coming up, not a fold
  const width = Math.round(TALL * shape);
  const duo = shape > 1.3 && shape < 1.8 && (on || (w >= 800 && w <= 1000 && matchMedia("(pointer: coarse)").matches));
  if (duo ? Math.abs(width - on) < 10 : !on) return;
  on = duo ? width : 0;
  meta.content = on ? `width=${on}, viewport-fit=cover` : usual;
}
// A website that previews phones (or a small window on a computer) has no touch and can't resize the page, so there the sideways layouts
// are simply switched on at this height too (Kevin 2027-01-02).
const still = !matchMedia("(pointer: coarse)").matches && (window.self !== window.top || /Windows NT|Macintosh|CrOS/.test(navigator.userAgent));
const taller = (rules) => { for (const r of rules) if (r.media && /landscape/.test(r.media.mediaText)) r.media.mediaText = r.media.mediaText.replace(/max-height: (500|520|560)px/, "max-height: 700px) and (max-width: 1000px"); };
if (still) addEventListener("load", () => { for (const s of document.styleSheets) { let r; try { r = s.cssRules; } catch { continue; } /* the fonts are another site's */ taller(r); } });
if (meta && !still) { look(); addEventListener("resize", look); addEventListener("focusout", () => setTimeout(look, 400)); }
