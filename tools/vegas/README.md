# The Las Vegas sign (main logo)
Makes `site/brand/vegas/*.webp` and `site/css/vegas.css`. The pictures it works from are in the project files: `concepts/main-logo/vegas-sign/src/` (sign-on, sign-off, sign-dice, sign.json, dafoe.ttf, and the objects, `x-*.png`).
Copy this folder and those pictures into one work folder, then `node bakesign.cjs <site/brand/vegas> <site/css/vegas.css>`.
- `build.py`, with `dice.py` and `lights.py`: cuts the sign out of the painting, sets the Mr Dafoe lettering, the dice and the bulbs.
- `sign.html`: where everything sits (`SG`), and the film version of the sign. `vegas-head.css`: the movement.
- Markup: `SIGN` in `site/js/lib/welcome.js`.
