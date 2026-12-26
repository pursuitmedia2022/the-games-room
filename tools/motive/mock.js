// Motive redesign concepts: index.html?s=<doll1|doll2|dollp|dark1|...|trainp>. Pictures come from scenes.py, served at /_r/<name>.png + .json.
import { playerChipSvg } from "/site/js/lib/chips.js";
const S = new URLSearchParams(location.search).get("s"), PH = S.endsWith("p"), W = PH ? 390 : 1600, H = PH ? 844 : 900, T = document.getElementById("tv");
const P = await (await fetch(`/_r/${S}.json`)).json(), pt = (k) => [P[k][0] * W, P[k][1] * H];
const pl = [["Kevin", "#1f6fe5", "fin"], ["Ann", "#e0262f", "top"], ["Bea", "#8a3fd1", "saber"], ["Cal", "#e98a15", "flux"]];
const chip = (i, w, st = "") => `<span class="chip" style="width:${w}px;height:${w}px;${st}">${playerChipSvg(pl[i][1], pl[i][2])}</span>`;
const at = (x, y, w, h, st = "", cls = "") => `<div class="a ${cls}" style="left:${x}px;top:${y}px;${w ? `width:${w}px;` : ""}${st}">${h}</div>`;
const stand = (i, x, y, w, name = 1) => at(x - w * .5, y - w * .12, w, "", `height:${w * .22}px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.7),transparent)`) + at(x - w / 2, y - w, w, chip(i, w)) + (name ? at(x - 60, y + 5, 120, pl[i][0], "", "nm") : "");
const say = (x, y, w, t, by, st = "") => at(x - w / 2, y, w, `<div class="say" style="${st}">${t}</div>${by ? `<div class="by">${by}</div>` : ""}`);
const row = (l, m, r, p) => `<div class="row" style="--p:${p}%"><div class="l">${l}</div><div class="m">${m}</div><div class="r"><u></u>${r}</div></div>`;
const btns = (y, a, on = -1) => a.map((t, i) => at(44, y + i * 76, 302, t, "", "pb" + (i === on ? " on" : ""))).join("");
// rain or snow over the picture
const weather = (n, slant, len, a, w, r0 = 0) => { let s = 7, r = () => (s = (s * 16807) % 2147483647) / 2147483647, o = ""; for (let i = 0; i < n; i++) { const x = r() * 1700, y = r() * 830, l = len * (.5 + r()); o += r0 ? `<circle cx="${x}" cy="${y}" r="${r0 * (.5 + r())}" opacity="${.4 + r() * .6}"/>` : `<path d="M${x} ${y}l${-l * slant} ${l}" opacity="${.3 + r() * .7}"/>`; } return `<svg class="a" style="left:0;top:0" width="1600" height="900" fill="${r0 ? "#fff" : "none"}" stroke="${r0 ? "none" : "#cfe0ff"}" stroke-width="${w}" stroke-linecap="round" opacity="${a}">${o}</svg>`; };
let b = "";
if (S === "doll1") {
  b = weather(230, .28, 34, .34, 1.6); const [x0, y0] = pt("sign0"), [x1] = pt("sign1"); b += at(x0 - 20, y0 - 8, x1 - x0 + 40, "THE GRAND", "", "neon");
  const nm = { kitchen: "Kitchen", lobby: "Lobby", cellar: "Wine cellar", cards: "Card room", bar: "Cocktail bar", bath: "Turkish bath", pent: "Penthouse", roof: "Roof garden", film: "Picture house" }; for (const k in nm) { const [x, y] = pt("r_" + k); b += at(x + 6, y - 9, 0, nm[k], "", "room"); }
  [[1, "k0"], [0, "k1"], [2, "k2"], [3, "k3"]].forEach(([i, k]) => { const [x, y] = pt(k); b += stand(i, x + 8, y - 3, 58, 0); });
  const [hx, hy] = pt("hunch_top"); b += say(hx + 4, 158, 480, "It was the duck.<br>It’s always the duck.", "Inspector Hunch", "font-size:44px"); b += row("TEN O’CLOCK", "PICK A ROOM ON YOUR PHONE, THEN EVERYONE RUNS", 8, 55);
}
if (S === "doll2") {
  b = at(430, 60, 1170, "", "height:260px;background:radial-gradient(closest-side,rgba(24,8,10,.72),transparent)") + say(1000, 112, 900, "The chef, with the frozen salmon,<br>in the kitchen", "", "font-size:46px"); const [dx] = pt("donna"); b += at(560, 640, 0, `<span class="cap">${chip(2, 44)}Bea can prove that’s wrong</span>`, "white-space:nowrap");
  b += row("ANN’S THEORY", "THE SUSPECTS ACT IT OUT", 5, 40);
}
if (S === "dollp") b = say(195, 566 - 26, 340, "I was singing.<br>The windows will confirm.", "Donna Fortissima", "font-size:24px") .replace("top:540px", "top:92px") + btns(594, ["Where were you at nine?", "Who did you see?", "What did he do to you?"], 1);
if (S === "dark1") {
  const f = pt("fish"), d = pt("d");
  b += say(f[0], f[1] - 178, 340, "Frozen salmon", "Still dripping", "font-size:32px") + say(d[0] - 10, 196, 380, "Who’s that behind<br>the armchair?", "", "font-size:32px");
  [[0, 330], [1, 1030], [2, 1290]].forEach(([i, x]) => b += at(x - 34, 716, 68, chip(i, 68))); b += row("THE LIGHTS ARE OUT", "AIM YOUR PHONE LIKE A TORCH", 12, 60);
}
if (S === "dark2") {
  b = say(300, 128, 440, "I was nowhere near that fish.", "Dr. Percy Quackett", "font-size:42px");
  b += at(690, 700, 340, `<div class="say" style="font-size:32px">He’s cracking!</div><div style="height:22px;border-radius:12px;margin-top:10px;background:rgba(0,0,0,.6);box-shadow:inset 0 0 0 2px #e2c07f;padding:4px"><div style="width:78%;height:14px;border-radius:8px;background:linear-gradient(90deg,#f6dda2,#ff7a30)"></div></div>`);
  [[0, 480], [1, 560], [2, 640]].forEach(([i, x]) => b += at(x - 32, 712, 64, chip(i, 64))); b += row("INTERROGATION", "KEEP ALL YOUR TORCHES ON HIS FACE", 6, 45);
}
if (S === "darkp") b = say(195, 92, 330, "A frozen salmon!", "", "font-size:34px") + at(44, 556, 302, "Nobody else saw this. Show the others and you all learn whose it is.", "text-align:center;font-size:17px", "sm") + btns(666, ["Keep it to yourself", "Show everyone"], 0);
if (S === "train1") {
  b = weather(260, 0, 0, .75, 0, 3.4) + at(70, 118, 900, `<div class="say" style="font-size:44px;text-align:left">Someone on this train did it</div>`);
  [["c0", "Sleeping car"], ["c1", "Cocktail bar"], ["c2", "Dining car"]].forEach(([k, n]) => { const [x, y] = pt(k); b += at(x - 100, y + 52, 200, n, "font-size:19px", "nm"); });
  [[1, "p0"], [0, "p1"], [2, "p2"], [3, "p3"]].forEach(([i, k]) => { const [x, y] = pt(k); b += stand(i, x, y - 4, 74, 0); }); b += row("3 STOPS TO GO", "TUNNEL AHEAD: PICK A CARRIAGE", 7, 50);
}
if (S === "train2") {
  b = say(800, 96, 1100, "Who gets thrown off?", "", "font-size:58px"); const v = [[2], [], [0, 1], [], [3]]; v.forEach((a, i) => { const [x, y] = pt("v" + i); a.forEach((p, j) => b += at(800 + (i - 2) * 328 + (j - (a.length - 1) / 2) * 74 - 33, y - 42, 66, chip(p, 66))); });
  b += row("LAST STOP", "PUT YOUR CHIP ON THE KILLER", 9, 60);
}
if (S === "trainp") b = say(195, 84, 340, "My seventh husband<br>loved trains too.", "Lady Wilhelmina Weeds", "font-size:26px") + at(44, 588, 302, "Your ticket says she changed carriages twice.", "text-align:center;font-size:17px", "sm") + btns(666, ["I believe her", "She’s lying"], 1);
T.className = PH ? "ph" : ""; T.innerHTML = `<img class="bg" src="/_r/${S}.png">` + (PH ? `<div class="a" style="inset:0;background:linear-gradient(rgba(20,4,12,.75),rgba(20,4,12,.45) 18%,transparent 34%,transparent 56%,rgba(20,4,12,.8) 76%)"></div>` : "") + b + (PH ? `<div class="ptop"><img src="/site/brand/dice.svg"><u></u></div>` : `<div class="top"><div><i></i><img src="/site/brand/dice.svg">MOTIVE${chip(0, 50)}</div></div>`);
await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => 0))); document.body.dataset.ready = 1;
