// Compare real gallery scene bundles in one browser at exactly the same three instants.
// This harness lives outside both exports.
const fs = require('node:fs')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
const { build } = require('esbuild')
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright')
const run = resolve('runs/engine-upgrade')
const names = process.argv.slice(2).filter(arg=>!arg.startsWith('--'))
const gallery = require('../gallery/catalogue.json').filter(item=>!names.length || names.includes(item.id))
const control = process.argv.includes('--control')
const software2d = process.argv.includes('--software2d')
const label = ['pixel',control?'control':'',software2d?'software2d':'',...names,'results'].filter(Boolean).join('-')

async function main() {
  const engine = `
    import { buildWorld } from './jam/runtime.js'
    import { loadWorld } from './upgrade/jam/runtime.js'
    window.oldWorld = buildWorld
    window.newWorld = loadWorld`
  await build({stdin:{contents:engine,resolveDir:process.cwd()},format:'iife',bundle:true,
    outfile:resolve(run,'pixel-engines.js')})
  const file = resolve(run,'pixels.html')
  fs.writeFileSync(file,'<!doctype html><style>body{margin:0}</style><script src="pixel-engines.js"></script>')
  const args=process.platform==='darwin'?['--enable-gpu','--use-angle=metal']:[]
  if (software2d) args.push('--disable-accelerated-2d-canvas')
  const browser = await chromium.launch({args})
  const report = []
  try {
    const context = await browser.newContext({offline:true,viewport:{width:1280,height:800}})
    for (const {id} of gallery) {
      const page = await context.newPage()
      const errors = []
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto(pathToFileURL(file).href)
      const m1 = require('../scenes/'+id+'/manifest.json')
      const m3 = require('./proofs/'+id+'/manifest.json')
      const row = await page.evaluate(async ([m1,m3,control])=>{
        async function scene(src) {
          const js=document.createElement('script')
          js.src=src
          await new Promise((accept,reject)=>{
            js.onload=accept
            js.onerror=()=>reject(new Error(src))
            document.head.append(js)
          })
          return js.painting
        }
        const old=await scene('../../original/exhibition/'+m1.id+'.js')
        const next=await scene((control?'../../original/exhibition/':'../../exhibition/')+m3.id+'.js')
        const frames = []
        const proof = []
        const width=1280, height=800
        const capture=document.createElement('canvas')
        capture.width=width
        capture.height=height
        const ctx=capture.getContext('2d',{willReadFrequently:true})
        async function render(painting,updated) {
          const canvas=document.createElement('canvas')
          document.body.append(canvas)
          const controller=new AbortController()
          const drawing=await painting.mount(canvas,controller.signal)
          try {
            drawing.resize({widthCss:width,heightCss:height,dpr:1},{motion:'full',renderScale:1})
            for(const [index,time] of m1.reviewUTC.map(Date.parse).entries()){
              let frame,steps=null,stored=false
              if(updated && !control){
                const visit=await window.newWorld(m3,next.definition)
                await visit.atAsync(time)
                stored=await visit.flush()
                const again=await window.newWorld(m3,next.definition)
                frame=await again.atAsync(time,{onProgress:s=>steps=s.steps})
              }else frame=window.oldWorld(m1,old.definition).at(time)
              drawing.draw(frame)
              ctx.clearRect(0,0,width,height)
              ctx.drawImage(canvas,0,0,width,height)
              const rgba=ctx.getImageData(0,0,width,height).data
              const pixels=new Uint32Array(rgba.buffer)
              if(!updated) frames.push(pixels)
              else {
                let different=0, maxDelta=0
                for(let i=0;i<pixels.length;i++) if(frames[index][i]!==pixels[i]){
                  different++
                  for (let shift=0;shift<=24;shift+=8)
                    maxDelta=Math.max(maxDelta,Math.abs((frames[index][i]>>>shift&255)-(pixels[i]>>>shift&255)))
                }
                proof.push({time,stored,steps,different,maxDelta})
              }
            }
          }finally{
            controller.abort()
            drawing.dispose()
            canvas.remove()
          }
        }
        await render(old,false)
        await render(next,true)
        return {id:m1.id,proof}
      },[m1,m3,control])
      await page.close()
      report.push({...row,errors})
      fs.writeFileSync(resolve(run,label+'.json'),JSON.stringify(report,null,2))
      console.log(id,row.proof.map(p=>[p.stored,p.steps,p.different]),errors)
    }
    assert.ok(report.every(r=>!r.errors.length&&r.proof.every(p=>(control||!p.different) && (!p.stored||!p.steps))))
  } finally { await browser.close() }
}
main().catch(error=>{console.error(error); process.exitCode=1})
