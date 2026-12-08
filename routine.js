// name, load, plate instructions, reps, cue, illustration key
//
// Illustration key -> picture shown in the app:
//   Keys with real diagrams (img/<key>-1.svg + img/<key>-2.svg, Everkinetic via Wikimedia
//   Commons, CC BY-SA 3.0 — see realImgKeys in app.js) currently cover:
//     press=shoulder press, raise=lateral raise, fly=rear delt fly, shrug=shrugs,
//     tri=seated triceps extension, curl=dumbbell biceps curl, hammer=hammer curl,
//     barbellcurl=barbell curl, reversecurl=reverse curl, con=concentration curl,
//     row=bent-over row, push=push-up, floor=floor press, bridge=glute bridge,
//     rdl=Romanian deadlift, knee=knee/leg extension.
//   Keys with no diagram show a button linking to an external step-by-step guide
//   instead (see guides{} below): march, box, single, dead, sit.
//
// To add a new exercise:
//   1. Reuse an existing key above if the movement matches closely enough.
//   2. Otherwise pick a new short key, search https://commons.wikimedia.org/wiki/
//      Category:Weight_training_diagrams (or the Everkinetic set) for a start/finish
//      pair, save them as img/<newkey>-1.svg and img/<newkey>-2.svg, add <newkey> to
//      realImgKeys in app.js, and list the two files in sw.js's FILES array.
//   3. No matching diagram? Add <newkey>: ['Source — what to look for', 'https://...']
//      to guides{} below, preferably a page from a credible source (NHS, ACE, NASM)
//      that shows the movement with photos or video. A key with neither a diagram nor
//      a guide just shows no picture.
//
// Loads: a weighted exercise's load is {imp, kg}, where kg is the PLATE weight only
// (handles and bar not included) and imp is how the plates are carried:
//   pair = two dumbbells (kg is per dumbbell), db = one dumbbell, bar = barbell,
//   kb = kettlebell (fixed). The app works out the plates per end from kit.plates
// and only offers +/- steps to loads that kit can actually build. Pick kg values the
// kit can make (otherwise it snaps to the nearest one). Bodyweight moves keep a
// plain text load such as 'BODY WEIGHT'.
//
// Starting loads (Dec 2026) target an average-strength 140 kg man in his 30s at
// 2-3 reps in reserve. Use the +/- buttons after a session to fine-tune.
//
// Schedule: routine{} is keyed by JS weekday number (0=Sun, 1=Mon ... 6=Sat). Days
// with no entry are rest days (currently Sat and Sun).
const guides={
  march:['NHS — Hip marching (photos, seated)','https://www.nhs.uk/live-well/exercise/sitting-exercises/'],
  box:['Healthline — Shadowboxing basics (animations)','https://www.healthline.com/health/everyday-fitness/shadowboxing-workout'],
  single:['ACE Fitness — Single-arm row (bench + dumbbell)','https://www.acefitness.org/resources/everyone/exercise-library/126/single-arm-row/'],
  dead:['NASM — Dead bug (steps + video)','https://www.nasm.org/resource-center/exercise-library/dead-bug'],
  sit:['NHS — Sit-to-stand (photos)','https://www.nhs.uk/live-well/exercise/strength-exercises/'],
};
// Plates owned: weight -> count. handle / bar: kg of an empty dumbbell handle and of the
// empty barbell; leave null while unknown (the app then shows "+ HANDLE" / "+ BAR").
const kit={plates:{3:4,3.5:4,3.75:12},kettlebell:12,handle:1,bar:6.5};
const warm=['WARM-UP','NO WEIGHTS','','5 MIN','Seated marching, arm circles and unloaded movements.','march'];
const cardio=['SHADOWBOXING','NO WEIGHTS','','5 MIN','Easy punches: 40 seconds moving, 20 seconds rest. Keep a conversational pace.','box'];
const push=['INCLINE PUSH-UP','BODY WEIGHT','','2 × 8','Start at a wall or fixed counter. Keep body straight; feet comfortable.','push'];
const press=['SHOULDER PRESS',{imp:'pair',kg:15},'','2 × 10','Seated. Press up without arching.','press'];
const lateral=['LATERAL RAISE',{imp:'pair',kg:6},'','2 × 12','Raise sideways to shoulder height; no swinging. Too heavy? Hold one plate per hand instead.','raise'];
const fly=['REAR DELT FLY',{imp:'pair',kg:6},'','2 × 12','Seated, lean forward; raise arms sideways slowly.','fly'];
const row=['BARBELL ROW',{imp:'bar',kg:30},'','2 × 10','Hinge at hips, neutral back, pull toward stomach. Skip if foot hurts.','row'];
const single=['SINGLE-ARM ROW',{imp:'db',kg:20},'','2 × 12 EACH','Use fixed support; pull elbow toward hip.','single'];
const curl=['BICEPS CURL',{imp:'pair',kg:7.5},'','2 × 12','Seated, palms up, elbows still.','curl'];
const hammer=['HAMMER CURL',{imp:'pair',kg:7.5},'','2 × 10','Palms face each other; lower slowly.','hammer'];
const core=['DEAD BUG','BODY WEIGHT','','2 × 8 EACH','On back, extend opposite arm and leg; keep back stable.','dead'];
const floor=['FLOOR PRESS',{imp:'pair',kg:15},'','2 × 12','Lower upper arms gently to floor, then press.','floor'];
const routine={1:['SHOULDERS & TRICEPS',[warm,push,press,lateral,fly,['SHRUGS',{imp:'pair',kg:22.5},'','2 × 15','Arms straight; lift shoulders and lower.','shrug'],['TRICEPS EXTENSION',{imp:'db',kg:15},'','2 × 10','Secure grip, bend elbows behind head; extend.','tri'],cardio]],2:['BACK & BICEPS',[warm,row,single,curl,hammer,['CONCENTRATION CURL',{imp:'db',kg:7.5},'','2 × 10 EACH','Elbow against inner thigh; curl slowly.','con'],cardio]],3:['LEGS & CORE',[warm,['SIT TO STAND','BODY WEIGHT','','2 × 8','Use a high stable seat; assist with hands if needed.','sit'],['BARBELL RDL',{imp:'bar',kg:30},'','2 × 12','Bar close to legs, hinge hips back, soft knees, feet planted, neutral spine.','rdl'],['GLUTE BRIDGE','BODY WEIGHT','','2 × 12','Lie on back, knees bent; lift hips.','bridge'],['KNEE EXTENSION','NO WEIGHTS','','2 × 15 EACH','Seated, straighten one knee and lower.','knee'],core,cardio]],4:['CHEST & SHOULDERS',[warm,push,floor,['CLOSE-GRIP FLOOR PRESS',{imp:'pair',kg:13.5},'','2 × 10','Palms face each other, elbows close.','floor'],press,lateral,fly,cardio]],5:['BACK, BICEPS & CORE',[warm,row,['BARBELL CURL',{imp:'bar',kg:20},'','2 × 10','Elbows still, no leaning.','barbellcurl'],hammer,['REVERSE CURL',{imp:'pair',kg:6},'','2 × 12','Palms down, elbows still.','reversecurl'],core,cardio]]};
