# The masks are off: the winner's portrait hangs in the ballroom, the others get the small frames
G = GOLD(); G2 = M("#c98a34", .3, metal=1); VEL = M("#22348c", .85, noise=.12, nscale=3)
sky([(0, "#3a4a9c"), (1, "#141d55")], .7); F = 6.1; Y = 9
m = M("#24368f", .7, noise=.1, nscale=1.5); [cyl((-E+.5+i*.62, Y+2+(i % 2)*.22+.12*sin(i*1.7), F), (-E+.5+i*.62, Y+2+(i % 2)*.22+.12*sin(i*1.7), 15.4), .42, m, n=18) for i in range(36)]; box(-E, E, Y+1.5, Y+2.6, 15.2, 15.7, G, .08); [cyl((q*(E-.1), Y+1.7, F), (q*(E-.1), Y+1.7, 15.9), .24, G) for q in (-1, 1)]; [ball((q*(E-.1), Y+1.7, 16.2), .5, G) for q in (-1, 1)]
box(-E, E, 1.2, 12, F-.3, F, texmat(paper("#e8dfc8", "#1a2768", "diamond", 4), .14), 0, 5)
def swag(x, w, z):
    for k in range(6): pts = [(x+(t/14-.5)*w, Y+.9-k*.08, z+1.1-k*.34*sin(pi*t/14)-1.5*sin(pi*t/14)*(k/6)) for t in range(15)]; [cyl(pts[t], pts[t+1], .32, m, n=12) for t in range(14)]
    pts = [(x+(t/20-.5)*w, Y+.45, z+.75-3.15*sin(pi*t/20)*.95) for t in range(21)]; [cyl(pts[t], pts[t+1], .07, G, n=10) for t in range(20)]
[swag(-7.55+i*7.55, 7.7, 14.3) for i in range(3)]
def scroll(x, z, sx, sz, y, s=1):
    for r, a, b in ((.62, 0, 1.6*pi), (.36, .4*pi, 2.2*pi)): pts = [(x+sx*(r*cos(a+(b-a)*t/18)*(1-.4*t/18)+(.2 if r > .5 else -.35))*s, y, z+sz*(r*sin(a+(b-a)*t/18)*(1-.4*t/18)+(.2 if r > .5 else -.35))*s) for t in range(19)]; [cyl(pts[t], pts[t+1], .115*s, G, n=10) for t in range(18)]
    ball((x, y-.05, z), .3*s, G); 
# the big portrait
Zc = 10.75; w, h = 2.75, 2.75
curve([[(-w-.55, -h-.55), (w+.55, -h-.55), (w+.55, h+.55), (-w-.55, h+.55)], [(-w, -h), (w, -h), (w, h), (-w, h)]], .35, G2, (0, 5.2, Zc), .14); curve([[(-w-.12, -h-.12), (w+.12, -h-.12), (w+.12, h+.12), (-w-.12, h+.12)], [(-w+.1, -h+.1), (w-.1, -h+.1), (w-.1, h-.1), (-w+.1, h-.1)]], .3, G, (0, 5.0, Zc), .08)
box(-w-.1, w+.1, 5.4, 5.5, Zc-h-.1, Zc+h+.1, M("#8a1f4a", .8, noise=.35, nscale=.8), 0); [scroll(a*(w+.35), Zc+b*(h+.35), a, b, 4.9, 1.15) for a in (-1, 1) for b in (-1, 1)]
for i in range(9): [ball((-w+.6+i*(2*w-1.2)/8, 4.95, Zc+q*(h+.33)), .1, G, n=14) for q in (-1, 1)]; [ball((q*(w+.33), 4.95, Zc-h+.6+i*(2*h-1.2)/8), .1, G, n=14) for q in (-1, 1)]
[cyl((q*2.9, 5.6, F), (q*1.0, 6.4, Zc+4), .12, M("#5a3418", .5, coat=.6)) for q in (-1, 1)]; box(-3.2, 3.2, 4.6, 5.8, Zc-h-1.0, Zc-h-.7, M("#5a3418", .5, coat=.6), .05); light("AREA", (0, 1.2, 15.0), (0, 5.4, Zc), 420, "#ffe6b0", 4, 1); P["w"] = (0, 5.0, Zc-.1); P["cw"] = (0, 2.4, 7.55)
# champagne, candles, masks thrown down
def coupe(x, y, z, s=.5): g = M("#f2f8ff", .03, trans=.92); lathe([(0, 0), (.42, 0), (.05, .06), (.05, .78), (.2, .86), (.62, 1.08), (.66, 1.28), (.62, 1.28), (.58, 1.1), (.0, .92)], g, 28, (x, y, z), (s,)*3); lathe([(0, .93), (.55, 1.1), (.58, 1.2), (0, 1.2)], M("#ffc85a", .1, emit=.55), 28, (x, y, z), (s,)*3)
def tower(x, y):
    cyl((x, y, F), (x, y, F+1.5), 1.75, M("#f4efe4", .85), 1.55, 48); torus((x, y, F+1.5), 1.55, .06, G)
    for k in range(5):
        n = 5-k
        for i in range(n):
            for j in range(min(n, 3)): coupe(x+(i-(n-1)/2)*.66+(j % 2)*0, y+(j-(min(n, 3)-1)/2)*.6, F+1.5+k*.64)
