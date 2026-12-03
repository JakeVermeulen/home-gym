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
// Schedule: routine{} is keyed by JS weekday number (0=Sun, 1=Mon ... 6=Sat). Days
// with no entry are rest days (currently Sat and Sun).
const guides={
  march:['NHS — Hip marching (photos, seated)','https://www.nhs.uk/live-well/exercise/sitting-exercises/'],
  box:['Healthline — Shadowboxing basics (animations)','https://www.healthline.com/health/everyday-fitness/shadowboxing-workout'],
  single:['ACE Fitness — Single-arm row (bench + dumbbell)','https://www.acefitness.org/resources/everyone/exercise-library/126/single-arm-row/'],
  dead:['NASM — Dead bug (steps + video)','https://www.nasm.org/resource-center/exercise-library/dead-bug'],
  sit:['NHS — Sit-to-stand (photos)','https://www.nhs.uk/live-well/exercise/strength-exercises/'],
};
const warm=['WARM-UP','NO WEIGHTS','','5 MIN','Seated marching, arm circles and unloaded movements.','march'];
const cardio=['SHADOWBOXING','NO WEIGHTS','','5 MIN','Easy punches: 40 seconds moving, 20 seconds rest. Keep a conversational pace.','box'];
const push=['INCLINE PUSH-UP','BODY WEIGHT','','2 × 8','Start at a wall or fixed counter. Keep body straight; feet comfortable.','push'];
const press=['SHOULDER PRESS','7.5 KG + HANDLE','Each dumbbell: 1 × 3.75 kg per end','2 × 10','Seated. Press up without arching. Start lighter if needed.','press'];
const lateral=['LATERAL RAISE','3 KG PER HAND','One securely gripped plate or lighter bottle','2 × 12','Raise sideways to shoulder height; no swinging.','raise'];
const fly=['REAR DELT FLY','3 KG PER HAND','One securely gripped plate or lighter bottle','2 × 12','Seated, lean forward; raise arms sideways slowly.','fly'];
const row=['BARBELL ROW','15 KG + BAR','2 × 3.75 kg per end','2 × 10','Hinge at hips, neutral back, pull toward stomach. Skip if foot hurts.','row'];
const single=['SINGLE-ARM ROW','7.5 KG + HANDLE','1 × 3.75 kg per end','2 × 12 EACH','Use fixed support; pull elbow toward hip.','single'];
const curl=['BICEPS CURL','6 KG + HANDLE','Each dumbbell: 1 × 3 kg per end','2 × 12','Seated, palms up, elbows still.','curl'];
const hammer=['HAMMER CURL','6 KG + HANDLE','Each dumbbell: 1 × 3 kg per end','2 × 10','Palms face each other; lower slowly.','hammer'];
const core=['DEAD BUG','BODY WEIGHT','','2 × 8 EACH','On back, extend opposite arm and leg; keep back stable.','dead'];
const floor=['FLOOR PRESS','7.5 KG + HANDLE','Each dumbbell: 1 × 3.75 kg per end','2 × 12','Lower upper arms gently to floor, then press.','floor'];
const routine={1:['SHOULDERS & TRICEPS',[warm,push,press,lateral,fly,['SHRUGS','7.5 KG + HANDLE','Each: 1 × 3.75 kg per end','2 × 15','Arms straight; lift shoulders and lower.','shrug'],['TRICEPS EXTENSION','6 KG + HANDLE','One dumbbell: 1 × 3 kg per end','2 × 10','Secure grip, bend elbows behind head; extend.','tri'],cardio]],2:['BACK & BICEPS',[warm,row,single,curl,hammer,['CONCENTRATION CURL','6 KG + HANDLE','1 × 3 kg per end','2 × 10 EACH','Elbow against inner thigh; curl slowly.','con'],cardio]],3:['LEGS & CORE',[warm,['SIT TO STAND','BODY WEIGHT','','2 × 8','Use a high stable seat; assist with hands if needed.','sit'],['KETTLEBELL RDL','12 KG KETTLEBELL','','2 × 12','Hinge hips back, feet planted, neutral spine.','rdl'],['GLUTE BRIDGE','BODY WEIGHT','','2 × 12','Lie on back, knees bent; lift hips.','bridge'],['KNEE EXTENSION','NO WEIGHTS','','2 × 15 EACH','Seated, straighten one knee and lower.','knee'],core,cardio]],4:['CHEST & SHOULDERS',[warm,push,floor,['CLOSE-GRIP FLOOR PRESS','6 KG + HANDLE','Each: 1 × 3 kg per end','2 × 10','Palms face each other, elbows close.','floor'],press,lateral,fly,cardio]],5:['BACK, BICEPS & CORE',[warm,row,['BARBELL CURL','6 KG + BAR','1 × 3 kg per end','2 × 10','Elbows still, no leaning.','barbellcurl'],hammer,['REVERSE CURL','EMPTY HANDLES','','2 × 12','Palms down, elbows still.','reversecurl'],core,cardio]]};
