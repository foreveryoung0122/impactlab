const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
const browser=await chromium.launch({headless:true,channel:'msedge'});
const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));
await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
await page.waitForFunction(()=>window.impactLab?.getState().loaded);
const state=()=>page.evaluate(()=>window.impactLab.getState());
for(const id of ['gut','heart','lung','brain','liver']){
 await page.locator('#target-'+id).click();await page.waitForFunction(id=>window.impactLab.getState().loaded&&window.impactLab.getState().targetId===id,id);
 assert((await state()).contour.length===12);
}
await page.locator('#param-deformation').fill('93');await page.locator('#save-target').click();
await page.reload();await page.waitForFunction(()=>window.impactLab?.getState().loaded);
await page.locator('#target-liver').click();await page.waitForFunction(()=>window.impactLab.getState().targetId==='liver');assert.equal((await state()).parameters.deformation,93);
await page.locator('#default-target').click();assert.equal((await state()).parameters.deformation,20);
await page.locator('#ab-mode').click();assert(await page.locator('#choose-a').isDisabled());
const pair=(await state()).abPair;
await page.locator('#test-a').click();assert.deepEqual((await state()).parameters,pair.A);
await page.locator('#test-b').click();assert.deepEqual((await state()).parameters,pair.B);
await page.locator('#choose-a').click();assert.equal((await state()).round,2);
const next=(await state()).abPair;assert([next.A,next.B].some(p=>JSON.stringify(p)===JSON.stringify(pair.A)));
await page.locator('#save-winner').click();assert.equal((await state()).records,1);
await page.reload();await page.waitForFunction(()=>window.impactLab?.getState().loaded);assert.equal((await state()).records,1);
await page.locator('#library-mode').click();await page.locator('.record button').click();await page.waitForFunction(()=>window.impactLab.getState().targetId==='liver');assert.deepEqual((await state()).parameters,pair.A);
await page.locator('#en').click();assert.equal(await page.locator('#free-mode').textContent(),'Free tuning');
await page.locator('#zh').click();
for(const width of [1440,1024,760,390]){await page.setViewportSize({width,height:1000});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));const b=await page.locator('#arena').boundingBox();assert(Math.abs(b.width/b.height-16/9)<.02);}
await page.setViewportSize({width:1440,height:1000});await page.waitForTimeout(250);await page.screenshot({path:'.test-output/studies.png',fullPage:true});
assert.deepEqual(errors,[]);console.log('PASS: five targets, preset persistence/reset, A/B lock and identical strikes, winner retention, database reload, bilingual controls, responsive 16:9, no page errors');
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
