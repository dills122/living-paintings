// Optional local browser check. No project dependency or preview changes.
// Run one installed Playwright browser per invocation. See README.md.
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const manifest = require('./manifest.json')
const [address, engine='chromium'] = process.argv.slice(2)
if (!address) throw new Error('Supply the preview server URL printed by npm run preview -- e08')
const base = new URL(address)
assert.ok(['127.0.0.1', 'localhost'].includes(base.hostname))
assert.ok(['chromium','firefox','webkit'].includes(engine))

function report(label,frames) {
  const kept=frames.slice(2)
  assert.ok(kept.length>=4,'too few frames')
  const elapsed=kept.at(-1).end-kept[0].end
  const gaps=kept.slice(1).map((f,i)=>f.end-kept[i].end).sort((a,b)=>a-b)
  const calls=kept.map(f=>f.end-f.start).sort((a,b)=>a-b)
  console.log(label, kept.length, 'in',elapsed.toFixed(0),'ms,',
    (1000*(kept.length-1)/elapsed).toFixed(2),'fps,',
    'p95 interval',gaps[Math.floor(.95*gaps.length)].toFixed(1),
    'ms, p95 paint calls',calls[Math.floor(.95*calls.length)].toFixed(1),'ms')
}

async function check(browser) {
  const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',error=>{errors.push(error.message);console.error(error)})
  page.setDefaultTimeout(18000)
  // The outer canvas save/restore brackets compositing. Cache generation
  // precedes this pair and is included in cold and resize measurements.
  await page.addInitScript(()=>{
    const s=window.sample={frames:[],hidden:false}
    const api=CanvasRenderingContext2D.prototype
    const save=api.save, restore=api.restore
    let depth=0, start
    api.save=function(...args){
      if(this.canvas.isConnected && depth++===0)start=performance.now()
      return save.apply(this,args)
    }
    api.restore=function(...args){
      const result=restore.apply(this,args)
      if(this.canvas.isConnected && --depth===0){
        s.frames.push({start,end:performance.now(),width:this.canvas.width,height:this.canvas.height})
      }
      return result
    }
  })
  const frames=()=>page.evaluate(()=>window.sample.frames)
  const now=()=>page.evaluate(()=>performance.now())
  const count=()=>page.evaluate(()=>window.sample.frames.length)
  const wait=minimum=>page.waitForFunction(i=>window.sample.frames.length>=i,minimum)
  const data=()=>page.evaluate(()=>document.querySelector('canvas').toDataURL())
  await page.goto(base.href)
  await wait(3)
  console.log(engine,browser.version(),'navigation to first draw', (await frames())[0].end.toFixed(1),'ms')
  const original=await data()
  await page.waitForTimeout(4800)
  const full=await frames()
  report('full 1280x800',full)
  assert.notEqual(await data(),original,'live view is static')
  const resizing=await now()
  await page.setViewportSize({width:390,height:844})
  await page.waitForFunction(()=>window.sample.frames.at(-1)?.width===390)
  const phone=(await frames()).find(f=>f.width===390)
  assert.equal(phone.height,844)
  console.log('resize to first phone draw',(phone.end-resizing).toFixed(1),'ms')
  await page.waitForTimeout(3200)
  report('full 390x844',(await frames()).filter(f=>f.width===390))
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const start=await count()
  await page.waitForTimeout(3500)
  report('reduced 390x844',(await frames()).slice(start))

  // A synthetic visibility event tests the studio pause/resume contract.
  // It does not exercise OS-level suspension or native tab throttling.
  const paused=await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get(){return window.sample.hidden}})
    window.sample.hidden=true
    document.dispatchEvent(new Event('visibilitychange'))
    return window.sample.frames.length
  })
  await page.waitForTimeout(350)
  assert.equal(await count(),paused)
  const resume=await page.evaluate(()=>{
    const t=performance.now()
    window.sample.hidden=false
    document.dispatchEvent(new Event('visibilitychange'))
    return t
  })
  await wait(paused+1)
  console.log('hidden pause passed, resume to draw',((await frames())[paused].end-resume).toFixed(1),'ms')
  const done=await page.evaluate(()=>{
    const t=performance.now()
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))
    return {ms:performance.now()-t,count:window.sample.frames.length}
  })
  await page.waitForTimeout(350)
  assert.equal(await count(),done.count)
  console.log('pagehide handler',done.ms.toFixed(1),'ms, no further draws')
  await page.setViewportSize({width:1280,height:800})
  await page.emulateMedia({reducedMotion:'no-preference'})
  const samples=new Set()
  for(const [i,time] of manifest.reviewUTC.entries()) {
    const review=new URL(base)
    review.searchParams.set('at',time)
    await page.goto(review.href)
    await wait(1)
    const name=['before','during','after'][i]
    const png=await data()
    samples.add(png)
    assert.ok(png.length>50000)
    await page.reload()
    await wait(1)
    const unchanged=png===await data()
    const file=readFileSync(join(__dirname,'evidence',name+'.png'))
    console.log(name,'same browser reload identical:',unchanged,
      'byte match with Chromium PNG:',file.equals(Buffer.from(png.split(',')[1],'base64')))
  }
  assert.equal(samples.size,3)
  assert.deepEqual(errors,[])
  console.log('PASS · live motion, pause, resize, teardown and three distinct review frames')
}

async function main(){
  const browser=await require('playwright')[engine].launch({headless:true})
  try { await check(browser) } finally { await browser.close() }
}
main().catch(error=>{console.error(error);process.exitCode=1})

