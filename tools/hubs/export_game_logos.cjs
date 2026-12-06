// Exports each coming-soon game's logo from tools/hubs/mock/_gamelogos.html as a transparent PNG.
// Run with the dev server up and the mock copied to site/_gl.html:  node tools/hubs/export_game_logos.cjs
const { chromium } = require("playwright");
const slug = (n) => n.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1300 }, deviceScaleFactor: 2 });
  for (const s of ["classic", "casino", "drinking"]) {
    await p.goto(`http://127.0.0.1:8787/_gl.html?s=${s}&export=1`);
    await p.waitForTimeout(3000);
    for (const c of await p.$$(".cell")) {
      const name = await c.$eval(".name", (e) => e.textContent.trim());
      const logo = await c.$(".logo");
      await logo.screenshot({ path: `site/brand/hubs/games/${slug(name)}.png`, omitBackground: true });
      console.log(s, slug(name));
    }
  }
  await b.close();
})();
