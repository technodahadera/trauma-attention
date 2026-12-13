import {$,app,aside,uid,esc,get,put,readInvite,announcement,moveTop} from './common.js';
import {RelayPeer} from './relay.js';
import {byId,checks,deck,fresh,play,options,maxHearts,order} from './engine.js';

const invite=readInvite(), classroom=!!invite;
const scope='trauma.student.'+(invite?.secret??'practice');
let save=get(scope)??{team:uid(),mode:invite?.mode??2,deck:[],done:0,run:null,state:null,finished:false,pending:{}};
let phase=save.finished?'summary':save.state?(save.state.status==='active'?'case':'debrief'):'welcome';
let peer, conn, retry=0, timer, selection=[], connected=false, online='מתחבר לחדר';
const reportKey=()=>save.run;
save.history??={};
const keep=()=>put(scope,save);
const net=()=>!classroom?'תרגול אישי':connected?(Object.keys(save.pending).length?'שולח תשובות…':'מחובר לכיתה'):(Object.keys(save.pending).length?'התשובות נשמרו במכשיר וממתינות לחיבור':online);
function status(){aside.textContent=net();const n=$('#netText');if(n)n.textContent=net();}
function send(){
 if(!classroom||!conn?.open)return;
 for(const payload of Object.values(save.pending))conn.send({kind:'report',payload});
}
function record(){
 const s=save.state;const payload={team:save.team,run:save.run,id:s.id,choices:s.events.map(e=>e.choice)};
 save.history[reportKey()]=payload;
 if(classroom)save.pending[reportKey()]=payload;
 keep();send();status();
}
function connect(){
 clearTimeout(timer);peer?.destroy();connected=false;online='מתחבר לחדר';status();const instance=peer=new RelayPeer();
 const link=conn=instance.connect(invite);
 const fail=()=>{if(instance!==peer)return;connected=false;online='אין חיבור למורה כרגע';status();clearTimeout(timer);timer=setTimeout(connect,Math.min(12000,1800*++retry));};
 instance.on('error',fail);link.on('close',fail);
 setTimeout(()=>{if(instance===peer&&!link.open)fail();},13000);
 link.on('open',()=>{if(instance!==peer)return;connected=true;retry=0;clearTimeout(timer);send();status();});
 link.on('data',msg=>{
  if(msg?.kind!=='ack'||!save.pending[msg.run])return;
  if(msg.n>=save.pending[msg.run].choices.length){delete save.pending[msg.run];keep();status();}
 });
}
function start(reset=false){
 if(reset){save.done=0;save.deck=[];save.finished=false;save.history={};}
 if(!save.deck.length)save.deck=deck();
 save.run=uid();save.state=fresh(save.deck.shift());
 selection=shuffleOptions(save.state.id);phase='case';keep();record();render();moveTop();
}
function shuffleOptions(id){
 const opts=options(byId(id));const keep=opts.filter(x=>x!=='trap');
 // Keep the optical lure in a different position per run, without hiding the common ABCDE checks.
 keep.splice(id%keep.length,0,'trap');return keep;
}
function saveReport(){const file=new Blob([JSON.stringify({kind:'trauma-attention-v1',reports:Object.values(save.history)})],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='trauma-team-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),12000);}
function render(){
 status();
 if(phase==='welcome'){
  app.innerHTML=`<section class="hero"><div class="stack"><span class="eyebrow">סימולציית חדר מיון · מקרים מדומים</span><h1>מה תבדקו<br>קודם?</h1><p>הדבר שהכי בולט לעין אינו תמיד הדבר הכי דחוף. יש לכם <b>8 לבבות תשומת לב</b> בכל מקרה. קראו את הרמז ובחרו מה לבדוק.</p><div class="row"><button class="go" id="start">מתחילים בחקר</button></div><small>${classroom?'הדיווח למורה אנונימי. אין צורך בשם או בכניסה לחשבון.':'בלי קישור סבב: זהו תרגול אישי, בלי דיווח למורה.'}</small></div><img class="art" src="assets/scene-1.svg" alt="איור של זירת תרגול בסקייטפארק"></section>
  <div class="box stack tight" style="margin-top:16px"><h3>לפני שמתחילים</h3><p>בודקים שהזירה בטוחה ומזעיקים עזרה. מזהים דימום חיצוני מסכן חיים לפני שממשיכים בסריקת A–E. המשחק עוסק בזיהוי ובתעדוף, לא בתרגול פעולות רפואיות.</p><p class="muted">שלב תקין: לב אחד. שלב שגוי: עד שני לבבות. אין שעון ואין תחרות בין צוותים.</p></div>`;
  $('#start').onclick=()=>{if(classroom&&Object.keys(save.pending).length>=30){announcement('<h2 id="modalTitle">הדיווחים עדיין שמורים</h2><p>נסו להתחבר למורה לפני פתיחת סבב נוסף.</p><button class="go" id="modalGo">חזרה</button>');return;}start(true);};return;
 }
 if(phase==='summary'){
  const sent=classroom?`<p class="notice" id="netText">${esc(net())}</p>`:'';
  app.innerHTML=`<section class="hero"><div class="stack"><span class="eyebrow">תחקיר צוות</span><h1>מה משך<br>את העין?</h1><p>עבדתם על ${save.done} מקרים. בחרו מקרה אחד והסבירו: מה ראינו מיד, מה בדקנו, ואיזה רמז שינה את העדיפות?</p>${sent}<div class="row"><button class="go" id="more">מקרה נוסף</button><button class="alt" id="home">חזרה לפתיחה</button><button class="subtle" id="downloadTeam">הורדת דוח צוות למורה</button></div></div><img class="art" src="assets/scene-8.svg" alt="איור של חצר בית ספר"></section>`;
  $('#downloadTeam').onclick=saveReport;$('#more').onclick=()=>{save.finished=false;start();};$('#home').onclick=()=>{save.finished=false;save.state=null;save.done=0;keep();phase='welcome';render();moveTop();};return;
 }
 const s=save.state,c=byId(s.id),img=`<figure class="caseVisual"><img class="scene" src="assets/scene-${c.id}.svg" alt="איור זירה מדומה: ${esc(c.place)}"><figcaption><span class="eyebrow">${esc(c.place)} · איור להמחשה</span><p>${esc(c.story)}</p><p class="hint"><b>רמז מהזירה:</b> ${esc(c.clue)}</p></figcaption></figure>`;
 if(phase==='debrief'){
  const empty=s.status==='empty';
  app.innerHTML=`<div class="grid">${img}<section class="box stack"><span class="eyebrow">${empty?'אזלו הלבבות':'סיום הסריקה בתרחיש'}</span><h2>${empty?'עוצרים לתחקיר':'זיהיתם מה דחוף'}</h2><p>${esc(c.find)}</p><p class="hint"><b>שאלה לצוות:</b> ${esc(c.prompt)}</p><p class="muted">${s.events.length} החלטות · ${maxHearts-s.hearts} לבבות הושקעו · ${s.events.filter(e=>!e.ok).length} בחירות מוקדמות או מסיחות</p>${classroom?`<small id="netText">${esc(net())}</small>`:''}<div class="row"><button class="go" id="next">${save.done+1>=save.mode?'סיכום הפעילות':'מקרה אקראי נוסף'}</button>${empty?'<button class="alt" id="again">ניסיון חוזר באותו מקרה</button>':''}<button class="subtle" id="stop">סיימנו כרגע</button></div></section></div>`;
  const finish=()=>{save.done++;save.finished=true;keep();phase='summary';render();moveTop();};
  $('#next').onclick=()=>{if(save.done+1>=save.mode)finish();else{save.done++;start();}};
  $('#stop').onclick=finish;
  if(empty)$('#again').onclick=()=>{save.run=uid();save.state=fresh(c.id);keep();record();phase='case';render();moveTop();};
  return;
 }
 const labels=selection.length?selection:shuffleOptions(c.id);
 const buttons=labels.map(a=>`<button class="option ${a==='trap'?'trap':''} ${s.events.some(e=>e.choice===a&&e.ok)?'done':''}" data-choice="${a}"><b class="letter" aria-hidden="true">${a==='trap'?'◎':a==='X'?'✚':a}</b>${esc(a==='trap'?c.trap:checks[a].action)}</button>`).join('');
 app.innerHTML=`<div class="stack"><div class="row between"><span class="eyebrow">תרחיש ${save.done+1}</span><div class="row" aria-live="polite"><b>${s.hearts} מתוך ${maxHearts} לבבות</b><span class="hearts" aria-hidden="true">${Array.from({length:maxHearts},(_,i)=>i<s.hearts?'♥':'<span class="used">♡</span>').join('')}</span></div></div><h1 class="large">${esc(c.t)}</h1><div class="grid quiz">${img}<section class="box stack tight" aria-labelledby="choose"><h2 id="choose">מה תבדקו עכשיו?</h2><p class="muted">בחרו פעולה אחת. אחרי כל בחירה תקבלו ממצא או הסבר.</p><div class="progress" aria-label="בדיקות שבוצעו">${[...(c.cat?['X']:[]),...order].map(a=>`<span class="stage">${a==='X'?'דימום חמור':a}${s.events.some(e=>e.choice===a&&e.ok)?' ✓':''}</span>`).join('')}</div><div class="stack tight">${buttons}</div></section></div></div>`;
 for(const b of app.querySelectorAll('[data-choice]')) b.onclick=()=>act(b.dataset.choice);
}
function act(a){
 const result=play(save.state,a);if(!result)return;
 save.state=result.state;keep();record();
 let title=result.ok?'ממצא מהבדיקה':a==='trap'?'מלכודת עין':'עדיין לא השלב';
 const end=save.state.status!=='active';
 announcement(`<span class="pill ${result.ok?'ok':'warning'}">${result.cost}− ${result.cost===1?'לב':'לבבות'} · נשארו ${save.state.hearts}</span><h2 id="modalTitle">${title}</h2><p>${esc(result.why)}</p><button class="go" id="modalGo">${end?'לתחקיר':result.ok?'לבדיקה הבאה':'חזרה לתרחיש'}</button>`,()=>{
   if(end)phase='debrief';render();if(end)moveTop();else $('#choose')?.scrollIntoView({block:'nearest'});app.querySelector('[data-choice]')?.focus({preventScroll:true});
 });
}
render();if(classroom)connect();
setInterval(send,4500);
window.addEventListener('online',()=>{if(classroom&&!connected)connect();});
