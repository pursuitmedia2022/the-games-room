# Puts the game's own recordings under the film: python3 sound.py <silent.mp4> <out.mp4>
import subprocess, sys, os
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/audio/s/")
if len(sys.argv) > 3 and sys.argv[3] == "crew":  # pirates vs the British: shots start at 0, 4.2, 8.6, 13.6, 21.2, 25.6, 31.6, 36, 43
    E = [("horn", .5, .6, ""), ("clash", .75, .7, ""), ("clash", 1.75, .7, ""), ("ripple", 3.9, .4, "")]
    E += [("tick", 13.6 + t, .7, "") for t in (1.7, 1.95, 2.2, 2.45, 2.7, 3.05)] + [("cannon", 17.6, 1, ""), ("incoming", 17.75, .5, ""), ("boom", 18.9, 1.1, ""), ("gasp", 21.3, .5, "")]
    E += [("rain", 25.6, .35, "afade=t=in:d=0.4,"), ("boom", 25.95, .8, "lowpass=f=260,")] + [("cannon", 26.6 + i * .17, .6, "") for i in range(7)] + [("boom", 25.6 + t, .8, "") for t in (1.95, 2.35, 2.7, 3.0)] + [("splash", 25.6 + t, .6, "") for t in (2.55, 2.72, 2.9)] + [("boom", 29.6, .8, "lowpass=f=260,"), ("burn", 31.6, .5, ""), ("boom", 34.5, .8, "lowpass=f=260,")]
    E += [("rain", 36, .35, ""), ("boom", 36.25, .7, "lowpass=f=260,"), ("cannon", 36.4, .9, ""), ("boom", 37.0, 1, ""), ("boom", 37.6, .8, ""), ("boom", 38.4, .8, ""), ("sunk", 38.0, .8, ""), ("boom", 39.3, .8, "lowpass=f=260,"), ("victory", 40.4, .8, ""), ("laugh", 46.2, .5, "")]; END = 47.8
elif len(sys.argv) > 3:  # the Captain's Table: shots start at 0, 8.6, 14.2 and 19.4
    E = [("tick", t, .7, "") for t in (2.2, 2.45, 2.7, 2.95, 3.2, 3.55)] + [("cannon", 4.5, 1, ""), ("incoming", 4.65, .5, ""), ("boom", 5.8, 1.1, ""), ("tick", 7.08, 1, "")]
    E += [("cannon", 9.3 + i * .17, .62, "") for i in range(7)] + [("boom", 8.6 + t, .8, "") for t in (1.55, 1.95, 2.3, 2.6)] + [("splash", 8.6 + t, .6, "") for t in (2.25, 2.42, 2.6)]
    E += [("boom", 14.7, 1.1, ""), ("sunk", 15.4, 1, "")] + [("tick", 14.2 + 3.78 + i * .16, 1, "") for i in range(4)]
    E += [("rain", 19.4, .35, "afade=t=in:d=0.4,"), ("boom", 19.85, .8, "lowpass=f=260,"), ("cannon", 19.95, .9, ""), ("boom", 20.5, 1, ""), ("boom", 21.1, .8, ""), ("boom", 22.0, .8, ""), ("sunk", 21.6, .8, ""), ("boom", 22.9, .8, "lowpass=f=260,"), ("finale", 24.05, .9, "")]; END = 26.8
else:
    E = [("tick", t, .7, "") for t in (.6, .85, 1.1, 1.35, 1.6, 1.95)] + [("cannon", 3.0, 1, ""), ("incoming", 3.15, .5, ""), ("boom", 4.35, 1.1, "")]
    E += [("cannon", 7.7 + i * .17, .62, "") for i in range(7)] + [("boom", 7 + t, .8, "") for t in (1.55, 1.95, 2.3, 2.6)] + [("splash", 7 + t, .6, "") for t in (2.25, 2.42, 2.6)]
    E += [("boom", 13.1, 1.1, ""), ("sunk", 13.9, 1, "")]
    E += [("rain", 17.4, .5, "afade=t=in:d=0.4,"), ("boom", 17.85, .8, "lowpass=f=260,"), ("cannon", 17.95, .9, ""), ("boom", 18.5, 1, ""), ("boom", 19.1, .8, ""), ("boom", 20.0, .8, ""), ("sunk", 19.6, .8, ""), ("boom", 20.9, .8, "lowpass=f=260,"), ("finale", 22.05, .9, "")]; END = 25
c = ["ffmpeg", "-v", "error", "-y", "-i", sys.argv[1]]
for n, *_ in E: c += ["-i", A + n + ".m4a"]
f = "".join(f"[{i+1}]{x}volume={v},adelay={int(t*1000)}:all=1[a{i}];" for i, (n, t, v, x) in enumerate(E)) + "".join(f"[a{i}]" for i in range(len(E))) + f"amix=inputs={len(E)}:normalize=0,alimiter=limit=.9,atrim=0:{END},afade=t=out:st={END - .7}:d=0.7[a]"
subprocess.run(c + ["-filter_complex", f, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", sys.argv[2]], check=True)
