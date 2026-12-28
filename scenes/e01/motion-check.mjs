// External browser probe. No timeline overrides or controls in the artwork.
// PLAYWRIGHT_PATH points to the studio's local Playwright module.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { worldTime } from '../../jam/runtime.js'
import manifest from './manifest.json' with {type:'json'}

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const home=process.argv[2], mode=process.argv[3] || 'live'
const view={width:1280,height:800}
const browser=await chromium.launch({headless:true})
try {
  const context=await browser.newContext({viewport:view,deviceScaleFactor:1,reducedMotion:'no-preference'})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
  // Count presentations on the visible canvas, excluding asset preparation.
  await page.addInitScript(()=>{
    const proto=CanvasRenderingContext2D.prototype
    const draw=proto.drawImage
    window.framesPainted=[]
    window.transition={}
    window.addEventListener('resize',()=>{ transition.resized=performance.now() })
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden) transition.resumed=performance.now()
    })
    const readWall=Date.now.bind(Date)
    Date.now=()=>{
      window.wallRead=readWall()
      return window.wallRead
    }
    proto.drawImage=function(image,...args) {
      if(this.canvas.isConnected && image.width>=1296 && args.length===8) {
        window.framesPainted.push(performance.now())
        if(transition.resumed || transition.resized) {
          queueMicrotask(()=>{
            if(transition.resumed) {
              transition.resumeDelay=performance.now()-transition.resumed
              transition.resumed=0
            }
            if(transition.resized) {
              transition.resizeDelay=performance.now()-transition.resized
              transition.resized=0
            }
          })
        }
        if(window.checkOnResume) {
          const resumedAt=window.wallRead
          window.checkOnResume=false
          queueMicrotask(()=>window.resumeSample={resumedAt,png:this.canvas.toDataURL()})
        }
      }
      return draw.call(this,image,...args)
    }
  })
  const go=async at=>{
    await page.goto(home+(at?'?at='+at:''))
    await page.waitForFunction(()=>window.framesPainted?.length>0,null,{timeout:8000})
    assert.deepEqual(errors,[])
  }
  const png=()=>page.locator('canvas').screenshot({type:'png',timeout:8000})
  const count=()=>page.evaluate(()=>window.framesPainted.length)
  console.log(browser.version(),mode)
  if(mode==='stills' || mode==='check') {
    for(const [i,name] of ['before','during','after'].entries()){
      const at=manifest.reviewUTC[i]
      await go(at)
      const path=fileURLToPath(new URL('./evidence/'+name+'.png',import.meta.url))
      const image=mode==='stills' ? await page.locator('canvas').screenshot({path,type:'png'}) : await readFile(path)
      assert.ok(image.equals(await png()),'saved evidence differs for '+at)
      await page.reload()
      await page.waitForFunction(()=>window.framesPainted?.length>0)
      assert.ok(image.equals(await png()),'pixels changed on reload for '+at)
      console.log('PASS',name,at,'reloaded identically',image.length,'bytes')
    }
  } else {
    await go()
    const t=await page.evaluate(()=>Date.now())
    const start=await png()
    console.log('Current world',new Date(worldTime(manifest,t)).toISOString())
    await page.waitForTimeout(1000)
    const from=await count()
    await page.waitForTimeout(mode==='short'?5000:30000)
    const times=await page.evaluate(n=>window.framesPainted.slice(n),from)
    const elapsed=times.at(-1)-times[0]
    const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
    assert.ok(times.length>30 && !start.equals(await png()),'the live scene did not move')
    console.log('PASS',times.length,'presentations in',elapsed.toFixed(1),'ms',
      (1000*(times.length-1)/elapsed).toFixed(2),'fps, p95',intervals[Math.floor(intervals.length*.95)].toFixed(1),'ms')
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.waitForTimeout(250)
    const still=await png(),paused=await count()
    await page.waitForTimeout(1200)
    // A transfer at the boundary can legitimately change the quiet pose.
    if(!still.equals(await png())) {
      const second=await png()
      await page.waitForTimeout(550)
      assert.ok(second.equals(await png()))
    }
    console.log('PASS reduced motion,',await count()-paused,'new presentations in quiet interval')
    await page.emulateMedia({reducedMotion:'no-preference'})
    for(const size of [{width:390,height:844},{width:844,height:390},view]){
      await page.setViewportSize(size)
      await page.waitForFunction(({width,height})=>{
        const cv=document.querySelector('canvas')
        return cv.width===width&&cv.height===height
      },size)
      const n=await count()
      await page.waitForTimeout(620)
      assert.ok(await count()>n+1)
      console.log('PASS resize and motion',size,'event to draw',await page.evaluate(()=>transition.resizeDelay?.toFixed(1)),'ms')
    }
    const second=await page.context().newPage()
    await second.bringToFront()
    await page.waitForTimeout(200)
    const nativeHidden=await page.evaluate(()=>document.hidden)
    if(!nativeHidden) {
      // Some headless builds treat every tab as foreground. Exercise the
      // host's real event listener with an explicit hidden property then.
      await page.evaluate(()=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:true})
        document.dispatchEvent(new Event('visibilitychange'))
      })
    }
    const last=await count()
    await page.evaluate(()=>window.checkOnResume=true)
    await page.waitForTimeout(2100)
    assert.equal(await count(),last,'drawing while hidden')
    await page.bringToFront()
    if(!nativeHidden) await page.evaluate(()=>{
      delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await page.waitForFunction(()=>!!window.resumeSample)
    const resumed=await page.evaluate(()=>window.resumeSample)
    console.log('Resume event to draw',await page.evaluate(()=>transition.resumeDelay?.toFixed(1)),'ms')
    const at=new Date(worldTime(manifest,resumed.resumedAt)).toISOString()
    await second.goto(home+'?at='+at)
    await second.waitForFunction(()=>document.querySelector('canvas')?.width===1280)
    const fresh=await second.evaluate(()=>document.querySelector('canvas').toDataURL())
    assert.ok(fresh===resumed.png,'resume frame differs from fresh read at '+at)
    console.log('PASS',nativeHidden?'tab switch':'simulated visibilitychange',at,'no hidden presentations, identical fresh pixels')
    await second.close()
    assert.ok(await count()>last+2,'did not resume')
    console.log('Teardown dispatch',await page.evaluate(()=>{
      const now=performance.now()
      window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))
      return (performance.now()-now).toFixed(1)
    }),'ms')
    const final=await count()
    await page.waitForTimeout(460)
    assert.equal(await count(),final)
    console.log('PASS resumed, stopped after pagehide')
  }
  assert.deepEqual(errors,[])
  console.log('PASS no page errors')
} finally {
  await browser.close()
}
