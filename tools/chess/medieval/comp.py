# Lays a real chess position on each painted table: python comp.py [hall fair war]
import sys, cv2, numpy as np, chess
from PIL import Image, ImageFilter
W, H = 2048, 1152
FEN = "rn2kb1r/p3qppp/2p2n2/1p2p1B1/2B1P3/1QN5/PPP2PPP/R3K2R w KQkq - 0 10"
board = chess.Board(FEN)
SEL = "c3"; TO = [m.uci()[2:] for m in board.legal_moves if m.uci()[:2] == SEL]
T = {  # corners back-left, back-right, front-right, front-left; piece sheet; heights in squares
 "hall": dict(q=[(624, 427), (1427, 427), (1632, 938), (409, 938)], w="riders", b="riders-b", light=(1.10, 1.06, 1.0), dark=(.40, .27, .19), k=.98, grow=dict(P=1.0, R=1.18, N=1.32, B=1.45, Q=1.5, K=1.55), glow=(255, 196, 84)),
 "fair": dict(q=[(616, 336), (1432, 336), (1668, 866), (392, 866)], w="costume", b="costume-b", light=(1.0, .98, .94), dark=(.42, .30, .24), k=.93, grow=dict(P=.92, R=1.08, N=1.1, B=1.4, Q=1.34, K=1.42), glow=(255, 150, 20)),
 "war": dict(q=[(604, 358), (1454, 358), (1736, 880), (314, 880)], w="units", b="units-b", light=(1.75, 1.5, 1.35), dark=(.62, .74, .62), k=1.0, grow=dict(P=.92, R=1.3, N=1.2, B=1.1, Q=1.22, K=1.4), glow=(255, 214, 96)),
}
ORDER = "PRNBQK"

