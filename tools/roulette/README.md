# Roulette, "From Above": the pictures

Everything is rendered in Blender (`pip install bpy`) in a scratch folder, `/tmp/r` in the scripts. 2552 x 1392 pictures take 40 to 150 seconds each.

1. `node tex.cjs` draws the prints (layout in Marcellus, Kevin's pick 2026-12-26; wheel numbers in Open Sans) into the scratch folder. The gold masks `*_m.png` are the pixels near the gold colour.
2. `python3 pieces.py <piece> px` renders one piece and its camera (`<piece>.json`): table, rotor, glossA, turretA, chiptops, ball, spin, glossS, turretS, winbg, board, dolly, big1..big8 and few1..few8 (the winner's chips in each player colour). It needs `palace.png`, the painted room (project files, concepts/roulette/src).
3. The croupier, Monsieur Gaston, is character `gaston` in `tools/profile-chips` (glb.cjs, then render.py).
4. `python3 pack.py px palace.png gaston.png` writes `site/brand/roulette/*.webp` and `site/js/data/rouletteart.js`.

`site/js/lib/roulettetable.js` lays the wheel, chips and buttons on the pictures with those cameras. Test: `tests/roulette.mjs`.

## The intro film, "One spin, then home"

The scenes are `site/js/lib/rlfilm.js`. `python3 filmpack.py` makes its pictures (`site/brand/roulette/film/`) and `python3 ../sounds/shortintros.py onthegreen` its soundtrack
(`site/audio/n-onthegreen`). After any change to the scenes, film the copy that slow TVs get: `film.mjs` (how to is at the top of it), with 4 players.
