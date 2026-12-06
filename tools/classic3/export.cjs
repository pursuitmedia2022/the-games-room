// node tools/classic3/export.cjs — writes the three final logos to site/brand/hubs/games/<slug>.webp (transparent)
const { chromium } = require("playwright");
const path = require("path");
const { execFileSync } = require("child_process");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });
  await p.goto("file://" + path.join(__dirname, "concepts.html") + "?v=final&export=1");
  await p.waitForSelector("body[data-ready]");
  await p.waitForTimeout(500);
  const out = path.join(__dirname, "../../site/brand/hubs/games");
  for (const c of await p.$$(".cell")) {
    const n = (await c.$eval(".nm", (e) => e.textContent.trim())).toLowerCase();
    const png = `/tmp/${n}.png`;
    await (await c.$(".logo")).screenshot({ path: png, omitBackground: true });
    execFileSync("python3", ["-c", `from PIL import Image; Image.open('${png}').save('${out}/${n}.webp', quality=92)`]);
    console.log(n);
  }
  await b.close();
})();
