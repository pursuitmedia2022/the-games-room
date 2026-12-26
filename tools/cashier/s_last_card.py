# Still getting changed (Kevin's pick, 2026-12-26): the winner has the last golden cape, the others are stuck in the phone boxes
VIEW = None  # plain printed colours: the film look turns comic red and yellow to pastels
RED, BLU, YEL, GRN, PUR = "#e8262e", "#1b6fe0", "#ffc91e", "#22a84a", "#6a2fc0"; INK = M("#14101c", .5, coat=.3); WH = M("#fff8e6", .5, coat=.3); FONT = HD+"/bangers.ttf"
def dots(a, b, n=14, r=.3, N=768):
    y, x = np.mgrid[0:N, 0:N]; s = N/n; f = lambda ox: np.hypot((x+ox) % s-s/2, (y+ox) % s-s/2) < s*r
    k = (f(0)).astype(float)[..., None]; return (np.array(lin(a))*(1-k)+np.array(lin(b))*k).astype(np.float32)
def star(n, r0, r1, seed=1):
    r = random.Random(seed); return [((r1 if i % 2 == 0 else r0)*r.uniform(.86, 1.1)*cos(pi/2+i*pi/n), (r1 if i % 2 == 0 else r0)*r.uniform(.9, 1.08)*sin(pi/2+i*pi/n)) for i in range(2*n)]
def burst(x, y, z, r, seed=1, a=RED, b=YEL, c="#fff3c4", k=(1, 1)):
    for q, m, d in ((1.08, INK, .3), (1, M(a, .5, coat=.3), .2), (.82, M(b, .5, coat=.3), .1), (.6, M(c, .5), 0)): curve([[(u*q*k[0], v*q*k[1]) for u, v in star(12, r*.62, r, seed)]], .12, m, (x, y+d*1.5, z), .02)
def cape(x, y, z, w, h, c="#ffb400", side=1, ink=True, dy=.0):
    """a cape streaming out sideways from the shoulders, with a scalloped edge and an ink line round it"""
    n, k = 60, 30; me = bpy.data.meshes.new("cape")
    def at(s, t):
        hh = h*(.5+.5*s**.7); fold = .32*sin(t*13+s*3)*(.3+s); return (x+side*w*(s*(1-.13*abs(sin(t*pi*4))*(s > .5)*(s-.5)*2)), y+fold+dy, z+(.42-t)*hh+.55*sin(s*4.2)*s+.2*sin(s*8))
    v = [at(i/n, j/k) for j in range(k+1) for i in range(n+1)]; me.from_pydata(v, [], [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(k) for i in range(n)]); me.materials.append(M(c, .45, coat=.4)); me.polygons.foreach_set("use_smooth", [True]*len(me.polygons)); o = link(bpy.data.objects.new("cape", me)); o.modifiers.new("s", "SOLIDIFY").thickness = .08
    if ink: E_ = [at(i/n, 0) for i in range(n+1)]+[at(1, j/k) for j in range(k+1)]+[at(1-i/n, 1) for i in range(n+1)]; [cyl(p, q, .1, INK, n=8) for p, q in zip(E_, E_[1:])]
    return o
def lit(): light("AREA", (-7, -16, 22), (0, 3, 7), 3300, "#fff6ea", 14, 8); light("AREA", (18, -12, 12), (4, 3, 6), 900, "#dce8ff", 6, 8); light("AREA", (0, -16, 5), (0, 0, 3), 560, "#ffffff", 26, 3); sky([(0, "#ffd9a8"), (1, "#a8c4e8")], .6)
def plinth(c1=BLU, c2="#1558b8", z1=3.4, d=1.8): box(-E, E, -.4, d, 1.3, z1, postex(dots(c1, c2, 18, .26), 9, .5, 0), .12); box(-E-.12, E+.12, -.52, d+.1, z1-.1, z1+.14, INK, .06); box(-E-.12, E+.12, -.52, d+.1, 1.15, 1.4, INK, .06)


lit(); N and plinth(); R1 = M(RED, .35, coat=.6); DR = M("#9c121c", .4, coat=.4); F = 3.54
if TOP:
    B = postex(dots(PUR, "#5a22ac", 22, .3), 9, .5, 0); box(-4.6, 4.6, 4.2, 8, 1.3 if N else 6.6, 8.6, B, .06); box(-5, 5, 3.9, 8, 8.5, 9.0, INK, .05); box(-4.9, 4.9, 3.8, 8, 8.65, 8.9, WH, .04)
    burst(0, 7.9, 11.9, 4.1, 3, BLU, "#54b4ff", "#e6f6ff", k=(1.35, .8)); cape(-.4, 5.6, 11.3, 6.6, 5.4)
    P["w"] = (0, 4.4, 11.9); P["cw"] = (0, 3.7, 9.4)
def front_(x):
    [box(x+q*1.12-.14, x+q*1.12+.14, -.25, .05, F, 8.0, R1, .04) for q in (-1, 1)]; box(x-1.2, x+1.2, -.25, .05, F, 4.35, R1, .05); box(x-.8, x+.8, -.3, -.2, F+.2, 4.15, DR, .03); box(x-1.3, x+1.3, -.32, .1, 7.45, 8.15, R1, .05); box(x-1.0, x+1.0, -.38, -.28, 7.56, 8.02, WH, .02); text("TELEPHONE", (x, -.42, 7.78), .42, INK, .01, FONT)
    [box(x-1, x+1, -.12, -.04, z, z+.06, R1, 0) for z in (5.15, 7.0)]; [box(x+q-.03, x+q+.03, -.12, -.04, 4.35, 7.45, R1, 0) for q in (-.72, .72)]
for i, x in enumerate(SEATS):
    box(x-1.24, x+1.24, 1.5, 1.6, F, 8, M("#5c0c14", .6), 0); [box(x+q*1.2-.05, x+q*1.2+.05, 0, 1.6, F, 8, DR, 0) for q in (-1, 1)]; box(x-1.3, x+1.3, -.3, 1.7, 8.1, 8.35, R1, .08); lathe([(1.25, 0), (1.1, .2), (.6, .36), (0, .42)], R1, 4, (x, .7, 8.33), rot=(0, 0, pi/4)).scale = (1.35, .95, 1)
    light("POINT", (x, .2, 7.2), (0, 0, 0), 60, "#fff0c0", .3); front(front_, x); P[f"s{i}"] = (x, .6, 5.75); P[f"c{i}"] = (x, -.5, 3.05)
