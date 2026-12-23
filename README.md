# Ilies Bourouh | Portfolio

The site runs directly from the HTML, CSS and JavaScript in `dist/`. There is no bundler or install step.

## Local preview

Run this from the extracted project directory with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the local preview](http://127.0.0.1:8000/). Use HTTP so the browser can fetch animation frames. To deploy to a static host, publish the contents of `dist/`, preserving the directory structure.

## Editing the portfolio

- `dist/index.html` contains the layout, copy, company marks, theme styles and Magic Tour button.
- `dist/bridge.png` is the current pixel-art avatar and spaceship scene. `dist/ilies-avatar.png` retains the earlier 3D-style portrait. `dist/ilies-studio.png` is the separate studio portrait.
- `dist/app.js`, `dist/cases.js` and `dist/cases.css` contain the work history, project data, case pages and image gallery.
- `dist/motion-chase.js` handles scrolling, scene transitions and frame loading.
- `dist/swarm.js` chooses and draws the four computer animations and projects them onto the computer screen.
- `dist/desk.js` switches the illustrated stages of the build.
- `dist/tour-score.js` contains the random music selector, audio playback and tour controls.
- `dist/orbit.js` handles section focus, cursor motion, camera movement and fireworks.

Some project images use remote URLs. The piano uses Salamander Grand samples by Alexander Holm (CC BY 3.0) from the original portfolio, with synthesized fallback. Internet access is needed for remote assets.

## Publishing

Pushing to `main` publishes `dist/` to [ilyesbrh.github.io/myPortfolio](https://ilyesbrh.github.io/myPortfolio/) through `.github/workflows/deploy.yml`.

The previous React portfolio is in the Git history, up to commit `0af4253`.

## Checks and optional rendering

Run `(cd dist && node ../tools/test.cjs)` with Node.js 20+ for simulated navigation, portrait, cursor and animation checks.

The finished animation frames and playback bundles are included. To regenerate the computer animation after editing the renderer, use Linux with GCC, OpenMP, libwebp and Python 3 from the project directory. This replaces the existing frames and bundles.

```sh
g++ -std=c++17 -O3 -fopenmp tools/film.cpp -lwebp -o render
./render
python3 tools/pack.py
```

If you change the camera geometry, update the projection in `dist/swarm.js` to match.
- `dist/desk.js` switches the illustrated stages of the build.
