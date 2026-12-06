// node tools/inside-job/export.cjs — static PNG/WebP of the logo (the live hub card uses the animated site/brand/games/inside-job.svg from logo-svg.py)
const { chromium } = require("playwright"); const path = require("path"); const { execFileSync } = require("child_process");
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 2 });
  await p.goto("file://" + path.join(__dirname, "concepts.html") + "?v=final"); await p.waitForSelector("body[data-ready]"); await p.waitForTimeout(500);
  await p.addStyleTag({ content: "html,body,.felt,.card,.face{background:none!important;box-shadow:none!important} .logo{padding:6px}" });
  const png = "/tmp/inside-job.png"; await (await p.$(".logo")).screenshot({ path: png, omitBackground: true });
  execFileSync("python3", ["-c", `from PIL import Image; im=Image.open('${png}'); im=im.crop(im.getbbox()); im.save('${path.join(__dirname, "../../site/brand/hubs/games/inside-job.webp")}', quality=92); print(im.size)`], { stdio: "inherit" });
  await b.close(); })();
