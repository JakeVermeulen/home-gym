# Home Gym PWA
No-build, single-page PWA (index.html, app.js, routine.js, sw.js), deployed with GitHub Pages from `main` / root. All data lives in this browser's localStorage. Use Export regularly.

- **Schedule:** Monday–Friday, Saturday/Sunday rest. Edit `routine.js` to change workouts (it documents the image/guide key system).
- **Exercise pictures:** Everkinetic diagrams from Wikimedia Commons (CC BY-SA 3.0) in `img/`. Exercises without a diagram link to an external step-by-step guide.
- **Loads & plates:** `kit` in `routine.js` lists the plates owned (4×3, 4×3.5, 12×3.75 kg). Weighted exercises store a plate load per dumbbell / dumbbell / bar, and the app shows the plates to put on each end. `kit.handle` (1 kg) and `kit.bar` (6.5 kg) are added so targets show full totals.
- **Progression:** once every set of an exercise is ticked, +/- buttons set next time's target: weight jumps to the next load the plates can actually build (e.g. 7.5 → 13 kg per dumbbell for a pair), or ±1 rep. Stored per exercise name.
- **Nightly check-in:** weight, blood sugar and a daily log, shown in History.
- **Google Sheet sync:** every set tick, exercise note and check-in is sent to a Google Sheet (tabs *Workouts* and *Check-ins*, one row per exercise per day, updated in place).
  1. Create a Google Sheet, open **Extensions → Apps Script**, replace the code with `sheets/Code.gs`, save.
  2. Choose **setup** in the function dropdown and click **Run** (authorize when asked). The execution log shows a secret key; it's stored in the script's Script Properties, never in the code.
  3. **Deploy → New deployment →** type **Web app**, *Execute as:* Me, *Who has access:* Anyone.
  4. In the app's **Google Sheet sync** box, paste the URL ending in `/exec` and the secret key, tap **SAVE & CONNECT**, then **SEND ALL HISTORY** once.
  The URL and key stay on the phone (not in Export or this repo). The script ignores any request without the key. After editing the script, use **Deploy → Manage deployments → Edit → New version** to keep the same URL.
- **Deploying:** bump `CACHE` in `sw.js` on every change, or installed copies keep the old files.
- **Local testing:** `python -m http.server 8000`, then open localhost:8000.

This is not medical clearance.