def cut(sheet, flip):
    """The six pieces of a sheet, each trimmed, with the middle of its base. One connected patch each."""
    im = np.array(Image.open(f"src/{sheet}.png").convert("RGBA")); a = (im[..., 3] > 40).astype(np.uint8)
    h, w = a.shape; a2 = a.copy(); n, lab0, st0, _ = cv2.connectedComponentsWithStats(a2)
    for i in range(1, n):   # a top piece touching the one below: part them where the join is thinnest
        if st0[i, 3] > h * .75: c = lab0 == i; r = c[int(h * .46):int(h * .56)].sum(1); r = int(h * .46) + int(r.argmin()); a2[r - 1:r + 1][c[r - 1:r + 1]] = 0
    n, lab, st, ce = cv2.connectedComponentsWithStats(a2)
    out = {}
    for i in range(1, n):
        if st[i, 4] < h * w * .004: continue
        x, y, ww, hh = st[i, :4]; key = ORDER[min(int(ce[i][0] / (w / 3)), 2) + 3 * int(y + hh > h * .75)]
        p = im[y:y + hh, x:x + ww].copy(); p[..., 3] = np.where(lab[y:y + hh, x:x + ww] == i, p[..., 3], 0)
        p = Image.fromarray(p); p = p.crop(p.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
        if flip: p = p.transpose(Image.FLIP_LEFT_RIGHT)
        foot = np.array(p.getchannel("A"))[int(p.height * .9):]; xs = np.where(foot.max(0) > 100)[0]
        if key in out: print("!! two", key, sheet)
        out[key] = (p, (xs[0] + xs[-1]) / 2, xs[-1] - xs[0])
    assert len(out) == 6, (sheet, out.keys()); return out

def scene(name):
    t = T[name]; img = np.array(Image.open(f"src/{name}.png").convert("RGB").resize((W, H), Image.LANCZOS)).astype(np.float32)
    M = cv2.getPerspectiveTransform(np.float32([(0, 0), (8, 0), (8, 8), (0, 8)]), np.float32(t["q"]))
    pt = lambda x, y: (lambda v: v[:2] / v[2])(M @ np.array([x, y, 1.0]))
    # which square each pixel is on, with a little wobble so that painted and grown edges look made by hand
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); I = np.linalg.inv(M); d = I[2, 0] * xx + I[2, 1] * yy + I[2, 2]
    u, v = (I[0, 0] * xx + I[0, 1] * yy + I[0, 2]) / d, (I[1, 0] * xx + I[1, 1] * yy + I[1, 2]) / d
    rng = np.random.default_rng(4); noise = lambda s: cv2.resize(rng.normal(size=(H // s, W // s)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
    wob = {"hall": .004, "fair": .028, "war": .022}[name]; u2, v2 = u + noise(5) * wob * .6 + noise(24) * wob, v + noise(5) * wob * .6 + noise(24) * wob
    on = ((u2 >= 0) & (u2 < 8) & (v2 >= 0) & (v2 < 8)).astype(np.float32); odd = ((np.floor(u2) + np.floor(v2)) % 2 == 0).astype(np.float32)   # a1, back left, is dark
    soft = lambda m, s=.8: cv2.GaussianBlur(m, (0, 0), s)
    dark, light = soft(on * odd)[..., None], soft(on * (1 - odd))[..., None]
    if name == "fair": dark = dark * np.clip(1 + noise(3) * .07 + noise(40) * .06, .6, 1)[..., None]   # brush marks
    img = img * (1 - dark) + img * np.array(t["dark"]) * dark; img = img * (1 - light) + np.clip(img * np.array(t["light"]), 0, 250) * light
    e = np.minimum(np.abs(u - np.round(u)), np.abs(v - np.round(v))); line = np.clip(1 - e / .02, 0, 1) * ((u > -.02) & (u < 8.02) & (v > -.02) & (v < 8.02))
    if name == "hall": img = img * (1 - line[..., None] * .75) + np.array([196, 142, 62]) * line[..., None] * .62   # brass inlay
    flat = cv2.warpPerspective(np.clip(img, 0, 255).astype(np.uint8), cv2.getPerspectiveTransform(np.float32(t['q']), np.float32([(0, 0), (960, 0), (960, 960), (0, 960)])), (960, 960), flags=cv2.INTER_CUBIC)
    Image.fromarray(flat).transpose(Image.ROTATE_90).save(f'flat-{name}.png')
    # where can the chosen piece go: White sits on the left, so a rank is a column of the picture and the a-file is furthest away
    cell = lambda s: (int(s[1]) - 1, ord(s[0]) - 97); g = np.array(t["glow"], np.float32)
    def tint(s, colour, amount, ring=False):
        nonlocal img
        x, y = cell(s); fx, fy = u - x, v - y; m = ((fx > 0) & (fx < 1) & (fy > 0) & (fy < 1)).astype(np.float32)
        if ring: m = m * np.clip((np.maximum(abs(fx - .5), abs(fy - .5)) - .40) / .03, .22 if colour[1] < 99 else 0, 1)
        m = soft(m, 1.2)[..., None] * amount; img = img * (1 - m) + np.array(colour, np.float32) * m
    tint(SEL, g, .8); tint(SEL, (255, 240, 150), 1, True); x0, y0 = cell(SEL); far = np.maximum(np.abs(u - x0 - .5), np.abs(v - y0 - .5)); gl = np.clip(1 - (far - .5) / .42, 0, 1) * (far > .5); img = img + (g * .85) * (gl ** 1.6)[..., None].astype(np.float32)
    for s in TO:
        if board.piece_at(chess.parse_square(s)): tint(s, (232, 40, 28), .95, True)
        else:
            x, y = cell(s); r = np.hypot(u - x - .5, v - y - .5); o = soft(np.clip((.215 - r) / .03, 0, 1).astype(np.float32), 1)[..., None] * .8; img = img * (1 - o) + np.array((40, 20, 4), np.float32) * o; m = soft(np.clip((.17 - r) / .03, 0, 1).astype(np.float32), 1)[..., None] * .98; img = img * (1 - m) + (g * .45 + 140) * m
    # the pieces, furthest first
    sets = {True: cut(t["w"], False), False: cut(t["b"], True)}; todo = []
    for sq, p in board.piece_map().items(): x, y = cell(chess.square_name(sq)); todo.append((y, x, p))
    shade = np.zeros((H, W), np.float32); lay = []
    for y, x, p in sorted(todo, key=lambda z: (z[0], z[1])):
        im, mid, foot = sets[p.color][p.symbol().upper()]; cx, cy = pt(x + .5, y + .5); sw = pt(x + 1, y + .5)[0] - pt(x, y + .5)[0]
        h = sw * t["grow"][p.symbol().upper()] * t["k"]; k = h / im.height; s = im.resize((round(im.width * k), round(h)), Image.LANCZOS)
        base = foot * k; by = cy + base * .17
        cv2.ellipse(shade, (round(cx + base * .10), round(cy + base * .03)), (round(base * .62), round(base * .27)), 0, 0, 360, 1, -1)
        lay.append((s, round(cx - mid * k), round(by - s.height)))
    shade = np.clip(soft(shade, 7) * .72, 0, 1)[..., None]; img = img * (1 - shade * np.array([.86, .9, .94]))
    out = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert("RGBA")
    for s, x, y in lay:
        halo = Image.new("RGBA", out.size);
        out.alpha_composite(s, (x, y))
    out.convert("RGB").save(f"o-{name}.png")
    for col, L in ((True, "w"), (False, "b")):
        for k, (p, _, _) in sets[col].items(): q = p.copy(); q.thumbnail((400, 400)); q.save(f"pc/{name}-{L}{k}.png")
if __name__ == "__main__":
    import os; os.makedirs("pc", exist_ok=True)
    for n in sys.argv[1:] or T: scene(n)
