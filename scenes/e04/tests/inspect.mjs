import { chromium, firefox, webkit } from './playwright.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const {reviewUTC}=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url)))
const [url,name='chromium']=process.argv.slice(2)
const browser=await ({chromium,firefox,webkit})[name].launch({headless:true})
const errors=[]
try {
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2})
  page.on('pageerror',error=>{errors.push(error); console.error(error.stack)})
  await page.addInitScript(()=>{
    const draw=CanvasRenderingContext2D.prototype.drawImage
    window.marks=[]
    CanvasRenderingContext2D.prototype.drawImage=function(...args){
      const result=draw.apply(this,args)
      if(this.canvas.isConnected && this.globalCompositeOperation==='overlay')
        window.marks.push(performance.now())
      return result
    }
  })
  const digest=async()=>createHash('sha256').update(await page.screenshot()).digest('hex')
  const visit=async at=>{
    await page.goto(url+(at?'?at='+encodeURIComponent(at):''))
    await page.waitForFunction(()=>window.marks.length>0,null,{timeout:9000})
    assert.deepEqual(await page.evaluate(()=>{
      const c=document.querySelector('canvas')
      return [c.width,c.height]
    }),[780,1688])
    return digest()
  }
  const plates=[]
  for(const at of reviewUTC) plates.push(await visit(at))
  assert.equal(new Set(plates).size,3)
  const live=await visit()
  await page.waitForTimeout(700)
  const start=await page.evaluate(()=>performance.now())
  await page.waitForTimeout(4000)
  const {intervals,ms}=await page.evaluate(a=>({
    intervals:marks.filter(t=>t>=a),ms:performance.now()-a
  }),start)
  const dt=intervals.slice(1).map((t,i)=>t-intervals[i]).sort((a,b)=>a-b)
  assert.notEqual(live,await digest())
  assert(intervals.length>2)
  console.log(name,browser.version(),'390x844 DPR 2','fps', (1000*intervals.length/ms).toFixed(2),
    'median ms',dt[Math.floor(dt.length*.5)].toFixed(1),'p95 ms',dt[Math.floor(dt.length*.95)].toFixed(1))
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForTimeout(600)
  const count=await page.evaluate(()=>marks.length)
  await page.waitForTimeout(450)
  assert.equal(await page.evaluate(()=>marks.length),count)
  assert(!errors.length)
  console.log('PASS three distinct fixed frames, live movement, reduced motion')
} finally {await browser.close()}
