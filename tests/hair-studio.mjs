import {chromium} from 'playwright';
import {PNG} from 'pngjs';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const out='test-results/hair-studio';
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const report=[];
const keys=['long01','afro01','braid01','bob02','bob01','ponytail01','short04','short02'];
function diff(a,b){const x=PNG.sync.read(a),y=PNG.sync.read(b);assert.equal(x.width,y.width);assert.equal(x.height,y.height);let changed=0;for(let i=0;i<x.data.length;i+=4)if(Math.abs(x.data[i]-y.data[i])+Math.abs(x.data[i+1]-y.data[i+1])+Math.abs(x.data[i+2]-y.data[i+2])>30)changed++;return changed/(x.width*x.height)}
async function snap(page,name){return page.locator('#hair-stage').screenshot({path:out+'/'+name+'.png',animations:'disabled',timeout:20000})}
for(const device of [{name:'desktop',viewport:{width:1280,height:900},deviceScaleFactor:1},{name:'mobile',viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}]){
 const {name,...settings}=device,context=await browser.newContext(settings),page=await context.newPage(),errors=[];
 await page.route('https://raw.githubusercontent.com/**',r=>r.abort());await page.route('https://cdn.jsdelivr.net/npm/three@*/**',r=>r.abort());
 page.on('pageerror',e=>errors.push(e.message));
 try{
 await page.goto('http://127.0.0.1:8765/lookbook.html',{waitUntil:'domcontentloaded',timeout:30000});
 await page.locator('#hair-start').click();await page.waitForFunction(()=>document.querySelector('#hair-overlay').hidden&&document.querySelector('#hair-stage canvas'),{},{timeout:100000});
 await page.locator('#hair-reset').click();const initial=await snap(page,name+'-long01-front');
 // Real visual changes must exceed noise; success text alone is insufficient.
 for(const key of keys.slice(1)){await page.locator('[data-hair="'+key+'"]').click();await page.waitForFunction(k=>document.querySelector('[data-hair="'+k+'"]').getAttribute('aria-pressed')==='true'&&!document.querySelector('#hair-use').disabled,key,{timeout:65000});await page.locator('#hair-reset').click();const shot=await snap(page,name+'-'+key+'-front');assert.ok(diff(initial,shot)>.005,'No visible hairstyle change: '+key)}
 await page.locator('[data-hair="long01"]').click();await page.waitForFunction(()=>document.querySelector('[data-hair="long01"]').getAttribute('aria-pressed')==='true',{},{timeout:65000});
 await page.locator('#hair-reset').click();const before=await snap(page,name+'-before-colour');await page.locator('#hair-colour').evaluate(el=>{el.value='#b76b46';el.dispatchEvent(new Event('input',{bubbles:true}))});const after=await snap(page,name+'-copper-front');assert.ok(diff(before,after)>.002,'No visible colour change');
 await page.locator('[data-hair-angle="180"]').click();const back=await snap(page,name+'-copper-back');assert.ok(diff(after,back)>.01,'No visible rotation');
 await page.locator('#hair-spin').click();assert.equal(await page.locator('#hair-spin').getAttribute('aria-pressed'),'true');await page.locator('#hair-stage').scrollIntoViewIfNeeded();await page.waitForTimeout(500);const spinA=await snap(page,name+'-spin-a');await page.waitForTimeout(1000);const spinB=await snap(page,name+'-spin-b');assert.ok(diff(spinA,spinB)>.002,'Spin did not move rendered image');await page.locator('#hair-spin').click();
 assert.equal(await page.locator('#design-options').getAttribute('open'),null);await page.locator('#hair-use').click();assert.notEqual(await page.locator('#design-options').getAttribute('open'),null,'Design dropdown must open on handoff');assert.equal(await page.locator('#design-service').inputValue(),'Hair styling');assert.equal(await page.locator('#design-colour').inputValue(),'Copper');assert.match(await page.locator('#design-notes').inputValue(),/Long straight/);
 await page.locator('#design-save').click();assert.match(await page.locator('#design-status').innerText(),/saved/i);
 await page.locator('#design-book').click();await page.waitForURL('**/booking.html?**');assert.equal(await page.locator('#booking-service').inputValue(),'Hair styling');await page.locator('#booking-design').waitFor({state:'visible'});assert.match(await page.locator('#booking-design-details').innerText(),/Copper/);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Horizontal overflow on booking page');assert.deepEqual(errors,[],'Browser exceptions');
 report.push({device:name,status:'passed',styles:8});console.log(name+': 8 meshes, tint, spin, view, design save and booking handoff passed');
 }catch(error){await page.screenshot({path:out+'/'+name+'-failure.png',fullPage:false}).catch(()=>{});report.push({device:name,status:'failed',error:String(error),pageErrors:errors});console.error(name,error)}finally{await context.close()}
}
await browser.close();await writeFile(out+'/report.json',JSON.stringify(report,null,2));assert.ok(report.every(r=>r.status==='passed'),'Browser acceptance failed; inspect screenshots and report.');
