// Hanging cloth banners that move for real (Kevin 2026-12-24: the old eight-drawing loop "looks like the flags are glitching").
// The folds are worked out for every frame on the graphics chip, so the breeze is slow, smooth and never jumps back to a start.
// cloth({ view: [w, h], top, w, h, at: [x, ...], colors: ["#...", ...] }) returns a canvas; sizes are in the picture's own units, 0,0 in the middle.
const VERT = "attribute vec2 a;varying vec2 p;uniform vec2 V;void main(){p=a*V*.5;gl_Position=vec4(a,0.,1.);}";
const FRAG = `precision highp float;varying vec2 p;uniform vec2 V;uniform float T,top,w,h,px;uniform int n;uniform float X[5];uniform vec3 C[5];
float breeze(float s){return .78+.22*sin(T*.31+s*1.3);}
float fold(float x,float d,float s){float u=x/w;return breeze(s)*(.03+.97*smoothstep(0.,.75,d))*(.17*sin(6.2*u+s+1.3*d-T*.66)+.075*sin(10.7*u-s*2.1+2.4*d-T*.46)+.05*sin(3.1*u+s*.7-3.*d+T*.35));}
float drift(float d,float s){return .028*w*d*d*sin(T*.42+s*1.9)*breeze(s);}
float mask(vec2 q,float s,float e){float d=clamp((top-q.y)/h,0.,1.),x=q.x-drift(d,s),k=abs(x)/(w*.5);
  float bot=top-h+.34*max(0.,1.-k)+.02*w*sin(6.2*x/w+s-T*.66)*breeze(s);
  return smoothstep(-e,e,w*.5-abs(x))*smoothstep(-e,e,q.y-bot)*smoothstep(-e,e,top-q.y);}
void main(){vec4 o=vec4(0.);
  for(int i=0;i<5;i++){if(i>=n)break;vec2 q=vec2(p.x-X[i],p.y);if(abs(q.x)>w*.5+.6)continue;float s=float(i)*1.7+1.;
    float sh=mask(q+vec2(0.,.1),s,.17)*.42;o=vec4(vec3(.2,.04,.24)*sh,sh)+o*(1.-sh);}
  for(int i=0;i<5;i++){if(i>=n)break;vec2 q=vec2(p.x-X[i],p.y);if(abs(q.x)>w*.5+.6)continue;float s=float(i)*1.7+1.,m=mask(q,s,px);if(m<=0.)continue;
    float d=clamp((top-q.y)/h,0.,1.),x=q.x-drift(d,s),e=.01,z=fold(x,d,s);
    float sx=(fold(x+e*w,d,s)-z)/(e*2.14),sy=(fold(x,d+e,s)-z)/(e*4.75);
    float l=dot(normalize(vec3(-sx,sy,1.)),normalize(vec3(-.55,.35,1.)));
    float lit=.42+.63*l+.45*z;
    vec3 c=C[i]*lit+vec3(1.)*.09*pow(max(0.,l),14.);
    c*=1.-.3*exp(-(top-q.y)*13./w*2.14);
    c*=1.-.05*d;
    o=vec4(c*m,m)+o*(1.-m);}
  gl_FragColor=o;}`;
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);

export function cloth({ view, top, w, h, at, colors }) {
  const el = document.createElement("canvas"); el.setAttribute("aria-hidden", "true"); el.width = 2; el.height = 2;
  const g = el.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!g) return still(el, { view, top, w, h, at, colors });
  const sh = (type, src) => { const x = g.createShader(type); g.shaderSource(x, src); g.compileShader(x); g.attachShader(pr, x); };
  const pr = g.createProgram(); sh(g.VERTEX_SHADER, VERT); sh(g.FRAGMENT_SHADER, FRAG); g.linkProgram(pr);
  if (!g.getProgramParameter(pr, g.LINK_STATUS)) { const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); return still(c, { view, top, w, h, at, colors }); }
  g.useProgram(pr); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, "a"); g.vertexAttribPointer(g.getAttribLocation(pr, "a"), 2, g.FLOAT, false, 0, 0);
  const U = (n) => g.getUniformLocation(pr, n), pad = (a, k) => Array.from({ length: 5 * k }, (_, i) => a[i] || 0);
  g.uniform2f(U("V"), ...view); g.uniform1f(U("top"), top); g.uniform1f(U("w"), w); g.uniform1f(U("h"), h); g.uniform1i(U("n"), at.length); g.uniform1fv(U("X"), pad(at, 1)); g.uniform3fv(U("C"), pad(colors.flatMap(rgb), 3));
  const uT = U("T"), uPx = U("px"), start = Math.random() * 400; let was = 0, seen = false;
  const loop = (t) => {
    if (el.isConnected) seen = true; else if (seen) { g.getExtension("WEBGL_lose_context")?.loseContext(); return; } // taken off the screen
    requestAnimationFrame(loop);
    if (t - was < 24 || !el.offsetParent || g.isContextLost()) return;
    was = t;
    const r = el.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), W = Math.min(1900, Math.round(r.width * k)), H = Math.round((W * view[1]) / view[0]);
    if (W < 2) return;
    if (Math.abs(el.width - W) > 2) { el.width = W; el.height = H; g.viewport(0, 0, W, H); g.uniform1f(uPx, (view[0] / W) * 0.9); }
    g.uniform1f(uT, start + t / 1000); g.drawArrays(g.TRIANGLES, 0, 3);
  };
  requestAnimationFrame(loop);
  return el;
}

/** No graphics chip to draw with: the same banners, hanging still. */
function still(el, { view, top, w, h, at, colors }) {
  const k = 1300 / view[0]; el.width = 1300; el.height = Math.round(view[1] * k);
  const c = el.getContext("2d"); if (!c) return el;
  at.forEach((x, i) => {
    const l = (view[0] / 2 + x - w / 2) * k, r = l + w * k, t = (view[1] / 2 - top) * k, b = t + h * k, f = c.createLinearGradient(l, 0, r, 0);
    c.beginPath(); c.moveTo(l, t); c.lineTo(r, t); c.lineTo(r, b); c.lineTo((l + r) / 2, b - 0.34 * k); c.lineTo(l, b); c.closePath(); c.fillStyle = colors[i]; c.fill();
    [0, 0.25, 0.5, 0.75, 1].forEach((s, j) => f.addColorStop(s, j % 2 ? "rgba(255,255,255,.12)" : "rgba(0,0,0,.14)")); c.fillStyle = f; c.fill();
  });
  return el;
}
