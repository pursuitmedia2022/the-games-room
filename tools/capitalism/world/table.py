# Kevin's mix (2026-12-26): the island as the board on the Boardroom table, tycoons round it, cream tiles with a colour tab.
# He did not like that one; "night" is the island on its own on dark water, black lacquer tiles, no crowd.
# python table.py <wide|close|night> <out.png> <scale%> <samples>
from boardkit import *
mode, out, scale, spp = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
S = bpy.context.scene; LIT[0] = 1.1; g = G(); EL = math.radians(47)
LINES = ["Payday", "Pawnshop|Parade", "Scandal", "Payday|Loan Lane", "Bin Fire|Alley", "Big|Tobacco", "Vape|Street", "Stealth|Tax", "Artisan|Toast Yard", "Tax Haven", "Gentrified|Mews", "Insider|Tip", "Hangover|Square", "Big|Pharma", "Velvet|Rope Row", "Walk of|Shame", "Bribe|City Hall", "Insider|Lane", "Scandal", "Bonus|Plaza", "Golden|Parachute|Place", "Big Oil", "Trust Fund|Terrace", "Insider|Tip", "Polo Club|Drive", "Under Audit", "Nepotism|Close", "Big Tech", "Loophole|Quay", "Divorce|Settlement", "Ivory|Tower", "Ego Spire"]
SUB = {0: "Collect $200K", 2: "Read all about it", 7: "Pay 10%", 9: "Grab the pot", 11: "Keep it quiet", 16: "$50K", 18: "Read all about it", 23: "Keep it quiet", 25: "Lose your turn", 29: "Lose 10%"}
W, CW, D, CD, P = 1.27, 2.2, 1.9, 1.9, 1.03; hw, hd = 4*W+CW, 3*P+CD   # half the board's width and depth
def rect(i):
    """(x0, x1, y0, y1) of a square, clockwise from the top left corner"""
    if i in (0, 9, 16, 25): sx = 1 if i in (9, 16) else -1; sy = 1 if i < 10 else -1; return (min(sx*hw, sx*(hw-CW)), max(sx*hw, sx*(hw-CW)), min(sy*hd, sy*(hd-CD)), max(sy*hd, sy*(hd-CD)))
    if i < 9: x = -4*W+(i-1)*W; return (x, x+W, hd-D, hd)
    if i < 16: y = 3*P-(i-10)*P; return (hw-CW, hw, y-P, y)
    if i < 25: x = 4*W-(i-17)*W; return (x-W, x, -hd, -hd+D)
    y = -3*P+(i-26)*P; return (-hw, -hw+CW, y, y+P)
NT = mode == "night"
cream = M("#14141b", .22, coat=.8) if NT else M("#fbf3df", .55); ink = M("#fff8ea", .6, emit=.9) if NT else M("#050403", .9); inkg = M("#ffd27a", .6, emit=.8) if NT else M("#5e2f00", .9)
def card(x0, x1, y0, y1, i, fs):
    """the cream part, tipped up a little toward the viewer, with the name and price"""
    t = .34 if i < 9 or 15 < i < 26 or i == 9 else .16; L = (y1-y0)/math.cos(t); cx = (x0+x1)/2; tx0 = -.32 if i == 0 else .32 if i == 9 else 0; ln = LINES[i].split("|"); sub = f"${PRICE[i]}K" if PRICE[i] and i else SUB.get(i, "")
    def tx(a, y, z, m): o = txt(a, (tx0, y, .004), z, m, "OSC", (0, 0, 0), .002); o.data.space_character = .96; o.data.offset = .002; o.data.resolution_u = 6
    def f():
        box(-(x1-x0)/2, (x1-x0)/2, 0, L, -.05, 0, cream, .015); s2 = fs*(.86 if len(sub) < 8 else .62); lh = fs*.93; n = len(ln); tot = lh*n+(s2*1.12 if sub else 0); y = L/2+tot/2-lh/2
        for a in ln: tx(a, y, fs, ink); y -= lh
        if sub: tx(sub, y+lh/2-s2*.56, s2, inkg)
    group(new(f), (cx, y0, .07), (t, 0, 0))
    box(x0, x1, y0, y1, -.1, .07, cream, .01)
CC = {0: "#e6a92c", 9: "#12a7b5", 16: "#8a1f3c", 25: "#5b6472"}
def tile(i):
    x0, x1, y0, y1 = rect(i); e = .03; x0 += e; x1 -= e; y0 += e; y1 -= e; cr = i in (0, 9, 16, 25); side = not cr and (9 < i < 16 or i > 25); tab = M(COLS[i] if not cr else CC[i], .3, coat=.7)
    box(x0-.012, x1+.012, y0-.012, y1+.012, -.14, -.02, g if cr or NT else M("#2a1c14", .5), .02)
    if side:
        w = .92; a, b = (x0, x0+w) if i < 16 else (x1-w, x1); box(a, b, y0, y1, -.1, .1, tab, .03); card(*((b, x1) if i < 16 else (x0, a)), y0, y1, i, .31); p = ((a+b)/2, (y0+y1)/2+(.0 if i in (10, 31) else .1), .1); s = .72 if i not in (10, 31) else .56
    else:
        h = .86; box(x0, x1, y0+h, y1, -.1, .1, tab, .03); card(x0, x1, y0, y0+h, i, (.31 if LINES[i].count("|") < 2 else .245) if not cr else .36); p = ((x0+x1)/2, (y0+h+y1)/2+.2, .1); s = .8 if not cr else .95
    if cr: p = (p[0]-math.copysign(.5, p[0]), p[1], p[2]); s = .82
    cell(i, p, s); PTS[str(i)] = p
