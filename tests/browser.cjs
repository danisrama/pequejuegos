// With Playwright installed, serve public/ on localhost:8765 and run node tests/browser.cjs
const {webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await webkit.launch();
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:1024,height:768}});
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:8765');
  await page.evaluate(()=>navigator.serviceWorker.ready);
  for(const [width,height] of [[1024,768],[768,1024],[390,844],[844,390]]){
    await page.setViewportSize({width,height});
    for(const mode of ['vowels','alphabet','forms','numbers']){
      await page.locator('[data-game="'+mode+'"]').tap();
      const bounds=async selector=>{
        const boxes=await page.locator(selector).evaluateAll(els=>els.map(e=>e.getBoundingClientRect().toJSON()));
        assert(boxes.length>0);
        boxes.forEach(b=>assert(b.x>=-1&&b.y>=-1&&b.right<=width+1&&b.bottom<=height+1&&b.width>=55&&b.height>=55,JSON.stringify(b)));
      };
      await bounds('#matchTarget, #matchOptions button');
      await page.locator('#matchOptions button:not([data-right])').first().tap();
      await page.locator('#matchOptions [data-right]').tap();
      await page.locator('.discover-next').waitFor();
      await bounds('#matchTarget, .discover-stage, .discover-next');
      await page.screenshot({path:mode+'-'+width+'.png'});
      await page.waitForTimeout(200);
      await page.locator('.discover-stage').tap();
      await page.locator('.discover-next').tap();
      await page.locator('#matchOptions').waitFor();
      await page.locator('#back').tap();
    }
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
