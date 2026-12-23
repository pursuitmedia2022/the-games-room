// Odd One Out's line-up: an answer chip (A-D) with a face. Moods: 0 blank, 1 caught, 2 relieved, 3 sly.
import { chipSvg, ANSWER_COLORS } from "./chips.js";
const MOOD = ["M32 34h13M55 34h13M42 60h16", "M32 31l12 5M68 31l-12 5M41 62q9 -7 18 0", "M33 35q6 -5 12 0M55 35q6 -5 12 0M40 56q10 9 20 0", "M32 34h12M56 30l12 -2M43 59q8 5 15 -2"];
export const suspect = (i, mood) => chipSvg(ANSWER_COLORS[i], `<g fill="#fff"><circle cx="39" cy="43" r="4.6"/><circle cx="61" cy="43" r="4.6"/></g><path d="${MOOD[mood]}" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>`);
