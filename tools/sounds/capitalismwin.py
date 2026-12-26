# Capitalism's winner's film (site/js/lib/capwinfilm.js), "The Golden Statue": the unveiling, the chorus of his picked song, then the pigeons.
# usage: python3 capitalismwin.py   -> site/audio/n-goldenstatue. Prints the length music.js needs. C = when the chorus starts, the same C as in capwinfilm.js.
# The takes are in project files sounds/capitalism/raw/film/: win-butler (Lord Alistair), win-coo, win-flock, win-drum, and butler and player-a from the intro.
import re, numpy as np
src = open("capitalismfilm.py").read(); exec(compile(src[:src.index("\nm = Mix(")], "capitalismfilm.py", "exec")) # the same Mix, takes and song
C, LENGTH = 6.2, 45.4; END = C + 19.3; CHORUS = FROM + 15.8
m = Mix(LENGTH); song = rd(RAW + "theme-i.mp3"); song *= .16 / np.sqrt((song[int(FROM * SR):] ** 2).mean())
# the unveiling
m.own("wind", 0, 6.2, 0, .07, .4, .3); m.voice("win-butler", .24, 4.78, .5); m.own("win-drum", 0, 4.05, C - 4.08, .3, .05, .03); m.voice("win-butler", 5.64, 6.42, 5.22, .24); m.fx("swipe", C - .22, .4)
# the chorus
m.put(cut(song, CHORUS, FROM + 35.1, .015, .3), C)
m.fx("fireworks", C + .1, .16, 2.4); m.fx("crowd", C + .05, .14, 1.7); m.fx("stamp", C + 2.25, .35); m.fx("dice", C + 3.2, .4, 1.2)
for b in (.1, .4, .7, 1.0, 1.25): m.fx("stamp", C + 4.5 + b, .15)
for b in (.15, .35, .55, .75): m.fx("fall", C + 8.1 + b, .22, .4)
m.own("cork", 0, 2.4, C + 12.92, .5); m.fx("fireworks", C + 13.1, .18, 3.0); m.fx("swipe", C + 14.9, .2); m.fx("swipe", C + 15.3, .2); m.fx("coins", C + 15.4, .2, .9)
m.own("cork", 0, 2.4, C + 16.52, .5); m.fx("fireworks", C + 16.7, .2, 2.4); m.fx("applause", C + 17.4, .2, 1.8)
# afterwards: a quiet square, one pigeon, then all of them
m.own("wind", 0, 5.4, END, .06, .4, .4); m.own("win-coo", .15, 2.2, 26.35, .32); m.own("win-coo", 3.52, 4.6, 28.2, .42)
m.voice("win-butler", 7.82, 9.84, 29.0, .22); m.own("win-flock", 3.0, 7.0, 30.35, .42, .25, .5); m.own("win-flock", 7.0, 8.7, 33.3, .2, .3, .7)
m.voice("win-butler", 11.02, 11.8, 34.42, .22); m.voice("win-butler", 11.88, 12.8, 35.28, .22)
for n in range(3): m.fx("trap", 36.38 + n * .07, .2, .4)
m.voice("butler", 2.5, 4.3, 36.72); m.voice("player-a", 5.35, 6.4, 38.65, .24); m.voice("win-butler", 13.66, 14.64, 39.92, .22)
# the winner's name, on the song's last chord, and one more visitor
m.put(cut(song, FROM + 32.35, FROM + 35.1, .01, .3), 41.1); m.fx("stamp", 41.25, .4); m.own("win-coo", .15, 1.2, 43.05, .25); m.own("win-coo", 3.52, 4.6, 43.85, .4)
m.done("goldenstatue")
