# The real game's backgrounds, nobody in them: hotel, r-<room> (close up), cell (interrogation). Run from scenes.py.
if name == "hotel":
    night(); dolls(2.6, False); light("AREA", (9, -26, 14), (9, 0, 6), 2600, "#ffe9cc", 16, 8)
    [cloud(*a) for a in ((-22, 40, 15, 4.6, 1), (-6, 44, 21, 4.8, 2), (12, 46, 22.5, 4.5, 3), (32, 40, 19, 5, 4), (-32, 42, 8, 4, 5), (38, 44, 9, 4, 6))]
    for i, n in enumerate(("kitchen", "lobby", "cellar", "cards", "bar", "bath", "pent", "roof", "film")): x, z = 6.35*(i % 3), 3.95*(i//3); P["f_"+n+"0"] = (x+.75, .9, z); P["f_"+n+"1"] = (x+5.25, .9, z); P["u_"+n] = (x+.75, .9, z+1)
    camera((2.5, -46, 8.4), (2.5, 0, 6.7), 48)
if name.startswith("r-"):
    k = name[2:]; night(); globals()[k](0, 0, 1.25 if k != "cellar" else 2); fl = {"kitchen": ("#f1ead8", "#2f5c62", "check", 4), "lobby": ("#efe3cd", "#241618", "check", 4), "bar": ("#20253f", "#c9b27a", "check", 4), "bath": ("#e6f2ea", "#1f7f7c", "diamond", 5), "roof": ("#d8c8a8", "#8a5a42", "check", 4)}.get(k)
    m = texmat(paper(*fl), .3) if fl else {"cellar": M("#54463e", .9, noise=.4, nscale=2), "cards": M("#7a4622", .35, coat=.5, noise=.3, nscale=4), "pent": M("#8a5428", .3, coat=.6, noise=.3, nscale=4), "film": M("#4a1420", .95)}[k]
    box(-3, 9, -4, 0, -.12, 0, m, 0, 1.6); light("AREA", (3, -4.5, 4.4), (3, 1, 1), 230, "#ffe2b8", 4, 2)
    if k == "roof": box(-14, 0, 0, 4, -.12, 0, m, 0, 1.6); box(6, 20, 0, 4, -.12, 0, m, 0, 1.6); [cloud(*a) for a in ((-14, 40, 7, 4, 1), (6, 44, 12, 4.4, 2), (24, 40, 8, 4, 4))]
    P.update(a=(1.5, .6, 0), b=(4.5, .6, 0), a1=(1.5, .6, 1), top=(3, .6, 2.6)); camera((3.0, -5.6, 2.0), (3.0, 1.5, 1.42), 37)
if name in ("cell", "desk"): # desk = only the table, cut out, to stand in front of whoever is being questioned
    w = M("#6b3a1c", .35, coat=.6)
    if name == "cell": shell(-3, 0, texmat(paper("#26364a", "#1d2a3c", "stripe", 7), .8), M("#4a2c1c", .5, noise=.35, nscale=3), 12, 5, 5); fore(M("#4a2c1c", .5, noise=.35, nscale=3)); cyl((3, 1.2, 4.55), (3, 1.2, 6), .025, M("#111", .5), n=8); cyl((3, 1.2, 4.2), (3, 1.2, 4.62), .8, M("#1f6a45", .35, coat=.8), .14, 48); ball((3, 1.2, 4.2), .16, M("#ffe2a0", .4, emit=24))
    else: s = bpy.context.scene; s.render.film_transparent = True; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; sky([(0, "#1a2550"), (1, "#0a1030")], .10)
    box(.4, 5.6, .6, 1.9, .95, 1.08, w, .04); [box(a, a+.18, b, b+.18, 0, .95, w, .02) for a in (.55, 5.27) for b in (.7, 1.6)]
    light("SPOT", (3, 1.0, 4.1), (3, 1.5, 0), 900, "#ffd59a", .15, spot=88, blend=.5); light("AREA", (3, -4, 4), (3, 1, 1), 60, "#ffd8a8", 3)
    cyl((4.9, 1.1, 1.08), (4.9, 1.1, 1.1), .24, M("#f4efe4", .3), n=40); cyl((4.9, 1.1, 1.1), (4.9, 1.1, 1.36), .13, M("#f4efe4", .3, coat=.7), .16, 32); box(.9, 1.65, .85, 1.35, 1.08, 1.11, M("#e8d2a0", .8), .01, rot=(0, 0, .2)); box(.95, 1.6, .9, 1.35, 1.11, 1.12, M("#fbf8ee", .8), 0, rot=(0, 0, .12))
    light("AREA", (3, 4.5, 4.4), (3, 2, 1), 190, "#6a86e0", 6, 1); light("AREA", (-3, -2, 4), (0, 4, 1), 190, "#7a90e8", 3); light("AREA", (9, -2, 4), (6, 4, 1), 190, "#7a90e8", 3); P.update(seat=(3, 2.35, 1.0), seat1=(3, 2.35, 2.0)); camera((3, -7.2, 2.7), (3, 2, 2.15), 37)
