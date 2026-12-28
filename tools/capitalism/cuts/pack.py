# CAPITALISM's cut scenes: paintings, turned chips and tunes into the app's files. usage: python3 pack.py [src folder] [scene ...]
# src has p/<scene>.png (2048 x 1360, see-through), t/<who>_<degrees>.png (turn.py), au/m_<scene>.mp3 (tune) and au/s_<scene>.mp3 (sounds).
# With scenes named, only their files are made again (no chips).
import os, sys, glob, subprocess
from PIL import Image, ImageDraw, ImageFilter
S = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/concepts/capitalism/cut-scenes/src"
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site/"); O = R + "brand/capitalism/cuts/"; os.makedirs(O, exist_ok=True)
# scene: [its file name in src, tune dB, sounds dB, tune starts after ms]
MIX = {"pool": ["pool", -4, 13, 0], "bar": ["bar", -1.6, 3, 0], "jet": ["jet", -4.5, 5, 0], "tub": ["tub", -2.6, 1, 0], "divorce": ["div", -5, -5, 300], "bust": ["bust", 1, -1, 0]}
# what stands in front of the chips, as outlines on the painting
FRONT = {"pool": [[[270,1000],[270,560],[355,560],[368,330],[440,310],[545,370],[545,470],[470,640],[505,680],[560,698],[640,705],[720,696],[772,660],[830,560],[910,560],[910,1000]],
                  [[1240,900],[1245,650],[1290,662],[1340,682],[1420,702],[1536,712],[1650,702],[1735,682],[1780,662],[1830,640],[1840,900]]]}
only = sys.argv[2:]
for n, (f, tune, snd, wait) in MIX.items():
    if only and n not in only: continue
    im = Image.open(f"{S}/p/{f}.png").convert("RGBA"); im.resize((1440, 956), Image.LANCZOS).save(f"{O}{n}.webp", quality=84, method=6)
    if n in FRONT:
        m = Image.new("L", im.size); d = ImageDraw.Draw(m); [d.polygon([tuple(p) for p in P], fill=255) for P in FRONT[n]]
        m = m.filter(ImageFilter.GaussianBlur(1.5)); a = Image.composite(im.getchannel("A"), Image.new("L", im.size), m); im.putalpha(a); im.resize((1440, 956), Image.LANCZOS).save(f"{O}{n}-front.webp", quality=84, method=6)
    for ext, codec in (("ogg", ["-c:a", "libvorbis", "-q:a", "4"]), ("m4a", ["-c:a", "aac", "-b:a", "128k"])):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{S}/au/m_{f}.mp3", "-i", f"{S}/au/s_{f}.mp3", "-filter_complex", f"[0:a]aresample=44100,volume={tune}dB,adelay={wait}:all=1[m];[1:a]aresample=44100,aformat=channel_layouts=stereo,volume={snd}dB[s];[m][s]amix=inputs=2:normalize=0,alimiter=limit=0.9,atrim=0:8,afade=t=out:st=7.5:d=0.5[a]", "-map", "[a]", "-map_metadata", "-1", *codec, f"{R}audio/n-cut{n}.{ext}"], check=True)
if not only:
    for f in glob.glob(f"{S}/t/*_*.png"):
        w, a = os.path.basename(f)[:-4].split("_"); a = int(a); Image.open(f).convert("RGBA").resize((480, 549), Image.LANCZOS).save(f"{O}{w}{'-l' if a < 0 else '-'}{abs(a)}.webp", quality=82, method=4)
