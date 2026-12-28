// Headless local instrument. Counts only new paintings, not idle RAF callbacks.
// No instrumentation is included in the painting or the live preview.
import {createRequire} from 'node:module'
import {buildWorld,worldTime} from '../../jam/runtime.js'
import manifest from './manifest.json' with {type:'json'}
import definition from './world.js'
import assert from 'node:assert/strict'
const [playwright,base,seconds='6',engine='chromium']=process.argv.slice(2)
if(new URL(base).hostname!=='127.0.0.1') throw Error('Use a local preview URL')
const browser=await createRequire(import.meta.url)(playwright)[engine].launch({headless:true})
console.log(engine,browser.version())
const w=buildWorld(manifest,definition)
try {
  const errors=[]
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error') errors.push(e.text())})
  const instrument=()=>{
    const paint=CanvasRenderingContext2D.prototype.drawImage
    const times=window.frameTimes=[]
    CanvasRenderingContext2D.prototype.drawImage=function(image,...args) {
      if(this.canvas.isConnected && image.width===1288 && image.height===1260) times.push(performance.now())
      return paint.call(this,image,...args)
    }
  }
  await page.addInitScript(instrument)
  const now=worldTime(manifest)
  const start=w.at(now)
  console.log('Live',new Date(now).toISOString(),start.state.landing,'diversions',start.state.diversions)
  const t0=performance.now()
  await page.goto(base)
  await page.waitForFunction(()=>window.frameTimes.length>1)
  console.log('Startup through first two frames (ms)',Math.round(performance.now()-t0))
  const image=()=>page.evaluate(()=>document.querySelector('canvas').toDataURL())
  const before=await image()
  await page.waitForTimeout(1000)
  await page.evaluate(()=>{window.frameTimes.length=0})
  await page.waitForTimeout(+seconds*1000)
  const times=await page.evaluate(()=>window.frameTimes)
  function report(label,times) {
    assert(times.length>=2,'At least two painted frames required')
    const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
    const pick=q=>intervals[Math.floor((intervals.length-1)*q)].toFixed(1)
    const fps=(times.length-1)*1000/(times.at(-1)-times[0])
    console.log(label,times.length,'frames, fps',fps.toFixed(2),'ms p50/p95/max',pick(.5),pick(.95),pick(1))
  }
  report('1280x800 live',times)
  const after=await image()
  assert(before!==after,'Live image stayed still')
  await page.evaluate(()=>window.frameTimes.length=0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(()=>window.frameTimes.length>=1)
  await page.waitForTimeout(200)
  const mark=await image()
  await page.waitForTimeout(600)
  assert(mark===await image(),'Reduced motion still changed too quickly')
  await page.waitForTimeout(1650)
  assert(mark!==await image(),'Reduced motion stopped time')
  const held=await page.evaluate(()=>window.frameTimes)
  assert(held.length>=2)
  console.log('Reduced motion gap (ms)',(held.at(-1)-held.at(-2)).toFixed(1))
  const toPhone=performance.now()
  await page.setViewportSize({width:390,height:844})
  await page.waitForFunction(()=>document.querySelector('canvas').width===390)
  console.log('Resize down (ms)',(performance.now()-toPhone).toFixed(1))
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForTimeout(340)
  const toDesktop=performance.now()
  await page.setViewportSize({width:1280,height:800})
  await page.waitForFunction(()=>document.querySelector('canvas').width===1280)
  console.log('Resize back (ms)',(performance.now()-toDesktop).toFixed(1))
  // Simulate hidden / visible transitions in the test tab. Freeze wall time
  // at an exactly representable millisecond, jump a full wall day while hidden,
  // and demand the very same pixels as a cold ?at= URL.
  const wall=Date.now()+86400000
  const stoppedWhileHidden=await page.evaluate(wall=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    document.dispatchEvent(new Event('visibilitychange'))
    Date.now=()=>wall
    return window.frameTimes.length
  },wall)
  await page.waitForTimeout(275)
  assert.equal(await page.evaluate(()=>window.frameTimes.length),stoppedWhileHidden)
  const resume=performance.now()
  await page.evaluate(()=>{
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.waitForFunction(n=>window.frameTimes.length>n,stoppedWhileHidden)
  console.log('No paint during 275 ms hidden. Resume draw (ms)',(performance.now()-resume).toFixed(1))
  const resumed=await image()
  const expected=new Date(worldTime(manifest,wall)).toISOString()
  await page.goto(base+'?at='+expected)
  await page.waitForFunction(()=>window.frameTimes.length>=1)
  const seek=await image()
  assert(resumed===seek,'Hidden resume and direct seek differ')
  await page.reload()
  await page.waitForFunction(()=>window.frameTimes.length>=1)
  assert(seek===await image(),'Fresh reload differs')
  console.log('PASS synthetic visibility pause and full wall-day jump match cold URL and reload:',expected)
  await page.goto(base)
  await page.waitForFunction(()=>window.frameTimes.length>=2)
  const stopped=await page.evaluate(()=>{
    const t=performance.now()
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))
    return {count:window.frameTimes.length,ms:performance.now()-t}
  })
  await page.waitForTimeout(330)
  assert.equal(await page.evaluate(()=>window.frameTimes.length),stopped.count,'paint after disposal')
  console.log('Pagehide dispatch including disposal (ms)',stopped.ms.toFixed(2),'no paint for 330 ms')
  await page.close()
  const phone=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2})
  phone.on('pageerror',e=>errors.push(e.message))
  await phone.addInitScript(instrument)
  await phone.goto(base)
  await phone.waitForFunction(()=>window.frameTimes.length>2)
  const px=await phone.evaluate(()=>[document.querySelector('canvas').width,document.querySelector('canvas').height])
  assert.deepEqual(px,[780,1688])
  await phone.evaluate(()=>window.frameTimes.length=0)
  await phone.waitForTimeout(3000)
  report('390x844 CSS at DPR 2 (emulated)',await phone.evaluate(()=>window.frameTimes))
  await phone.close()
  assert.deepEqual(errors,[])
  console.log('PASS live changes, reduced motion, portrait resize, landscape restore, pagehide disposal. No page errors.')
} finally { await browser.close() }
