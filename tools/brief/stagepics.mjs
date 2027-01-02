// The pictures made for lib/briefstage.js: brand/brief/tin.webp (an open paint tin with a hole for the paint), ladder.svg and column.webp.
// usage: node tools/brief/stagepics.mjs <column.png>   (the column is a see-through painting: project files concepts/instructions-pages/src/column.png)
import { createRequire } from "node:module"; import fs from "node:fs"; import { execFileSync } from "node:child_process"; const { chromium } = createRequire(import.meta.url)("playwright");
const out = new URL("../../site/brand/brief/", import.meta.url).pathname, tmp = "/tmp/stagepics"; fs.mkdirSync(tmp, { recursive: true });
fs.writeFileSync(out + "ladder.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 130"><g transform="rotate(9 50 65)" stroke-linecap="round" fill="none"><g stroke="#633408" stroke-width="14"><path d="M26 6V124M74 6V124"/><path d="M26 26H74M26 52H74M26 78H74M26 104H74" stroke-width="12"/></g><g stroke="#d79a3c" stroke-width="8"><path d="M26 26H74M26 52H74M26 78H74M26 104H74" stroke-width="6"/><path d="M26 6V124M74 6V124"/></g><path d="M24 8V122M72 8V122" stroke="#f5cf7d" stroke-width="2"/></g></svg>`);
const el = (rx, ry, cy = 172) => `M${250 - rx},${cy}a${rx},${ry} 0 1 0 ${2 * rx},0a${rx},${ry} 0 1 0 ${-2 * rx},0Z`;
const tin = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="980" viewBox="0 0 500 490"><defs>
<linearGradient id="w"><stop offset="0" stop-color="#555d6d"/><stop offset=".1" stop-color="#8b93a4"/><stop offset=".24" stop-color="#e3e7ee"/><stop offset=".36" stop-color="#aab1bf"/><stop offset=".62" stop-color="#7d8596"/><stop offset=".84" stop-color="#b6bcc9"/><stop offset="1" stop-color="#4c5363"/></linearGradient>
<linearGradient id="r" x2="1" y2="1"><stop offset="0" stop-color="#f5f7fb"/><stop offset=".45" stop-color="#aeb5c4"/><stop offset=".7" stop-color="#dfe3eb"/><stop offset="1" stop-color="#858da0"/></linearGradient>
<linearGradient id="d" x2="0" y2="1"><stop offset="0" stop-color="#202634" stop-opacity=".5"/><stop offset=".25" stop-opacity="0"/><stop offset=".8" stop-opacity="0"/><stop offset="1" stop-color="#161b28" stop-opacity=".5"/></linearGradient>
<filter id="b"><feGaussianBlur stdDeviation="7"/></filter><filter id="b2"><feGaussianBlur stdDeviation="1.6"/></filter><clipPath id="in"><path d="${el(205, 146)}"/></clipPath></defs>
<path d="M42,172V336A208,140 0 0 0 458,336V172H455A205,146 0 0 1 45,172Z" fill="url(#w)"/><path d="M42,172V336A208,140 0 0 0 458,336V172H455A205,146 0 0 1 45,172Z" fill="url(#d)"/>
<path d="M42,322A208,140 0 0 0 458,322" fill="none" stroke="#434a5a" stroke-opacity=".55" stroke-width="3"/><path d="M42,328A208,140 0 0 0 458,328" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>
<g clip-path="url(#in)"><path fill-rule="evenodd" d="${el(232, 172)} ${el(203, 140, 180)}" fill="#1a1020" opacity=".55" filter="url(#b)"/><path d="M398 92q34 34 36 76" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".72" filter="url(#b2)"/><path d="M84 214q18 44 62 66" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".35" filter="url(#b2)"/></g>
<path fill-rule="evenodd" d="${el(228, 166)} ${el(203, 144)}" fill="url(#r)"/><path d="${el(227, 165)}" fill="none" stroke="#5d6576" stroke-width="2"/><path d="${el(204, 145)}" fill="none" stroke="#4d5465" stroke-width="2.5"/><path d="${el(216, 155)}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3"/></svg>`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 980 } }); await p.setContent(`<style>*{margin:0}svg{display:block}</style>${tin}`); await p.screenshot({ path: tmp + "/tin.png", omitBackground: true }); await b.close();
execFileSync("python3", ["-c", `
import sys
from PIL import Image
Image.open("${tmp}/tin.png").resize((760,745),Image.LANCZOS).save("${out}tin.webp",quality=90,method=6)
c=Image.open(sys.argv[1]).convert("RGBA"); c=c.crop(c.getchannel("A").point(lambda v:255 if v>40 else 0).getbbox()); print(c.size); c.save("${out}column.webp",quality=88,method=6)`, process.argv[2]], { stdio: "inherit" });
