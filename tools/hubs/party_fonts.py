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

# Round 2 (Kevin 2026-12-08 picked Permanent Marker): colour ideas in purples, pinks and blues, some metallic.
def N(*cs): return [(round(i / (len(cs) - 1), 3), c, None) for i, c in enumerate(cs)]
def METAL(light, mid, dark, band, low):  # chrome style: bright top, hard dark band at the middle, light bounce at the bottom
    return [(0, light, None), (.3, mid, None), (.52, dark, None), (.53, band, None), (.78, mid, None), (1, low, None)]
COLOURS = [  # slug, label, party_logo kwargs
    ("ultraviolet", "Ultraviolet", dict(fill=N("#8b5cff", "#ff4fd8", "#4fd8ff"), glowc="#b05cff")),
    ("cotton-candy", "Cotton Candy", dict(fill=N("#ff9ad5", "#c7a4ff", "#8fd9ff"), glowc="#ff8ad8")),
    ("neon-violet", "Neon Violet", dict(fill=N("#fbe9ff", "#f4e2ff"), stroke="#b45cff", sw=7, glowc="#9b4dff")),
    ("chrome-purple", "Purple Chrome", dict(fill=METAL("#fbf2ff", "#c79bff", "#7a3fd6", "#4e2399", "#e2c8ff"), vertical=True, glowc="#8b4dff")),
    ("rose-foil", "Pink Foil", dict(fill=METAL("#fff2f8", "#ff9fd0", "#e0428f", "#a8205f", "#ffd0e6"), vertical=True, glowc="#ff4fa3")),
    ("ice-chrome", "Blue Chrome", dict(fill=METAL("#f0fbff", "#8fd8ff", "#2f8fe0", "#164f99", "#c6ecff"), vertical=True, glowc="#3fa8ff")),
    ("holo", "Holographic", dict(fill=N("#b77bff", "#ff7ad9", "#7ae2ff", "#c08bff"), gloss=True, glowc="#c86bff")),
    ("twilight-metal", "Twilight Metal", dict(fill=METAL("#ffe6f6", "#ff7fd0", "#8b4dff", "#3a3aa8", "#7fd0ff"), vertical=True, glowc="#7f5cff")),
]

# Round 3 (Kevin: "try some other colours"): beyond purple/pink/blue.
COLOURS2 = [
    ("gold-leaf", "Gold Leaf", dict(fill=METAL("#fff7d6", "#f7d77e", "#d9a640", "#9a6a18", "#f2c65e"), vertical=True, stroke="#fff3c4", glowc="#ffb340")),
    ("silver", "Silver Chrome", dict(fill=METAL("#ffffff", "#dfe6ee", "#8e9aa8", "#4f5b69", "#e8eef5"), vertical=True, glowc="#9fc3ff")),
    ("rose-gold", "Rose Gold", dict(fill=METAL("#fff0ea", "#f5b8a0", "#c97a62", "#8e4a3a", "#f3c9b8"), vertical=True, stroke="#ffe9e0", glowc="#ff8a6a")),
    ("ruby", "Ruby Red", dict(fill=METAL("#ffe3e6", "#ff5a6e", "#c8102e", "#7a0a1c", "#ff9aa6"), vertical=True, glowc="#ff2a4a")),
    ("balloons", "Balloon Mix", dict(letter_fills=["#e8668f", "#e9a93a", "#2f8a86", "#e8668f", "#e9a93a"], gloss=True, glowc="#ffffff")),
    ("rainbow", "Rainbow Letters", dict(letter_fills=["#ff4fa3", "#ffd23d", "#4fd8ff", "#8dff7a", "#b98cff"], gloss=True, glowc="#ffffff")),
    ("chalk-white", "Chalk White", dict(fill=N("#ffffff", "#ffffff"), stroke="#ffffff", sw=0, glowc="#ff4fa3")),
    ("electric-lime", "Electric Lime", dict(fill=N("#d6ff3d", "#5dff9a", "#2fe0d0"), glowc="#4dff9a")),
]

def colours(out, LIST=None):
    LIST = LIST or COLOURS
    os.makedirs(out, exist_ok=True)
    lo, hi = H._bounds("unb9", "PARTY", 116, 0, 196, .02); mid = (lo + hi) / 2 - 8
    slug, label, pkg, f, size, tr, tilt = OPTS[0]
    for c, _, kw in LIST:
        open(os.path.join(out, f"pm-{c}.svg"), "w").write(H.party_logo(slug, size, tr, maxw=480, tilt=tilt, mid=mid, **kw))

if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[2] == "colours": colours(sys.argv[1] + "-colours")
if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[2] == "colours2": colours(sys.argv[1] + "-colours2", COLOURS2)
