import { CAST } from "./cast.js";
import { CAST2, PIXIE } from "./cast2b.js";
const out = {};
const NAMES = {};
for (const [id, c] of Object.entries(CAST)) { out[id] = c.svg; NAMES[id] = c.name; }
for (const c of CAST2) { if (c.id === "nikki") continue; out[c.id] = c.svg; NAMES[c.id] = c.name; }
out.nikki = PIXIE[0].svg; NAMES.nikki = "Neon Nikki";
const fs = await import("fs");
fs.writeFileSync(process.argv[2], `// Spectrum's chip cast (Kevin 2026-12-12): Tint hosts; Madame Swatch, Rainbow Ray, Sir Vermilion, Chef Saffron,
// Captain Indigo, Neon Nikki (blonde pixie + sweatband, Kevin's pick A), Mr Beige and Smudge take turns to comment.
// Same rules as every cast: dot eyes, no hands, small moving props. Drawn in tools/spectrum/cast (concepts in project files
// games-room/spectrum/). They join lib/chipcast.js's CAST so say() and big() work for them.
import { CAST } from "./chipcast.js";
export const SP_NAMES = ${JSON.stringify(NAMES)};
const SVG = ${JSON.stringify(out, null, 0)};
for (const [id, svg] of Object.entries(SVG)) if (!CAST.some((c) => c.id === id)) CAST.push({ id, game: "spectrum", name: SP_NAMES[id], svg });
`);
