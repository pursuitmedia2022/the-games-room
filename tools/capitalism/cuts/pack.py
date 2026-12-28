# CAPITALISM's cut scenes: paintings, turned chips and tunes into the app's files. usage: python3 pack.py [src folder] [scene ...]
# src has p/<scene>.png (2048 x 1360, see-through), t/<who>_<degrees>.png (turn.py), au/m_<scene>.mp3 (tune) and au/s_<scene>.mp3 (sounds).
# With scenes named, only their files are made again (no chips). The 37 newer scenes have their files in concepts/capitalism/cut-scenes/round-2/src:
# ROUND2 below; their tunes are shared, and every tune and sound is brought to the same loudness first.
import os, sys, glob, subprocess
from PIL import Image, ImageDraw, ImageFilter
S = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/concepts/capitalism/cut-scenes/src"
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../site/"); O = R + "brand/capitalism/cuts/"; os.makedirs(O, exist_ok=True)
# scene: [its file name in src, tune dB, sounds dB, tune starts after ms]
MIX = {"pool": ["pool", -4, 13, 0], "bar": ["bar", -1.6, 3, 0], "jet": ["jet", -4.5, 5, 0], "tub": ["tub", -2.6, 1, 0], "divorce": ["div", -5, -5, 300], "bust": ["bust", 1, -1, 0]}
# what stands in front of the chips, as outlines on the painting
FRONT = {"pool": [[[270,1000],[270,560],[355,560],[368,330],[440,310],[545,370],[545,470],[470,640],[505,680],[560,698],[640,705],[720,696],[772,660],[830,560],[910,560],[910,1000]],
                  [[1240,900],[1245,650],[1290,662],[1340,682],[1420,702],[1536,712],[1650,702],[1735,682],[1780,662],[1830,640],[1840,900]]]}
# round 2: tune: its scenes. A tune is a file in round-2/src/au, or one of the first six (m_), or "banker" = the Banker's own jingle
R2 = os.path.join(S, "../round-2/src")
ROUND2 = {"t1": "yacht island", "t2": "auction golf races beam", "t3": "court cell steak board", "t4": "limo car space", "t5": "opera carriage jewel gallery bed", "t6": "wreck dishes pawn",
          "m_bust": "bus", "m_tub": "wedding sauna", "m_bar": "ski", "banker": "b_coins b_bath b_fire b_throne b_spa b_bbq b_balloon b_play b_pool b_bar b_jet b_opera"}
SOUND = {"b_pool": "pool", "b_bar": "bar", "b_jet": "jet", "b_opera": "opera"}  # the Banker in a place that was already painted: same sounds, no new picture
QUIET = {"b_balloon": -5, "b_play": -3, "car": -2, "space": -3, "yacht": -2}  # sounds that are one long roar sit lower
FRONT.update({
  "car": [[[422,600],[581,566],[687,549],[1026,540],[1365,549],[1471,566],[1641,640],[1641,900],[422,900]]],
  "opera": [[[150,764],[1900,764],[1900,1000],[150,1000]]],
  "b_coins": [[[733,765],[800,792],[870,806],[958,811],[1045,806],[1115,792],[1185,765],[1185,900],[733,900]]],
  "b_bath": [[[600,640],[700,690],[800,722],[900,738],[1026,759],[1140,746],[1250,716],[1330,690],[1440,640],[1440,900],[600,900]]],
  "b_balloon": [[[330,690],[600,668],[1024,658],[1450,668],[1720,690],[1720,1100],[330,1100]]],
})
only = sys.argv[2:]
def loud(f):  # how loud a file is, in LUFS
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(out.rsplit("I:", 1)[1].split("LUFS")[0])
def picture(im, n):
    im.resize((1440, 956), Image.LANCZOS).save(f"{O}{n}.webp", quality=84, method=6)
    if n in FRONT:
        m = Image.new("L", im.size); d = ImageDraw.Draw(m); [d.polygon([tuple(p) for p in P], fill=255) for P in FRONT[n]]
        m = m.filter(ImageFilter.GaussianBlur(1.5)); a = Image.composite(im.getchannel("A"), Image.new("L", im.size), m); im.putalpha(a); im.resize((1440, 956), Image.LANCZOS).save(f"{O}{n}-front.webp", quality=84, method=6)
CODECS = (("ogg", ["-c:a", "libvorbis", "-q:a", "4"]), ("m4a", ["-c:a", "aac", "-b:a", "128k"]))
def second(n, tune):
    if n not in SOUND: picture(Image.open(f"{R2}/p/{n}.png").convert("RGBA"), n)
    m = R + "audio/capitalism-banker.mp3" if tune == "banker" else f"{S}/au/{tune}.mp3" if tune[:2] == "m_" else f"{R2}/au/{tune}.mp3"
    s = f"{S}/au/s_{SOUND[n]}.mp3" if SOUND.get(n) in MIX else f"{R2}/au/{SOUND.get(n, n)}.mp3"
    bank = tune == "banker"; mv = (-18 if bank else -17) - loud(m); sv = min(22, (-21 if bank else -23) + QUIET.get(n, 0) - loud(s))  # his jingle is 4 seconds: it plays as his comment comes up
    for ext, codec in CODECS:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", m, "-i", s, "-filter_complex", f"[0:a]aresample=44100,aformat=channel_layouts=stereo,volume={mv:.1f}dB,adelay={1600 if bank else 0}:all=1[m];[1:a]aresample=44100,aformat=channel_layouts=stereo,volume={sv:.1f}dB,alimiter=limit=0.5:level=0[s];[m][s]amix=inputs=2:normalize=0,alimiter=limit=0.9:level=0,apad,atrim=0:8,afade=t=out:st=7.5:d=0.5[a]", "-map", "[a]", "-map_metadata", "-1", *codec, f"{R}audio/n-cut{n}.{ext}"], check=True)
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(4) as pool: list(pool.map(lambda a: second(*a), [(n, t) for t, ns in ROUND2.items() for n in ns.split() if not only or n in only]))
for n, (f, tune, snd, wait) in MIX.items():
    if only and n not in only: continue
    picture(Image.open(f"{S}/p/{f}.png").convert("RGBA"), n)
    for ext, codec in CODECS:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{S}/au/m_{f}.mp3", "-i", f"{S}/au/s_{f}.mp3", "-filter_complex", f"[0:a]aresample=44100,volume={tune}dB,adelay={wait}:all=1[m];[1:a]aresample=44100,aformat=channel_layouts=stereo,volume={snd}dB[s];[m][s]amix=inputs=2:normalize=0,alimiter=limit=0.9,atrim=0:8,afade=t=out:st=7.5:d=0.5[a]", "-map", "[a]", "-map_metadata", "-1", *codec, f"{R}audio/n-cut{n}.{ext}"], check=True)
if not only:
    for f in glob.glob(f"{S}/t/*_*.png"):
        w, a = os.path.basename(f)[:-4].split("_"); a = int(a); Image.open(f).convert("RGBA").resize((480, 549), Image.LANCZOS).save(f"{O}{w}{'-l' if a < 0 else '-'}{abs(a)}.webp", quality=82, method=4)
