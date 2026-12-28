// Run against the studio preview with Playwright available to Node.
// No browser automation code or time controls are imported by the painting.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const m = require('./manifest.json')
const url = new URL(process.argv[2])
assert.equal(url.hostname, '127.0.0.1')
assert.equal(url.search, '')

async function review(browser) {
  const page = await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type()==='error') errors.push(message.text()) })

  await page.addInitScript(manifest => {
    const origin = Date.parse(manifest.epoch)
    const realTime = Date.now
    const sample = window.sample = {time:null, draws:0, last:null, times:[], costs:[]}
    // Wall time stays live during timing. Freeze it only for pixel comparisons.
    Date.now = () => sample.time === null ? realTime()
      : origin + (sample.time - origin + 0.5) / manifest.speed
    const transform = CanvasRenderingContext2D.prototype.setTransform
    CanvasRenderingContext2D.prototype.setTransform = function(...args) {
      if (this.canvas.isConnected) {
        sample.draws++
        sample.last = sample.time
      }
      return transform.apply(this,args)
    }
    // Host ticks can skip a refresh to observe the 24 fps cap. Count
    // actual scene draws only. Costs are JS time, excluding GPU completion.
    const request = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = callback => request(stamp => {
      const n = sample.draws, start = performance.now()
      callback(stamp)
      if (sample.draws !== n) {
        sample.times.push(start)
        sample.costs.push(performance.now()-start)
      }
    })
  },m)

  const opened = Date.now()
  await page.goto(url.href)
  await page.waitForFunction(()=>sample.draws>0)
  console.log('Chromium', browser.version(), 'first page and draw (ms)',Date.now()-opened)

  const measure = async motion => {
    await page.emulateMedia({reducedMotion:motion})
    await page.waitForTimeout(300)
    const result = await page.evaluate(async () => {
      sample.times.length=sample.costs.length=0
      const from=Date.now(), start=performance.now()
      await new Promise(done=>setTimeout(done,5000))
      const elapsed=performance.now()-start
      const deltas=sample.times.slice(1).map((x,i)=>x-sample.times[i])
      const pct=(arr,q)=>+arr.sort((a,b)=>a-b)[Math.floor(q*arr.length)].toFixed(2)
      return {
        from:new Date(from).toISOString(), frames:sample.times.length,
        elapsedMs:+elapsed.toFixed(2), fps:+(sample.times.length*1000/elapsed).toFixed(2),
        medianMs:pct(deltas,0.5), p95Ms:pct(deltas,0.95),
        p95CallbackMs:pct(sample.costs,0.95)
      }
    })
    assert.ok(result.frames>0)
    console.log(motion,result)
  }
  await measure('no-preference')
  await measure('reduce')
  await page.emulateMedia({reducedMotion:'no-preference'})

  const png = () => page.evaluate(()=>document.querySelector('canvas').toDataURL())
  const match = (a,b,label) => {
    assert.ok(a===b,label+' pixels differ')
    console.log('PASS',label)
  }
  const seek = async ms => {
    await page.evaluate(time=>{sample.time=time},ms)
    await page.waitForFunction(time=>sample.last===time,ms)
  }
  const [a,b,c]=m.reviewUTC.map(Date.parse)
  await seek(a)
  const before=await png()
  await seek(b)
  const during=await png()
  assert.ok(before!==during)
  const hidden=await page.evaluate(time=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    document.dispatchEvent(new Event('visibilitychange'))
    sample.time=time
    return sample.draws
  },c)
  await page.waitForTimeout(250)
  assert.equal(await page.evaluate(()=>sample.draws),hidden)
  match(during,await png(),'synthetic visibility pause')
  const resumed=await page.evaluate(()=>{
    delete document.hidden
    const start=performance.now()
    document.dispatchEvent(new Event('visibilitychange'))
    return {ms:performance.now()-start,last:sample.last}
  })
  assert.equal(resumed.last,c)
  console.log('resume and draw (ms)',resumed.ms.toFixed(2))
  const after=await png()
  assert.ok(during!==after)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForTimeout(200)
  assert.ok(after!==await png())
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForTimeout(200)
  match(after,await png(),'motion preference round trip')

  const size = async (width,height) => {
    const start=Date.now()
    await page.setViewportSize({width,height})
    await page.waitForFunction(([w,h])=>{
      const canvas=document.querySelector('canvas')
      return canvas.width===w && canvas.height===h
    },[width,height])
    console.log('resize through first draw and browser reply',width,height,Date.now()-start,'ms')
  }
  await size(390,844)
  await size(1280,800)
  match(after,await png(),'portrait resize round trip')

  const teardown=await page.evaluate(time=>{
    const start=performance.now()
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))
    const ms=performance.now()-start
    sample.time=time
    const draws=sample.draws
    window.dispatchEvent(new Event('resize'))
    return {ms,draws}
  },a)
  await page.waitForTimeout(250)
  assert.equal(await page.evaluate(()=>sample.draws),teardown.draws)
  console.log('PASS pagehide and dispose (ms)',teardown.ms.toFixed(2),'no later draws')

  for (const [i,expected] of [before,during,after].entries()) {
    await page.goto(url.href+'?at='+m.reviewUTC[i])
    await page.waitForFunction(()=>sample.draws>0)
    match(expected,await png(),'cold '+m.reviewUTC[i])
  }
  await page.reload()
  await page.waitForFunction(()=>sample.draws>0)
  match(after,await png(),'reload after hidden time jump')
  assert.deepEqual(errors,[])
}

async function main() {
  const browser=await chromium.launch({headless:true})
  try { await review(browser) }
  finally { await browser.close() }
}
main().catch(error=>{console.error(error);process.exitCode=1})
