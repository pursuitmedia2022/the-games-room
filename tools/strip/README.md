# The Strip (main logo)
Makes `site/brand/strip/*.webp`. The see-through paintings (strip, star and the rest) are in the project files, `concepts/main-logo/vegas/moving/src/`.
Copy this folder and those pictures into one work folder, then `python3 prep.py` (needs scipy, Pillow), then `node bake.cjs <out folder>`.
Movement: `site/css/strip.css`. Markup: `SIGN` in `site/js/lib/welcome.js`.
