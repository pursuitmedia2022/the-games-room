"""The sound of Mischief in Colour's intro: the harp tune, far off until the window opens, with the film's effects laid on top.
python3 tools/mischief/filmsong.py <harp tune>   ->  site/audio/n-mischieffilm.ogg and .m4a. The times match intro() in site/js/lib/mischieffilm.js."""
import pathlib, subprocess, sys
S = pathlib.Path(__file__).resolve().parents[2] / "site" / "audio"; LEN, OPEN = 13.7, 3.01
PEN = [0, 2, 4, 7, 9, 12, 14, 16]
FX = [("ting", 1.1, .4, 1)] + [("ting", 1.85 + .13 * n, .4, 2 ** ((PEN[n + 1] - 5) / 12)) for n in range(7)] + [
    ("wave", 3.01, .8, 1), ("bloom", 3.11, .9, 1), ("wings", 4.46, .95, 1), ("moth", 5.81, .9, 1), ("gust", 7.31, 1, 1), ("bloom", 7.66, .9, 1), ("harp", 8.26, .7, 1), ("harp", 10.61, .4, 1.19)]
FX[0] = ("ting", 1.1, .4, 2 ** (-5 / 12))
args, f = ["-i", sys.argv[1]], [
    f"[0:a]aresample=44100,aformat=channel_layouts=stereo,atrim=0:{LEN},asplit[a][b]",
    f"[a]lowpass=f=520,lowpass=f=520,volume=.6,afade=t=in:d=0.6,afade=t=out:st={OPEN - .15}:d=0.5[far]",
    f"[b]afade=t=in:st={OPEN - .15}:d=0.4[near]"]
for i, (n, at, v, r) in enumerate(FX, 1):
    args += ["-i", str(S / "s" / f"mc-{n}.ogg")]
    f.append(f"[{i}:a]aformat=channel_layouts=stereo,aresample=44100,asetrate={round(44100 * r)},aresample=44100,volume={v * .8},adelay={round(at * 1000)}:all=1[e{i}]")
f.append("[far][near]" + "".join(f"[e{i}]" for i in range(1, len(FX) + 1)) + f"amix=inputs={len(FX) + 2}:normalize=0,afade=t=out:st={LEN - 1.1}:d=1.1,apad,atrim=0:{LEN},alimiter=limit=.9:level=0[out]")
for ext, codec in (("ogg", ["-c:a", "libvorbis", "-q:a", "4"]), ("m4a", ["-c:a", "aac", "-b:a", "128k"])):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args, "-filter_complex", ";".join(f), "-map", "[out]", "-ar", "44100", *codec, str(S / f"n-mischieffilm.{ext}")], check=True)
