// An optional local Playwright test. No launch flags, gallery changes,
// network requests or modified clocks. Run one browser per invocation.
const {buildSync}=require('esbuild')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const manifest=require('./manifest.json')

async function withScene(kind,check) {
  assert.ok(['chromium','webkit','firefox'].includes(kind))
  const app=buildSync({
    stdin:{resolveDir:__dirname,contents:`
      import {mount} from './index.js'
      import definition from './world.js'
      import manifest from './manifest.json'
      import {preview} from '../../jam/view.js'
      import {buildWorld} from '../../jam/runtime.js'
      window.scene = {mount, manifest, definition, buildWorld, preview}
    `},
    bundle:true,format:'iife',write:false
  }).outputFiles[0].text
  const browser=await require('playwright')[kind].launch({headless:true})
  try {
    console.log(kind,browser.version())
    const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    // Fulfill both resources from memory, before they reach the network.
    const url='http://127.0.0.1/'
    await page.route('**/*',route=>{
      if(route.request().url()===url+'app.js')return route.fulfill({contentType:'text/javascript',body:app})
      if(route.request().url().startsWith(url))return route.fulfill({contentType:'text/html',body:
        '<!doctype html><style>body{margin:0}canvas{display:block;width:100vw;height:100dvh}</style><canvas></canvas><script src="app.js"></script>'})
      return route.abort()
    })
    await page.goto(url)
    await check(page)
    assert.deepEqual(errors,[])
  }finally{await browser.close()}
}
module.exports={withScene}

async function testPage(page){
  const timing=await page.evaluate(async()=>{
    const {preview,manifest,definition,mount}=scene
    const rows=[]
    const sizes=[]
    const shutdown=[]
    const started=performance.now()
    await preview(manifest,definition,(canvas,signal)=>{
      const entry=mount(canvas,signal)
      let size=null
      return {
        resize(s,options){
          size={start:performance.now(),w:s.widthCss,h:s.heightCss,mode:options.motion}
          entry.resize(s,options)
        },
        draw(frame){
          const t=performance.now()
          entry.draw(frame)
          rows.push({t,world:frame.time})
          if(size){
            sizes.push({...size,elapsed:performance.now()-size.start})
            size=null
          }
        },
        dispose(){
          const t=performance.now()
          entry.dispose()
          shutdown.push(performance.now()-t)
        }
      }
    })
    window.qa={rows,sizes,shutdown}
    return {firstPaintMs:performance.now()-started}
  })
  console.log(timing)
  // The distribution measures draw starts at the host boundary, not
  // physical refresh, GPU presentation or the cost of the requestAnimationFrame callback.
  async function sample(label,ms){
    await page.waitForTimeout(350)
    const first=await page.evaluate(()=>qa.rows.length)
    await page.waitForTimeout(ms)
    const times=await page.evaluate(start=>qa.rows.slice(start).map(f=>f.t),first)
    assert.ok(times.length>2)
    const intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
    const rate=1000*intervals.length/(times.at(-1)-times[0])
    console.log(label,{draws:times.length, fps:+rate.toFixed(2),
      p95ms:+intervals[Math.ceil(intervals.length*.95)-1].toFixed(2),maxMs:+intervals.at(-1).toFixed(2)})
  }
  await sample('full',4000)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(()=>qa.sizes.at(-1).mode==='reduced')
  await sample('reduced',4000)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForFunction(()=>qa.sizes.at(-1).mode==='full')
  for(const [width,height] of [[390,844],[1280,800]]){
    await page.setViewportSize({width,height})
    await page.waitForFunction(w=>qa.sizes.at(-1).w===w,width)
    assert.deepEqual(await page.evaluate(()=>{const c=document.querySelector('canvas');return [c.width,c.height]}),[width,height])
    console.log('resize through first draw',await page.evaluate(()=>qa.sizes.at(-1)))
    if(width===390)await sample('portrait',2200)
  }
  const result=await page.evaluate(async()=>{
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
    const {rows,shutdown}=qa
    function visible(flag){
      Object.defineProperty(document,'hidden',{configurable:true,value:!flag})
      document.dispatchEvent(new Event('visibilitychange'))
    }
    visible(false)
    const a=rows.length
    await wait(1250)
    const hidden=rows.length-a
    const t=performance.now()
    visible(true)
    const first=rows.at(-1)
    const drawMs=performance.now()-t
    const resumed=rows.length-a
    const elapsedMs=first.t-rows[a-1].t
    const jumpMs=first.world-rows[a-1].world
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false}))
    const b=rows.length
    window.dispatchEvent(new Event('resize'))
    await wait(380)
    return {hidden,resumed,elapsedMs,jumpMs,drawMs,shutdown,afterDispose:rows.length-b}
  })
  console.log('synthetic visibility and pagehide',result)
  assert.equal(result.hidden,0)
  assert.equal(result.resumed,1)
  assert.equal(result.afterDispose,0)
  assert.equal(result.shutdown.length,1)
  assert.ok(Math.abs(result.jumpMs/manifest.speed-result.elapsedMs)<50)

  // Check the three private fixed times twice without treating another
  // engine's antialiasing as a failure of the history.
  for(const [i,instant] of manifest.reviewUTC.entries()){
    const load=async()=>{
      await page.evaluate(async()=>{
        const {preview,manifest,definition,mount}=scene
        await preview(manifest,definition,mount)
      })
      return page.evaluate(()=>document.querySelector('canvas').toDataURL())
    }
    await page.goto('http://127.0.0.1/?at='+instant)
    const first=await load()
    await page.reload()
    const second=await load()
    const png=fs.readFileSync(path.join(__dirname,'evidence',['before','during','after'][i]+'.png'))
    console.log(instant, 'repeat identical',first===second, 'matches reference PNG bytes',png.equals(Buffer.from(first.split(',')[1],'base64')))
    assert.ok(first===second,'fixed canvas differs after reload at '+instant)
  }
}
if(require.main===module){
  withScene(process.argv[2]||'chromium',testPage).catch(e=>{console.error(e);process.exitCode=1})
}
