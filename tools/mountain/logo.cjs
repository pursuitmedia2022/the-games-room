// node tools/mountain/logo.cjs  ->  site/brand/games/get-off-my-mountain.webp (needs playwright and python3 with pillow)
const { chromium } = require("playwright"), { execFileSync } = require("child_process"), path = require("path");
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), tmp = path.join(require("os").tmpdir(), "gm-logo.png");
  await p.goto("file://" + path.join(__dirname, "logo.html")); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: tmp, omitBackground: true }); await b.close();
  execFileSync("python3", ["-c", "import sys;from PIL import Image;Image.open(sys.argv[1]).resize((960,540),Image.LANCZOS).save(sys.argv[2],quality=90,method=6)", tmp, path.join(__dirname, "../../site/brand/games/get-off-my-mountain.webp")]);
})();
