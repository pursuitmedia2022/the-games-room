"""sheets.py <screens dir> <out dir> : one jpg per game, and the overview"""
import sys
from PIL import Image, ImageDraw, ImageFont
S, O = sys.argv[1:3]; N = [("outrank", "Outrank"), ("broadside", "Broadside"), ("spectrum", "Spectrum"), ("one-take", "Live at Eight"), ("last-million", "The Last Million"), ("phony", "Phony"), ("motive", "Motive"), ("inside-job", "Inside Job")]
F = ImageFont.truetype(__file__.rsplit("/", 1)[0]+"/../outrank/fonts/os8.ttf", 40); W = Image.new("RGB", (2440, 3080), "#0f3d2a"); d = ImageDraw.Draw(W)
for i, (g, n) in enumerate(N):
    im = Image.open(f"{S}/{g}.png").convert("RGB"); im.save(f"{O}/{i+1}-{g if g != 'one-take' else 'live-at-eight'}.jpg", quality=90); x, y = 30+i % 2*1200, 24+i//2*762; d.text((x+590, y+26), n, "#f3d48c", F, "mm"); W.paste(im.resize((1180, 664), 1), (x, y+60))
W.save(f"{O}/all-eight.jpg", quality=88)
a, b = [Image.open(f"{S}/outrank-p{c}.png").convert("RGB") for c in "wl"]; P = Image.new("RGB", (a.width*2+180, a.height+120), "#0f3d2a"); P.paste(a, (60, 60)); P.paste(b, (a.width+120, 60)); P.save(f"{O}/outrank-phones.jpg", quality=90)
