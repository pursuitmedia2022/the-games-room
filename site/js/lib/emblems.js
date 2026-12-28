// The suit shapes in the corners of the cards.
export const SUIT = {
  "♥": "M50,92 C10,62 4,36 22,22 C36,12 48,20 50,32 C52,20 64,12 78,22 C96,36 90,62 50,92Z",
  "♦": "M50,6 Q66,34 88,50 Q66,66 50,94 Q34,66 12,50 Q34,34 50,6Z",
  "♠": "M50,6 C90,40 96,62 78,74 C66,82 56,76 53,70 L60,94 H40 L47,70 C44,76 34,82 22,74 C4,62 10,40 50,6Z",
  "♣": "M50,8 a19,19 0 1,1 -0.1,0Z M26,40 a19,19 0 1,1 -0.1,0Z M74,40 a19,19 0 1,1 -0.1,0Z M46,56 L40,94 H60 L54,56Z",
};
export const RED = { "♥": 1, "♦": 1 };
export const suit = (s, size, col) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="display:block"><path d="${SUIT[s]}" fill="${col}"/></svg>`;
