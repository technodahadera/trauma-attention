import {cases} from './cases.js';
export const checks={
 X:{label:'דימום חיצוני מסכן חיים',action:'לזהות דימום חיצוני מסכן חיים ולטפל בו תחילה',normal:'לא נראה דימום חיצוני מסכן חיים בסריקה הראשונית.'},
 A:{label:'נתיב אוויר',action:'לבדוק אם נתיב האוויר פתוח',normal:'בתרחיש הזה אפשר לשמוע קול ברור ואין סימן בולט לחסימה. ממשיכים לנשימה.'},
 B:{label:'נשימה',action:'להעריך את הנשימה ובית החזה',normal:'בתרחיש הזה הנשימה נראית תקינה. ממשיכים למחזור הדם.'},
 C:{label:'מחזור דם',action:'לחפש סימנים לפגיעה במחזור הדם',normal:'בסריקה המדומה לא נמצאו סימנים מחשידים לפגיעה במחזור הדם.'},
 D:{label:'מצב נוירולוגי',action:'לבדוק ערנות, תגובה והתמצאות',normal:'לא נצפה שינוי בערנות או בתגובה בסריקה המדומה.'},
 E:{label:'חשיפה וסביבה',action:'לסרוק אזורים נוספים ולהעריך חשיפה סביבתית',normal:'לא נמצאה סכנה נוספת בבדיקה זו.'}
};
export const order=['A','B','C','D','E'];
export const maxHearts=8;
export const byId=i=>cases.find(c=>c.id===i);
export function shuffled(items,rand=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function deck(rand=Math.random){return [...shuffled(cases.filter(c=>c.photo).map(c=>c.id),rand),...shuffled(cases.filter(c=>!c.photo).map(c=>c.id),rand)];}
export function fresh(id){const c=byId(id);if(!c)throw Error('Unknown case');return {id,step:0,hearts:maxHearts,status:'active',events:[]};}
export const current=s=>byId(s.id).cat?'X':order[s.step];
export const options=c=>c.cat?['X',...order,'trap']:[...order,'trap'];
export function play(s,choice){
 const c=byId(s.id),expected=current(s);
 if(s.status!=='active'||!options(c).includes(choice))return null;
 const ok=choice===expected,cost=ok?1:2,hearts=Math.max(0,s.hearts-cost);
 const found=ok&&expected===c.key;
 const status=found?'done':hearts===0?'empty':'active';
 const why=ok?(found?c.find:checks[expected].normal):choice==='trap'?
   (expected==='X'?'הפרט הזה בולט, אבל הדימום החיצוני המהיר דחוף יותר.':'הפרט הזה באמת ראוי לבדיקה בהמשך, אבל הוא אינו הבדיקה הדחופה כרגע. חפשו רמז נוסף ובדקו לפי סדר ההערכה.'):
   (expected==='X'?'לפני שממשיכים, הסתכלו על הדימום החיצוני החזק והמתמשך.':order.indexOf(choice)<s.step?'את הבדיקה הזו כבר עשיתם. השתמשו בממצא שלה ובחרו מה לבדוק עכשיו.':'זו בדיקה חשובה, אבל היא מוקדמת בשלב הזה. חזרו לסדר הסריקה וחפשו מה עדיין לא בדקתם.');
 const event={choice,ok,cost:s.hearts-hearts,left:hearts};
 return {state:{...s,step:ok?s.step+1:s.step,hearts,status,events:[...s.events,event]},found,why,ok,cost:event.cost};
}
export function verifiedReport(x){
 if(!x||!/^[a-f0-9]{16}$/.test(x.team??'')||!/^[a-f0-9]{16}$/.test(x.run??'')||!byId(x.id)||!Array.isArray(x.choices)||x.choices.length>8)return null;
 let s=fresh(x.id);for(const ch of x.choices){const n=play(s,ch);if(!n)return null;s=n.state;}
 return {...s,team:x.team,run:x.run};
}
