# Sir Monty left the hotel to whoever solved it: the winner has the roof, everybody else gets a room
G = GOLD(); WALL = M("#f0e2c6", .7); ROOF = M("#35566a", .55); sky([(0, "#8a96c8"), (1, "#4a568a")], .7)
w, h, dep = 5.3, 3.3, 3.0; X0 = -1.5*w; C = {(0, 0): "#c8702c", (2, 0): "#5a4a86", (0, 1): "#2f7a5c", (1, 1): "#a82c40", (2, 1): "#2a7f8a", (0, 2): "#c23a4c", (2, 2): "#33549a", (1, 0): "#8a2434"}; Z0 = 1.7
def roof(x, z, a=2.95, t=1.5):
    v = [(x-a, -.3, z), (x+a, -.3, z), (x+a, dep+.4, z), (x-a, dep+.4, z), (x-a*.6, .9, z+t), (x+a*.6, .9, z+t), (x+a*.6, dep-.8, z+t), (x-a*.6, dep-.8, z+t)]; me = bpy.data.meshes.new("r"); me.from_pydata(v, [], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)]); me.materials.append(ROOF); link(bpy.data.objects.new("r", me))
if which == "7":
    for (i, j), c in C.items():
        x, z = X0+i*w, Z0+j*h; m = M(c, .75); box(x, x+w, dep, dep+.2, z, z+h, m, 0); [box(q-.05, q+.05, 0, dep, z, z+h, m, 0) for q in (x+.12, x+w-.12)]; box(x, x+w, 0, dep, z, z+.08, M("#7a4a2a", .5, coat=.4), 0)
        if (i, j) != (1, 0): ball((x+w/2, 1.2, z+h-.32), .15, M("#ffe2a8", .5, emit=9)); light("POINT", (x+w/2, .8, z+h-.6), (0, 0, 0), 60, "#ffd9a0", .3)
    for i in range(4): box(X0+i*w-.16, X0+i*w+.16, -.12, dep+.2, Z0, Z0+h*3, WALL, .04)
    for j in range(4): (j < 3) and box(X0-.25, -X0+.25, -.18, dep+.25, Z0+j*h-.17, Z0+j*h+.17, WALL, .05)
    for q in (-1, 1):
        x = q*w; box(x-w/2-.3, x+w/2+.3, -.3, dep+.4, Z0+3*h-.05, Z0+3*h+.3, WALL, .06); roof(x, Z0+3*h+.3)
    box(X0-1.0, -X0+1.0, -1.4, dep+1, 1.25, 1.55, M("#4f8a5c", .9), .1)
    box(-1.15, 1.15, .1, .4, Z0+.15, Z0+2.6, G, .05); box(-.98, .98, .0, .3, Z0+.17, Z0+2.45, M("#5a1a22", .4, coat=.6), .05); ball((.7, -.08, Z0+1.2), .11, G); curve([[(-2.0, Z0+2.75), (2.0, Z0+2.75), (1.7, Z0+3.3), (-1.7, Z0+3.3)]], 1.0, M("#e0b04a", .6), (0, -.95, 0), .04)
    Z = Z0+2*h+.17; heap(-1.75, 1.0, Z, .6, .5, .55, 70, 2, .75); heap(1.75, 1.0, Z, .6, .5, .55, 70, 3, .75)
    for k, (i, j) in enumerate(((0, 2), (2, 2), (0, 1), (1, 1), (2, 1), (0, 0), (2, 0))): P[f"s{k}"] = ((i-1)*w, .4, Z0+j*h+1.95); P[f"c{k}"] = ((i-1)*w, -.3, Z0+j*h+.95)
    P["w"] = (0, .4, Z+2.15); P["cw"] = (0, -.3, Z+.62)
    light("AREA", (-4, -20, 18), (0, 0, 7), 3000, "#ffeed6", 14, 8); light("SPOT", (0, -14, 24), (0, 1, Z+2), 2600, "#ffe2a8", .4, spot=20, blend=.6)
else:  # w: the front door with the roof terrace on top; l: one room under a roof
    q = w/2; m = M("#c23a4c", .75); box(-q, q, dep, dep+.2, Z0, Z0+h, m, 0); [box(u-.05, u+.05, 0, dep, Z0, Z0+h, m, 0) for u in (-q+.12, q-.12)]; box(-q, q, 0, dep, Z0, Z0+.08, M("#7a4a2a", .5, coat=.4), 0)
    [box(u-.16, u+.16, -.12, dep+.2, Z0, Z0+h, WALL, .04) for u in (-q, q)]; [box(-q-.25, q+.25, -.18, dep+.25, z-.17, z+.17, WALL, .05) for z in (Z0, Z0+h)]; box(-q-1, q+1, -1.4, dep+1, 1.25, 1.55, M("#4f8a5c", .9), .1); Z = Z0+h+.17
    if which == "l": ball((0, 1.2, Z0+h-.32), .15, M("#ffe2a8", .5, emit=9)); light("POINT", (0, .8, Z0+h-.6), (0, 0, 0), 60, "#ffd9a0", .3); roof(0, Z); P["s0"] = (0, .4, Z0+1.8)
    else: box(-1.15, 1.15, .1, .4, Z0+.15, Z0+2.6, G, .05); box(-.98, .98, .0, .3, Z0+.17, Z0+2.45, M("#5a1a22", .4, coat=.6), .05); ball((.7, -.08, Z0+1.2), .11, G); curve([[(-2.0, Z0+2.75), (2.0, Z0+2.75), (1.7, Z0+3.3), (-1.7, Z0+3.3)]], 1.0, M("#e0b04a", .6), (0, -.95, 0), .04); heap(-1.75, 1.0, Z, .6, .5, .55, 70, 2, .75); heap(1.75, 1.0, Z, .6, .5, .55, 70, 3, .75); P["w"] = (0, .4, Z+2.15)
    light("AREA", (-4, -20, 18), (0, 0, 7), 3000, "#ffeed6", 14, 8)
