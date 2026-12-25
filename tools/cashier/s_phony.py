# The masks are off: the winner's portrait hangs in the ballroom, the others get the small frames
G = GOLD(); G2 = M("#c98a34", .3, metal=1); VEL = M("#22348c", .85, noise=.12, nscale=3)
sky([(0, "#3a4a9c"), (1, "#141d55")], .7); F = 6.1; Y = 9
if TOP: cyl((0, 7.4, F-.32), (0, 7.4, F), 5.6, M("#f0e8d4", .25, coat=.5), n=128, b=.05); cyl((0, 7.4, 1.4), (0, 7.4, F-.3), 5.4, VEL, n=128)
def scroll(x, z, sx, sz, y, s=1):
    for r, a, b in ((.62, 0, 1.6*pi), (.36, .4*pi, 2.2*pi)): pts = [(x+sx*(r*cos(a+(b-a)*t/18)*(1-.4*t/18)+(.2 if r > .5 else -.35))*s, y, z+sz*(r*sin(a+(b-a)*t/18)*(1-.4*t/18)+(.2 if r > .5 else -.35))*s) for t in range(19)]; [cyl(pts[t], pts[t+1], .115*s, G, n=10) for t in range(18)]
    ball((x, y-.05, z), .3*s, G); 
# the big portrait
if TOP:
    Zc = 10.75; w, h = 2.75, 2.75
    curve([[(-w-.55, -h-.55), (w+.55, -h-.55), (w+.55, h+.55), (-w-.55, h+.55)], [(-w, -h), (w, -h), (w, h), (-w, h)]], .35, G2, (0, 5.2, Zc), .14); curve([[(-w-.12, -h-.12), (w+.12, -h-.12), (w+.12, h+.12), (-w-.12, h+.12)], [(-w+.1, -h+.1), (w-.1, -h+.1), (w-.1, h-.1), (-w+.1, h-.1)]], .3, G, (0, 5.0, Zc), .08)
    box(-w-.1, w+.1, 5.4, 5.5, Zc-h-.1, Zc+h+.1, M("#8a1f4a", .8, noise=.35, nscale=.8), 0); [scroll(a*(w+.35), Zc+b*(h+.35), a, b, 4.9, 1.15) for a in (-1, 1) for b in (-1, 1)]
    [cyl((q*2.9, 5.6, F), (q*1.0, 6.4, Zc+4), .12, M("#5a3418", .5, coat=.6)) for q in (-1, 1)]; box(-3.2, 3.2, 4.6, 5.8, Zc-h-1.0, Zc-h-.7, M("#5a3418", .5, coat=.6), .05); light("AREA", (0, 1.2, 15.0), (0, 5.4, Zc), 420, "#ffe6b0", 4, 1); P["w"] = (0, 5.0, Zc-.1); P["cw"] = (0, 2.4, 7.55)
    [sprite(f"brand/phony/mask-{i}.webp", (x, 1.9, F+.7), 2.3, (pi/2-.35, a, 0)) for i, x, a in ((1, -4.0, .2), (6, 4.0, -.2))]
# the little portraits
if N: box(-E-.15, E+.15, -.35, 1.5, F-.32, F+.02, M("#f0e8d4", .25, coat=.5), .05); box(-E-.15, E+.15, -.42, -.34, F-.28, F-.08, G, .01); box(-E, E, .3, 1.4, .95, F, M("#16225e", .7, noise=.15, nscale=.8), 0); box(-E-.1, E+.1, .1, 1.4, .8, 1.0, G2, .03)
for i, x in enumerate(SEATS):
    o = lathe([(1.04, 0), (1.08, .16), (1.2, .2), (1.3, .1), (1.32, 0)], G, 72); o.rotation_euler = (pi/2, 0, 0); o.location = (x, .24, 4.25); o = lathe([(1.0, 0), (1.02, .1), (1.06, .1)], G2, 72); o.rotation_euler = (pi/2, 0, 0); o.location = (x, .24, 4.25)
    cyl((x, .22, 4.25), (x, .3, 4.25), 1.05, M(("#7a2348", "#2f5f6a", "#5a3a86", "#7a4a1c", "#26614a", "#8a3030", "#35508c")[i % 7], .8, noise=.3, nscale=1), n=64); P[f"s{i}"] = (x, .1, 4.2); P[f"c{i}"] = (x, 0, 2.55)
light("AREA", (-6, -16, 22), (0, 4, 8), 4300, "#ffe9cc", 14, 8); light("AREA", (20, -12, 14), (4, 4, 6), 1300, "#9fb4ff", 5, 9); light("AREA", (0, -16, 5), (0, 0, 3.4), 800, "#ffe6c8", 26, 3)
