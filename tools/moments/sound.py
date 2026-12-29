# The sounds of the right and wrong answer moments: python sound.py [folder of full takes] -> site/audio/s/m-*.ogg + .m4a
# Made with ElevenLabs on 2026-12-25, except the pie and the dynamite, which are takes from 2026-12-24 that no game used.
# The start of each is trimmed so its big hit lands on the picture: the hit times are below. (Made for the first right and wrong answer films, gone since 2026-12-29; other games still use the sounds.)
import sys, os, subprocess, numpy as np
S = sys.argv[1] if len(sys.argv) > 1 else "/mnt/project-files/sounds/full/"; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../site/audio/s/"); SR = 44100
#      id           take                    from  to    level squash  hit at
L = [("m-strike",   "y7wPr799HpBbcb1nLF6c", 0,    3.4,  .24,  1),   # .26
     ("m-rocket",   "vV6L4VfQfqMxNJacCaHC", 0,    3.4,  .22,  1),
     ("m-dunk",     "n2XOewsAJi7IeP2dp1cv", 0,    3.4,  .24,  1),   # .20
     ("m-vault",    "ejpH3bmex0pZQjFV0mrt", 0,    4,    .24,  1),   # .30
     ("m-smash",    "yBhc2VtSToK70hxBAnvk", 1.02, 3.4,  .26,  1),   # .06
     ("m-wreck",    "yBhc2VtSToK70hxBAnvk", .13,  3.4,  .26,  1),   # .95
     ("m-piano",    "WN2NGHBcRHjRdsCnpzsW", 0,    3.4,  .24,  1),   # 0
     ("m-kaboom",   "rfLN0Cd6o5so9ZSZBBrq", .28,  2.4,  .28,  1),   # .02
     ("m-flush",    "tNa3d2zyOoYw7M0nyaUw", .24,  4,    .2,   .45), # evened out: the swirl has to carry to the end
     ("m-glug",     "d73YtiT20ethdT7JwpKp", .84,  1.48, .2,   1)]
for i, g, a, b, lv, p in L:
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f"{S}{g}.mp3", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, "f4").reshape(-1, 2).astype("f8")[int(a*SR):int(b*SR)].copy()
    if p < 1:
        e = np.sqrt(np.convolve((x**2).mean(1), np.ones(4410)/4410, "same"))+1e-5; x *= np.maximum(e/e.max(), .002)[:, None]**(p-1)
    n = 60; x[:n] *= np.linspace(0, 1, n)[:, None]; n = min(15000, len(x)//3); x[-n:] *= np.linspace(1, 0, n)[:, None]
    e = np.concatenate([[0], np.cumsum((x**2).mean(1))]); w = 8820; x *= lv/np.sqrt((e[w:]-e[:-w]).max()/w); x = np.tanh(x/.8)*.8
    for ext, c in (("ogg", ["-c:a", "libvorbis", "-q:a", "4"]), ("m4a", ["-c:a", "aac", "-b:a", "112k"])): subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", *c, "-map_metadata", "-1", f"{O}{i}.{ext}"], input=x.astype("f4").tobytes(), check=True)
    print(i, round(len(x)/SR, 2))
