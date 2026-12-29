"""The right and wrong answer scenes (site/js/lib/answers.js): cut-out props and own sounds into the app's files.
usage: python3 tools/answers/pack.py [pictures|sounds]     From the project files: concepts/moments/casino/src (p/, p3/, snd/) and concepts/moments/contained/src/snd.
The scenes place everything in the pictures' full size (NAT in lib/answeracts.js), so a picture can be packed at any size. The characters are Uphill Battle's (brand/slope/scenes/chips)."""
import os, subprocess, sys
from PIL import Image, ImageChops, ImageEnhance
P = "/mnt/project-files/concepts/moments/"; O = "site/brand/answers/"; todo = sys.argv[1:] or ["pictures", "sounds"]
W = dict(slot=760, lever=110, sign=1240, die=330, cback=400, cface=400, rake=1240, pile=720, board=700, dart=300, ball=540, note=1000, n0=430, n1=390, n2=490, n3=380, n4=400, n5=360, mirror=470, plume=300, wad=420, wing=260)
if "pictures" in todo:
    os.makedirs(O, exist_ok=True)
    for n, w in W.items():
        i = Image.open(next(f for f in (P + f"casino/src/{d}/{n}.png" for d in ("p", "p3")) if os.path.exists(f))).convert("RGBA"); print(f"{n}: [{i.width}, {i.height}]", end=", ")
        i.resize((w, round(w * i.height / i.width)), Image.LANCZOS).save(f"{O}{n}.webp", quality=86, method=6)
if "sounds" in todo:
    for n, src, gain in (("as-band", "casino/src/snd/band.mp3", -6), ("as-disco", "casino/src/snd/disco.mp3", -4), ("as-pigeon", "contained/src/snd/pigeon.mp3", 4)):
        for ext, codec in (("ogg", ["-c:a", "libvorbis", "-q:a", "4"]), ("m4a", ["-c:a", "aac", "-b:a", "128k"])):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", P + src, "-af", f"aresample=44100,volume={gain}dB,alimiter=limit=0.8:level=0", "-ac", "2", *codec, f"site/audio/s/{n}.{ext}"], check=True)
