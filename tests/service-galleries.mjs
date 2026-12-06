import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const out='test-results/hair-studio';await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const report=[];const base='http://127.0.0.1:8765/';
const cases=[['braids',5],['wigs',4],['manicure',4],['pedicure',4],['lashes',4],['spa',4]];
for(const device of [{width:1280,height:900},{width:390,height:844}]){
const page=await browser.newPage({viewport:device,reducedMotion:'reduce'});
for(const [name,count] of cases){
await page.goto(base+name+'.html',{waitUntil:'domcontentloaded'});
const rotor=page.locator('#rotor');assert.equal(await rotor.locator('.panel').count(),count,name+' distinct panels');
assert.equal(await page.locator('.service-gallery').count(),0,'Duplicate flat gallery');
const before=await rotor.getAttribute('data-yaw');await page.locator('#orbit-next').click();assert.notEqual(await rotor.getAttribute('data-yaw'),before,'No horizontal rotation');
const vertical=await rotor.getAttribute('data-pitch');await page.locator('#orbit-up').click();assert.notEqual(await rotor.getAttribute('data-pitch'),vertical,'No vertical rotation');
await page.locator('#orbit-reset').click();
await page.waitForFunction(()=>[...document.querySelectorAll('#photo-list img')].every(i=>i.complete&&i.naturalWidth>0),{},{timeout:60000});
for(let i=0;i<count;i++){const chosen=page.locator('#photo-list button').nth(i);await chosen.click();await page.locator('#photo-dialog').waitFor({state:'visible'});assert.equal(await page.locator('#rotor .panel').nth(i).getAttribute('aria-hidden'),'false','Selected photo not visible');await page.locator('#photo-close').click()}
await page.locator('#orbit-reset').click();
await page.locator('#orbit-stage').screenshot({path:out+'/service-'+name+'-'+device.width+'.png'});
await page.locator('#photo-list button').first().click();await page.locator('#photo-dialog').waitFor({state:'visible'});assert.ok((await page.locator('#photo-title').innerText()).length>0);
await page.locator('#photo-book').click();await page.locator('#photo-dialog').waitFor({state:'hidden'});const selected=await page.locator('#service-treatment').inputValue();const href=await page.locator('#service-book-link').getAttribute('href');assert.equal(href,'booking.html?service='+encodeURIComponent(selected));
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' horizontal overflow');
await page.locator('#service-book-link').click();await page.waitForURL('**/booking.html?**');assert.equal(await page.locator('#booking-service').inputValue(),selected);
report.push({device:device.width,service:name,panels:count,booking:selected,status:'passed'});
}
await page.goto(base+'lookbook.html',{waitUntil:'domcontentloaded'});assert.equal(await page.locator('#look-grid,#clear-compare,#photo-dialog').count(),0,'Legacy photo gallery still in Lookbook');assert.equal(await page.locator('#hair-stage,#design-form').count(),2);
await page.goto(base+'index.html',{waitUntil:'domcontentloaded'});await page.locator('#photo-list button').first().click();await page.locator('#photo-book').click();await page.waitForURL('**/braids.html?photo=updo#inspiration');await page.locator('#rotor .panel').first().waitFor();
await page.close();
}
await browser.close();await writeFile(out+'/service-gallery-report.json',JSON.stringify(report,null,2));console.log('Six service galleries, both viewports, navigation and appointment handoff passed');
