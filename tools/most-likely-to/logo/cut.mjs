// Most Likely To's logo: letters cut out of newspapers (Kevin's pick 2026-12-26). Every letter is its own picture, so it can jiggle by itself.
// usage: node cut.mjs, then python3 tools/logofx/build.py
//   -> site/brand/hubs/games/most-likely-to.webp (all of it), site/brand/hubs/games/fx/most-likely-to-c<n>.webp and parts.json. The jiggle: site/css/logo-disgrace.css.
import { createRequire } from "node:module"; import { execFileSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import os from "node:os";
const { chromium } = createRequire(import.meta.url)("playwright"), HERE = import.meta.dirname, SITE = path.join(HERE, "../../../site/brand/hubs/games"), K = 2.25, W = 370, H = 350;
const FONT = ["Anton", "Abril Fatface", "Special Elite", "PT Serif", "Bowlby One", "Pirata One"], SIZE = [74, 66, 74, 74, 54, 84];
const INK = [["#f4ecd8", "#17130f"], ["#b3141f", "#fff"], ["#2b5d6b", "#f4ecd8"], ["#ffd34d", "#17130f"], ["#e6dabd", "#b3141f"], ["#fff", "#17130f"]];
const CUT = ["2% 4%,98% 0,100% 97%,0 100%", "0 0,97% 3%,100% 100%,4% 96%", "3% 0,100% 5%,96% 100%,0 95%"];
let k = 0; const letters = [["MOST", 74, 42, 34], ["LIKELY", 52, 22, 132], ["TO", 78, 98, 230]].flatMap(([word, w, x, y]) => [...word].map((ch, i) => {
  const f = (k * 5 + 2) % 6, c = INK[(k * 7 + i) % 6], h = w < 60 ? 84 : 88;
  const css = `left:${x + i * (w + 1.5)}px;top:${y + [0, 7, -4, 5, -6, 3][k % 6]}px;width:${w}px;height:${h}px;rotate:${[-6, 4, -3, 7, -5, 3][k % 6]}deg`;
  const tile = `background:linear-gradient(105deg,#fff3,#fff0 40%,#0001),${c[0]};color:${c[1]};font:700 ${SIZE[f] * (w < 60 ? .86 : 1)}px/1 "${FONT[f]}";clip-path:polygon(${CUT[k % 3]})`; k++;
  return `<span class="l" style="${css}"><b style='${tile}'>${ch}</b></span>`; }));
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: K }), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cut-"));
await p.setContent(`<link href="https://fonts.googleapis.com/css2?family=Anton&family=Pirata+One&family=Abril+Fatface&family=PT+Serif:wght@700&family=Special+Elite&family=Bowlby+One&display=swap" rel="stylesheet">
<style>body{margin:0}.l{position:absolute;filter:drop-shadow(0 4px 4px #000b)}.l b{width:100%;height:100%;display:grid;place-items:center}</style>${letters.join("")}`, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
const shot = (n) => p.screenshot({ path: path.join(tmp, n + ".png"), omitBackground: true });
await shot("all"); for (let i = 0; i < letters.length; i++) { await p.evaluate((i) => document.querySelectorAll(".l").forEach((e, j) => { e.style.visibility = i === j ? "" : "hidden"; }), i); await shot("c" + i); }
await b.close();
execFileSync("python3", ["-c", `
import sys, json
from PIL import Image
tmp, site, here, n = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
im = Image.open(tmp + "/all.png"); X, Y, x1, y1 = im.getbbox(); im.crop((X, Y, x1, y1)).save(site + "/most-likely-to.webp", quality=92, method=6)
parts = []
for i in range(n):
    c = Image.open(f"{tmp}/c{i}.png"); b = c.getbbox(); c.crop(b).save(f"{site}/fx/most-likely-to-c{i}.webp", quality=92, method=6)
    parts.append({"n": f"c{i}", "x": b[0] - X, "y": b[1] - Y, "w": b[2] - b[0], "h": b[3] - b[1], "ox": (b[0] + b[2]) / 2 - X, "oy": (b[1] + b[3]) / 2 - Y})
json.dump({"w": x1 - X, "h": y1 - Y, "parts": parts}, open(here + "/parts.json", "w"), indent=1); print(x1 - X, y1 - Y)
`, tmp, SITE, HERE, String(letters.length)], { stdio: "inherit" });
