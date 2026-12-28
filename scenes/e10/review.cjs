// Run against the private loopback URL printed by npm run preview -- e10.
// Playwright is provided by the studio; keep it outside the shared lockfile.
const assert = require('node:assert/strict')
const path = require('node:path')
const engineName=process.argv[4] || 'chromium'
const engine=require(process.env.PLAYWRIGHT || 'playwright')[engineName]
const manifest = require('./manifest.json')
const origin = new URL(process.argv[2])
assert.equal(origin.hostname, '127.0.0.1')
origin.search = ''
const fixed = at => new URL('?at='+at,origin).href
const desktop = {width:1280,height:800}
const here = path.join(__dirname,'evidence')
const errors = []

async function ready(page) {
  await page.waitForFunction(()=>document.querySelector('canvas') && window.draws.length>0,null,{timeout:14000})
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
}
async function timedPage(browser, url, viewport=desktop, dpr=1) {
  const page = await browser.newPage({viewport,deviceScaleFactor:dpr})
  page.on('pageerror',e=>errors.push(String(e)))
  page.on('console',e=>{if(e.type()==='error') errors.push(e.text())})
  // Read-only telemetry. The first command of each output frame resets the transform.
  await page.addInitScript(()=>{
    window.draws=[]
    const proto=CanvasRenderingContext2D.prototype
    const start=proto.resetTransform
    proto.resetTransform=function(...args) {
      if(this.canvas.isConnected) {
        window.draws.push(performance.now())
        window.outputTime=Date.now()
        if(window.expectPortrait && this.canvas.width===390 && this.canvas.height===844) {
          window.expectPortrait=false
          requestAnimationFrame(()=>{window.resizedMs=performance.now()-window.resizeStarted})
        }
      }
      return start.apply(this,args)
    }
  })
  await page.goto(url)
  await ready(page)
  return page
}

async function capture(browser) {
  const names=['before','during','after']
  const images=[]
  for(const [i,at] of manifest.reviewUTC.entries()) {
    const page=await timedPage(browser,fixed(at))
    const name=names[i]+'.png'
    const first=await page.screenshot({path:path.join(here,name)})
    await page.reload()
    await ready(page)
    const again=await page.screenshot()
    assert(first.equals(again),'Reload changed '+name)
    assert(images.every(earlier=>!earlier.equals(first)))
    images.push(first)
    console.log('reproduced',name,at,first.length,'bytes')
    await page.close()
  }
}

// Include test-driver latency. Start before requesting the layout and stop
// at the animation frame following the first draw at the target dimensions.
async function portraitSize(page) {
  await page.evaluate(()=>{
    window.resizeStarted=performance.now()
    window.resizedMs=undefined
    window.expectPortrait=true
  })
  await page.setViewportSize({width:390,height:844})
  await page.waitForFunction(()=>window.resizedMs!==undefined)
  const size=await page.locator('canvas').evaluate(c=>[c.width,c.height])
  assert.deepEqual(size,[390,844])
  console.log('Portrait request through first repaint, ms',await page.evaluate(()=>Math.round(window.resizedMs)))
}
async function layout(browser) {
  const page=await timedPage(browser,origin.href)
  await portraitSize(page)
  await page.setViewportSize(desktop)
  await page.waitForFunction(()=>document.querySelector('canvas').width===1280)
  await page.close()
}

