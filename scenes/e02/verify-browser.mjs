// Local studio test only. No test controls are imported by the painting.
// Start npm run preview -- e02, then pass the printed live URL to this file.
// PLAYWRIGHT_PATH may point at an existing Playwright installation.
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { worldTime } from '../../jam/runtime.js'
import { DAY } from '../../engine/living-timeline.js'
import manifest from './manifest.json' with { type: 'json' }

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const root = new URL(process.argv[2])
assert.equal(root.hostname, '127.0.0.1')
assert.equal(root.search, '')
const browser = await chromium.launch({headless: true})
const viewport = {width:1280,height:800}
const errors = []

async function tab() {
  const p=await browser.newPage({viewport})
  p.on('pageerror', e=>errors.push(String(e)))
  return p
}
async function pixels(p) {
  await p.waitForFunction(()=>document.querySelector('canvas')?.width===1280)
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  const url=await p.locator('canvas').evaluate(c=>c.toDataURL())
  return Buffer.from(url.split(',')[1],'base64')
}

try {
  const live=await tab()
  const fixed=await tab()
  const epoch=Date.parse(manifest.epoch)
  // The studio reads Date.now() on each frame. Override it in one test tab
  // only, leaving the fixed tab on the actual ?at= world-instant interface.
  await live.addInitScript(wall=>{
    window.testWall=wall
    Date.now=()=>window.testWall
  },epoch)
  await live.goto(root.href)
  const schedule=[
    ...manifest.reviewUTC.map(Date.parse),
    Date.parse('2026-12-30T00:55:00Z'), // interrupted
    Date.parse('2027-01-05T08:42:00Z'), // recovered
    worldTime(manifest,Date.now()+DAY)
  ]
  for (const [i,t] of schedule.entries()) {
    const wall=epoch+Math.round((t-epoch)/manifest.speed)
    assert.equal(worldTime(manifest,wall),t)
    const at=new Date(t).toISOString()
    await live.evaluate(w=>window.testWall=w,wall)
    await fixed.goto(root.href+'?at='+at)
    const image=await pixels(fixed)
    const a=await pixels(live)
    assert.ok(image.equals(a),'live vs fresh read at '+at)
    if(i<3){
      const name=['before','during','after'][i]
      const file=await readFile(new URL('./evidence/'+name+'.png',import.meta.url))
      assert.ok(file.equals(image),'PNG changed with this Chromium build at '+at)
      await fixed.reload()
      assert.ok(image.equals(await pixels(fixed)),'reload at '+at)
    }
    if(i===1){
      await fixed.setViewportSize({width:390,height:844})
      await fixed.waitForFunction(()=>document.querySelector('canvas').width===390)
      await fixed.setViewportSize(viewport)
      assert.ok(image.equals(await pixels(fixed)),'restored after resize')
      await fixed.emulateMedia({reducedMotion:'reduce'})
      await fixed.waitForTimeout(240)
      assert.ok(!image.equals(await pixels(fixed)),'reduced motion unchanged')
      await fixed.emulateMedia({reducedMotion:'no-preference'})
      await fixed.waitForTimeout(240)
      assert.ok(image.equals(await pixels(fixed)),'restored normal motion')
    }
    console.log('PASS',at)
  }

  // Test a real wall-clock load and simulated visibility/pagehide transitions.
  const check=await tab()
  await check.addInitScript(()=>{
    const original=CanvasRenderingContext2D.prototype.drawImage
    window.blitCount=0
    window.observedLayers=new Set()
    CanvasRenderingContext2D.prototype.drawImage=function(canvas,...args){
      if(this.canvas.isConnected){
        window.blitCount++
        window.observedLayers.add(canvas)
      }
      return original.call(this,canvas,...args)
    }
  })
  await check.goto(root.href)
  const count=()=>check.evaluate(()=>window.blitCount)
  await check.waitForFunction(()=>window.blitCount>9)
  await check.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  const paused=await count()
  await check.waitForTimeout(500)
  assert.equal(await count(),paused)
  await check.evaluate(()=>{
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await check.waitForFunction(n=>window.blitCount>n,paused)
  await check.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false})))
  const stopped=await count()
  await check.setViewportSize({width:960,height:600})
  await check.waitForTimeout(250)
  assert.equal(await count(),stopped)
  assert.equal(await check.evaluate(()=>[...window.observedLayers].filter(c=>c.width&&c.height).length),0)
  assert.deepEqual(errors,[])
  console.log('PASS live clock, simulated visibility and pagehide, cached layers released')
} finally {
  await browser.close()
}
