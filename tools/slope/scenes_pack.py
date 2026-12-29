"""Uphill Battle's cut scenes (lib/slopechat.js): paintings, backdrops, turned characters, signatures and sounds into the app's files.
usage: python3 tools/slope/scenes_pack.py [pictures|chips|sounds ...]   (nothing named = everything)
From the project files: concepts/mountain/trail/cut-scenes/src has p/ (see-through paintings, 2048 x 1360), bg/ (backdrops), t/<pic>[-shock]_<degrees>.png (turned characters, made by
turn.py from the models of tools/profile-chips/glb.cjs) and au/ (sounds); concepts/signatures/svg has everybody's signature (made by concepts/signatures/src/sigs.cjs)."""
import glob, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageEnhance
P = "/mnt/project-files/concepts/"; S = os.environ.get("SRC", P + "mountain/trail/cut-scenes/src"); O = "site/brand/slope/scenes/"; todo = sys.argv[1:] or ["pictures", "chips", "sounds"]
os.makedirs(O + "chips", exist_ok=True); os.makedirs("site/brand/signatures", exist_ok=True)
LIFT = ("spring", "loo")  # painted for the night: brighter, for the daytime (the characters in them get the same in lib/slopechat.js)
if "pictures" in todo:
    for n in "tent sled bridge spring car loo".split():
        im = Image.open(f"{S}/p/{n}.png").convert("RGBA")
        if n in LIFT: a = im.getchannel("A"); im = ImageEnhance.Color(ImageEnhance.Brightness(im.convert("RGB")).enhance(1.2)).enhance(1.06).convert("RGBA"); im.putalpha(a)
        im.save(f"{O}{n}.webp", quality=86, method=6)
    for n in ("valley", "golden", "alps"): Image.open(f"{S}/bg/{n}.png").convert("RGB").save(f"{O}bg-{n}.webp", quality=84, method=6)
    for f in glob.glob(P + "signatures/svg/*-edge.svg"): shutil.copyfile(f, "site/brand/signatures/" + os.path.basename(f).replace("-edge", ""))  # with the dark blue rim, for bright pictures
if "chips" in todo:
    def chip(f):
        w, a = os.path.basename(f)[:-4].split("_"); a = int(a); Image.open(f).convert("RGBA").resize((600, 686), Image.LANCZOS).save(f"{O}chips/{w}{'-l' if a < 0 else '-'}{abs(a)}.webp", quality=84, method=4)
    with ThreadPoolExecutor(4) as pool: list(pool.map(chip, glob.glob(f"{S}/t/*_*.png")))
if "sounds" in todo:
    for f in glob.glob(f"{S}/au/*.mp3"):
        n = os.path.basename(f)[:-4]; out = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; lufs = float(out.rsplit("I:", 1)[1].split("LUFS")[0])
        for ext, codec in (("ogg", ["-c:a", "libvorbis", "-q:a", "4"]), ("m4a", ["-c:a", "aac", "-b:a", "128k"])):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-af", f"aresample=44100,volume={min(24, -20 - lufs):.1f}dB,alimiter=limit=0.8:level=0,afade=t=in:d=0.25,afade=t=out:st=7.2:d=0.8,atrim=0:8", "-map_metadata", "-1", *codec, f"site/audio/s/ub-{n}.{ext}"], check=True)