async function runLive(browser, seconds) {
  const page=await timedPage(browser,origin.href)
  const now=await page.evaluate(()=>new Date().toISOString())
  const first=await page.screenshot()
  const values=await page.evaluate(async duration=>{
    const start=performance.now()
    const n=window.draws.length
    await new Promise(r=>setTimeout(r,duration))
    const end=performance.now(), times=window.draws.slice(n)
    const ms=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
    const pct=q=>+ms[Math.floor(q*(ms.length-1))].toFixed(2)
    const canvas=document.querySelector('canvas')
    return {width:canvas.width,height:canvas.height,elapsedMs:Math.round(end-start),
      draws:times.length,fps:+(times.length*1000/(end-start)).toFixed(2),
      medianMs:pct(.5),p95Ms:pct(.95),maxMs:pct(1),over80ms:ms.filter(t=>t>80).length}
  },seconds*1000)
  console.log('Live',now,values)
  assert(!(await page.screenshot()).equals(first),'Expected motion on the live URL')

  await portraitSize(page)
  const portrait=await page.evaluate(async ()=>{
    const n=window.draws.length, start=performance.now()
    await new Promise(r=>setTimeout(r,2200))
    return (window.draws.length-n)*1000/(performance.now()-start)
  })
  console.log('Portrait FPS',portrait.toFixed(2))
  await page.setViewportSize(desktop)
  await page.waitForFunction(()=>document.querySelector('canvas').width===1280)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForTimeout(450)
  const reduced=await page.evaluate(async ()=>{
    const n=window.draws.length, start=performance.now()
    await new Promise(r=>setTimeout(r,8500))
    return [window.draws.length-n,Math.round(performance.now()-start)]
  })
  assert(reduced[0]>=1 && reduced[0]<=2,'Reduced motion must update once per swing')
  console.log('Reduced motion',reduced[0],'updates in',reduced[1],'ms')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForTimeout(650)
  // Isolate the actual studio listeners from OS scheduling with synthetic
  // visibility transitions. Keep wall time running while drawing is suspended.
  const results=await page.evaluate(async ()=>{
    const delay=ms=>new Promise(r=>setTimeout(r,ms))
    Object.defineProperty(document,'hidden',{value:true,configurable:true})
    document.dispatchEvent(new Event('visibilitychange'))
    const n=window.draws.length, old=window.outputTime, hiddenAt=performance.now()
    await delay(1400)
    const hiddenFrames=window.draws.length-n
    const resumeAt=performance.now()
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
    const firstFrame=performance.now()-resumeAt
    const jump=window.outputTime-old
    await delay(550)
    const resumedFrames=window.draws.length-n
    const exit=performance.now()
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))
    const tearDown=performance.now()-exit
    const stopped=window.draws.length
    window.dispatchEvent(new Event('resize'))
    await delay(550)
    return {hiddenFrames,hiddenMs:Math.round(resumeAt-hiddenAt),wallJumpMs:jump,
      firstFrameMs:+firstFrame.toFixed(2),resumedFrames,disposeMs:+tearDown.toFixed(2),
      extraFrames:window.draws.length-stopped}
  })
  console.log('Synthetic events',results)
  assert.equal(results.hiddenFrames,0)
  assert(results.wallJumpMs>=1300)
  assert(results.resumedFrames>1)
  assert.equal(results.extraFrames,0)
  await page.close()
}

// Place the test browser on either side of each turning point. This only
// affects the test tab, never the clock or controls of the installed scene.
async function boundaries(browser) {
  const page=await timedPage(browser,origin.href)
  const epoch=Date.parse(manifest.epoch)
  const samples=[88000,96000,212000,216000,2176000,2180000,2184000]
  for(const t of samples) {
    for(const offset of [-1,0]) {
      await page.clock.setFixedTime(new Date(epoch+t+offset))
      await page.waitForFunction(t=>window.outputTime===t,epoch+t+offset,{timeout:6000})
      const stats=await page.evaluate(()=>{
        const c=document.querySelector('canvas')
        const next=c.getContext('2d').getImageData(0,0,c.width,c.height).data
        const prev=window.previous
        window.previous=next
        if(!prev) return
        let big=0,small=0,sum=0
        for(let i=1;i<next.length;i+=4) {
          const d=Math.abs(next[i]-prev[i])
          if(d>65) big++
          if(d>16) small++
          sum+=d
        }
        return {big,small,mean:Math.round(sum*4000/next.length)/1000}
      })
      if(offset===0) {
        console.log('boundary',t,stats)
        // A single millisecond should not redraw a whole ridge on the salt.
        assert(stats.big<150 && stats.mean<.08,'Discontinuity at '+t)
      }
    }
  }
  const live=Date.now()
  for (const t of [live,live+86400000,live+30*86400000]) {
    await page.clock.setFixedTime(new Date(t))
    await page.waitForFunction(t=>window.outputTime===t,t,{timeout:10000})
    const warm=await page.screenshot()
    const other=await timedPage(browser,fixed(new Date(t).toISOString()))
    const cold=await other.screenshot()
    await other.close()
    assert(warm.equals(cold),'Live and fresh seek differ at '+new Date(t).toISOString())
    console.log('Live and cold pixels match',new Date(t).toISOString())
  }
  await page.close()
}

async function main() {
  const browser=await engine.launch({headless:true})
  try {
    console.log(engineName,browser.version())
    if(process.argv[3]==='stills') await capture(browser)
    else if(process.argv[3]==='boundaries') await boundaries(browser)
    else if(process.argv[3]==='layout') await layout(browser)
    else await runLive(browser,Number(process.argv[3]||30))
    assert.deepEqual(errors,[])
  } finally {
    await browser.close()
  }
}
main().catch(e=>{console.error(e,errors); process.exitCode=1})

