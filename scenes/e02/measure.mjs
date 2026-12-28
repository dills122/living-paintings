// Optional local preview test. This instrumentation never runs in the gallery.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const browsers = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const root = new URL(process.argv[2])
const name = process.argv[3] || 'chromium'
assert.equal(root.hostname, '127.0.0.1')
assert.equal(root.search, '')
assert.ok(['chromium','firefox','webkit'].includes(name))
const browser = await browsers[name].launch({headless:true})
const errors = []
const desktop = {width:1280,height:800}
const phone = {width:390,height:844}
const round = n => Math.round(n*100)/100

try {
  console.log(name, browser.version(), 'wall start', new Date().toISOString())
  const p = await browser.newPage({viewport:desktop, deviceScaleFactor:1})
  p.on('pageerror', err=>errors.push(String(err)))
  await p.addInitScript(()=>{
    const hostFrame = requestAnimationFrame
    const blit = CanvasRenderingContext2D.prototype.drawImage
    const seen = new Set()
    const monitor = window.paintingMonitor = {paints:0, frames:[], layers:seen}
    CanvasRenderingContext2D.prototype.drawImage = function(source,...args) {
      if(this.canvas.isConnected){
        monitor.paints++
        seen.add(source)
      }
      return blit.call(this,source,...args)
    }
    window.requestAnimationFrame = fn=>hostFrame(t=>{
      const n=monitor.paints, a=performance.now()
      fn(t)
      if(monitor.paints>n) monitor.frames.push([a,performance.now()-a])
    })
  })

  async function report(label,ms) {
    await p.waitForTimeout(400)
    await p.evaluate(()=>{window.paintingMonitor.frames=[]})
    await p.waitForTimeout(ms)
    const frames=await p.evaluate(()=>window.paintingMonitor.frames)
    assert.ok(frames.length>4,label+' no frames')
    const gaps=frames.slice(1).map(([t],i)=>t-frames[i][0]).sort((a,b)=>a-b)
    const cpu=frames.map(a=>a[1]).sort((a,b)=>a-b)
    const n=frames.length
    const quantile=(arr,q)=>round(arr[Math.ceil(q*arr.length)-1])
    console.log(label,JSON.stringify({frames:n,fps:round((n-1)*1000/(frames[n-1][0]-frames[0][0])),
      medianGap:quantile(gaps,.5),p95Gap:quantile(gaps,.95),maxGap:quantile(gaps,1),
      medianCallback:quantile(cpu,.5),p95Callback:quantile(cpu,.95)}))
  }
  async function resize(viewport) {
    const start=performance.now()
    await p.setViewportSize(viewport)
    await p.waitForFunction(([w,h])=>{
      const c=document.querySelector('canvas')
      return c.width===w && c.height===h
    },[viewport.width,viewport.height])
    console.log('resize',viewport.width,round(performance.now()-start),'ms')
    const contrast=await p.evaluate(()=>{
      const small=document.createElement('canvas')
      small.width=small.height=24
      const c=small.getContext('2d')
      c.drawImage(document.querySelector('canvas'),0,0,24,24)
      const l=c.getImageData(2,2,20,20).data.filter((x,i)=>i%4===1)
      return Math.max(...l)-Math.min(...l)
    })
    assert.ok(contrast>30,'flat canvas')
  }

  const load=performance.now()
  await p.goto(root.href)
  await p.waitForFunction(()=>window.paintingMonitor.paints>0)
  console.log('first canvas',round(performance.now()-load),'ms')
  await report('desktop',3000)
  await resize(phone)
  await report('portrait viewport',2000)
  await resize(desktop)
  await p.emulateMedia({reducedMotion:'reduce'})
  assert.ok(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches))
  await report('reduced desktop',2000)
  await p.emulateMedia({reducedMotion:'no-preference'})
  await p.waitForTimeout(250)

  // Dispatch synthetic host lifecycle events and require actual blits to stop.
  const n=await p.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    document.dispatchEvent(new Event('visibilitychange'))
    return window.paintingMonitor.paints
  })
  await p.waitForTimeout(550)
  assert.equal(await p.evaluate(()=>window.paintingMonitor.paints),n)
  const resume=await p.evaluate(()=>{
    delete document.hidden
    const t=performance.now()
    document.dispatchEvent(new Event('visibilitychange'))
    return {ms:performance.now()-t,paints:window.paintingMonitor.paints}
  })
  assert.ok(resume.paints>n)
  const stopped=await p.evaluate(()=>{
    const t=performance.now()
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))
    const monitor=window.paintingMonitor
    return {ms:performance.now()-t, paints:monitor.paints,
      retained:[...monitor.layers].filter(c=>c.width&&c.height).length}
  })
  await p.waitForTimeout(250)
  assert.equal(await p.evaluate(()=>window.paintingMonitor.paints),stopped.paints)
  assert.equal(stopped.retained,0)
  assert.deepEqual(errors,[])
  console.log('resume',round(resume.ms),'ms, dispose',round(stopped.ms),'ms, retained',stopped.retained)
} finally {
  await browser.close()
}
