import {$,app,aside,uid,esc,get,put,readInvite,moveTop} from './common.js';
import {RelayPeer} from './relay.js';
import {deck} from './engine.js?v=photos1';
import {getCase,zones,budget,blank,used,count,allocate,outcome,leaderMap} from './placement.js?v=hearts2';

const invite=readInvite(), classroom=!!invite;
const scope='trauma.student.hearts.v2.'+(invite?.secret??'practice');
let save=get(scope)??{team:uid(),mode:invite?.mode??2,deck:[],done:0,run:null,state:null,finished:false,pending:{},history:{}};
let phase=save.finished?'summary':save.state?(save.state.submitted?'debrief':'case'):'welcome';
let peer,conn,retry=0,timer,connected=false,online='מתחבר לחדר',picked=null,drag=null,previousDrop=null,zoneTap=null;
const keep=()=>put(scope,save);
const net=()=>!classroom?'תרגול אישי':connected?(Object.keys(save.pending).length?'שולח חלוקת לבבות…':'מחובר לכיתה'):(Object.keys(save.pending).length?'החלוקה נשמרה במכשיר וממתינה לחיבור':online);
function status(){aside.textContent=net();const n=$('#netText');if(n)n.textContent=net();}
function send(){if(classroom&&conn?.open)for(const payload of Object.values(save.pending))conn.send({kind:'report',payload});}
function connect(){
 clearTimeout(timer);peer?.destroy();connected=false;online='מתחבר לחדר';status();const instance=peer=new RelayPeer();
 const link=conn=instance.connect(invite);
 const fail=()=>{if(instance!==peer)return;connected=false;online='אין חיבור למורה כרגע';status();clearTimeout(timer);timer=setTimeout(connect,Math.min(12000,1800*++retry));};
 instance.on('error',fail);link.on('close',fail);
 setTimeout(()=>{if(instance===peer&&!link.open)fail();},13000);
 link.on('open',()=>{if(instance!==peer)return;connected=true;retry=0;clearTimeout(timer);send();status();});
 link.on('data',msg=>{if(msg?.kind==='ack'&&msg.version===2&&save.pending[msg.run]){delete save.pending[msg.run];keep();status();}});
}
function start(reset=false){
 if(reset){save.done=0;save.deck=[];save.finished=false;save.history={};}
 if(!save.deck.length)save.deck=deck();
 save.run=uid();save.state={id:save.deck.shift(),slots:blank(),submitted:false};picked=null;phase='case';keep();render();moveTop();
}
function saveReport(){const file=new Blob([JSON.stringify({kind:'trauma-attention-v2',reports:Object.values(save.history)})],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='trauma-team-hearts.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),12000);}
const board=(c,s,editable)=>`<section class="box stack tight focus-board" aria-labelledby="choose"><h2 id="choose">${editable?'איפה תשימו את הלבבות?':'כך חילקתם את הלבבות'}</h2>
 ${c.photo?`<div class="photo-board"><img src="assets/${c.photo}" alt="${esc(c.photoAlt)}">${leaderMap(c.id)}${zones(c.id).map((z,i)=>`<button type="button" class="zone-pin" data-zone="${z.id}" style="--x:${z.x}%;--y:${z.y}%" aria-label="${esc(z.label)}" ${editable?'':'disabled'}><b>${i+1}</b><small data-count="${z.id}">${count(s.slots,z.id)||''}</small></button>`).join('')}</div>`:''}
 ${editable?`<div class="heart-tray" data-return><div class="row between"><b>הלבבות שלכם</b><span id="remaining" aria-live="polite"></span></div><div class="token-row" id="heartBank" aria-label="לבבות פנויים"></div></div>`:''}
 <div class="zone-list">${zones(c.id).map((z,i)=>`<div class="zone-card ${!editable&&z.id===outcome(c.id,s.slots).p.id?'zone-priority':''}" data-zone="${z.id}"><button type="button" class="zone-pick" aria-label="${esc(z.label)}" ${editable?'':'disabled'}><b>${i+1}</b><span>${esc(z.label)}</span></button><div class="token-row" data-holding="${z.id}">${editable?'':`<strong>${count(s.slots,z.id)} ♥</strong>`}</div></div>`).join('')}</div>
 ${editable?`<p class="muted">גררו לב אל נקודה בתמונה או אל האזור ששמו מופיע מתחתיה. אפשר גם להקיש על לב ואז על אזור. לב שכבר הנחתם אפשר להעביר או להחזיר למאגר.</p><div class="row between"><button class="go" id="submit" disabled>סיימנו לחלק</button><button class="subtle" id="reset">איפוס החלוקה</button></div>`:''}</section>`;
const story=c=>`<section class="box stack tight"><span class="eyebrow">${esc(c.place)} · ${c.photo?'תמונת תרחיש':'תרחיש טקסט'}</span><h1 class="large">${esc(c.t)}</h1><p>${esc(c.story)}</p><p>${esc(c.clue)}</p></section>`;
function render(){
 status();app.classList.add('stack');
 if(phase==='welcome'){
  app.innerHTML=`<section class="hero"><div class="stack"><span class="eyebrow">סימולציית זירת פציעה · מקרים מדומים</span><h1>איפה תשימו<br>את הלב?</h1><p>בכל מקרה יש לכם <b>${budget} לבבות</b>. גררו אותם לאזורים שתרצו לבדוק. שימו יותר לבבות במקום שמגיע לו יותר מתשומת הלב שלכם.</p><div class="row"><button class="go" id="start">מתחילים בחקר</button></div><small>${classroom?'הדיווח למורה אנונימי.':'תרגול אישי, בלי דיווח למורה.'}</small></div><img class="art" src="assets/photo-02.webp" alt="זירת תרגול עם קורקינט על המדרכה"></section>
  <div class="box stack tight"><h3>לפני שמתחילים</h3><p>במציאות בודקים שהזירה בטוחה, מזעיקים עזרה ומזהים דימום חיצוני מסכן חיים לפני שממשיכים בסריקת A–E. המשחק בודק תשומת לב, לא מדמה טיפול רפואי.</p><p class="muted">אין הורדת לבבות ואין שעון. משוב יופיע רק אחרי שתחלקו את כל הלבבות.</p></div>`;
  $('#start').onclick=()=>start(true);return;
 }
 if(phase==='summary'){
  app.innerHTML=`<section class="hero"><div class="stack"><span class="eyebrow">תחקיר צוות</span><h1>מה משך את העין?</h1><p>חילקתם לבבות ב־${save.done} מקרים. בחרו אחד והסבירו מה קיבל מכם הכי הרבה תשומת לב, ואיזה רמז שינה את ההחלטה.</p>${classroom?`<p id="netText" class="notice">${esc(net())}</p>`:''}<div class="row"><button class="go" id="more">מקרה נוסף</button><button class="alt" id="home">חזרה לפתיחה</button><button class="subtle" id="downloadTeam">הורדת דוח צוות למורה</button></div></div><img class="art" src="assets/photo-08.webp" alt="זירת תרגול בפארק"></section>`;
  $('#downloadTeam').onclick=saveReport;$('#more').onclick=()=>{save.finished=false;start();};$('#home').onclick=()=>{save.finished=false;save.state=null;save.done=0;keep();phase='welcome';render();moveTop();};return;
 }
 const s=save.state,c=getCase(s.id);
 if(phase==='debrief'){
  const o=outcome(c.id,s.slots);
  const feedback=({priority:'נתתם את מירב תשומת הלב לאזור הדחוף.',tie:'זיהיתם את האזור הדחוף, אבל אזור נוסף קיבל תשומת לב שווה. מה ברמזים מצדיק להקדים את הבדיקה הזו?',secondary:'שמתם לב לאזור הדחוף, אבל נתתם יותר לבבות לאזור אחר. מה גרם לאזור האחר למשוך יותר תשומת לב?',missed:'האזור הדחוף לא קיבל לבבות. איזה רמז יכול היה להפנות אתכם אליו?'})[o.kind];
  app.innerHTML=`${story(c)}<div class="grid">${board(c,s,false)}<section class="box stack" id="feedback"><span class="eyebrow">תחקיר · לא ציון</span><h2>מה היה דחוף לבדוק?</h2><p><b>${esc(o.p.label)}</b> קיבל אצלכם ${o.n} מתוך ${budget} לבבות.</p><p>${feedback}</p><p>${esc(c.find)}</p><p class="hint"><b>שאלה לצוות:</b> ${esc(c.prompt)}</p>${classroom?`<small id="netText">${esc(net())}</small>`:''}<div class="row"><button class="go" id="next">${save.done+1>=save.mode?'סיכום הפעילות':'מקרה אקראי נוסף'}</button><button class="subtle" id="stop">סיימנו כרגע</button></div></section></div>`;
  const finish=()=>{save.done++;save.finished=true;keep();phase='summary';render();moveTop();};
  $('#next').onclick=()=>{if(save.done+1>=save.mode)finish();else{save.done++;start();}};$('#stop').onclick=finish;return;
 }
 app.innerHTML=`<div class="row between"><span class="eyebrow">תרחיש ${save.done+1}</span><strong>${budget} לבבות לכל מקרה</strong></div><div class="grid placement-grid">${story(c)}${board(c,s,true)}</div>`;
 refreshTokens();$('#reset').onclick=()=>{save.state.slots=blank();picked=null;keep();refreshTokens();};
 $('#submit').onclick=()=>{
  if(used(s.slots)!==budget||s.submitted)return;
  s.submitted=true;
  const payload={version:2,team:save.team,run:save.run,id:s.id,allocation:Object.fromEntries(zones(s.id).map(z=>[z.id,count(s.slots,z.id)]))};
  save.history[save.run]=payload;if(classroom)save.pending[save.run]=payload;
  keep();send();phase='debrief';render();$('#feedback').scrollIntoView({block:'nearest'});
 };
}
function token(i){
 const filled=save.state.slots[i]!==null;
 return `<button type="button" class="heart-token ${picked===i?'picked':''}" data-heart="${i}" aria-pressed="${picked===i}" aria-label="לב ${i+1}${filled?' שהונח':' פנוי'}">♥</button>`;
}
function refreshTokens(focus=null){
 const st=save.state;if(phase!=='case'||!st)return;
 $('#heartBank').innerHTML=st.slots.map((a,i)=>a===null?token(i):'').join('')||'<small>כל הלבבות על הזירה</small>';
 for(const z of zones(st.id)){
  const n=count(st.slots,z.id);const counter=$(`[data-count="${z.id}"]`);if(counter)counter.textContent=n||'';
  $(`[data-holding="${z.id}"]`).innerHTML=st.slots.map((a,i)=>a===z.id?token(i):'').join('')||'<small>0 לבבות</small>';
 }
 const n=used(st.slots);$('#remaining').textContent=`${budget-n} מתוך ${budget} פנויים`;$('#submit').disabled=n!==budget;
 app.classList.toggle('heart-selected',picked!==null);
 if(focus!==null)$(`[data-heart="${focus}"]`)?.focus({preventScroll:true});
}
function place(i,z,focus=false){
 const s=save.state;const next=allocate(s.id,s.slots,i,z);if(!next)return;
 s.slots=next;picked=null;keep();refreshTokens(focus?i:null);
}
function targetAt(x,y){
 const hit=document.elementFromPoint(x,y);
 const target=hit?.closest('[data-zone]');
 if(target)return target.dataset.zone;
 if(hit?.closest('[data-return]'))return null;
 const photo=hit?.closest('.photo-board');
 if(photo){
   const nearest=[...photo.querySelectorAll('.zone-pin')].map(el=>{
     const b=el.getBoundingClientRect();return [el.dataset.zone,Math.hypot(x-b.left-b.width/2,y-b.top-b.height/2)];
   }).sort((a,b)=>a[1]-b[1])[0];
   if(nearest&&nearest[1]<38)return nearest[0];
 }
 return undefined;
}
function handleTarget(target){
 if(phase!=='case')return;
 const h=target.closest('[data-heart]');
 if(h){const n=Number(h.dataset.heart);picked=picked===n?null:n;refreshTokens(n);return;}
 const z=target.closest('[data-zone]');
 if(z){const i=picked??save.state.slots.indexOf(null);if(i>=0)place(i,z.dataset.zone,true);return;}
 if(target.closest('[data-return]')&&picked!==null)place(picked,null,true);
}
const suppressClick=e=>{previousDrop={x:e.clientX,y:e.clientY,until:Date.now()+550};};
app.addEventListener('click',e=>{
 if(previousDrop&&e.detail>0&&Date.now()<previousDrop.until&&Math.hypot(e.clientX-previousDrop.x,e.clientY-previousDrop.y)<13)return;
 handleTarget(e.target);
});
app.addEventListener('pointerdown',e=>{
 if(phase!=='case')return;
 const h=e.target.closest('[data-heart]');
 if(!h&&e.pointerType==='touch'&&e.target.closest('[data-zone],[data-return]')){
   zoneTap={pointer:e.pointerId,x:e.clientX,y:e.clientY,target:e.target};return;
 }
 if(!h||e.button!==0||drag)return;
 drag={pointer:e.pointerId,i:Number(h.dataset.heart),x:e.clientX,y:e.clientY,ghost:null};
 h.setPointerCapture?.(e.pointerId);
});
app.addEventListener('pointermove',e=>{
 if(!drag||drag.pointer!==e.pointerId)return;
 if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){drag.ghost=document.createElement('span');drag.ghost.className='drag-ghost';drag.ghost.textContent='♥';document.body.append(drag.ghost);}
 if(!drag.ghost)return;
 e.preventDefault();drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
 const z=targetAt(e.clientX,e.clientY);for(const el of app.querySelectorAll('[data-zone]'))el.classList.toggle('over',z!==undefined&&z!==null&&el.dataset.zone===z);
});
function stopDrag(e,cancel=false){
 if(!drag||drag.pointer!==e.pointerId)return;
 const d=drag;drag=null;
 if(!d.ghost){
  if(!cancel&&e.pointerType==='touch'){suppressClick(e);handleTarget(e.target);}
  return;
 }
 suppressClick(e);
 d.ghost.remove();for(const el of app.querySelectorAll('.over'))el.classList.remove('over');
 const z=cancel?undefined:targetAt(e.clientX,e.clientY);
 if(z!==undefined)place(d.i,z);
}
app.addEventListener('pointerup',e=>{
 if(zoneTap?.pointer===e.pointerId){
   const d=zoneTap;zoneTap=null;
   if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<12){suppressClick(e);handleTarget(d.target);}
 }else stopDrag(e);
});
app.addEventListener('pointercancel',e=>{if(zoneTap?.pointer===e.pointerId)zoneTap=null;stopDrag(e,true);});
app.addEventListener('lostpointercapture',e=>stopDrag(e,true));
render();if(classroom)connect();setInterval(send,4500);window.addEventListener('online',()=>{if(classroom&&!connected)connect();});