LINES[16] = "Bribe City Hall"
for i in range(32): tile(i)
# the island: sand, water and the table's wooden rim
if not NT: rrect(hw+1.35, hd+1.2, 1.3, -.75, -.16, M("#3a1a0e", .22, coat=1, noise=.35, nscale=2.2), .1); rrect(hw+.98, hd+.84, 1.0, -.3, -.13, g, .02)
box(-70, 70, -40, 60, -.4, -.2, M("#06182e", .04, bump=.35, nscale=2.2, c2="#0a2a48", coat=1), 0) if NT else rrect(hw+.92, hd+.78, .95, -.3, -.125, M("#1591c0", .06, bump=.2, nscale=3.2, c2="#1fa6cc", coat=1)); slab(-hw-.52, hw+.52, -hd-.46, hd+.46, 0, -.3, -.115, M("#8fe6ea", .15, coat=.5), .008); slab(-hw-.36, hw+.36, -hd-.32, hd+.32, 0, -.3, -.1, M("#f2d79c", .9, noise=.12, nscale=9), .008, 3); box(-hw, hw, -hd, hd, -.25, -.08, M("#5fb04c", .9, noise=.2, nscale=6), 0)
ix, iy = hw-CW-.08, hd-D-.08; rd = M("#3a3d46", .85); wl = M("#f4efe2", .7)
for y in (iy-.24, -iy+.24): box(-ix, ix, y-.22, y+.22, -.09, -.045, rd, 0); [box(-ix+.3+k*.5, -ix+.52+k*.5, y-.015, y+.015, -.045, -.04, wl, 0) for k in range(int(2*ix/.5))]
for x in (ix-.24, -ix+.24): box(x-.22, x+.22, -iy, iy, -.09, -.044, rd, 0); [box(x-.015, x+.015, -iy+.6+k*.5, -iy+.82+k*.5, -.044, -.04, wl, 0) for k in range(int(2*iy/.5)-2)]
for x, y, c, r in ((-2.5, iy-.34, "#e0182e", 0), (1.2, iy-.15, "#f0b93a", 0), (3.0, -iy+.15, "#fbfaf6", 0), (-1.2, -iy+.34, "#17171c", 0), (-3.1, -iy+.17, "#ff5fa8", 0), (ix-.34, .6, "#2488dc", 1.571), (-ix+.34, -1.0, "#1fae78", 1.571)): car(x, y, c, r, -.045)
gr = M("#4fa845", .9, noise=.22, nscale=5); [ball((x, y, -.35), 1, gr, (a, b, h), 40) for x, y, a, b, h in ((-.2, 1.35, 3.0, .9, .8), (-2.0, 1.15, 1.5, .7, .6), (1.9, 1.1, 1.6, .7, .65))]
welcome((0, .75, .95), 1.0, M("#fff8e8", .45, emit=.25), rot=(math.pi/2-.45, 0, 0), ex=.05); [cyl((x, .88, .1), (x, .86, .8), .03, M("#8a5a30", .8), n=8) for x in (-2, -1, 0, 1, 2)]
slab(-4.1, -2.4, -1.7, -.6, 0, -.1, -.05, M("#f2d79c", .9), .05); slab(-4.0, -2.5, -1.62, -.68, 0, -.1, -.04, M("#1a9ac0", .04, coat=1), .05); slab(2.4, 4.1, -1.7, -.6, 0, -.1, -.045, M("#7fd05a", .9), .06); cyl((3.6, -1.0, -.05), (3.6, -1.0, .5), .012, wl, n=8); extr([(0, 0), (.24, -.08), (0, -.16)], -.004, .004, M("#e0182e", .7), 0, at=(3.6, -1.0, .5)); ball((2.9, -1.35, 0), .035, wl, n=12)
q = random.Random(9); tr = [M(c, .85) for c in ("#2f8a3a", "#3f9f45", "#57b04e")]
for i in range(44):
    x, y = q.uniform(-ix+.65, ix-.65), q.choice([q.uniform(1.6, iy-.6), q.uniform(-iy+.6, -iy+.75)]); r = q.uniform(.1, .17); zz = max(-.05, .8*max(0, 1-((x+.2)/3)**2-((y-1.35)/.9)**2)**.5-.35); cyl((x, y, zz), (x, y, zz+.12), .025, M("#6b4322", .9), n=8); ball((x, y, zz+.12+r), r, tr[i % 3], (1, 1, 1.25), 14)
