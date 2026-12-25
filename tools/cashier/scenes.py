# python scenes.py <game> <scale%> <samples> <outdir>    one themed end page per game; see lib.py for the framing
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
name, scale, spp, d = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; reset(); EXPO = 0
WIDE = name.endswith("-bleed"); g = name.replace("-bleed", "").replace("-", "_")
PHONE = {"pw": (95, 8.6), "pl": (225, 4.05)}.get(name.split("-p")[-1] and "p"+name.split("-p")[-1]) if "-p" in name else None
if PHONE: g = g.rsplit("_", 1)[0]
exec(open(f"{HD}/s_{g}.py").read())
P["w"] = P.get("w", (0, 0, 10)); [P.setdefault(f"s{i}", (x, 0, 4.6)) for i, x in enumerate(SEATS)]
if PHONE: cam(W=780, H=1688, k=PHONE[0], cx=390, zc=PHONE[1], h=PHONE[1]+5.5 if PHONE[0] < 200 else 5.5); out(name, scale, spp, d, 780, 1688, EXPO)  # -pw: the winner's phone, -pl: everybody else's
elif WIDE: cam(W=2100, H=1260, cx=CX+250); out(name, scale, spp, d, 2100, 1260, EXPO)  # -bleed: room to spare on every side, for screens of other shapes
else: cam(); out(name, scale, spp, d, expo=EXPO)
