#!/usr/bin/env python3
"""The taller marble name plate with room for the answer (Kevin 29 Dec: "Love carved into Name plate").
Made from the name plate itself: python3 tools/gods-maths/tallplate.py"""
import base64, io, json, os, subprocess
import numpy as np
from PIL import Image, ImageOps
G = "site/brand/gods/"
al = Image.open(G + "nameplate.webp").convert("RGBA").resize((1680, 496), Image.LANCZOS)
m = al.convert("RGB").crop((300, 86, 1380, 410))
tex = Image.new("RGB", (1080, 648)); tex.paste(m, (0, 0)); tex.paste(ImageOps.flip(m), (0, 324))
la = np.array(al.crop((80, 86, 275, 410))).astype(int); la[:, :, 3] = np.clip((la[:, :, 0] - la[:, :, 2] - 38) * 7, 0, 255)
def url(i): b = io.BytesIO(); i.save(b, "PNG"); return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()
T, L = url(tex), url(Image.fromarray(la.astype("uint8")))
W, H, c = 156, 74, 12
def oct(i, c): a, b, r, d = i, i, W - i, H - i; return f"M{a+c} {b}H{r-c}L{r} {b+c}V{d-c}L{r-c} {d}H{a+c}L{a} {d-c}V{b+c}Z"
svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" style="display:block"><defs><clipPath id="k"><path d="{oct(0, c)}"/></clipPath>
<linearGradient id="g" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a1c30" stop-opacity=".36"/></linearGradient></defs>
<g clip-path="url(#k)"><image href="{T}" width="{W}" height="{W*.6}" preserveAspectRatio="none"/><path d="{oct(0, c)}" fill="url(#g)"/></g>
<path d="{oct(4.6, c-2)}" fill="none" stroke="#7d5612" stroke-width="1.9"/><path d="{oct(4.4, c-2)}" fill="none" stroke="#e9c263" stroke-width="1.1"/>
<image href="{L}" x="8" y="7" width="18" height="29"/><image href="{L}" transform="translate({W-8} 7) scale(-1 1)" width="18" height="29"/>
<path d="M30 40.6H{W-30}" stroke="#7d5612" stroke-width="1.6"/><path d="M30 39.9H{W-30}" stroke="#e9c263"/></svg>'''
open("/tmp/plate.html", "w").write(f'<body style="margin:0;background:transparent">{svg}')
subprocess.run(["node", "-e", f'''const{{chromium}}=require("playwright");(async()=>{{const b=await chromium.launch(),p=await b.newPage({{viewport:{{width:{W},height:{H}}},deviceScaleFactor:3}});await p.goto("file:///tmp/plate.html");await p.waitForTimeout(400);await p.screenshot({{path:"/tmp/plate.png",omitBackground:true}});await b.close()}})()'''], check=True, env={**os.environ, "NODE_PATH": subprocess.check_output(["npm", "root", "-g"], text=True).strip()})
Image.open("/tmp/plate.png").save(G + "plate-tall.webp", quality=90, method=6)
print(os.path.getsize(G + "plate-tall.webp"))
