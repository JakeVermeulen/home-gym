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
//   Keys with no real diagram yet (fall back to the generated stick-figure art in
//   app.js): march, box, single, dead, sit.
//
// To add a new exercise:
//   1. Reuse an existing key above if the movement matches closely enough.
//   2. Otherwise pick a new short key, search https://commons.wikimedia.org/wiki/
//      Category:Weight_training_diagrams (or the Everkinetic set) for a start/finish
//      pair, save them as img/<newkey>-1.svg and img/<newkey>-2.svg, add <newkey> to
//      realImgKeys in app.js, and list the two files in sw.js's FILES array.
//   3. No matching diagram? Just pick any existing poses{} key in app.js (or add a new
//      one there) and the generated schematic art will still render something.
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
const routine={2:['SHOULDERS & TRICEPS',[warm,push,press,lateral,fly,['SHRUGS','7.5 KG + HANDLE','Each: 1 × 3.75 kg per end','2 × 15','Arms straight; lift shoulders and lower.','shrug'],['TRICEPS EXTENSION','6 KG + HANDLE','One dumbbell: 1 × 3 kg per end','2 × 10','Secure grip, bend elbows behind head; extend.','tri'],cardio]],3:['BACK & BICEPS',[warm,row,single,curl,hammer,['CONCENTRATION CURL','6 KG + HANDLE','1 × 3 kg per end','2 × 10 EACH','Elbow against inner thigh; curl slowly.','con'],cardio]],4:['LEGS & CORE',[warm,['SIT TO STAND','BODY WEIGHT','','2 × 8','Use a high stable seat; assist with hands if needed.','sit'],['KETTLEBELL RDL','12 KG KETTLEBELL','','2 × 12','Hinge hips back, feet planted, neutral spine.','rdl'],['GLUTE BRIDGE','BODY WEIGHT','','2 × 12','Lie on back, knees bent; lift hips.','bridge'],['KNEE EXTENSION','NO WEIGHTS','','2 × 15 EACH','Seated, straighten one knee and lower.','knee'],core,cardio]],5:['CHEST & SHOULDERS',[warm,push,floor,['CLOSE-GRIP FLOOR PRESS','6 KG + HANDLE','Each: 1 × 3 kg per end','2 × 10','Palms face each other, elbows close.','floor'],press,lateral,fly,cardio]],6:['BACK, BICEPS & CORE',[warm,row,['BARBELL CURL','6 KG + BAR','1 × 3 kg per end','2 × 10','Elbows still, no leaning.','barbellcurl'],hammer,['REVERSE CURL','EMPTY HANDLES','','2 × 12','Palms down, elbows still.','reversecurl'],core,cardio]]};
