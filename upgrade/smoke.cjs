// Check the extracted alternative edition with no network, including blocked storage.
const {chromium,webkit} = require(process.env.PLAYWRIGHT_PATH || 'playwright')
const { join,resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
const {mkdirSync} = require('node:fs')

const url = pathToFileURL(join(resolve(process.argv[2] || 'exhibition'),'index.html')).href
async function check(engine,width,height,blocked=false) {
  const args=engine===chromium && process.platform==='darwin'?['--enable-gpu','--use-angle=metal']:[]
  const browser=await engine.launch({args})
  try {
    const page=await browser.newPage({offline:true,viewport:{width,height},hasTouch:width<500})
    if(process.env.SHOTS) mkdirSync(process.env.SHOTS,{recursive:true})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{ if(m.type()==='error') errors.push(m.text().slice(0,140)) })
    page.on('request',r=>{if(r.url().startsWith('http')) errors.push(r.url())})
    if(blocked) await page.addInitScript(()=>{
      Object.defineProperty(window,'indexedDB',{get(){throw new Error('Storage unavailable')}})
    })
    await page.goto(url)
    assert.equal(await page.locator('.tile').count(),10)
    await page.evaluate(()=>Promise.race([
      Promise.all([...document.images].map(i=>{i.loading='eager';return i.decode()})),
      new Promise((_,reject)=>setTimeout(()=>reject(new Error('Poster decode timed out')),20000))
    ]))
    const live=async i=>{
      await page.waitForFunction(j=>document.querySelector('#counter').textContent.startsWith(String(j).padStart(2,'0')) &&
        document.querySelector('canvas') && !document.querySelector('#notice').textContent,i,{timeout:60000})
      assert.equal(await page.locator('canvas').count(),1)
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    }
    await page.locator('.tile').first().click()
    for(let i=1;i<=10;i++){
      if(i>1) await page.click('#next')
      await live(i)
      console.log(engine.name(),width,'opened',i)
      const slider=page.locator('#speed')
      const id='e'+String(i).padStart(2,'0')
      const rates=require('./proofs/'+id+'/speed.json').speeds
      const native=require('./proofs/'+id+'/manifest.json').speed
      assert.equal(await page.locator('#rate').textContent(),native+'×')
      assert.equal(await slider.getAttribute('max'), String(rates.length-1))
      if (width<500) {
        const rect=await slider.boundingBox()
        await page.touchscreen.tap(rect.x+3,rect.y+rect.height/2)
        assert.equal(await page.locator('#rate').textContent(),'1×')
      }
      await slider.focus()
      await slider.press('Home')
      for (let k=0; k<rates.length; k++) {
        if(k) await slider.press('ArrowRight')
        assert.equal(await page.locator('#rate').textContent(),rates[k]+'×')
        assert.equal(await page.evaluate(()=>location.hash),'#'+id)
        await page.waitForTimeout(80)
      }
      if(i===7 && process.env.SHOTS) await page.screenshot({path:join(process.env.SHOTS,width+'-preview.png')})
      await page.click('#live')
      assert.equal(await page.locator('#rate').textContent(),native+'×')
      assert(await page.locator('#live').isDisabled())
      if(i===7 && process.env.SHOTS) await page.screenshot({path:join(process.env.SHOTS,width+'-live.png')})
      if(!blocked){
        await page.emulateMedia({reducedMotion:'reduce'})
        await page.setViewportSize({width:height,height:width})
        await page.waitForTimeout(120)
        await live(i)
        await page.setViewportSize({width,height})
        await page.emulateMedia({reducedMotion:'no-preference'})
        await page.waitForTimeout(120)
        await live(i)
      }
    }
    await page.locator('#next').focus()
    await page.keyboard.press('ArrowRight')
    await live(1)
    await page.reload()
    await live(1)
    await page.keyboard.press('Escape')
    await page.waitForSelector('#collection',{state:'visible'})
    assert.equal(await page.locator('canvas').count(),0)
    assert.deepEqual(errors,[])
    console.log(engine.name(),browser.version(),width,height,blocked?'no storage':'normal','10 paintings, wrap, reload, teardown passed')
  } finally {await browser.close()}
}
;(async()=>{
  await check(chromium,1400,940)
  await check(webkit,390,844)
  await check(chromium,1100,850,true)
})().catch(error=>{console.error(error);process.exitCode=1})
