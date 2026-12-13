import {$,app,aside,esc,get,put,inviteURL,announcement,moveTop} from './common.js';
import {createPair,joinSecret} from './secure.js';
import {RelayPeer} from './relay.js';
import {byId,checks,verifiedReport,maxHearts} from './engine.js';

const scope='trauma.teacher.active.v1';
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>alphabet[x%alphabet.length]).join('');
let host=get(scope);
let peer, timer, retry=0, ready=false, opening=false, banner='', selected='all', showDetail=true;
const persist=()=>put(scope,host);
const studentLink=()=>inviteURL(host.invite);
const status=()=>{aside.textContent=ready?'חדר פעיל · מסך המורה':'מסך המורה';const n=$('#connection');if(n)n.textContent=ready?'פתוח לדיווחים מהטאבלטים':(host?.closed?'הסבב הסתיים':banner||'ממתינים לחיבור…');};
function accept(payload){
 const report=verifiedReport(payload);if(!report)return null;
 if(!host.teams.includes(report.team)){if(host.teams.length>=42)return null;host.teams.push(report.team);}
 const k=report.team+'-'+report.run, previous=host.reports[k];
 if(!previous&&Object.keys(host.reports).length>=850)return null;
 if(!previous||report.events.length>=previous.events.length)host.reports[k]=report;return report;
}
function connect(){
 clearTimeout(timer);peer?.destroy();if(!host||host.closed)return;
 const instance=peer=new RelayPeer(host.invite);ready=false;status();
 instance.on('open',()=>{if(instance!==peer)return;ready=true;banner='';retry=0;clearTimeout(timer);status();});
 instance.on('error',()=>{if(instance!==peer||host?.closed)return;ready=false;banner='החיבור נותק. מנסים להתחבר מחדש…';status();clearTimeout(timer);timer=setTimeout(connect,Math.min(14000,1700*++retry));});
 instance.on('connection',c=>c.on('data',m=>{
  if(host?.closed||m?.kind!=='report')return;
  const report=accept(m.payload);if(!report)return;
  if(persist()){c.send({kind:'ack',run:report.run,n:report.events.length});}
  else{banner='אין אפשרות לשמור בדפדפן. הורידו את הדוחות לפני סגירת העמוד.';const n=$('#storage');if(n)n.textContent=banner;}
  dashboard();
 }));
}
async function open(mode){
 if(opening)return;opening=true;render();
 try{const pair=await createPair();host={invite:{...pair,secret:joinSecret(),code:code(),mode},created:Date.now(),closed:false,teams:[],reports:{}};banner='';persist();connect();}
 catch{banner='לא ניתן לפתוח סבב. פתחו את המסך בחיבור מאובטח.';}
 finally{opening=false;render();moveTop();}
}
function shell(){
 if(host)return `<section class="box grid"><div class="stack tight"><span class="eyebrow">חדר כיתה · ${host.invite.mode===2?'סבב קצר':'סבב מורחב'}</span><h2>${host.closed?'סבב סגור':'הצטרפות תלמידים'}</h2><p id="connection" role="status"></p><p id="storage" class="muted"></p>${host.closed?'':`<p>פתחו בטאבלט אחד לכל צוות. אין צורך בשמות. השאירו את המסך הזה פתוח בזמן העבודה.</p><label for="link">קישור ייחודי לסבב</label><input id="link" dir="ltr" readonly value="${esc(studentLink())}"><div class="row"><button class="go" id="copy">העתקת קישור</button><button class="alt" id="reconnect">חיבור מחדש</button><button class="subtle" id="closeRound">סיום סבב</button></div>`}</div>${host.closed?'':`<div class="stack tight"><div id="qr" class="qr" aria-label="קוד QR להצטרפות"></div><small>הקרינו את הקוד או פתחו את הקישור ישירות בטאבלטים.</small></div>`}</section><section id="dashboard" class="stack"></section><details class="box"><summary>גיבוי: קליטת דוחות צוות מקבצים</summary><p>אם החיבור לכיתה לא עובד, התלמידים יכולים להוריד את הדוח במסך הסיכום. העלו כאן את הקבצים האנונימיים.</p><label for="importFile">קובצי דוח צוות</label><input type="file" id="importFile" accept=".json,application/json" multiple><p id="importStatus" role="status"></p></details>`;
 return `<section class="hero"><div class="stack"><span class="eyebrow">לוח תחקיר כיתתי</span><h1>איפה היו<br>הלבבות?</h1><p>פתחו סבב. הטאבלטים יקבלו תרחישים בסדר אקראי, ואתם תראו את הבחירות, את הלבבות שהושקעו ואת מלכודות העין שחזרו בכיתה.</p><div class="row"><button class="go" data-mode="2" ${opening?'disabled':''}>סבב קצר · 2 מקרים</button><button class="alt" data-mode="6" ${opening?'disabled':''}>סבב מורחב · 6 מקרים</button></div><small role="status">${esc(banner)}</small></div><img class="art" src="assets/photo-06.webp" alt="זירת תרגול עם שחקן על מגרש כדורגל"></section>
 <div class="box stack tight"><h3>הכנה קצרה</h3><p>נסו תחילה שני טאבלטים ברשת הכיתתית. אם החיבור לכיתה לא זמין, פתחו <a href="students.html">תרגול אישי</a> ודונו בעל פה בדפוסי הבחירה.</p><p>הסימולציה עוסקת בזיהוי סכנות ולא מלמדת לבצע טיפול. לפני שימוש בכיתה, עברו עם מדריך העזרה הראשונה של המסגרת על התרחישים.</p></div>`;
}
function render(){
 app.classList.add('stack');
 app.innerHTML=shell();status();dashboard();
 if(!host){for(const b of app.querySelectorAll('[data-mode]'))b.onclick=()=>open(Number(b.dataset.mode));return;}
 $('#importFile').onchange=async e=>{let n=0;for(const f of Array.from(e.target.files).slice(0,42)){try{if(f.size>200000)continue;const x=JSON.parse(await f.text());if(x.kind!=='trauma-attention-v1'||!Array.isArray(x.reports))continue;for(const item of x.reports.slice(0,100))if(accept(item))n++;}catch{}}const saved=persist();$('#importStatus').textContent=n?(saved?'נקלטו '+n+' ניסיונות.':'נקלטו '+n+' ניסיונות בזיכרון בלבד; הורידו דוח CSV.'):'לא נמצאו ניסיונות תקינים בקבצים שנבחרו.';dashboard();e.target.value='';};
 const copy=$('#copy');
 if(copy){
  copy.onclick=async()=>{try{await navigator.clipboard.writeText(studentLink());copy.textContent='הקישור הועתק';}catch{$('#link').focus();$('#link').select();copy.textContent='הקישור סומן להעתקה';}};
  $('#reconnect').onclick=connect;
  if(typeof window.qrcode==='function'){const q=window.qrcode(0,'M');q.addData(studentLink());q.make();$('#qr').innerHTML=q.createImgTag(4,16,'קוד QR לסבב');}
  $('#closeRound').onclick=()=>announcement('<h2 id="modalTitle">סיום הסבב</h2><p>הסבב יפסיק לקבל דיווחים חדשים. הנתונים שכבר התקבלו יישארו זמינים לתחקיר ולהורדה.</p><div class="row"><button class="go" id="modalGo">לסיים את הסבב</button><button class="alt" id="cancelClose">להמשיך בסבב</button></div>',()=>{host.closed=true;ready=false;peer?.destroy();clearTimeout(timer);persist();render();});
 }
}
document.addEventListener('click',e=>{if(e.target.id==='cancelClose')$('#message').close();});
function dashboard(){
 if(!host)return;const panel=$('#dashboard');if(!panel)return;
 const reports=Object.values(host.reports);
 const teamName=r=>'צוות '+(host.teams.indexOf(r.team)+1);
 const cases=[...new Set(reports.map(r=>r.id))].map(byId).sort((a,b)=>a.id-b.id);
 const chosen=selected==='all'?reports:reports.filter(r=>r.id===Number(selected));
 const active=chosen.filter(r=>r.events.length);
 const hearts=active.reduce((n,r)=>n+maxHearts-r.hearts,0), traps=active.filter(r=>r.events.some(e=>e.choice==='trap')).length;
 const firsts={};for(const r of active){const k=r.events[0].choice;firsts[k]=(firsts[k]??0)+1;}
 const tally=Object.entries(firsts).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<div class="stack tight"><div class="row between"><span>${k==='trap'?'מלכודת העין':esc(checks[k].label)}</span><b>${n} מתוך ${active.length}</b></div><div class="bar"><span style="width:${n/active.length*100}%"></span></div></div>`).join('');
 const types={active:'בעבודה',done:'זוהתה הסכנה',empty:'אזלו הלבבות'};
 const rows=[...chosen].reverse().map(r=>`<tr><td>${teamName(r)}</td><td>${esc(byId(r.id).t)}</td><td>${maxHearts-r.hearts} מתוך ${maxHearts}</td><td>${esc(types[r.status])}</td><td>${r.events.map(e=>`${e.choice==='trap'?'מלכודת עין':esc(checks[e.choice].label)} (${e.ok?'✓':'−'}, ${e.cost}♥)`).join(' ← ')||'עוד אין בחירה'}</td></tr>`).join('');
 panel.innerHTML=`<div class="row between"><h2>תחקיר בזמן אמת</h2><div class="row"><button class="alt" id="projection">${showDetail?'תצוגת הקרנה':'פרטי ניסיונות'}</button><button class="alt" id="csv" ${!reports.length?'disabled':''}>הורדת דוח CSV</button>${host.closed?'<button class="subtle" id="clear">מחיקת הסבב מהמכשיר</button>':''}</div></div>
 <div class="row"><label for="filter">סינון לפי מקרה</label><select id="filter" class="alt"><option value="all">כל המקרים</option>${cases.map(c=>`<option value="${c.id}" ${String(c.id)===selected?'selected':''}>${esc(c.t)}</option>`).join('')}</select></div>
 <div class="dash"><div class="stat"><strong>${new Set(chosen.map(r=>r.team)).size}</strong><span>צוותים שנקלטו</span></div><div class="stat"><strong>${active.length}</strong><span>ניסיונות עם בחירה</span></div><div class="stat"><strong>${hearts}</strong><span>לבבות הושקעו</span></div><div class="stat"><strong>${traps}</strong><span>ניסיונות עם מלכודת עין</span></div></div>
 <div class="box stack tight"><h3>מה בדקו קודם?</h3>${tally||'<p class="muted">הבחירות הראשונות יופיעו כאן ברגע שהצוותים ידווחו.</p>'}</div>
 ${showDetail&&rows?`<div class="box stack tight"><h3>פירוט תשובות לפי צוות</h3><div class="tablewrap"><table><thead><tr><th>צוות</th><th>תרחיש</th><th>לבבות</th><th>מצב</th><th>סדר בחירות</th></tr></thead><tbody>${rows}</tbody></table></div></div>`:''}`;
 $('#filter').onchange=e=>{selected=e.target.value;dashboard();$('#filter').focus();};
 $('#projection').onclick=()=>{showDetail=!showDetail;dashboard();$('#projection').focus();};
 $('#csv').onclick=()=>exportCSV(chosen);
 const clear=$('#clear');if(clear)clear.onclick=()=>announcement('<h2 id="modalTitle">למחוק את הסבב?</h2><p>לא תוכלו לשחזר את הדוחות שלא הורדו.</p><div class="row"><button class="go" id="modalGo">מחיקה ופתיחת מסך חדש</button><button class="alt" id="cancelClose">ביטול</button></div>',()=>{host=null;selected='all';persist();render();moveTop();});
}
function exportCSV(rows){
 const cell=s=>'"'+String(s).replaceAll('"','""')+'"';
 const asRows=[['צוות','תרחיש','לבבות שהושקעו','מצב','בחירות'],...rows.map(r=>[host.teams.indexOf(r.team)+1,byId(r.id).t,maxHearts-r.hearts,({active:'בעבודה',done:'זוהתה הסכנה',empty:'אזלו הלבבות'})[r.status],r.events.map(e=>`${e.choice==='trap'?'מלכודת עין':checks[e.choice].label} [${e.cost}]`).join(' | ')])];
 const b=new Blob(['\uFEFF'+asRows.map(a=>a.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8;'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='לב-לטראומה-תחקיר.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
render();if(host&&!host.closed)connect();
