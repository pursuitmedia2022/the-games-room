# The winner is on the telly; the others went down their trapdoors, under fire from the tomatoes
neon = lambda c, e=6: mat(c, .4, emit=e); G = GOLD(); k = M("#15131f", .35, metal=.5)
sky([(0, "#1a0d44"), (1, "#0b0620")], .5); F = 5.0; pass
cyl((0, 7.5, 3.6), (0, 7.5, F+.55), 7.0, mat("#2c1a5c", .2, .1, coat=1), n=128, b=.05); torus((0, 7.5, F+.55), 7.0, .07, neon("#ff4fa0", 8))
def telly(x, y, z):
    red = M("#e0344a", .3, coat=1); w, h = 5.0, 5.3; box(x-w, x+w, y, y+2.6, z+.5, z+.5+h+.9, G, .5, 1); box(x-w+.35, x+w-.35, y-.12, y+.4, z+.8, z+h+1.1, red, .35)
    box(x-w+.75, x+w-2.35, y-.2, y+.1, z+1.2, z+h+.72, G, .3); box(x-w+1.0, x+w-2.6, y-.26, y, z+1.42, z+h+.5, mat("#3f5cff", .3, emit=1.6, coat=1), .25)
    for i in range(10): a = i*2*pi/10; o = curve([[(0, 0), (cos(a)*9, sin(a)*9), (cos(a+.3)*9, sin(a+.3)*9)]], .01, mat("#8fb0ff", .5, emit=2.0), (0, 0, 0), 0); bpy.data.objects.remove(o)
    for q, t in ((3.55, .5), (2.15, 2.0)): cyl((x+w-1.45, y-.45, z+q+1.1), (x+w-1.45, y, z+q+1.1), .58, G, .66, 40); box(x+w-1.53, x+w-1.37, y-.6, y-.4, z+q+.65, z+q+1.55, G, .04, rot=(0, t, 0))
    [cyl((x+q*3.6, y+1, z+.6), (x+q*4.1, y+1, z), .22, G, .12) for q in (-1, 1)]; [cyl((x+q*.4, y+1.2, z+h+1.3), (x+q*3.0, y+1.2, z+h+3.6), .07, G) for q in (-1, 1)]; [ball((x+q*3.0, y+1.2, z+h+3.6), .24, G) for q in (-1, 1)]
    P["w"] = (x-.8, y-.3, z+3.75); light("AREA", (x-.8, y-1.4, z+3), (x-.8, y-6, z), 260, "#6f8cff", 5, 3)
telly(0, 7.6, F+.55); P["cw"] = (0, 0, 0); P.pop("cw"); P["cw"] = (0, 1.8, F+1.6)
# the trapdoors
D = 4.0; box(-E-.1, E+.1, -1.7, 1.75, D-.25, D, mat("#2a1a58", .2, .2, coat=1), .04); box(-E, E, -1.6, 1.7, 1.3, D-.2, mat("#1c1046", .5, coat=.3, noise=.2, nscale=.5), 0); box(-E-.1, E+.1, -1.78, -1.68, D-.2, D-.05, neon("#ff4fa0", 5), 0); pass
def tomato(x, y, z, s=1, sd=0):
    r = random.Random(sd); m = M("#e02a1c", .15, coat=1); L = M("#ff5a3c", .2, coat=1); ball((x, y, z), .42*s, m, (1.5, 1.0, .28), 24)
    for _ in range(9): a = r.uniform(0, 2*pi); q = r.uniform(.55, 1.15)*s; ball((x+cos(a)*q, y+sin(a)*q*.7, z), r.uniform(.07, .17)*s, m, (1.4, 1, .4), 12)
    for _ in range(6): ball((x+r.uniform(-.35, .35)*s, y+r.uniform(-.3, .2)*s, z+.1*s), .05*s, M("#ffd070", .3), n=8)
    [ball((x+cos(a)*.16*s, y+sin(a)*.12*s, z+.14*s), .13*s, M("#2f8a3a", .6), (1.4, .45, .3), 10, (0, 0, a)) for a in (0, 1.3, 2.6, 3.9, 5.2)]
def hole(x, i):
    c = ("#4fd8ff", "#ff4fa0")[i % 2]; cyl((x, 0, D+.0), (x, 0, D+.02), 1.22, M("#05030c", .9), n=64); torus((x, 0, D+.06), 1.26, .09, neon(c, 4))
def rim(x, i):
    c = ("#4fd8ff", "#ff4fa0")[i % 2]; n = 40; pts = [(x+1.26*cos(pi+pi*t/n), 1.26*sin(pi+pi*t/n), D+.06) for t in range(n+1)]; [cyl(pts[t], pts[t+1], .09, neon(c, 4), n=12) for t in range(n)]
    # the stage in front of the hole hides whatever is down it
    v = [p for p in pts]+[(x+1.3, -1.69, D+.01), (x-1.3, -1.69, D+.01), (x-1.3, 0, D+.01)]; me = bpy.data.meshes.new("f"); q = [(a, b, D+.012) for a, b, _ in pts]; V = q+[(a, -1.69, D+.012) for a, _, _ in pts]; me.from_pydata(V, [], [(t, n+1+t, n+2+t, t+1) for t in range(n)]); me.materials.append(mat("#2a1a58", .2, .2, coat=1)); link(bpy.data.objects.new("f", me))
    V = [(x-1.45, -1.79, D+.012), (x+1.45, -1.79, D+.012), (x+1.45, -1.79, 1), (x-1.45, -1.79, 1)]
    r = random.Random(i+5); i % 2 == 0 and tomato(x+(.95, -1.0, .8, -.9)[i % 4], -1.28, D+.14, 1.0, i)
    if 0: tomato(x+1.15, -1.0, D+.12, .7, i+9)
for i, x in enumerate(SEATS): hole(x, i); front(rim, x, i); P[f"s{i}"] = (x, 0, D+.68); P[f"c{i}"] = (x, -1.8, 3.1); light("POINT", (x, -.4, D+.4), (0, 0, 0), 30, "#ffb060", .3)
light("AREA", (0, -16, 20), (0, 4, 7), 3800, "#e6d4ff", 18, 7); light("SPOT", (-2, -10, 26), (0, 7, 9), 9000, "#fff0d0", .5, spot=30, blend=.6); light("AREA", (0, -14, 6), (0, 0, 3), 700, "#c9b4ff", 24, 3)

box(-E-.1, E+.1, -1.78, -1.6, 1.25, 1.42, neon("#4fd8ff", 4), 0)
