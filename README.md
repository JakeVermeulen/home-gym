# Home Gym PWA
No-build, single-page PWA (index.html, app.js, routine.js, sw.js), deployed with GitHub Pages from `main` / root. All data lives in this browser's localStorage. Use Export regularly.

- **Schedule:** Monday–Friday, Saturday/Sunday rest. Edit `routine.js` to change workouts (it documents the image/guide key system).
- **Exercise pictures:** Everkinetic diagrams from Wikimedia Commons (CC BY-SA 3.0) in `img/`. Exercises without a diagram link to an external step-by-step guide.
- **Progression:** once every set of an exercise is ticked, +/- buttons adjust that exercise's weight (0.5 kg steps) or reps for next time. Stored per exercise name.
- **Nightly check-in:** weight, blood sugar and a daily log, shown in History.
- **Deploying:** bump `CACHE` in `sw.js` on every change, or installed copies keep the old files.
- **Local testing:** `python -m http.server 8000`, then open localhost:8000.

This is not medical clearance.