for x, y, h, s in ((-hw-.2, 2.2, .7, .7), (hw+.2, 2.2, .7, .7), (hw+.25, -2.0, .6, .65), (-hw-.25, -2.0, .6, .65), (-hw-.1, hd+.1, .7, .75), (hw+.1, hd+.1, .7, .75)): palm(x, y, -.15, h, s, int(abs(x)*7+y) % 9+1, .1)
yacht(hw+.66, .2, -.16, .62).rotation_euler = (0, 0, 1.45); yacht(-hw-.66, .4, -.16, .62).rotation_euler = (0, 0, 1.7)
die((-.5, .05, .33), .37, (0, 0, .4), 5); die((.6, -.12, .33), .37, (0, 0, -.35), 6)
for id, i in (("tiffany", 20), ("rex", 27), ("harry", 6), ("chip", 14), ("duchess", 2), ("judy", 23), ("max", 11), ("rhett", 18)):
    x, y, z = PTS[str(i)]; person(id, (x+(.22 if i == 18 else 0), y-.3, z), .3)
SEAT = [("max", -9.7, .6, .8), ("tiffany", -8.9, 3.9, .55), ("rex", -6.0, 6.15, .34), ("harry", -3.0, 6.45, .16), ("banker", 0, 6.5, 0), ("chip", 3.0, 6.45, -.16), ("duchess", 6.0, 6.15, -.34), ("judy", 8.9, 3.9, -.55), ("rhett", 9.7, .6, -.8)]
if mode == "wide":
    for id, x, y, r in SEAT:
        bk = id == "banker"; s = .98 if bk else .9; e = person(id, (0, 0, 0), s, 0); o = link(bpy.data.objects.new("seat", None)); e.parent = o; o.location = (x, y, -.2); o.rotation_euler = (-.42, 0, r*.6); PTS["who-"+id] = (x, y-.5, -.2); chair(x+math.sin(r)*-.6, y+.85, r*.8, .98 if bk else .87, -.3)
if NT:
    LIT[0] = 3; lp = lit("#ffd9a0", 1.6)
    for x in (-4.4, -2.2, 0, 2.2, 4.4):
        for y in (iy-.52, -iy+.52): cyl((x, y, -.05), (x, y, .42), .014, M("#222", .4), n=8); ball((x, y, .45), .05, lp, n=14)
    for i in range(60):
        t = i/60*4; k = int(t); f = t-k; X, Y = hw+.3, hd+.27; p = [(-X+2*X*f, -Y), (X, -Y+2*Y*f), (X-2*X*f, Y), (-X, Y-2*Y*f)][k]; ball((*p, -.04), .045, lp, n=10)
    yacht(-9.2, 5.6, -.2, 1.3); yacht(9.0, 6.4, -.2, 1.2)
wood = M("#2a1a14", .8, noise=.25, nscale=.6); NT or box(-40, 40, -30, 13, -3.4, -3.2, wood, 0)
im = bpy.data.images.load("/tmp/k/bg-city.png"); m = bpy.data.materials.new("bg"); m.use_nodes = True; nt = m.node_tree; b_ = nt.nodes["Principled BSDF"]; t = nt.nodes.new("ShaderNodeTexImage"); t.image = im; nt.links.new(t.outputs[0], b_.inputs["Emission Color"]); b_.inputs["Emission Strength"].default_value = 1.3; b_.inputs["Base Color"].default_value = (0, 0, 0, 1)
me = bpy.data.meshes.new("bg"); me.from_pydata([*(((-17, 11, -6), (17, 11, -6), (17, 16, 9), (-17, 16, 9)) if not NT else ((-24, 12, -.2), (24, 12, -.2), (24, 20, 20), (-24, 20, 20)))], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); [setattr(uv.data[i], "uv", c) for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; me.materials.append(m); link(bpy.data.objects.new("bg", me)); fr = M("#1c120e", .3, coat=.6); NT or [box(x-.14, x+.14, 10.4, 10.8, -4, 12, fr, .03) for x in (-14, -10, -6, -2, 2, 6, 10, 14)]
light("SPOT", (0, -1, 15), (0, 0, 0), 9500, "#fff0d8", 1.2, spot=80, blend=.7); light("AREA", (-9, -9, 11), (0, 1, 0), 2600, "#ffe6c4", 5); light("AREA", (7, -9, 10), (0, 4, 1), 1900, "#fff0dc", 5); light("AREA", (11, 9, 7), (0, 4, 0), 600, "#8a9aff", 4); light("AREA", (-11, 9, 7), (0, 4, 0), 500, "#ff9ac0", 4); sky([(0, "#4a3a50"), (1, "#3a3858")], .55)
if NT: look((0, -44*math.cos(EL), 44*math.sin(EL)), (0, 0, 0), 75, -.098, .0)
elif mode == "wide": look((0, -44*math.cos(EL), 44*math.sin(EL)), (0, 0, 0), 74.5, 0, .06)
else:
    x, y, z = PTS["20"]; look((x+.5, y-7.4, 5.6), (x+.35, y+.1, .3), 50); c = S.camera.data; c.dof.use_dof = True; c.dof.focus_distance = 9.0; c.dof.aperture_fstop = 1.6
render(out, 1920, 1080, scale, spp, .1, pts=PTS)
