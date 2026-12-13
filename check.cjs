const {chromium,opts}=require('./gpu.cjs'),{pathToFileURL}=require('url'),assert=require('node:assert');
(async()=>{
 const browser=await chromium.launch(opts);
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 let errors=[];const log=(...a)=>console.log(...a);
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(errors.length<4)log(m.text().slice(0,420))});p.on('pageerror',err=>{errors.push(err.message);console.error(err.message,err.stack?.slice(0,320))});
 await p.goto(pathToFileURL(process.cwd()+'/DS-1.html').href);
 const press=key=>p.keyboard.press(key),sleep=n=>p.waitForTimeout(n),click=k=>p.locator('#'+k).click({timeout:5000}),loc=async()=>await p.locator('#place').innerText();
 const wait=async q=>{await p.waitForFunction(t=>document.getElementById('place').textContent===t,q,{timeout:13000});await sleep(600);log('at',await loc())};
 const shot=async n=>p.screenshot({path:'test-'+n+'.jpg',quality:92,timeout:14000});
 await p.locator('#boot').waitFor({state:'detached',timeout:30000});
 await sleep(600);await shot('start');log('Loaded');
 await p.mouse.move(800,450);await p.mouse.down();await p.mouse.move(500,500,{steps:7});await p.mouse.up();await p.mouse.wheel(0,-267);await sleep(500);await shot('move');
 await press('8');await wait('Разрез');await sleep(2100);await shot('cut');await p.mouse.wheel(0,-920);await sleep(850);await shot('slice');
 await press('3');await wait('Шлюз');await shot('gate');await p.keyboard.down('w');await wait('Ангар 327');await p.keyboard.up('w');await shot('bay');
 await p.keyboard.down('Shift');await p.keyboard.down('w');await wait('Коридор');await wait('Шахта');await wait('Зал совета');await p.keyboard.up('w');await p.keyboard.up('Shift');await shot('arrive');
 await press('h');await sleep(400);assert(await p.locator('body').evaluate(o=>o.classList.contains('bare')));await press('h');
 await click('sound');assert.equal(await p.getAttribute('#sound','aria-pressed'),'true');
 await click('tour');await sleep(1200);await click('pause');log('pause',await p.getAttribute('#pause','aria-label'));
 await p.locator('#seek').evaluate(o=>{o.value=32;o.dispatchEvent(new Event('input'))});await sleep(400);await shot('film');await press('Escape');await wait('Орбита');
 await click('full');await sleep(500);log('fullscreen',await p.evaluate(()=>!!document.fullscreenElement));await click('full');
 await click('help');await p.selectOption('#quality','0');await sleep(350);await p.selectOption('#quality','2');await sleep(300);await shot('help');await click('close');
 await p.setViewportSize({width:390,height:844});await sleep(650);await shot('phone');await press('7');await wait('Зал совета');await shot('hall');
 await p.setViewportSize({width:1440,height:900});await sleep(600);await press('4');await wait('Ангар 327');await shot('hangar');
 log('error count',errors.length);assert.equal(errors.length,0);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
