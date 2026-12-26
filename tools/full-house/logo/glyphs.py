# python glyphs.py <Yesteryear ttf> <out.json>   The words as outlines (points, 1 = the letter size), so spin.html can bend them. Letters stay joined as the font joins them.
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f = TTFont(sys.argv[1]); gs, cm, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm
kern = {}
for lk in (f["GPOS"].table.LookupList.Lookup if "GPOS" in f else []):
    for st in lk.SubTable:
        st = getattr(st, "ExtSubTable", st)
        if type(st).__name__ != "PairPos": continue
        cov = st.Coverage.glyphs
        if st.Format == 1:
            for g, ps in zip(cov, st.PairSet):
                for r in ps.PairValueRecord: kern.setdefault((g, r.SecondGlyph), getattr(r.Value1, "XAdvance", 0) or 0)
        else:
            for g in cov:
                c1 = st.ClassDef1.classDefs.get(g, 0)
                for h in set(cm.values()): v = st.Class1Record[c1].Class2Record[st.ClassDef2.classDefs.get(h, 0)].Value1; kern.setdefault((g, h), getattr(v, "XAdvance", 0) or 0) if v else None
def lerp(p, q, t): return (p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t)
def curve(ps, t):
    while len(ps) > 1: ps = [lerp(a, b, t) for a, b in zip(ps, ps[1:])]
    return ps[0]
def word(s):
    x, letters, prev = 0, [], None
    for ch in s:
        g = cm[ord(ch)]; x += kern.get((prev, g), 0); pen = DecomposingRecordingPen(gs); gs[g].draw(pen); cs, cur = [], []
        def line(p):
            n = max(1, int(max(abs(p[0]-cur[-1][0]), abs(p[1]-cur[-1][1]))/upm*24)); a = cur[-1]; cur.extend(lerp(a, p, (i+1)/n) for i in range(n))
        for op, a in pen.value:
            if op == "moveTo": cur = [a[0]]
            elif op == "lineTo": line(a[0])
            elif op == "curveTo": p = [cur[-1], *a]; cur.extend(curve(p, i/10) for i in range(1, 11))
            elif op == "qCurveTo":
                q = list(a)
                for i in range(len(q)-1): e = q[-1] if i == len(q)-2 else lerp(q[i], q[i+1], .5); p = [cur[-1], q[i], e]; cur.extend(curve(p, k/8) for k in range(1, 9))
            elif op in ("closePath", "endPath"): line(cur[0]); cs.append([(round((px+x)/upm, 4), round(-py/upm, 4)) for px, py in cur])
        letters.append(cs); x += f["hmtx"][g][0]; prev = g
    return {"w": round(x/upm, 4), "letters": letters}
json.dump({w: word(w) for w in ("Full", "House")}, open(sys.argv[2], "w")); print("ok")
