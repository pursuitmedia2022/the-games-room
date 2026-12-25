# The winner on top of the treasure, the others bobbing about in barrels
sky([(0, "#ffd9a0"), (.05, "#ffb68a"), (.16, "#7fc4e8"), (.5, "#2f8fd0"), (1, "#1c6cb8")], .9); light("SUN", (-18, -20, 26), (0, 0, 0), 3.4, "#ffe2b0", 3)
def sea():
    m = mat("#0b7ea0", .12, coat=.4); nt = m.node_tree; b = nt.nodes["Principled BSDF"]; g = nt.nodes.new("ShaderNodeNewGeometry"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (.35, 1.1, 1); nt.links.new(g.outputs["Position"], mp.inputs[0]); n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 1.5; n.inputs["Detail"].default_value = 5; nt.links.new(mp.outputs[0], n.inputs["Vector"]); bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .55; bp.inputs["Distance"].default_value = .45; nt.links.new(n.outputs[0], bp.inputs["Height"]); nt.links.new(bp.outputs[0], b.inputs["Normal"])
    s = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(g.outputs["Position"], s.inputs[0]); q = nt.nodes.new("ShaderNodeMapRange"); q.inputs[1].default_value = -6; q.inputs[2].default_value = 14; nt.links.new(s.outputs[1], q.inputs[0]); r = nt.nodes.new("ShaderNodeValToRGB"); e = r.color_ramp.elements; e[0].color = (*lin("#04405f"), 1); e[1].color = (*lin("#1fc0cc"), 1); e[1].position = .85; nt.links.new(q.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs["Base Color"]); return m
Z = 3.0; box(-E+.3, E-.3, -1.9, 19, 1.7, Z, sea(), 0); WD = postex(planktex("#7a4622", "#3a1c0c", 5, 4), 5, .5); box(-E, E, -2.3, -1.9, 1.4, Z-.18, WD, .08); box(-E, E, 19, 19.4, 1.4, Z+.25, WD, .08); [box(q*(E-.15)-.2, q*(E-.15)+.2, -2.3, 19.4, 1.4, Z-.05, WD, .08) for q in (-1, 1)]; [ball((q*(E-.15), -2.1, Z-.02), .3, GOLD()) for q in (-1, 1)]; box(-E-.1, E+.1, -2.4, -2.28, 1.35, 1.55, GOLD(), .03)
sand = M("#f0d49a", .95, noise=.12, nscale=1.2, bump=.3); foam = M("#eafcff", .8, emit=.25); ball((0, 15, Z-.3), 1, sand, (10.6, 5.0, 3.0), 64); ball((0, 14.6, Z-.02), 1, foam, (11.0, 4.3, .16), 64)
0 and ball((26, 90, Z), 1, M("#4f9a68", .9, noise=.4, nscale=.3), (20, 9, 4), 48); 0 and ball((-52, 110, Z), 1, M("#5aa07a", .9, noise=.4, nscale=.3), (24, 9, 6), 48)
def palm(x, y, z, h, lean, seed):
    t = M("#8a5f34", .85, noise=.3, nscale=4); g = [M(c, .55, coat=.2) for c in ("#2f9a48", "#1f7d3a", "#54b050")]; r = random.Random(seed); n = 12; p = lambda k: (x+lean*k*k, y, z+h*k)
    for i in range(n): cyl(p(i/n), p((i+1.15)/n), .34-.014*i, t, .3-.014*i, 14)
    X, Y2, Zt = p(1); [ball((X+.3*cos(a), Y2+.3*sin(a)-.2, Zt-.25), .25, M("#5a3418", .7), n=16) for a in (0, 2, 4)]
    for i in range(12):
        a = i*pi/6+r.uniform(-.2, .2); L = r.uniform(2.8, 3.7); m = g[i % 3]; pts = [(X+cos(a)*L*u, Y2+sin(a)*L*u, Zt+1.5*u-2.9*u*u) for u in [k/14 for k in range(15)]]; V = []; F = []
        for k, q in enumerate(pts): w = .62*sin(pi*min(1, .12+k/14*.9))*(.72 if k % 2 else 1.1); V += [(q[0]-sin(a)*w, q[1]+cos(a)*w, q[2]-w*.45), q, (q[0]+sin(a)*w, q[1]-cos(a)*w, q[2]-w*.45)]
        for k in range(14): F += [(3*k, 3*k+1, 3*k+4, 3*k+3), (3*k+1, 3*k+2, 3*k+5, 3*k+4)]
        me = bpy.data.meshes.new("f"); me.from_pydata(V, [], F); me.materials.append(m); link(bpy.data.objects.new("f", me))
palm(-6.6, 15.5, 4.6, 7.2, -1.6, 1); palm(6.8, 15.8, 4.6, 6.6, 1.7, 2); palm(-8.4, 16.5, 4.0, 4.8, -1.3, 3)
chest(0, 12.6, 5.35, 2.35, 0, 3, 1.75, 14); P["w"] = (0, 12.0, 10.5); P["cw"] = (0, 8.0, 6.55)
heap(-5.4, 12, 4.6, 2.3, 1.3, 1.3, 330, 2, 1.1, 7); heap(5.6, 12, 4.6, 2.4, 1.3, 1.3, 330, 4, 1.1, 7); bag(-6.9, 11.1, 4.7, 1.0, .2, -.08); bag(7.4, 11.3, 4.7, 1.05, -.2, .1); chest(-9.0, 12.2, 4.1, .8, .35, 9); r = random.Random(8); [coin((r.uniform(-8.5, 8.5), r.uniform(9.9, 10.9), 4.32+r.uniform(0, .1)), (.35+r.uniform(-.2, .2), 0, 0), 1.1) for _ in range(46)]
def ship(x, y, s):  # ours, a long way off
    w = M("#5a2f18", .7); c = M("#f6ead0", .9); h = curve([[(-3.4, 1.5), (-2.6, 0), (2.2, 0), (3.2, 1.2), (4.4, 1.5), (3, 1.3), (-2.2, 1.0), (-2.4, 1.9), (-3.5, 2.0)]], 1.6, w, (0, 0, 0), .06); L = [h]
    for q, hh in ((-1.6, 5.2), (.4, 6.2), (2.2, 5)): L.append(cyl((q, .5, 1), (q, .5, hh+1), .09, w)); [L.append(curve([[(q-a, z), (q+a, z), (q+a*.8, z+1.5), (q-a*.8, z+1.5)]], .12, c, (0, -.1, 0), .05)) for a, z in ((1.0, 1.9), (.8, 3.6))]
    group(L, (x, y, Z)).scale = (s,)*3
pass
C = ["#1f6fe5", "#18a04a", "#f6b80f", "#8a3fe0", "#f26b12", "#ec3c96", "#0fb5b0"]
def tub(x, i):
    w = M("#8a5228", .7, noise=.35, nscale=3); k = M("#2f2c32", .4, metal=.8); t = random.Random(i).uniform(-.09, .09)
    def go():
        lathe([(0, -.6), (.9, -.6), (1.08, .1), (1.12, .5), (1.06, .95), (.96, .95), (1.0, .5), (.8, 0)], w, 48); [lathe([(q, z), (q+.05, z), (q+.05, z+.16), (q, z+.16)], k, 48) for q, z in ((1.07, .0), (1.05, .74))]
        for a in range(14): t = a*2*pi/14; cyl((1.105*cos(t), 1.105*sin(t), .15), (1.085*cos(t), 1.085*sin(t), .74), .013, k, n=6)
    e = group(new(go), (x, 0, Z+.55), (0, t, 0)); e.scale = (1.08,)*3
    f = M("#eafcff", .8, emit=.3); r = random.Random(i); [ball((x+1.35*cos(a)+r.uniform(-.1, .1), 1.2*sin(a), Z+.04), r.uniform(.1, .24), f, (1.7, 1, .35), 14) for a in [q*2*pi/22 for q in range(22)]]
[front(tub, x, i) for i, x in enumerate(SEATS)]
for i, x in enumerate(SEATS): P[f"s{i}"] = (x, 0, 5.1); P[f"c{i}"] = (x, -3, 2.45)
light("AREA", (0, -14, 16), (0, 6, 5), 1500, "#fff0d8", 16, 6)
