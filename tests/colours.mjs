// The Android TV app can't read see-through colours written #rrggbbaa or #rgba (an old rule for apps made for early Androids): in the css the line is ignored,
// and on a canvas addColorStop stops the whole game (Take Me to Your Letter on Kevin's Sony TV, 2026-12-28). Write rgba(…) instead. Usage: node tests/colours.mjs
import { readFileSync, readdirSync, statSync } from "node:fs";
const bad = [], root = new URL("../site/", import.meta.url).pathname, all = (d) => readdirSync(d).flatMap((n) => { const p = d + n; return n === "vendor" ? [] : statSync(p).isDirectory() ? all(p + "/") : /\.(js|css|html|svg)$/.test(n) ? [p] : []; });
for (const p of all(root)) readFileSync(p, "utf8").split("\n").forEach((l, i) => { for (const m of l.matchAll(/(?<=[:, (="'`])#([0-9a-f]{8}|[0-9a-f]{4})(?=["'`;, )}!<]|$)/gi)) bad.push(`${p.slice(root.length)}:${i + 1} ${m[0]}`); });
console.log(bad.length ? bad.slice(0, 40).join("\n") : "Colours: all good"); process.exit(bad.length ? 1 : 0);
