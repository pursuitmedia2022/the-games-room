"""Packs the eight fly-by rides of Broadside (site/js/lib/bsride.js) into site/brand/broadside/rides/.  python3 rides_pack.py <folder with r-*.png>"""
import sys, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S, D = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site/brand/broadside/rides/"); os.makedirs(D, exist_ok=True)
R = dict(ball="dregs", cup="wigglesworth", dutch="gouda", crois="baguette", bbq="buck", bed="churro", whale="olga", clock="fondue")
def one(a): Image.open(f"{S}/r-{a[0]}.png").convert("RGBa").resize((1434, 952), Image.LANCZOS).convert("RGBA").save(f"{D}{a[1]}.webp", quality=84, method=5, alpha_quality=88)
with ThreadPoolExecutor(4) as ex: list(ex.map(one, R.items()))
