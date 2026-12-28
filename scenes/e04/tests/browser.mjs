import { chromium } from './playwright.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const {reviewUTC,speed,epoch}=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url)))
const now=Date.now(), origin=Date.parse(epoch)
const clock=reviewUTC.map(t=>origin+(Date.parse(t)-origin)/speed)
const url=process.argv[2]
const browser=await chromium.launch({headless:true})
const errors=[]
try {
  const normal={width:1280,height:800}
  const page=await browser.newPage({viewport:normal})
  page.on('pageerror',error=>{errors.push(error); console.error(error.stack)})
  page.on('console',msg=>console.log(msg.text()))
  await page.addInitScript(()=>{
    window.probe={frames:0,durations:{},start:0}
    const p=window.probe
    for(const name of ['resize','visibilitychange','pagehide']) {
      const target=name==='visibilitychange'?document:window
      target.addEventListener(name,()=>{
        p.name=name==='visibilitychange'?(document.hidden?'hide':'resume'):name
        p.start=performance.now()
      },true)
    }
    const draw=CanvasRenderingContext2D.prototype.drawImage
    CanvasRenderingContext2D.prototype.drawImage=function(...args) {
      const result=draw.apply(this,args)
      if(this.canvas.isConnected && this.globalCompositeOperation==='overlay') {
        p.frames++
        if(p.name) {
          p.durations[p.name]??=[]
          p.durations[p.name].push(+(performance.now()-p.start).toFixed(2))
          p.name=null
        }
      }
      return result
    }
  })
  const digest=async()=>createHash('sha256').update(await page.screenshot()).digest('hex')
  const check=async()=> {
    await page.waitForFunction(()=>document.querySelector('canvas')?.width===innerWidth && document.querySelector('canvas').height===innerHeight,null,{timeout:6000})
    if(errors.length) throw errors[0]
    return digest()
  }
  const go=async(at=null)=>{
    await page.goto(url+(at?'?at='+encodeURIComponent(at):''))
    return check()
  }
  const live=await go()
  await page.waitForTimeout(1300)
  assert.notEqual(live,await digest(),'the real-time live view must change')
  console.log('PASS live frame changed in 1.3 seconds',new Date(now).toISOString())
  const cold=[]
  for (let i=0;i<3;i++) cold.push(await go(reviewUTC[i]))
  assert.equal(new Set(cold).size,3)
  for (let i=0;i<3;i++) {
    const path=new URL('../evidence/'+['before','during','after'][i]+'.png',import.meta.url)
    console.log('Byte match for saved still',i,createHash('sha256').update(readFileSync(path)).digest('hex')===cold[i])
  }
  await page.reload()
  assert.equal(await check(),cold[2])
  await page.setViewportSize({width:390,height:844})
  await check()

  await page.setViewportSize(normal)
  assert.equal(await check(),cold[2])
  console.log('PASS three distinct plates, reload and portrait round trip, resize ms',await page.evaluate(()=>probe.durations.resize))
  // Hold just the wall clock. The playback and scheduler are the unmodified studio.
  await page.clock.setFixedTime(clock[0])
  assert.equal(await go(),cold[0])
  const tick=async t=>{await page.clock.setFixedTime(t);await page.waitForTimeout(180)}
  await tick(clock[1])
  assert.equal(await digest(),cold[1])
  await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{value:true,configurable:true})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await tick(clock[2])
  assert.equal(await digest(),cold[1])
  await page.evaluate(()=>{
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  assert.equal(await check(),cold[2])
  console.log('PASS live clock before and during, synthetic hidden/visible resume matched cold after')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForTimeout(120)
  console.log('Hidden/resume draw ms',await page.evaluate(()=>probe.durations))
  const r=await digest()
  const rCount=await page.evaluate(()=>probe.frames)
  await tick(clock[2]+8500)
  assert.equal(await digest(),r)
  assert.equal(await page.evaluate(()=>probe.frames),rCount)
  await tick(clock[2]+10400)
  assert.notEqual(await digest(),r)
  assert.equal(await page.evaluate(()=>probe.frames),rCount+1)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await tick(now)
  const present=await digest()
  const worldAt=t=>new Date(origin+(t-origin)*speed).toISOString()
  assert.equal(await go(worldAt(now)),present)
  await tick(now+86400000)
  const tomorrow=await go()
  assert.equal(await go(worldAt(now+86400000)),tomorrow)
  console.log('PASS reduced motion holds and advances, cold matches live at now and tomorrow')
  await go()
  const last=await page.evaluate(()=>{
    const frames=probe.frames
    const start=performance.now()
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))
    return {frames,ms:performance.now()-start}
  })
  await page.setViewportSize({width:700,height:465})
  await tick(now+86430000)
  assert.equal(await page.evaluate(()=>document.querySelector('canvas').width),normal.width)
  assert.equal(await page.evaluate(()=>probe.frames),last.frames)
  console.log('pagehide dispatch incl. disposal ms',last.ms)
  assert(!errors.length)
  console.log('PASS synthetic pagehide and no resize after teardown, Chromium',browser.version())
} finally {await browser.close()}