tower(-6.7, 4.6); tower(6.7, 4.6)
def candle(x, y):
    cyl((x, y, F), (x, y, F+5.6), .09, G); cyl((x, y, F), (x, y, F+.2), .55, G, .4)
    for i in (-1, 0, 1): z = F+5.6+(i == 0)*.3; cyl((x, y, z-.6), (x+i*.66, y, z), .05, G, n=10); cyl((x+i*.66, y, z), (x+i*.66, y, z+.1), .2, G); cyl((x+i*.66, y, z+.1), (x+i*.66, y, z+.75), .1, M("#f7eed8", .6, emit=.3)); ball((x+i*.66, y, z+.95), .09, M("#ffb24a", .5, emit=20), (1, 1, 2), 12)
    light("POINT", (x, y-.6, F+7), (0, 0, 0), 240, "#ffb060", .3)
[candle(x, 6.6) for x in (-9.9, 9.9)]
for i, (x, y, s, a) in enumerate(((-9.6, 2.4, 2.2, .2), (-4.5, 2.3, 2.1, -.25), (-2.0, 2.0, 1.9, .12), (2.1, 2.0, 1.9, -.1), (4.6, 2.3, 2.1, .3), (9.4, 2.3, 2.2, -.2))): sprite(f"brand/phony/mask-{i+1}.webp", (x, y, F+.62*s/1.9), s, (pi/2-.35, a, 0))
r = random.Random(5); [cyl((x, y, F+.01), (x, y, F+.03), .11, M(r.choice(("#f6dc9c", "#dcae5c", "#fff6dc", "#8fa8ff")), .4, metal=.4), n=6) for x, y in [(r.uniform(-11, 11), r.uniform(1.5, 4)) for _ in range(170)]]
# the little portraits
box(-E-.15, E+.15, -.35, 1.5, F-.32, F+.02, M("#f0e8d4", .25, coat=.5), .05); box(-E-.15, E+.15, -.42, -.34, F-.28, F-.08, G, .01); box(-E, E, .3, 1.4, .95, F, M("#16225e", .7, noise=.15, nscale=.8), 0); box(-E-.1, E+.1, .1, 1.4, .8, 1.0, G2, .03)
for i in range(7): x = SEATS[0]+i*SP; curve([[(x-1.4, 1.05), (x+1.4, 1.05), (x+1.4, 5.62), (x-1.4, 5.62)], [(x-1.34, 1.11), (x+1.34, 1.11), (x+1.34, 5.56), (x-1.34, 5.56)]], .05, G2, (0, .26, 0), .015)
for i, x in enumerate(SEATS):
    o = lathe([(1.04, 0), (1.08, .16), (1.2, .2), (1.3, .1), (1.32, 0)], G, 72); o.rotation_euler = (pi/2, 0, 0); o.location = (x, .24, 4.25); o = lathe([(1.0, 0), (1.02, .1), (1.06, .1)], G2, 72); o.rotation_euler = (pi/2, 0, 0); o.location = (x, .24, 4.25)
    cyl((x, .22, 4.25), (x, .3, 4.25), 1.05, M(("#7a2348", "#2f5f6a", "#5a3a86", "#7a4a1c", "#26614a", "#8a3030", "#35508c")[i], .8, noise=.3, nscale=1), n=64); ball((x, .05, 5.5), .13, G); [ball((x+q*.2, .08, 5.42), .1, G) for q in (-1, 1)]; P[f"s{i}"] = (x, .1, 4.2); P[f"c{i}"] = (x, 0, 2.55)
light("AREA", (-6, -16, 22), (0, 4, 8), 4300, "#ffe9cc", 14, 8); light("AREA", (20, -12, 14), (4, 4, 6), 1300, "#9fb4ff", 5, 9); light("AREA", (0, -16, 5), (0, 0, 3.4), 800, "#ffe6c8", 26, 3)
