const $=id=>document.getElementById(id), names=['SUN','MON','TUE','WED','THU','FRI','SAT'];
let day=new Date().getDay(), openState={}, data;
try{data=JSON.parse(localStorage.getItem('gym-v1'))||{}}catch{data={}}
const save=()=>localStorage.setItem('gym-v1',JSON.stringify(data));
const ymd=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function dateKey(){let d=new Date();d.setDate(d.getDate()+day-d.getDay());return ymd(d)}
const todayKey=()=>ymd(new Date());
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const nSets=e=>e[3].startsWith('2')?2:1;

// One-time migration: the schedule moved from Tue-Sat to Mon-Fri. Logs saved before
// that have no stored exercise names, so record them from the old schedule (old
// weekday w == new routine[w-1]) to keep History labels correct.
const isDate=k=>/^\d{4}-\d\d-\d\d$/.test(k);
if(data.schedule!==2){for(let k of Object.keys(data))if(isDate(k)&&data[k]&&!data[k].names){let r=routine[new Date(k+'T12:00:00').getDay()-1];data[k].names={};if(r)for(let i in data[k].notes)data[k].names[i]=r[1][i]?.[0]}data.schedule=2;save()}

// ---- Plates -------------------------------------------------------------------
// loadOptions(imp) -> {kg: [plates on ONE end]} for every plate load kit.plates can build
// (fewest plates per load). A pair of dumbbells needs the same plates on all 4 ends;
// one dumbbell or the bar has 2 ends.
const fmt=n=>String(+(+n).toFixed(2)), optCache={};
function loadOptions(imp){
  if(optCache[imp])return optCache[imp];
  let ends=imp==='pair'?4:2, sizes=Object.keys(kit.plates).map(Number).sort((a,b)=>b-a), out={};
  (function walk(i,end){
    if(i===sizes.length){let kg=fmt(2*end.reduce((a,b)=>a+b,0)),cur=out[kg];
      if(!cur||end.length<cur.length)out[kg]=[...end];return}
    for(let n=0;n<=Math.floor(kit.plates[sizes[i]]/ends);n++)walk(i+1,end.concat(Array(n).fill(sizes[i])))
  })(0,[]);
  return optCache[imp]=out;
}
const IMP={pair:[' KG EACH + HANDLE','Each dumbbell, per end: ','handle'],db:[' KG + HANDLE','Per end: ','handle'],bar:[' KG + BAR','Per end: ','bar']};
function loadText(imp,kg){let extra=kit[IMP[imp][2]];
  return extra!=null?`${fmt(kg+extra)} KG${imp==='pair'?' EACH':''}`:fmt(kg)+IMP[imp][0]}
function plateText(imp,kg){let end=loadOptions(imp)[fmt(kg)];
  if(!end)return '';if(!end.length)return 'No plates: empty '+(imp==='bar'?'bar':'handle'+(imp==='pair'?'s':''));
  return IMP[imp][1]+end.map(fmt).join(' + ')+' kg'}

// Progressive overload: data.progress[exercise name]={kg: plate load chosen, r: reps added}.
// (Older versions stored w = kg added in 0.5 kg steps; that is ignored now.)
function target(e){
  let p=(data.progress||{})[e[0]]||{},r=p.r||0,L=e[1];
  let t={r,hasR:/× \d+/.test(e[3]),reps:e[3].replace(/× (\d+)/,(m,b)=>'× '+Math.max(1,+b+r))};
  if(typeof L!=='object'){t.load=L;t.plates=e[2];t.base=L;return t}
  if(L.imp==='kb'){t.load=fmt(kit.kettlebell)+' KG KETTLEBELL';t.plates='';t.base=t.load;return t}
  let ks=Object.keys(loadOptions(L.imp)).map(Number).sort((a,b)=>a-b);
  const snap=v=>ks.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);
  let base=snap(L.kg),kg=p.kg!=null?snap(p.kg):base;
  Object.assign(t,{hasW:true,kg,imp:L.imp,changedW:kg!==base,down:ks.filter(k=>k<kg).pop(),up:ks.find(k=>k>kg),
    load:loadText(L.imp,kg),plates:plateText(L.imp,kg),base:loadText(L.imp,base)});
  return t;
}

