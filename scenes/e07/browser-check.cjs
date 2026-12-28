// Optional, local Playwright test against the running studio preview.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const manifest=require('./manifest.json')
const base=new URL(process.argv[2])
assert.ok(['localhost','127.0.0.1'].includes(base.hostname) && base.protocol==='http:')
const origin=Date.parse(manifest.epoch)
const dates=manifest.reviewUTC.map(Date.parse)
const wall=t=>new Date(origin+(t-origin)/manifest.speed)
const viewport={width:1280,height:800}
const gpu=process.platform==='darwin'?['--enable-gpu','--use-angle=metal']:['--enable-gpu']
const round=x=>Number(x.toFixed(2))

async function main() {
  const browser=await chromium.launch({headless:true,args:gpu})
  try {
    const context=await browser.newContext({viewport,deviceScaleFactor:1})
    const page=await context.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    // Observe draw submissions and disposal, never advance the scene here.
    await page.addInitScript(()=>{
      const gl=WebGL2RenderingContext.prototype
      window.marks={draws:[],deleteTexture:0,deleteProgram:0,visibility:[]}
      document.addEventListener('visibilitychange',()=>marks.visibility.push(document.visibilityState))
      for(const name of ['drawElements','deleteTexture','deleteProgram']){
        const fn=gl[name]
        gl[name]=function(...args){
          if(name==='drawElements')marks.draws.push(performance.now())
          else marks[name]++
          return fn.apply(this,args)
        }
      }
    })
    const count=()=>page.evaluate(()=>marks.draws.length)
    const drawn=async(n=1)=>page.waitForFunction(n=>marks.draws.length>=n,n,{timeout:12000})
    const settle=async()=>drawn(await count()+3)
    const shot=()=>page.screenshot()
    async function pace(label,ms) {
      await settle()
      await page.evaluate(()=>{marks.draws=[]})
      await page.waitForTimeout(ms)
      const times=await page.evaluate(()=>marks.draws)
      assert.ok(times.length>2)
      const deltas=times.slice(1).map((x,i)=>x-times[i]).sort((a,b)=>a-b)
      const at=p=>round(deltas[Math.floor(deltas.length*p)])
      console.log(label,{draws:times.length,spanMs:round(times.at(-1)-times[0]),
        fps:round(1000*deltas.length/(times.at(-1)-times[0])),p50ms:at(.5),p95ms:at(.95)})
    }
    await page.goto(base.href)
    await drawn(5)
    console.log('Chromium',browser.version(),await page.evaluate(()=>{
      const gl=document.querySelector('canvas').getContext('webgl2')
      const ext=gl.getExtension('WEBGL_debug_renderer_info')
      return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unreported renderer'
    }))
    await pace('live 1280x800',5000)
    await page.emulateMedia({reducedMotion:'reduce'})
    await pace('reduced 1280x800',3000)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.setViewportSize({width:390,height:844})
    await pace('live portrait 390x844 DPR 1',2200)
    await page.setViewportSize(viewport)
    await settle()
    const other=await context.newPage()
    await other.bringToFront()
    await page.waitForTimeout(180)
    const background=await page.evaluate(()=>({hidden:document.hidden,count:marks.draws.length}))
    await page.waitForTimeout(380)
    const blocked=await count()
    await page.bringToFront()
    await drawn(blocked+2)
    console.log('background',background.hidden,'hidden draws',blocked-background.count,
      'visibility events',await page.evaluate(()=>marks.visibility))
    if(background.hidden)assert.equal(blocked,background.count)
    await other.close()

    const snapshots=[]
    const tags=['before','during','after']
    for(const [i,instant] of manifest.reviewUTC.entries()){
      await page.goto(base.href+'?at='+instant)
      await drawn()
      const png=await shot()
      snapshots.push(png)
      const expected=readFileSync(join(__dirname,'evidence',tags[i]+'.png'))
      console.log(tags[i],instant,'matches saved PNG on this browser',expected.equals(png))
      if(process.argv.includes('--exact'))assert.ok(expected.equals(png),tags[i])
    }
    await page.reload()
    await drawn()
    assert.ok((await shot()).equals(snapshots[2]),'reload differs')
    await page.clock.setFixedTime(wall(dates[0]))
    await page.goto(base.href)
    await drawn(3)
    for(const i of [0,1,2,0,1]){
      await page.clock.setFixedTime(wall(dates[i]))
      await settle()
      assert.ok((await shot()).equals(snapshots[i]),'live clock differs at '+manifest.reviewUTC[i])
    }
    console.log('PASS reload, all three live clock poses, rewind')
    await page.setViewportSize({width:390,height:844})
    await settle()
    await page.setViewportSize(viewport)
    await settle()
    assert.ok((await shot()).equals(snapshots[1]),'resize differs')
    await page.emulateMedia({reducedMotion:'reduce'})
    await settle()
    const reduced=await shot()
    assert.ok(!reduced.equals(snapshots[1]),'motion did not change')
    await settle()
    assert.ok(reduced.equals(await shot()),'reduced pose is unstable')
    await page.emulateMedia({reducedMotion:'no-preference'})
    await settle()
    assert.ok((await shot()).equals(snapshots[1]),'full motion did not resume')
    console.log('PASS portrait round trip, reduced and full motion')
    // Simulate elapsed time while hidden even on headless backends that
    // report both tabs as visible.
    await page.evaluate(()=>{
      Object.defineProperty(document,'hidden',{value:true,configurable:true})
      document.dispatchEvent(new Event('visibilitychange'))
    })
    const paused=await count()
    await page.clock.setFixedTime(wall(dates[2]))
    await page.waitForTimeout(240)
    assert.equal(paused,await count())
    await page.evaluate(()=>{
      delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await drawn(paused+2)
    assert.ok((await shot()).equals(snapshots[2]),'resumed image differs')
    const finish=await page.evaluate(()=>{
      window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))
      return {frames:marks.draws.length,textures:marks.deleteTexture,programs:marks.deleteProgram}
    })
    await page.waitForTimeout(240)
    assert.equal(finish.frames,await count())
    assert.ok(finish.textures>=6 && finish.programs>=1)
    console.log('PASS simulated pause, time away, resume, teardown',finish)
    assert.deepEqual(errors,[])
  }finally{
    await browser.close()
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})

