const {chromium}=require('playwright');const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});const errors=[];
 const c=await browser.newContext({viewport:{width:1280,height:850}}), mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const t=await c.newPage(),s=await mobile.newPage();
 for(const p of [t,s]){p.on('pageerror',e=>errors.push(String(e)));p.on('websocket',ws=>ws.on('socketerror',e=>console.log('ws error',e)));}
 const root=process.env.TEST_ROOT||'http://localhost:8091';
 await s.goto(root+'/');await s.locator('#start').click();assert.ok(await s.locator('.scene').evaluate(i=>i.complete&&i.naturalWidth>0));await s.screenshot({path:'/tmp/trauma-mobile.png',fullPage:true});
 assert.ok(await s.evaluate(()=>innerWidth>=document.documentElement.scrollWidth));
 while(await s.locator('[data-choice=trap]').count()){await s.locator('[data-choice=trap]').click();await s.locator('#modalGo').click();}
 await s.getByRole('heading',{name:'עוצרים לתחקיר'}).waitFor();
 await s.locator('#again').click();await s.locator('[data-choice]').first().waitFor();
 console.log('mobile exercise, artwork, exhaustion and replay OK');
 await t.goto(root+'/teacher.html'+(process.env.TEST_RELAY?'?testRelay=1':''));await t.locator('[data-mode="2"]').click();
 await t.locator('#link').waitFor();assert.ok(await t.locator('#qr canvas').count()||await t.locator('#qr img').count());await t.screenshot({path:'/tmp/trauma-teacher.png',fullPage:true});
 const link=await t.locator('#link').inputValue();
 try{
  await t.getByText('פתוח לדיווחים מהטאבלטים').waitFor({timeout:9500});
  await s.goto(link);await s.locator('#start').click();await s.locator('[data-choice=trap]').click();await s.locator('#modalGo').click();
  await t.getByRole('cell',{name:'צוות 1'}).waitFor({timeout:12500});
  await t.getByRole('cell',{name:'2 מתוך 8'}).waitFor();await s.getByText('מחובר לכיתה',{exact:true}).waitFor({timeout:6500});
  await t.reload();await t.getByRole('cell',{name:'2 מתוך 8'}).waitFor();await t.locator('#projection').click();assert.equal(await t.getByRole('cell',{name:'צוות 1'}).count(),0);
  console.log('teacher and separate mobile context: QR, receive, acknowledgment, reload and projection OK');
 }catch(e){console.log('Relay not verified',String(e));process.exitCode=5;}
 assert.deepEqual(errors,[]);await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
