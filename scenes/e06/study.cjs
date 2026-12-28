// Studio checks for the mounted painting, with a single Chromium process.
// Supply Playwright on the Node module path. Run a local preview first.
const {chromium} = require('playwright')
const {readFileSync} = require('node:fs')
const {strict:assert} = require('node:assert')
const m=require('./manifest.json')
const port=Number(process.argv[2])
const mode=process.argv[3]||'compare'
const path=__dirname+'/evidence/'
const checks=['before','during','after']
const full={width:1280,height:800}
const small={width:390,height:844}

function stats(times){
  assert(times.length>2)
  const sorted=times.slice(1).map((n,i)=>n-times[i]).sort((a,b)=>a-b)
  const pct=p=>sorted[Math.ceil(sorted.length*p)-1].toFixed(2)
  const duration=times.at(-1)-times[0]
  console.log(times.length,'draws over',duration.toFixed(1),'ms,',
    ((times.length-1)*1000/duration).toFixed(2),'fps, median / p95 / max interval',
    pct(.5),pct(.95),pct(1),'ms')
}

async function main(){
  assert(Number.isInteger(port)&&port>=1&&port<65536,'Provide the local preview port')
  const base='http://127.0.0.1:'+port+'/'
  const browser=await chromium.launch({headless:true})
  const errors=[]
  try{
    console.log('Chromium',browser.version())
    const page=await browser.newPage({viewport:full,deviceScaleFactor:1})
    page.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)})
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
    await page.addInitScript(()=>{
      // One background plate is drawn per scene update. Count that draw
      // on the mounted canvas, excluding offscreen buffers and water tiles.
      const paint=CanvasRenderingContext2D.prototype.drawImage
      const times=[]
      CanvasRenderingContext2D.prototype.drawImage=function(...args){
        if(this.canvas.isConnected&&[1280,2560].includes(args[0]?.width))times.push(performance.now())
        return paint.apply(this,args)
      }
      window.frameTimes=times
    })
    async function at(when){
      const start=performance.now()
      await page.goto(base+(when?'?at='+when:''))
      await page.waitForFunction(()=>window.frameTimes.length>0,null,{timeout:20000})
      assert.deepEqual(errors,[])
      console.log(when||'live','ready',Math.round(performance.now()-start),'ms')
    }
    const png=async()=>Buffer.from(await page.locator('canvas').evaluate(c=>c.toDataURL().split(',')[1]),'base64')
    const frames=()=>page.evaluate(()=>window.frameTimes.length)
    async function interval(period){
      const start=await frames()
      await page.waitForTimeout(period)
      const times=await page.evaluate(i=>window.frameTimes.slice(i),start)
      stats(times)
      return times.length
    }
    async function resize(dims){
      const start=performance.now()
      await page.setViewportSize(dims)
      await page.waitForFunction(({width,height})=>{
        const c=document.querySelector('canvas')
        return c.width===width&&c.height===height
      },dims)
      console.log(dims.width,dims.height,'resize including repaint',Math.round(performance.now()-start),'ms')
    }
    if(mode==='compare'){
      for(const [i,when] of m.reviewUTC.entries()){
        await at(when)
        assert((await png()).equals(readFileSync(path+checks[i]+'.png')))
      }
    } else if(mode==='lifecycle'){
      // Simulate time away and page transitions exclusively in the test page.
      const epoch=Date.parse(m.epoch)
      const wall=when=>epoch+(Date.parse(when)-epoch)/m.speed
      await page.addInitScript(start=>{
        window.testNow=start
        Date.now=()=>window.testNow
      },wall(m.reviewUTC[0]))
      await at()
      assert((await png()).equals(readFileSync(path+'before.png')))
      await page.evaluate(next=>{
        Object.defineProperty(document,'hidden',{configurable:true,get:()=>true})
        document.dispatchEvent(new Event('visibilitychange'))
        window.testNow=next
      },wall(m.reviewUTC[2]))
      const hiddenStart=await frames()
      await page.waitForTimeout(350)
      assert.equal(await frames(),hiddenStart)
      assert((await png()).equals(readFileSync(path+'before.png')))
      const resume=await page.evaluate(()=>{
        delete document.hidden
        const start=performance.now()
        document.dispatchEvent(new Event('visibilitychange'))
        return performance.now()-start
      })
      const result=readFileSync(path+'after.png')
      assert((await png()).equals(result))
      console.log('No draws during 350 ms hidden, 120 s virtual absence, resume',resume.toFixed(2),'ms')
      await resize(small)
      assert((await png()).length>100000)
      await resize(full)
      assert((await png()).equals(result))
      await page.emulateMedia({reducedMotion:'reduce'})
      await page.waitForTimeout(130)
      const reduced=await png()
      assert(!reduced.equals(result))
      await page.evaluate(()=>window.testNow+=100)
      await page.waitForTimeout(175)
      assert((await png()).equals(reduced))
      await page.evaluate(()=>window.testNow+=1500)
      await page.waitForTimeout(220)
      const updated=await png()
      assert(!updated.equals(reduced))
      const ms=await page.evaluate(()=>{
        const start=performance.now()
        window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))
        const cost=performance.now()-start
        window.testNow+=20000
        window.dispatchEvent(new Event('resize'))
        return cost
      })
      const end=await frames()
      await page.waitForTimeout(350)
      assert.equal(await frames(),end)
      assert((await png()).equals(updated))
      console.log('Pagehide dispatch',ms.toFixed(2),'ms. No draws in 350 ms after teardown.')
    } else if(mode==='live'){
      await at()
      await page.waitForTimeout(450)
      const first=await png()
      console.log('Full motion')
      await interval(Number(process.argv[4]||6500))
      assert(!(await png()).equals(first))
      await page.emulateMedia({reducedMotion:'reduce'})
      await page.waitForTimeout(200)
      console.log('Reduced motion')
      const n=await interval(4600)
      assert(n<=6)
      await page.emulateMedia({reducedMotion:'no-preference'})
      await resize(small)
      await page.waitForTimeout(200)
      console.log('Portrait viewport')
      await interval(3000)
    } else if(mode==='codec'){
      await at(m.reviewUTC[1])
      const support=await page.evaluate(async()=>{
        const config={codec:'vp09.00.41.08',width:1280,height:800,framerate:24,bitrate:9000000,latencyMode:'realtime',hardwareAcceleration:'prefer-software'}
        return (await VideoEncoder.isConfigSupported(config)).supported
      })
      console.log('WebCodecs VP9',support)
      assert(support)
    } else throw new Error('Choose compare, live, lifecycle or codec')
    assert.deepEqual(errors,[])
    console.log('PASS '+mode)
  } finally { await browser.close() }
}
main().catch(err=>{console.error(err);process.exitCode=1})

