const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox','--disable-dev-shm-usage']});
const desktop=await b.newContext({viewport:{width:1280,height:862}}), tablet=await b.newContext({viewport:{width:850,height:1050},isMobile:true,hasTouch:true,deviceScaleFactor:1});
const pc=await desktop.newPage(), t=await desktop.newPage(), s=await tablet.newPage();const root=process.env.TEST_ROOT||'http://localhost:8091';
const errs=[];for(const p of [pc,t,s])p.on('pageerror',e=>errs.push(String(e)));
const center=async locator=>{const r=await locator.boundingBox();assert.ok(r);return {x:r.x+r.width/2,y:r.y+r.height/2}};
async function mouse(from,to){
 const a=await center(from),z=await center(to);
 await pc.mouse.move(a.x,a.y);await pc.mouse.down();await pc.mouse.move(z.x,z.y,{steps:12});await pc.mouse.up();
}
await pc.goto(root+'/students.html');await pc.locator('#start').click();
await pc.locator('.photo-board img').waitFor();await pc.locator('#heartBank [data-heart]').nth(7).waitFor();
const pin=pc.locator('.zone-pin').first(),other=pc.locator('.zone-pin').nth(1),id=await pin.getAttribute('data-zone'),otherId=await other.getAttribute('data-zone');
await mouse(pc.locator('#heartBank [data-heart="0"]'),pin);
await pc.locator('[data-holding="'+id+'"] [data-heart="0"]').waitFor();
await mouse(pc.locator('[data-holding="'+id+'"] [data-heart="0"]'),other);
await pc.locator('[data-holding="'+otherId+'"] [data-heart="0"]').waitFor();
await mouse(pc.locator('[data-holding="'+otherId+'"] [data-heart="0"]'),pc.locator('#heartBank'));
await pc.locator('#heartBank [data-heart="0"]').waitFor();
assert.equal(await pc.locator('#submit').isEnabled(),false);
await pc.screenshot({path:'/tmp/trauma-hearts-desktop.png',fullPage:true});
console.log('Mouse drag to image, move and return verified; no feedback before allocation');
await t.goto(root+'/teacher.html?testRelay=1');await t.locator('[data-mode="2"]').click();
await t.getByText('פתוח לדיווחים מהטאבלטים').waitFor({timeout:9500});
const link=await t.locator('#link').inputValue(),secret=link.split('#')[1].split('.')[1];
await tablet.addInitScript(secret=>{const k='trauma.student.hearts.v2.'+secret;if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({team:'a1b2c3d401020304',mode:2,deck:[10],done:0,run:'fedcba0987654321',state:{id:8,slots:Array(8).fill(null),submitted:false},finished:false,pending:{},history:{}}));},secret);
await s.goto(link);await s.locator('#heartBank').waitFor();
assert.equal(await s.locator('.zone-pin').count(),4);
const ts=await tablet.newCDPSession(s);
const start=await center(s.locator('#heartBank [data-heart="0"]'));
const end=await center(s.locator('.zone-pin[data-zone="air"]'));
await ts.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[start]});
for(let i=1;i<=8;i++)await ts.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+(end.x-start.x)*i/8,y:start.y+(end.y-start.y)*i/8}]});
await ts.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
await s.locator('[data-holding="air"] [data-heart="0"]').waitFor();
await s.waitForTimeout(300);
for(const [zone,n] of [['air',4],['lure',2],['breath',1]])for(let i=0;i<n;i++){
 const before=await s.locator('#heartBank [data-heart]').count();
 await s.locator('.zone-card[data-zone="'+zone+'"] .zone-pick').tap();
 const started=Date.now();
 while(await s.locator('#heartBank [data-heart]').count()===before && Date.now()-started<1200)await s.waitForTimeout(60);
 console.log('tap',zone,before,'->',await s.locator('#heartBank [data-heart]').count());
}
assert.equal(await s.locator('#heartBank [data-heart]').count(),0);
assert.equal(await t.getByRole('cell',{name:'צוות 1'}).count(),0);
await s.screenshot({path:'/tmp/trauma-hearts-tablet.png',fullPage:true});
await s.locator('#submit').tap();await s.getByText('נתתם את מירב תשומת הלב לאזור הדחוף.').waitFor();
await t.getByRole('cell',{name:'5 מתוך 8'}).waitFor();await t.locator('#filter').selectOption('8');
assert.equal(await t.locator('.report-photo .zone-pin').count(),4);
await t.locator('#dashboard').screenshot({path:'/tmp/trauma-hearts-teacher.png'});
await t.reload();await t.getByRole('cell',{name:'5 מתוך 8'}).waitFor();
await t.locator('#projection').click();assert.equal(await t.getByRole('cell',{name:'צוות 1'}).count(),0);
console.log('Touch drag, 5/2/1 allocation, feedback, tablet-to-teacher receipt, aggregate and reload verified');
assert.deepEqual(errs,[]);await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
