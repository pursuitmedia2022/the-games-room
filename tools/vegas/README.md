# The Las Vegas sign (main logo)
Makes `site/brand/vegas/*.webp` and `site/css/vegas.css`. The pictures it works from are in the project files: `concepts/main-logo/vegas-sign/src/`, the 3D shapes in `vegas-sign/scattered-3d/src/` (sign-on, sign-off, sign-dice, sign.json, dafoe.ttf, and the objects, `x-*.png`).
Copy this folder and those pictures into one work folder, then `node bakesign.cjs <site/brand/vegas> <site/css/vegas.css>`.
- `build.py`, with `dice.py` and `lights.py`: cuts the sign out of the painting, sets the Mr Dafoe lettering, the dice and the bulbs.
- `shapes.html`, run with `node shapes.cjs` (needs `npm i three@0.170` beside it): makes the small 3D shapes, `y-*.png`. Crop each to its edges afterwards.
- `sign.html`: where everything sits (`BITS`: the confetti), and the film version of the sign. `vegas-head.css`: the movement.
- Markup: `SIGN` in `site/js/lib/welcome.js`.
- Since 2027-01-01 the logo has confetti only. The 3D shapes (`shapes.*`, `SC` in `sign.html`) are kept for their films, not used in the app.
