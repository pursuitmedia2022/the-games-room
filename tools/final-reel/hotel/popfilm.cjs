// Films the hotel scenes unfolding, one after another: node popfilm.cjs <folder for the pictures> [seconds each] ; then join them with ffmpeg at 20 a second.
const { chromium } = require("playwright"); const [out, len = "2.7"] = process.argv.slice(2), F = 20, N = Math.round(+len * F);
const ids = "in1 in2 in3 in4 green pigeon shower shark moon stairs dog door twins saucer clock heist rain boiler duel pearl win".split(" ");
(async () => { const b = await chromium.launch(), J = ids.map((id, k) => [id, k]);
  await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { const p = await b.newPage({ viewport: { width: 960, height: 540 } }); await p.goto("http://127.0.0.1:8787/?nobrief&nowelcome#/final-reel"); await p.waitForSelector(".fr-setup");
    for (let j; (j = J.shift());) { const [id, k] = j; await p.evaluate(async (id) => { document.querySelectorAll(".hs").forEach((e) => e.remove()); window.S = await (await import("/js/lib/reelscenes.js")).still(id); }, id);
      for (let i = 0; i < N; i++) { const t = i / F; await p.evaluate((t) => { S.draw(t); document.querySelector(".hs").getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = t * 1000; }); }, t); await p.screenshot({ path: `${out}/${String(k * N + i).padStart(5, "0")}.jpg`, type: "jpeg", quality: 90 }); } } }));
  await b.close(); })();