// ---- Exercise pictures ----------------------------------------------------------
const realImgKeys=new Set(['press','raise','fly','shrug','tri','curl','hammer','barbellcurl','reversecurl','con','row','push','floor','bridge','rdl','knee']);
function art(k){if(realImgKeys.has(k))return `<div class="row" style="flex-wrap:nowrap"><figure style="flex:1;margin:0;text-align:center"><img src="img/${k}-1.svg" alt="Start position" style="width:100%;background:#fff;border-radius:12px;display:block"><figcaption>START</figcaption></figure><figure style="flex:1;margin:0;text-align:center"><img src="img/${k}-2.svg" alt="Finish position" style="width:100%;background:#fff;border-radius:12px;display:block"><figcaption>FINISH</figcaption></figure></div>`;let g=guides[k];return g?`<a class="guide" href="${g[1]}" target="_blank" rel="noopener">▶ HOW TO DO IT<br><small>${g[0]} ↗</small></a>`:''}

// ---- Workout screen -------------------------------------------------------------
function render(){
  $('days').innerHTML=names.map((n,i)=>`<button data-day="${i}" class="${i===day?'active':''}">${n}</button>`).join('');
  let r=routine[day], key=dateKey(), log=data[key]||{sets:{},notes:{}};
  if(!r){$('app').innerHTML='<h2>REST DAY</h2><p>Recover. Optional gentle movement.</p>';history();return}
  let count=r[1].reduce((n,x)=>n+nSets(x),0), completed=Object.values(log.sets).filter(Boolean).length;
  let cards=r[1].map((e,i)=>{
    let sets=nSets(e),t=target(e),changed=t.changedW||t.r;
    let exDone=Array.from({length:sets},(_,j)=>log.sets[i+'-'+j]).every(Boolean);
    let isOpen=openState[i]!==undefined?openState[i]:!exDone;
    let wBtns=t.hasW?(t.down!==undefined?`<button data-adj="${i}" data-k="w" data-to="${t.down}">− ${loadText(t.imp,t.down)}</button>`:'')+(t.up!==undefined?`<button data-adj="${i}" data-k="w" data-to="${t.up}">+ ${loadText(t.imp,t.up)}</button>`:''):'';
    let rBtns=t.hasR?`<button data-adj="${i}" data-k="r" data-d="-1">− 1 REP</button><button data-adj="${i}" data-k="r" data-d="1">+ 1 REP</button>`:'';
    return `<details class="card" data-ex-wrap="${i}" ${isOpen?'open':''}><summary><h2>${i+1}. ${e[0]}${exDone?' ✓':''}</h2></summary>${art(e[5])}
<div class="big">${t.load}</div><p>${t.plates}</p><div class="big">${t.reps}</div><p>${e[4]}</p>
${changed?`<small>Plan: ${t.base}, ${e[3]}</small><button class="wide" data-reset="${i}">RESET TO PLAN</button>`:''}
<div class="row">${Array.from({length:sets},(_,j)=>`<button data-ex="${i}" data-set="${j}" class="${log.sets[i+'-'+j]?'done':''}">${log.sets[i+'-'+j]?'✓ ':''}${sets===1?'COMPLETE':'SET '+(j+1)}</button>`).join('')}</div>
<label>Actual load / reps / effort<input data-note="${i}" value="${esc(log.notes[i]||'')}" placeholder="e.g. 15 kg each, 12 reps, 7/10"></label>
${exDone&&(wBtns||rBtns)?`<div class="prog"><p>Adjust next time's target${t.hasW?' (weight goes to the next load your plates can make)':''}:</p>${wBtns?`<div class="row">${wBtns}</div>`:''}${rBtns?`<div class="row">${rBtns}</div>`:''}</div>`:''}</details>`}).join('');
  $('app').innerHTML=`<h2>${names[day]} — ${r[0]}</h2><p>${key} · ${completed}/${count} tasks</p><progress max="${count}" value="${completed}"></progress>${cards}`;
  history();
}
$('days').onclick=e=>{if(e.target.dataset.day!==undefined){day=+e.target.dataset.day;openState={};render()}};
$('app').addEventListener('click',e=>{let s=e.target.closest('summary');if(s){let d=s.closest('details');if(d&&d.dataset.exWrap!==undefined)setTimeout(()=>{openState[+d.dataset.exWrap]=d.open},0)}});
$('app').onclick=e=>{
  let rs=e.target.closest('[data-reset]');
  if(rs){delete (data.progress||{})[routine[day][1][+rs.dataset.reset][0]];save();render();return}
  let b=e.target.closest('[data-adj]');
  if(b){let ex=routine[day][1][+b.dataset.adj],p=(data.progress||={})[ex[0]]||={},t=target(ex);
    if(b.dataset.k==='w'){p.kg=+b.dataset.to;delete p.w}
    if(b.dataset.k==='r'&&!(+b.dataset.d<0&&+t.reps.match(/× (\d+)/)[1]<=1))p.r=(p.r||0)+ +b.dataset.d;
    save();render();return}
  if(e.target.dataset.set!==undefined){let i=+e.target.dataset.ex,j=e.target.dataset.set,k=dateKey();
    let l=data[k]||={sets:{},notes:{}};l.sets[i+'-'+j]=!l.sets[i+'-'+j];stamp(l,i);save();
    queueExercise(k,i);if(l.sets[i+'-'+j]&&nSets(routine[day][1][i])===2)start();render()}
};
// Record the exercise name and that day's target the first time it's logged.
function stamp(l,i){let e=routine[day][1][i],t=target(e);(l.names||={})[i]=e[0];(l.targets||={})[i]||={load:t.load,plates:t.plates||'',reps:t.reps}}
$('app').onchange=e=>{if(e.target.dataset.note!==undefined){let i=+e.target.dataset.note,k=dateKey();
  let l=data[k]||={sets:{},notes:{}};l.notes[i]=e.target.value;stamp(l,i);save();queueExercise(k,i);history()}};

// ---- Rest timer -----------------------------------------------------------------
let timer;
function start(){clearInterval(timer);let end=Date.now()+90000;function tick(){let s=Math.max(0,Math.ceil((end-Date.now())/1000));$('timer').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(!s){clearInterval(timer);navigator.vibrate?.(250)}}tick();timer=setInterval(tick,250)}
$('rest').onclick=start;$('stop').onclick=()=>{clearInterval(timer);$('timer').textContent='01:30'};

// ---- Check-in & history -----------------------------------------------------------
const goals=['10 wall push-ups','10 counter push-ups','10 low incline push-ups','10 knee push-ups','1 full push-up','5 full push-ups','10 full push-ups'];
function loadCheckin(){let k=todayKey(),c=(data.checkins||{})[k]||{};$('checkin-date').textContent=k;$('weight').value=c.weight||'';$('sugar').value=c.sugar||'';$('daylog').value=c.log||'';$('checkin-saved').textContent=c.savedAt?('Saved '+new Date(c.savedAt).toLocaleTimeString()):''}
$('save-checkin').onclick=()=>{let k=todayKey();(data.checkins||={})[k]={weight:$('weight').value,sugar:$('sugar').value,log:$('daylog').value,savedAt:Date.now()};save();queueCheckin(k);$('checkin-saved').textContent='Saved '+new Date().toLocaleTimeString();history()};
function history(){let h=$('history');h.replaceChildren();let checkins=data.checkins||{};let dates=new Set([...Object.keys(data).filter(isDate),...Object.keys(checkins)]);for(let k of [...dates].sort().reverse()){let log=data[k],c=checkins[k],parts=[];if(log)parts.push(Object.values(log.sets).filter(Boolean).length+' tasks');if(c?.weight)parts.push('Weight '+c.weight);if(c?.sugar)parts.push('Blood sugar '+c.sugar);let p=document.createElement('p');p.textContent=k+': '+(parts.join(' · ')||'—');h.append(p);if(c?.log){let t=document.createElement('small');t.textContent='Log: '+c.log;h.append(t,document.createElement('br'))}if(log)for(let [i,n] of Object.entries(log.notes)){let t=document.createElement('small');let d=new Date(k+'T12:00:00').getDay();t.textContent=(log.names?.[i]||routine[d]?.[1][i]?.[0]||'Exercise')+': '+n;h.append(t,document.createElement('br'))}}goals.forEach((g,i)=>{let l=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.style.width='28px';c.checked=!!data.goals?.[i];c.onchange=()=>{(data.goals||={})[i]=c.checked;save()};l.append(c,' '+g);h.append(l)})}
$('export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download='gym-history.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};

// ---- Google Sheet sync ------------------------------------------------------------
// Rows are queued in localStorage 'gym-sheet' (kept apart from gym-v1 so Export never
// contains the web app URL or secret key) and POSTed to the user's Apps Script web app
// (sheets/Code.gs), which upserts each row by its Key column, so resending is harmless.
// Offline? The queue stays and is retried on the next change, on 'online' and at start.
let sync;try{sync=JSON.parse(localStorage.getItem('gym-sheet'))||{}}catch{sync={}}sync.queue||={};
const saveSync=()=>localStorage.setItem('gym-sheet',JSON.stringify(sync));
const WORKOUT_HEAD=['Key','Date','Day','Workout','Exercise','Target load','Plates','Target reps','Sets done','Sets total','Note','Updated'];
const CHECKIN_HEAD=['Key','Date','Weight','Blood sugar','Log','Updated'];
function queueExercise(k,i){
  let dow=new Date(k+'T12:00:00').getDay(),r=routine[dow],e=r?.[1][i],log=data[k];if(!e||!log)return;
  // Use the target as it was when this day's exercise was first logged, not a later
  // "next time" adjustment.
  // Logs from before targets were recorded (pre-2026-12-08 update) get blank targets:
  // today's target would wrongly look like what was lifted then.
  let t=log.targets?.[i]||{load:'',plates:'',reps:''},sets=nSets(e),done=Array.from({length:sets},(_,j)=>log.sets[i+'-'+j]).filter(Boolean).length;
  sync.queue[`w ${k} ${i}`]={sheet:'Workouts',header:WORKOUT_HEAD,row:[`${k} #${i+1}`,k,names[dow],r[0],log.names?.[i]||e[0],t.load,t.plates||'',t.reps,done,sets,log.notes[i]||'',new Date().toISOString()]};
  saveSync();scheduleFlush();
}
function queueCheckin(k){let c=(data.checkins||{})[k];if(!c)return;
  sync.queue['c '+k]={sheet:'Check-ins',header:CHECKIN_HEAD,row:['checkin '+k,k,c.weight,c.sugar,c.log,new Date(c.savedAt||Date.now()).toISOString()]};
  saveSync();scheduleFlush()}
let flushTimer,flushing=false;
function scheduleFlush(){clearTimeout(flushTimer);flushTimer=setTimeout(flush,1500);syncStatus()}
async function flush(){
  if(!sync.url||flushing)return syncStatus();
  let items=Object.entries(sync.queue);if(!items.length)return syncStatus();
  flushing=true;
  // text/plain POST is a "simple" request: no CORS preflight, which Apps Script can't answer.
  // A working "Anyone" web app's reply is readable, so only a {ok:true} reply counts as
  // sent; anything else keeps the rows queued and says why.
  let opts={method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({key:sync.key||'',items:items.map(x=>x[1])})},sent=false;
  if(!navigator.onLine)sync.err='Offline, will send when back online.';
  else try{let res=await (await fetch(sync.url,opts)).json();
    if(res.ok)sent=true;
    else sync.err={'bad-key':'Secret key doesn’t match the script’s key.','no-key-set':'The script has no key yet: run setup() in Apps Script.'}[res.error]||('Sheet error: '+res.error);
  }catch{sync.err='No reply from the sheet script. Check the deployment: Web app, access “Anyone”, then Deploy a new version.'}
  if(sent){for(let [k,v] of items)if(sync.queue[k]===v)delete sync.queue[k];sync.last=Date.now();sync.err=''}
  flushing=false;saveSync();syncStatus();
  if(Object.keys(sync.queue).length&&!sync.err)scheduleFlush();
}
function syncStatus(){let n=Object.keys(sync.queue).length;
  $('sync-status').textContent=!sync.url?'Not connected.':(sync.err||(n?n+' change(s) waiting to send.':'Up to date.'))+(sync.last?' Last sent '+new Date(sync.last).toLocaleString()+'.':'')+(sync.err&&/key/i.test(sync.err)?keyHint():'')}
$('sync-url').value=sync.url||'';$('sync-key').value=sync.key||'';
// Pasted keys often carry extras (chat timestamps, "Secret key for the app:", invisible
// formatting characters). setup() keys are 64 hex chars, so pull that out if present;
// otherwise strip whitespace and zero-width/formatting characters.
const cleanKey=s=>(s.match(/[0-9a-f]{64}/i)?.[0]||s.replace(/[\s​-‏‪-‮⁠-⁤﻿]/g,''));
const keyHint=()=>sync.key?` Key in use: ${sync.key.slice(0,4)}…${sync.key.slice(-4)} (${sync.key.length} characters).`:'';
$('sync-save').onclick=()=>{let u=$('sync-url').value.trim(),k=cleanKey($('sync-key').value);$('sync-key').value=k;
  if(u&&!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u)){$('sync-status').textContent='That doesn’t look like an Apps Script web app URL (…/macros/s/…/exec).';return}
  if(u&&!k){$('sync-status').textContent='Paste the secret key from Apps Script too.';return}
  sync.url=u;sync.key=k;sync.err='';saveSync();flush()};
$('sync-all').onclick=()=>{
  for(let k of Object.keys(data).filter(isDate)){let log=data[k]||{},idx=new Set([...Object.keys(log.sets||{}).map(s=>s.split('-')[0]),...Object.keys(log.notes||{})]);for(let i of idx)queueExercise(k,+i)}
  for(let k of Object.keys(data.checkins||{}))queueCheckin(k);
  flush()};
addEventListener('online',flush);

render();loadCheckin();syncStatus();flush();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(console.warn);
