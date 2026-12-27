# python scenes.py <game>-<which> <samples> <outdir>    one end-of-game set; see lib.py for the framing
#   which = 0 to 8: the winner and that many others on the TV (0 is also the winner's phone) | l: one of the others by itself (their phone)
#           w: the winner by themself on a phone, where the TV set is too wide (Broadside, Motive, Inside Job) | t1 to t8: Spectrum's tins, one a player colour
import sys, os, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
name, spp, d = sys.argv[1], int(sys.argv[2]), sys.argv[3]; reset(); EXPO = 0; VIEW = "AgX - Medium High Contrast"; g, which = re.fullmatch(r"(.+)-(\d|l|w|t\d)", name).groups()
MIN = {"capitalism": 5.6, "blackjack": 6.6, "sum-of-the-gods": 6.6, "five-dice": 7.0, "chess": 7.6, "final-reel": 6.6, "outrank": 6.4, "broadside": 10.6, "spectrum": 6.4, "one-take": 7.6, "lae1": 7.6, "lae2": 7.6, "lae3": 7.6, "last-million": 8.2, "phony": 6.4, "timeline": 6.2, "most-likely-to": 7.4, "truth-or-sip": 6.4, "odd-one-out": 6.0, "roulette": 7.2, "last-card": 6.6, "holdem": 6.4}  # half the narrowest set, so it never looks thinner than what stands on it
N = int(which) if which.isdigit() else 1; TOP = which not in "l" and which[0] != "t"; ONLY = which == "l"  # TOP: the winner's part is there; ONLY: nothing else is
if N < 8: SP = 2.96
else: SP = 2.66
SEATS = [(i-(N-1)/2)*SP for i in range(N)]; E = 1.95 if ONLY else max(MIN.get(g, 11.0), N*SP/2+.64)
exec(open(f"{HD}/s_{g.replace('-', '_')}.py").read())
cam(); out(name, 125 if which in "12345678" else 250 if which == "0" or name == "broadside-w" else 400, spp, d, expo=EXPO, look=VIEW, box=(.12, .68, .16, .86) if which.isdigit() or name == "broadside-w" else (.29, .51, .3, .84))
