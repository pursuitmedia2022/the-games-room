// Films Inside Job's intro with the site's own code, for TVs too slow to draw it live (lib/film.js switches to it).
// node film.cjs <site url> <out dir> [part/parts] [seconds,seconds,...]   every frame at 30 a second; 0/3, 1/3 and 2/3 share the work between three runs. With seconds: only those stills
// Then: ffmpeg -framerate 30 -i <out>/%04d.jpg -c:v libx264 -an -crf 27 -pix_fmt yuv420p -movflags +faststart site/brand/inside-job/film/intro.mp4
const fs = require("fs"), { chromium } = require("playwright");
(async () => {
  const [url, dir, part = "0/1", times] = process.argv.slice(2), [a, n] = part.split("/").map(Number), FPS = 30;
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 360 } });
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto(url + "/?nowelcome"); await p.waitForTimeout(1500); // the logo's font is loaded by the page
  const length = await p.evaluate(async () => {
    const { DINNER_FILM: F } = await import("/js/lib/ijfilm.js"); if (!await F.load()) throw new Error("pictures missing");
    const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const draw = await F.make(c.getContext("2d", { willReadFrequently: true }));
    window.grab = (t) => { draw(t); return c.toDataURL("image/jpeg", .92); }; return F.length;
  });
  if (times) for (const t of times.split(",")) fs.writeFileSync(`${dir}/t${t.padStart(5, "0")}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), +t)).slice(23), "base64"));
  else for (let i = a; i < Math.round(length * FPS); i += n) fs.writeFileSync(`${dir}/${String(i).padStart(4, "0")}.jpg`, Buffer.from((await p.evaluate((t) => window.grab(t), i / FPS)).slice(23), "base64"));
  await b.close();
})();
