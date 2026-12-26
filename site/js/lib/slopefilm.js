// The two films of Uphill Battle (Kevin 2026-12-26). The intro: "dramatically shorten the intro video to 10 seconds of the chorus, just some friends arriving in front of a huge mountain...
// 'First one to the top wins'". The winner's: "a cool video on the top of the mountain planting a flag and the camera doing a cool 360 to a beautiful view and a sunrise. Theme song chorus playing."
// Both were made in Blender (tools/slope/blender), so they are always played as videos (pre), and a browser that can't play one goes without. The winner's own chip and name are laid over the
// bare film as it plays: data/slopetrack.js says where the chip stands in every frame.
import { h } from "./util.js";
import { chipEl } from "./players.js";

const DIR = "/brand/slope/film/";
export const ARRIVE_FILM = { pre: true, look: "alps", label: "Uphill Battle intro film", song: "uphillintro", length: 10, video: DIR + "intro.mp4" };
export const SUMMIT_FILM = { pre: true, look: "alps", label: "The winner's film", song: "uphillwin", length: 14.17, video: DIR + "win.mp4" };

/** The winner's film with this player in it. */
export const summitFilm = (p) => ({ ...SUMMIT_FILM, over: (el, video) => starring(p, el, video) });

function starring(p, el, video) {
  const chip = chipEl(p, "sf-chip"), says = p.remote || (p.name && p.name !== "You") ? `${p.name} wins!` : "You win!", words = h("div", { class: "sf-win", style: { "--n": Math.min(118, 2300 / says.length) } }, says), box = h("div", { class: "sf" }, chip, words);
  let track = null, on = true, W = 0;
  import("../data/slopetrack.js").then((m) => { track = m.default; }).catch(() => {});
  const fit = () => { W = Math.min(innerWidth, innerHeight * 16 / 9); box.style.cssText = `width:${W}px;height:${W * 9 / 16}px`; box.style.setProperty("--u", W / 1600 + "px"); };
  fit(); window.addEventListener("resize", fit); el.append(box);
  const put = (t) => {
    const i = Math.min(Math.round(t * 30), (track?.length || 5) / 5 - 1) * 5; words.classList.toggle("on", t > 11.2);
    if (!track) return;
    const [x, y, w, turn, light] = track.slice(i, i + 5);
    chip.style.cssText = `width:${w / 1000 * W}px;height:${w / 1000 * W}px;transform:translate(${x / 1000 * W}px,${y / 1000 * W * 9 / 16}px) translate(-50%,-50%) rotate(${turn / 10}deg);visibility:${t > .6 && w ? "visible" : "hidden"};filter:brightness(${(.7 + Math.round(light / 20) * .06).toFixed(2)})`;
  };
  const next = (_, f) => { if (!on) return; put(f?.mediaTime ?? video.currentTime); video.requestVideoFrameCallback ? video.requestVideoFrameCallback(next) : requestAnimationFrame(() => next()); };
  next();
  return () => { on = false; window.removeEventListener("resize", fit); };
}
