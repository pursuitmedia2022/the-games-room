# The final reel: the winner is the middle of a great gold reel of film; everyone else is on it somewhere
G = GOLD(); GD = M("#b87a20", .32, metal=1); WN = M("#3a0d12", .5, coat=.4); BK = M("#17100f", .35, coat=.6); RD = M("#8c1220", .75, noise=.1, nscale=5); FR = M("#ffe9c0", .5, emit=.7)
sky([(0, "#ffd8b0"), (.5, "#c89a80"), (1, "#5a3a48")], .85); Zc = 8.35; R = 6.3; y = 2
box(-5.4, 5.4, -.4, 4.4, .35, 1.5, WN, .1); box(-5.46, 5.46, -.46, 4.4, 1.32, 1.5, G, .03)
circ = lambda x, z, r, n=72: [(x+r*cos(2*pi*k/n), z+r*sin(2*pi*k/n)) for k in range(n)]
M_ = max(N, 3) if N != 1 else 3; A = [pi/2-2*pi*(k+.5)/M_ if 0 else -pi/2+2*pi*k/M_ for k in range(M_)]; rr = 1.4
H = [(4.45*cos(a), Zc+4.45*sin(a)) for a in A]
curve([circ(0, Zc, R, 128)]+[circ(a, b, rr)[::-1] for a, b in H]+[circ(0, Zc, 2.15)[::-1]], .35, G, (0, y, 0), .08)
cyl((0, y+.4, Zc), (0, y+1.5, Zc), R-.35, BK, n=128); cyl((0, y+1.5, Zc), (0, y+1.8, Zc), R, GD, n=128); [cyl((a, y+.3, b), (a, y+.45, b), rr+.1, RD, n=64) for a, b in H]; cyl((0, y+.25, Zc), (0, y+.42, Zc), 2.25, RD, n=96)
torus((0, y, Zc), 2.2, .13, G, (pi/2, 0, 0)); torus((0, y, Zc), R-.1, .14, G, (pi/2, 0, 0)); [torus((a, y-.02, b), rr, .08, GD, (pi/2, 0, 0)) for a, b in H]
P["w"] = (0, y-.3, Zc+.15); P["cw"] = (0, y-.6, Zc-1.45)
for i in range(N): a, b = H[(M_//2+i+1) % M_ if 0 else i]; P[f"s{i}"] = (a, y, b+.12); P[f"c{i}"] = (a, y-.4, b-.95)
SEATS = []
light("AREA", (-7, -16, 20), (0, 3, 8), 4400, "#fff0dc", 12, 8); light("AREA", (14, -12, 10), (4, 3, 5), 1300, "#ffc8a0", 6, 6)
