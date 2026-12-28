import assert from 'node:assert/strict'
import { readFileSync,writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium } from './playwright.mjs'
import { mux } from './webm.mjs'

const check=process.argv.includes('--check')
const manifest=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url)))
const start=Date.parse('2028-07-28T21:22:00Z')
const epoch=Date.parse(manifest.epoch)
const fps=24, width=1280, height=800, total=check?8:30*fps
const step=1000*manifest.speed/fps
console.log('Wall equivalent',new Date(epoch+(start-epoch)/manifest.speed).toISOString(),
  'world start',new Date(start).toISOString(),'world ms/frame',step)

// Bundle the same unmodified entry and runtime as the studio. Exact world
// instants drive draw(frame) so machine load never advances the capture clock.
const {outputFiles}=await build({
  bundle:true,write:false,format:'iife',globalName:'painting',platform:'browser',
  stdin:{ resolveDir:fileURLToPath(new URL('../',import.meta.url)),contents:`
    import {buildWorld} from '../../jam/runtime.js'
    import world from './world.js'
    import manifest from './manifest.json'
    export {mount} from './index.js'
    export const timeline=buildWorld(manifest,world)
  ` }
})
const frames=[]
const browser=await chromium.launch({headless:true})
try {
  const page=await browser.newPage({viewport:{width,height}})
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<canvas></canvas>'}))
  await page.goto('http://127.0.0.1/record')
  await page.addScriptTag({content:outputFiles[0].text})
  await page.exposeFunction('pushFrames',packets=>{
    for(const {timestamp,key,encoded} of packets) frames.push({timestamp,key,data:Buffer.from(encoded,'base64')})
    if(frames.length%120===0) console.log('Encoded',frames.length,'frames')
  })
  console.log('Capture launched',new Date().toISOString(),browser.version())
  await page.evaluate(async({width,height,fps,start,step,total})=>{
    const config={codec:'vp09.00.40.08',width,height,framerate:fps,bitrate:8500000,
      latencyMode:'realtime',bitrateMode:'variable'}
    if(!(await VideoEncoder.isConfigSupported(config)).supported) throw Error('VP9 unavailable')
    const packets=[]
    let failure
    const encoder=new VideoEncoder({
      error:e=>{failure=e},
      output:chunk=>{
        const bytes=new Uint8Array(chunk.byteLength)
        chunk.copyTo(bytes)
        let binary=''
        for(let i=0;i<bytes.length;i+=16384)
          binary+=String.fromCharCode(...bytes.subarray(i,i+16384))
        packets.push({timestamp:chunk.timestamp,key:chunk.type==='key',encoded:btoa(binary)})
      }
    })
    encoder.configure(config)
    const canvas=document.querySelector('canvas')
    const controller=new AbortController()
    const player=await painting.mount(canvas,controller.signal)
    player.resize({widthCss:width,heightCss:height,dpr:1},{motion:'full',renderScale:1})
    if(canvas.width!==width || canvas.height!==height) throw Error('Unexpected backing size')
    try {
      for(let i=0;i<total;i++) {
        const frame=painting.timeline.at(start+i*step)
        if(frame.signals.clogged!==(i<15*fps)) throw Error('Unexpected flush frame '+i)
        player.draw(frame)
        const timestamp=Math.round(i*1e6/fps)
        const picture=new VideoFrame(canvas,{timestamp,duration:Math.round((i+1)*1e6/fps)-timestamp})
        encoder.encode(picture,{keyFrame:i%48===0})
        picture.close()
        if((i+1)%12===0 || i===total-1) {
          await encoder.flush()
          if(failure) throw failure
          await window.pushFrames(packets.splice(0))
        }
      }
    } finally {
      controller.abort()
      player.dispose()
      if(encoder.state!=='closed') encoder.close()
    }
  },{width,height,fps,start,step,total})
  assert.equal(frames.length,total)
  const movie=mux(frames,width,height,fps)
  // Check the finished container in a real decoder before writing the file.
  const playback=await browser.newPage()
  await playback.route('**/*',route=>route.fulfill({body:movie,contentType:'video/webm'}))
  const meta=await playback.evaluate(async()=>{
    const video=document.createElement('video')
    video.src='http://127.0.0.1/video.webm'
    await new Promise((resolve,reject)=>{
      video.onloadeddata=resolve
      video.onerror=()=>reject(Error(video.error.message))
    })
    return [video.videoWidth,video.videoHeight,video.duration]
  })
  assert.deepEqual(meta.slice(0,2),[width,height])
  assert(Math.abs(meta[2]-total/fps)<.003)
  if(!check) writeFileSync(new URL('../evidence/motion.webm',import.meta.url),movie)
  console.log('PASS VP9',frames.length,'frames,',movie.length,'bytes, decoded',meta,'ended',new Date().toISOString())
} finally {await browser.close()}
