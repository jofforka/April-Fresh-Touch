import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const out='test-results/hair-studio';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const report=[];const base='http://127.0.0.1:8765/';
const cases=[['braids',6],['wigs',5],['manicure',5],['pedicure',5],['lashes',5],['spa',5]];
for(const device of [{width:1280,height:900},{width:390,height:844}]){
const page=await browser.newPage({viewport:device,reducedMotion:'reduce'});
for(const [name,count] of cases){
await page.goto(base+name+'.html',{waitUntil:'domcontentloaded'});
const rotor=page.locator('#rotor');assert.equal(await rotor.locator('.panel').count(),count,name+' distinct panels');
assert.equal(await page.locator('.service-gallery').count(),0,'Duplicate flat gallery');
const before=await rotor.getAttribute('data-yaw');await page.locator('#orbit-next').click();assert.notEqual(await rotor.getAttribute('data-yaw'),before,'No horizontal rotation');
const vertical=await rotor.getAttribute('data-pitch');await page.locator('#orbit-up').click();assert.notEqual(await rotor.getAttribute('data-pitch'),vertical,'No vertical rotation');
await page.locator('#orbit-reset').click();
const stage=page.locator('#orbit-stage');await stage.scrollIntoViewIfNeeded();const bounds=await stage.boundingBox();assert.ok(bounds);
const beforeDrag=[await rotor.getAttribute('data-yaw'),await rotor.getAttribute('data-pitch')];await page.mouse.move(bounds.x+bounds.width*.5,bounds.y+bounds.height*.5);await page.mouse.down();await page.mouse.move(bounds.x+bounds.width*.5+45,bounds.y+bounds.height*.5+35,{steps:6});await page.mouse.up();assert.notEqual(await rotor.getAttribute('data-yaw'),beforeDrag[0],'Drag yaw');assert.notEqual(await rotor.getAttribute('data-pitch'),beforeDrag[1],'Drag pitch');
await page.locator('#orbit-reset').click();
await page.waitForFunction(()=>[...document.querySelectorAll('#photo-list img')].every(i=>i.complete&&i.naturalWidth>0),{},{timeout:60000});
for(let i=0;i<count;i++){const chosen=page.locator('#photo-list button').nth(i);await chosen.click();await page.locator('#photo-dialog').waitFor({state:'visible'});assert.equal(await page.locator('#rotor .panel').nth(i).getAttribute('aria-hidden'),'false','Selected photo not visible');await page.locator('#photo-close').click()}
await page.locator('#orbit-reset').click();
await page.locator('#orbit-stage').screenshot({path:out+'/service-'+name+'-'+device.width+'.png'});
await page.locator('#photo-list button').first().click();await page.locator('#photo-dialog').waitFor({state:'visible'});assert.ok((await page.locator('#photo-title').innerText()).length>0);
const firstTitle=await page.locator('#photo-title').innerText();await page.locator('#photo-detail-next').click();assert.notEqual(await page.locator('#photo-title').innerText(),firstTitle,'Photo detail next');await page.locator('#photo-detail-prev').click();assert.equal(await page.locator('#photo-title').innerText(),firstTitle,'Photo detail previous');await page.waitForFunction(()=>document.getElementById('photo-large').complete&&document.getElementById('photo-large').naturalWidth>0,{},{timeout:60000});
await page.locator('#photo-book').click();await page.locator('#photo-dialog').waitFor({state:'hidden'});const selected=await page.locator('#service-treatment').inputValue();const href=await page.locator('#service-book-link').getAttribute('href');assert.equal(href,'booking.html?service='+encodeURIComponent(selected));
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' horizontal overflow');
await page.locator('#service-book-link').click();await page.waitForURL('**/booking.html?**');assert.equal(await page.locator('#booking-service').inputValue(),selected);
report.push({device:device.width,service:name,panels:count,booking:selected,status:'passed'});
}
await page.goto(base+'lookbook.html',{waitUntil:'domcontentloaded'});assert.equal(await page.locator('#look-grid,#clear-compare,#photo-dialog').count(),0,'Legacy photo gallery still in Lookbook');assert.equal(await page.locator('#hair-stage,#design-form').count(),2);
await page.goto(base+'index.html',{waitUntil:'domcontentloaded'});for(const sel of ['.presentation-hero .actions a:first-child','.presentation-hero .actions a:last-child','#home-orbit']){const r=await page.locator(sel).boundingBox();assert.ok(r&&r.y>=0&&r.y+r.height<=device.height+1,'First-screen visibility: '+sel)}
assert.equal(await page.locator('#orbit-prev,#orbit-next,#orbit-play,#photo-list,#photo-dialog').count(),0,'Homepage must not display gallery controls');assert.equal(await page.locator('#home-rotor .home-photo').count(),12);
await page.waitForFunction(()=>[...document.querySelectorAll('#home-rotor img,.tile-photo')].every(i=>i.complete&&i.naturalWidth>0),{},{timeout:60000});
const still=await page.locator('#home-rotor').getAttribute('data-yaw');await page.waitForTimeout(300);assert.equal(await page.locator('#home-rotor').getAttribute('data-yaw'),still,'Reduced motion not respected');
await page.emulateMedia({reducedMotion:'no-preference'});await page.locator('#motion').click();await page.locator('#home-orbit').scrollIntoViewIfNeeded();const start=await page.locator('#home-rotor').getAttribute('data-yaw');await page.waitForFunction(v=>document.querySelector('#home-rotor').dataset.yaw!==v,start,{timeout:10000});await page.screenshot({path:out+'/homepage-'+device.width+'.png',fullPage:true});
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Homepage overflow');await page.locator('.service-tile[href="braids.html"]').click();await page.waitForURL('**/braids.html');await page.locator('#rotor .panel').first().waitFor();
await page.close();
}
for(const device of [{width:375,height:667},{width:320,height:568},{width:1280,height:720}]){const page=await browser.newPage({viewport:device,reducedMotion:'reduce'});await page.goto(base+'index.html',{waitUntil:'domcontentloaded'});for(const sel of ['.presentation-hero .actions a:first-child','.presentation-hero .actions a:last-child','#home-orbit']){const r=await page.locator(sel).boundingBox();assert.ok(r&&r.y>=0&&r.y+r.height<=device.height+1,'Compact first screen '+device.width+'x'+device.height+' '+sel)}assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:out+'/compact-home-'+device.width+'-'+device.height+'.png'});await page.goto(base+'booking.html?service=Hair%20treatment',{waitUntil:'domcontentloaded'});assert.equal(await page.locator('#booking-service').inputValue(),'Hair treatment');await page.close()}
await browser.close();await writeFile(out+'/service-gallery-report.json',JSON.stringify(report,null,2));console.log('Six service galleries, both viewports, navigation and appointment handoff passed');
