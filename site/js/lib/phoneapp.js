// Loaded only inside the Android phone app (its user agent has "TheGamesRoomPhone"; code in android-phone/), before anything
// else on the page, by the small check at the top of index.html, login.html and play.html.
(function () {
  "use strict";
  // Android leaves an app's page running in the background, so its music would play on over a phone call or another app.
  // Everything that makes a sound is noted here, stopped when the app goes away, and carried on when it comes back.
  var ctxs = [], media = new Set(), waiting = [];
  var AC = window.AudioContext || window.webkitAudioContext;
  if (AC) {
    var App = class extends AC {
      constructor(o) { super(o); ctxs.push(this); if (document.hidden) super.suspend(); }
      resume() { if (document.hidden) { this.grOn = true; return Promise.resolve(); } return super.resume(); }
      suspend() { this.grOn = false; return super.suspend(); }
      close() { ctxs = ctxs.filter(function (c) { return c !== this; }, this); return super.close(); }
      grHush() { this.grOn = this.state === "running"; return super.suspend(); }
    };
    window.AudioContext = App; if (window.webkitAudioContext) window.webkitAudioContext = App;
  }
  var play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (document.hidden) { if (waiting.indexOf(this) < 0) waiting.push(this); return Promise.resolve(); }
    media.add(this);
    return play.call(this);
  };
  var pause = HTMLMediaElement.prototype.pause;
  HTMLMediaElement.prototype.pause = function () {
    waiting = waiting.filter(function (m) { return m !== this; }, this);
    return pause.call(this);
  };
  document.addEventListener("ended", function (e) { media.delete(e.target); }, true);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      ctxs.forEach(function (c) { if (c.state !== "closed") c.grHush(); });
      media.forEach(function (m) { if (!m.paused) { waiting.push(m); pause.call(m); } });
      media.clear();
    } else {
      ctxs.forEach(function (c) { if (c.grOn) c.resume(); });
      waiting.splice(0).forEach(function (m) { media.add(m); play.call(m).catch(function () {}); });
    }
  });

  // The phone's Back button or swipe. sure = pressed a second time, after the app said "press back again".
  window.grBack = function (sure) {
    var p = location.pathname;
    if (p === "/play" || p === "/play.html") { if (!sure) return "game"; location.href = "/"; return "done"; }
    if (p !== "/" && p !== "/index.html") return /^\/login/.test(p) ? "app" : "page";
    var open = document.querySelector(".room-pop:not([hidden])") || document.body.classList.contains("wmenu-open");
    var ev = new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true });
    (document.activeElement || document.body).dispatchEvent(ev);
    if (open || ev.defaultPrevented) return "done";
    if (!location.hash.replace(/^#\/?/, "")) return "app";
    if (document.body.classList.contains("ingame") && !document.body.classList.contains("globby") && !sure) return "game";
    var c = document.querySelector("a.hdr-close");
    if (c) c.click(); else location.hash = "#/";
    return "done";
  };
})();
