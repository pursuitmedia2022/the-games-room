# The refund desk (Kevin's pick, 2026-12-26): the winner gets the $9 back at Bargain Barry's kiosk; the others drip dry on the washing line
G = GOLD(); RED = M("#b80f1c", .45, coat=.3); CR = M("#fff2dc", .55, coat=.2); TEAL = M("#0a5f6c", .45, coat=.3); WD = M("#a5682e", .6, noise=.3, nscale=2); DW = M("#6a3d1a", .6, noise=.3, nscale=2); GR = M("#d8b98a", .9, noise=.12, nscale=1.5)
sky([(0, "#ffe2c0"), (.1, "#cfe6f4"), (.5, "#6fb4e0"), (1, "#3a84c8")], .9); FONT = HD+"/josefin.ttf"; Fz = 2.0
box(-E, E, -2.0, (8.5 if TOP else 2), .35, Fz, GR, .1); box(-E-.06, E+.06, -2.1, (8.6 if TOP else 2.1), .3, Fz-.12, DW, .05)
if TOP:
    y = 5.0; w = 3.6; b = Fz
    box(-w, w, y, y+3, b, b+5.6, TEAL, .08); [box(-w+.35+k*1.16, -w+.35+k*1.16+.98, y-.1, y+.05, b+.4, b+4.9, M("#0e7682", .45, coat=.3), .04) for k in range(6)]
    box(-w-.35, w+.35, y-.9, y+.3, b+5.4, b+5.8, WD, .08)                       # the counter
    [box(q*(w-.2)-.2, q*(w-.2)+.2, y-.3, y+.1, b+5.8, b+10.2, CR, .05) for q in (-1, 1)]; box(-w, w, y+2.6, y+3, b+5.6, b+10.2, M("#0c5a62", .6), .05)
    n = 10; a = 2*(w+.6)/n                                                       # the striped awning
    for k in range(n):
        x0 = -w-.6+k*a; m = RED if k % 2 else CR; V = [(x0, y+1.2, b+11.4), (x0+a, y+1.2, b+11.4), (x0+a, y-1.6, b+10.1), (x0, y-1.6, b+10.1)]; me = bpy.data.meshes.new("a"); me.from_pydata(V, [], [(0, 1, 2, 3)]); me.materials.append(m); o = link(bpy.data.objects.new("a", me)); o.modifiers.new("s", "SOLIDIFY").thickness = .1; cyl((x0+a/2, y-1.62, b+10.12), (x0+a/2, y-1.5, b+10.12), a/2, m, n=40)
    box(-2.9, 2.9, y-.2, y+.1, b+11.5, b+13.3, WD, .1); box(-2.72, 2.72, y-.27, y-.15, b+11.65, b+13.15, RED, .05); text("REFUNDS", (0, y-.32, b+12.33), 1.25, CR, .04, FONT)
    for q in (-1, 1): cashpile(q*2.75, y-.45, b+5.8, ((1, 1), (1, 1)), .7, 3)
    r = random.Random(1); [coin((q*(2.0+r.uniform(-.2, .5)), y-.6, b+5.84+.08*k), s=.8) for q in (-1, 1) for k in range(4)]
    P["w"] = (0, y+.5, b+7.75); P["cw"] = (0, y-1, b+4.95); light("AREA", (0, y-5, b+9), (0, y+2, b+7.5), 420, "#ffe9c4", 4, 2)
# the washing line
Zl = 6.0; rp = M("#f3e6cb", .9); L = E-.35
for q in (-1, 1) if N else (): cyl((q*L, -.4, Fz), (q*L, -.4, Zl+.7), .17, DW, n=24); ball((q*L, -.4, Zl+.8), .26, G, n=24); cyl((q*L, -.4, Fz), (q*L, -.4, Fz+.2), .45, DW, n=32)
sag = lambda x: Zl+.45-.35*(1-(x/L)**2); pts = [(-L+2*L*k/60, -.45, sag(-L+2*L*k/60)) for k in range(61)]; [cyl(a, c, .05, rp, n=10) for a, c in zip(pts, pts[1:]) if N]
wat = M("#5fc0e6", .05, coat=1)
def peg(x):
    for d in (-.42, .42): z = sag(x+d); box(x+d-.09, x+d+.09, -.72, -.42, z-.45, z+.22, M("#f0b64a", .6), .03); cyl((x+d-.11, -.74, z-.02), (x+d+.11, -.74, z-.02), .05, M("#b8bcc4", .3, metal=1), n=12)
for i, x in enumerate(SEATS):
    front(peg, x); z = sag(x); P[f"s{i}"] = (x, -.5, z-1.1); P[f"c{i}"] = (x, -2.2, 1.62)
    o = ball((x, -.6, Fz+.02), 1, wat, (.95, .55, .06), 32); r = random.Random(i); [ball((x+r.uniform(-.5, .5), -.6, r.uniform(Fz+.45, z-2.15)), .075, wat, (1, 1, 1.6), 14) for _ in range(4)]
light("AREA", (-7, -16, 20), (0, 3, 6), 4200, "#fff0dc", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1100, "#bfe4ff", 6, 6)
