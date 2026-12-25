// Gold-bar buttons (Kevin 2026-12-06, picked over the marquee bulbs): the main action on each screen (Start, Next,
// Play again...) is a smoked, see-through gold bar with cream lettering and a slow soft shine sweeping across it.
const SEL = "button.lobby-start:not(.ghost), .grail-next .btn, main .btn.next, main .btn:not(.secondary):not(.small):not(.tg-btn):not(.big)";

function scan(root = document) {
  root.querySelectorAll(SEL).forEach((b) => b.classList.add("mq"));
}
export function marquees() {
  scan();
  new MutationObserver(() => scan()).observe(document.body, { childList: true, subtree: true });
}
