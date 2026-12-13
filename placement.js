import {cases} from './cases.js';
export const budget=8;
const A=(x=54,y=40)=>['air','פה וקול','A',x,y];
const B=(x=57,y=53)=>['breath','בית החזה והנשימה','B',x,y];
const C=(x=61,y=66)=>['flow','סימנים למחזור הדם','C',x,y];
const D=(x=54,y=34)=>['alert','תגובה וערנות','D',x,y];
const E=(x=67,y=67)=>['expose','הבגד והאזור המכוסה','E',x,y];
const X=(txt,x,y)=>['bleed',txt,'X',x,y];
const T=(txt,x=64,y=74)=>['lure',txt,'trap',x,y];
const S=(txt,x=23,y=31)=>['surround',txt,'scene',x,y];
const defs={
 1:[T('השפשוף בברך'),A(),B(),S('הסקייטבורד')],
 2:[T('השפשופים בידיים ובלחי',68,52),B(57,49),A(59,31),S('הקורקינט שנפל',31,66)],
 3:[S('הבקבוקים על הרצפה'),T('השריטה במצח'),X('הדימום המתמשך ברגל',51,71),B()],
 4:[T('היד הפצועה',68,76),D(83,65),B(73,65),S('הציוד באתר',39,53)],
 5:[T('השריטה בכתף'),B(),A(),S('הענף על הקרקע')],
 6:[S('הכדור על הדשא',34,76),T('הדם מהאף',44,57),A(51,43),B(53,59)],
 7:[T('הכוויות ברגליים',53,75),B(43,55),A(39,40),S('כלי הבישול',33,77)],
 8:[S('הכלב והמתקהלים',75,43),T('היד שנעקצה',58,75),B(40,64),A(58,39)],
 9:[B(54,63),T('החתך בכף הרגל',17,70),A(67,63),S('המים ושפת הבריכה',23,32)],
 10:[T('השפשוף במצח',29,43),S('האופנוע על הכביש',78,52),A(34,56),B(40,69)],
 11:[T('השפשוף בברך'),B(),A(),S('החטיף')],
 12:[S('הכלי החקלאי',74,33),C(50,81),T('שטף הדם בפנים',49,53),B(48,65)],
 13:[A(),T('השריטות בידיים'),C(),B()],
 14:[S('החפצים בסמטה',65,26),X('הדימום המתמשך באמה',38,56),T('החתך הקטן באצבע',52,64),B(30,43)],
 15:[B(),D(),T('השפשוף בסנטר'),S('מתקן הטיפוס')],
 16:[S('השמש והחום'),T('החבלה בברך'),D(),B()],
 17:[T('החתך בגבה',57,52),B(48,65),['alert','תחושה בידיים ותגובה','D',69,73],S('הרצפה ליד הנפגעת',21,75)],
 18:[T('הקרסול הפגוע'),['expose','הבגדים הרטובים והקור','E',50,64],B(),S('הקרקע החלקה')],
 19:[B(),T('השפשוף ביד'),['expose','הבגד והכתם הכימי','E',58,67],S('המיכל והאזור סביבו')],
 20:[T('הפצע הבולט ביד'),A(),E(),S('האופניים שנפלו')],
};
export const getCase=id=>cases.find(c=>c.id===id);
const beeAnchors={air:[51,53],breath:[51,60],lure:[51,66],surround:[70,49]};
export const zones=caseId=>(defs[caseId]??[]).map(([id,label,category,x,y])=>({id,label,category,x,y,anchor:caseId===8?beeAnchors[id]:undefined}));
export function leaderMap(id){
 const items=zones(id).filter(z=>z.anchor);
 if(!items.length)return '';
 return `<svg aria-hidden="true" class="leader-map" viewBox="0 0 100 100" preserveAspectRatio="none">${items.map(z=>`<path d="M${z.x},${z.y} L${z.anchor[0]},${z.anchor[1]}"></path><circle cx="${z.anchor[0]}" cy="${z.anchor[1]}" r=".6"></circle>`).join('')}</svg>`;
}
export const first=id=>{const c=getCase(id);return c&&zones(id).find(z=>z.category===c.key);};
export const blank=()=>Array(budget).fill(null);
export const used=slots=>slots.filter(Boolean).length;
export const count=(slots,id)=>slots.filter(x=>x===id).length;
export function allocate(id,slots,token,target){
 if(!Number.isInteger(token)||token<0||token>=budget||!Array.isArray(slots)||slots.length!==budget)return null;
 if(target!==null&&!zones(id).some(z=>z.id===target))return null;
 const next=[...slots];next[token]=target;return next;
}
export function outcome(id,slots) {
 const p=first(id);const n=count(slots,p.id);
 const other=Math.max(...zones(id).filter(z=>z.id!==p.id).map(z=>count(slots,z.id)));
 return {p,n,kind:n===0?'missed':n>other?'priority':n===other?'tie':'secondary'};
}
export function verifyAllocation(o){
 if(!o||o.version!==2||!/^[a-f0-9]{16}$/.test(o.team??'')||!/^[a-f0-9]{16}$/.test(o.run??'')||!getCase(o.id)||!o.allocation||typeof o.allocation!=='object'||Array.isArray(o.allocation))return null;
 const z=zones(o.id);const entries=Object.entries(o.allocation);
 if(entries.length!==z.length||entries.some(([k,n])=>!z.some(a=>a.id===k)||!Number.isInteger(n)||n<0||n>budget)||entries.reduce((a,[,n])=>a+n,0)!==budget)return null;
 const slots=entries.flatMap(([k,n])=>Array(n).fill(k));
 const scored=outcome(o.id,slots);
 return {id:o.id,team:o.team,run:o.run,version:2,allocation:Object.fromEntries(entries),kind:scored.kind,priority:scored.p.id,priorityCount:scored.n,events:[],hearts:0,status:'done'};
}
