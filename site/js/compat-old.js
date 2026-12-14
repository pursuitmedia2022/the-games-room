/* Older TV browsers (LG webOS 22 = Chrome 87) don't know CSS aspect-ratio or container units, so cards, logos and
   boards that rely on them collapse to nothing. This fills in the missing width/height in pixels. Modern browsers skip it.
   Loaded as a plain script from index.html only when CSS.supports("aspect-ratio", "1") is false. */
(function () {
  if (!window.CSS || CSS.supports("aspect-ratio", "1")) return;
  document.documentElement.classList.add("old-css");
  var rules = []; // { sel, r (0 = auto), byHeight, mq }

  function ratio(v) {
    v = v.trim();
    if (/^auto/.test(v)) return 0;
    var m = v.match(/^([\d.]+)\s*(?:\/\s*([\d.]+))?/);
    return m ? parseFloat(m[1]) / (m[2] ? parseFloat(m[2]) : 1) : -1;
  }

  function parse(css, mq) {
    css = css.replace(/\/\*[\s\S]*?\*\//g, "");
    var i = 0, n = css.length;
    while (i < n) {
      var open = css.indexOf("{", i);
      if (open < 0) break;
      var pre = css.slice(i, open).trim(), depth = 1, j = open + 1;
      while (j < n && depth) { var c = css.charAt(j); if (c === "{") depth++; else if (c === "}") depth--; j++; }
      var body = css.slice(open + 1, j - 1);
      i = j;
      if (pre.charAt(0) === "@") {
        if (/^@media/i.test(pre)) parse(body, (mq ? mq + " and " : "") + pre.replace(/^@media\s*/i, ""));
        else if (/^@supports/i.test(pre) && !/aspect-ratio|container/.test(pre)) parse(body, mq);
        continue;
      }
      var m = body.match(/(?:^|;)\s*aspect-ratio\s*:\s*([^;!]+)/);
      if (!m) continue;
      var r = ratio(m[1]);
      if (r < 0) continue;
      var byHeight = /(?:^|;)\s*height\s*:/.test(body) && !/(?:^|;)\s*width\s*:/.test(body);
      rules.push({ sel: pre, r: r, byHeight: byHeight, mq: mq });
    }
  }

  var targets = [];
  function collect() {
    var list = [], seen = new Map();
    rules.forEach(function (ru) {
      if (ru.mq) { try { if (!matchMedia(ru.mq).matches) return; } catch (e) { return; } }
      var els; try { els = document.querySelectorAll(ru.sel); } catch (e) { return; }
      for (var k = 0; k < els.length; k++) seen.set(els[k], ru); // later rules win
    });
    var inl = document.querySelectorAll('[style*="aspect-ratio"]');
    for (var k = 0; k < inl.length; k++) {
      var m = (inl[k].getAttribute("style") || "").match(/aspect-ratio\s*:\s*([^;]+)/);
      if (m) seen.set(inl[k], { r: ratio(m[1]), byHeight: false });
    }
    seen.forEach(function (ru, el) { list.push([el, ru]); });
    targets = list;
  }

  function size() {
    targets.forEach(function (t) {
      var el = t[0], ru = t[1];
      if (!ru.r) { if (el.__arSet) { el.style.removeProperty(el.__arSet); el.__arSet = ""; } return; }
      if (ru.byHeight) {
        var h = el.offsetHeight; if (!h) return;
        var w = Math.round(h * ru.r * 100) / 100 + "px";
        if (el.style.width !== w) { el.style.width = w; el.__arSet = "width"; }
      } else {
        var wd = el.offsetWidth; if (!wd) return;
        var hh = Math.round(wd / ru.r * 100) / 100 + "px";
        if (el.style.height !== hh) { el.style.height = hh; el.__arSet = "height"; }
      }
    });
    // Animated hub logos size themselves with container units: width = min(box width, box height x ratio).
    var fits = document.querySelectorAll(".lgx-fit > .lgx");
    for (var k = 0; k < fits.length; k++) {
      var lg = fits[k], box = lg.parentNode, r = parseFloat(lg.style.getPropertyValue("--r")) || 1;
      var bw = box.clientWidth, bh = box.clientHeight; if (!bw) continue;
      var lw = Math.floor(bh ? Math.min(bw, bh * r) : bw) + "px";
      if (lg.style.width !== lw) lg.style.width = lw;
    }
  }

  var queued = false;
  function update() {
    if (queued) return; queued = true;
    requestAnimationFrame(function () { queued = false; collect(); size(); size(); });
  }

  function start() {
    var links = [].slice.call(document.querySelectorAll('link[rel="stylesheet"]')).filter(function (l) { return l.href.indexOf(location.origin) === 0; });
    var styles = [].slice.call(document.querySelectorAll("style")).map(function (s) { return s.textContent; });
    Promise.all(links.map(function (l) { return fetch(l.href).then(function (r) { return r.text(); }).catch(function () { return ""; }); }))
      .then(function (texts) {
        texts.concat(styles).forEach(function (t) { parse(t, ""); });
        update();
        new MutationObserver(update).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
        window.addEventListener("resize", update);
        if (window.ResizeObserver) new ResizeObserver(update).observe(document.body);
        setInterval(update, 1500); // catches size changes that don't touch the DOM
      });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
