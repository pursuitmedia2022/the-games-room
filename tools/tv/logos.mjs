/* Lighter copies of the moving SVG logos, for TVs only (see shrink.py).
   A shadow or glow filter inside a moving SVG is worked out again for every frame, and the browser keeps up to 128 MB of the results.
   Here each filtered piece is drawn once, at twice its size, and put back as a picture in the same place. The movement stays.
   Run after changing one of these logos, then run shrink.py:  node tools/tv/logos.mjs */
import { createRequire } from "module";
import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const site = new URL("../../site/", import.meta.url).pathname;
const LOGOS = ["games/last-million", "games/take-your-pick", "games/last-card", "games/inside-job", "games/phony", "games/spectrum", "hubs/board-games", "hubs/card-games", "hubs/drinking-games"];

const b = await chromium.launch(), page = await b.newPage();
for (const name of LOGOS) {
  const src = fs.readFileSync(`${site}brand/${name}.svg`, "utf8");
  const [out, n] = await page.evaluate(async (src) => {
    const NS = "http://www.w3.org/2000/svg", M = 80, S = 2; // room round the edge for a glow, and how sharp
    document.body.innerHTML = src;
    const svg = document.querySelector("svg"), [vx, vy, vw, vh] = svg.getAttribute("viewBox").split(/[ ,]+/).map(Number);
    const defs = [...svg.querySelectorAll("defs")].map((d) => d.outerHTML).join("");
    const bare = (e) => { const c = e.cloneNode(false); ["class", "style", "transform", "mask", "clip-path", "opacity", "filter", "id"].forEach((a) => c.removeAttribute(a)); return c; };
    const list = [...svg.querySelectorAll("[filter]")].filter((e) => !e.closest("filter,clipPath,symbol") && !e.parentElement.closest("[filter]"));
    for (const e of list) {
      const own = e.cloneNode(true); own.removeAttribute("class"); own.removeAttribute("style");
      let node = own;
      for (let p = e.parentElement; p && p !== svg && p.localName === "g"; p = p.parentElement) { const w = bare(p); w.append(node); node = w; }
      const W = (vw + 2 * M) * S, H = (vh + 2 * M) * S, i = new Image();
      i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="${NS}" width="${W}" height="${H}" viewBox="${vx - M} ${vy - M} ${vw + 2 * M} ${vh + 2 * M}">${defs}${new XMLSerializer().serializeToString(node)}</svg>`);
      await i.decode();
      const c = new OffscreenCanvas(W, H).getContext("2d", { willReadFrequently: true }); c.drawImage(i, 0, 0);
      const d = c.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) throw new Error("an empty piece: " + e.outerHTML.slice(0, 200));
      const w = x1 - x0 + 1, h = y1 - y0 + 1, k = document.createElement("canvas"); k.width = w; k.height = h; k.getContext("2d").drawImage(c.canvas, -x0, -y0);
      const pic = document.createElementNS(NS, "image");
      Object.entries({ href: k.toDataURL("image/webp", 0.92), x: x0 / S + vx - M, y: y0 / S + vy - M, width: w / S, height: h / S }).forEach(([a, v]) => pic.setAttribute(a, v));
      const keep = document.createElementNS(NS, "g"); ["class", "style"].forEach((a) => e.hasAttribute(a) && keep.setAttribute(a, e.getAttribute(a)));
      if (keep.attributes.length) { keep.append(pic); e.replaceWith(keep); } else e.replaceWith(pic);
    }
    svg.querySelectorAll("filter").forEach((f) => f.remove());
    return [new XMLSerializer().serializeToString(svg), list.length];
  }, src);
  if (/filter="/.test(out)) throw new Error(name + " still has a filter");
  fs.mkdirSync(`${site}_tv/brand/${name.split("/")[0]}`, { recursive: true });
  fs.writeFileSync(`${site}_tv/brand/${name}.svg`, out);
  console.log(name, n, "pieces", (out.length / 1024) | 0, "KB, was", (src.length / 1024) | 0);
}
await b.close();
