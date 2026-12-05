// npm install && npm run test:install && npm test (Windows / macOS).
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.BROWSER_CHANNEL?{channel:process.env.BROWSER_CHANNEL}:{})});
  const page=await browser.newPage({viewport:{width:1440,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await page.waitForFunction(()=>window.impactLab?.getState().loaded);
  const state=()=>page.evaluate(()=>window.impactLab.getState());
  async function point(x,y){const s=await state(),b=await page.locator('canvas').boundingBox();return{x:b.x+s.viewport.left+x*s.viewport.scale,y:b.y+s.viewport.top+y*s.viewport.scale};}
  async function move(x,y){const p=await point(x,y);await page.mouse.move(p.x,p.y);}
  async function swing(fast){await page.locator('#recenter').click();await move(230,292);await page.mouse.down();if(fast){await page.waitForTimeout(20);await move(480,292);}else{for(let x=240;x<=480;x+=10){await page.waitForTimeout(40);await move(x,292);}}await page.mouse.up();return(await state()).lastImpact;}
  for(const id of ['hammer','sword','club','orb']){
    await page.locator('#weapon-'+id).click();const before=(await state()).hitCount;
    const slow=await swing(false);assert.equal(slow.weaponId,id);const fast=await swing(true);assert(fast.force>slow.force,`${id}: speed must increase force`);assert((await state()).hitCount>=before+2);
    console.log(id,{slow:Math.round(slow.force),fast:Math.round(fast.force)});
  }
  await page.locator('#recenter').click();await move(500,292);const before=(await state()).hitCount;await page.mouse.down();await page.waitForTimeout(200);await move(503,292);await page.waitForTimeout(300);assert.equal((await state()).hitCount,before,'Clicking or staying inside must not hit');
  await page.mouse.move(1430,10);await page.mouse.up();assert.equal((await state()).dragging,false,'Outside release clears capture');
  await page.locator('#weapon-sword').click();await page.locator('#recommend').click();await page.waitForTimeout(650);assert.equal((await state()).parameters.deformation,30);
  await page.locator('#param-deformation').fill('91');assert.equal((await state()).parameters.deformation,91);
  await page.locator('#reset').click();assert.equal((await state()).parameters.deformation,65);
  await page.locator('#bounds').click();assert.equal((await state()).editing,true);
  const original=(await state()).contour[0];const count=(await state()).hitCount;
  await move(500+original.x,292+original.y);await page.mouse.down();await move(500+original.x-20,292+original.y);await page.mouse.up();
  assert((await state()).contour[0].x<original.x-10,'Dragging edits the actual contour');assert.equal((await state()).hitCount,count,'Editing does not attack');
  await page.locator('#contour-done').click();assert.equal((await state()).editing,false);
  await page.reload();await page.waitForFunction(()=>window.impactLab?.getState().loaded);assert((await state()).contour[0].x<original.x-10,'Contour persists');
  await page.locator('#bounds').click();await page.locator('#contour-reset').click();await page.locator('#contour-done').click();
  await page.locator('#weapon-sword').click();await page.waitForTimeout(40);const sword=await state();const facing={x:Math.sin(sword.weaponAngle),y:-Math.cos(sword.weaponAngle)};
  const toward={x:sword.body.x-sword.weaponPosition.x,y:sword.body.y-sword.weaponPosition.y};assert((facing.x*toward.x+facing.y*toward.y)/Math.hypot(toward.x,toward.y)>.99,'Sword tip faces target');
  await page.locator('#en').click();assert.equal(await page.locator('h2').textContent(),'Impact controls');await page.reload();await page.waitForFunction(()=>window.impactLab?.getState().loaded);assert.equal((await state()).language,'en');
  for(const [width,height] of [[1440,900],[1920,1080],[1366,768],[1024,768],[760,900]]){await page.setViewportSize({width,height});await page.waitForTimeout(100);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`No horizontal overflow at ${width}`);await page.screenshot({path:`.test-output/layout-${width}.png`,fullPage:true});}
  await page.setViewportSize({width:1440,height:900});await page.locator('#zh').click();await page.locator('#weapon-hammer').click();await swing(true);await page.screenshot({path:'.test-output/impact.png',fullPage:true});
  assert.deepEqual(errors,[]);console.log('PASS: file:// assets, 4 weapons, speed/force, contact lockout, outside release, recommendations, sliders, reset, i18n persistence, 5 responsive sizes; no page errors.');
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
