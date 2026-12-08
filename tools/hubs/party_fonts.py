"""PARTY lettering options for the Party Games hub logo (Kevin 2026-12-08: not sold on the Unbounded PARTY,
likes the Doodle Duel font). Same card logo, only the PARTY font changes. All fonts SIL Open Font Licence (Fontsource).
  FONT_DIR=/tmp/fonts/x python3 tools/hubs/party_fonts.py <out dir>
"""
import os, sys
import importlib.util
_spec = importlib.util.spec_from_file_location("hubs_generate", os.path.join(os.path.dirname(os.path.abspath(__file__)), "generate.py"))
H = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(H)
L = H.L
OPTS = [  # slug, label, fontsource package, file, size, tracking, tilt
    ("permanent-marker", "Permanent Marker", "permanent-marker", "permanent-marker-latin-400-normal.woff", 150, .02, -4),
    ("rock-salt", "Rock Salt", "rock-salt", "rock-salt-latin-400-normal.woff", 96, .06, -4),
    ("sedgwick", "Sedgwick Ave Display", "sedgwick-ave-display", "sedgwick-ave-display-latin-400-normal.woff", 160, .02, -4),
    ("knewave", "Knewave", "knewave", "knewave-latin-400-normal.woff", 140, .03, -4),
    ("caveat-brush", "Caveat Brush", "caveat-brush", "caveat-brush-latin-400-normal.woff", 170, .03, -4),
    ("finger-paint", "Finger Paint", "finger-paint", "finger-paint-latin-400-normal.woff", 130, .02, -4),
    ("luckiest-guy", "Luckiest Guy", "luckiest-guy", "luckiest-guy-latin-400-normal.woff", 140, .03, -4),
    ("gochi-hand", "Gochi Hand", "gochi-hand", "gochi-hand-latin-400-normal.woff", 170, .03, -4),
]
for slug, label, pkg, f, *_ in OPTS: L.FONTS[slug] = L.F(pkg, f)

if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    lo, hi = H._bounds("unb9", "PARTY", 116, 0, 196, .02); mid = (lo + hi) / 2 - 8  # sit where today's PARTY sits
    for slug, label, pkg, f, size, tr, tilt in OPTS:
        open(os.path.join(out, f"party-{slug}.svg"), "w").write(H.party_logo(slug, size, tr, maxw=480, tilt=tilt, mid=mid))
    print("wrote", len(OPTS))
