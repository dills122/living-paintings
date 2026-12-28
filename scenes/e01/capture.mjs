// No web server required. Bundle the production scene in memory with the
// studio's own runtime. All browser resources are private loopback fixtures.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {readFile,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'
import {webm} from './webm.mjs'
import manifest from './manifest.json' with {type:'json'}

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const dir=fileURLToPath(new URL('.',import.meta.url))
const file=new URL('./evidence/motion.webm',import.meta.url)
const start='2026-12-28T01:22:00Z'
const verifyOnly=process.argv.includes('--verify')
const probe=process.argv.includes('--probe')
const fps=24,width=1280,height=800,count=probe?12:720
const settings={start,fps,width,height,count,speed:manifest.speed}
const url='http://127.0.0.1/'
const bundle=await build({
  stdin:{contents:`
    import {mount} from './index.js'
    import world from './world.js'
    import manifest from './manifest.json'
    import {buildWorld} from '../../jam/runtime.js'
    window.studio={mount,world:buildWorld(manifest,world)}
  `,resolveDir:dir},
  write:false,bundle:true,platform:'browser',format:'iife'
})
const frames=[]
const browser=await chromium.launch({headless:true})
console.log('Chromium',browser.version(),settings)
let bytes
try {
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  await page.route('**/*',route=>{
    const href=route.request().url()
    if(href===url) return route.fulfill({contentType:'text/html',body:'<!doctype html><canvas></canvas>'})
    if(href===url+'motion.webm' && bytes) {
      return route.fulfill({contentType:'video/webm',body:bytes})
    }
    return route.abort()
  })
  await page.goto(url)
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  await page.exposeFunction('receiveFrames',batch=>{
    for(const [key,pts,b64] of batch) frames.push({key,pts,data:Buffer.from(b64,'base64')})
    if(frames.length%120===0) console.log(frames.length,'frames',new Date().toISOString())
  })
  if(verifyOnly) {
    bytes=await readFile(file)
  } else {
    console.log('Encoding started',new Date().toISOString())
    await page.evaluate(async ({fps,width,height,count,start,speed})=>{
      const canvas=document.querySelector('canvas')
      const ctl=new AbortController()
      const player=await studio.mount(canvas,ctl.signal)
      player.resize({widthCss:width,heightCss:height,dpr:1},{renderScale:1,motion:'full'})
      const config={codec:'vp09.00.31.08',width,height,framerate:fps,bitrate:6400000,
        latencyMode:'realtime',bitrateMode:'variable'}
      if(!(await VideoEncoder.isConfigSupported(config)).supported) throw Error('VP9 unavailable')
      let failure, batch=[]
      const encoder=new VideoEncoder({
        output(chunk){
          const buf=new Uint8Array(chunk.byteLength)
          chunk.copyTo(buf)
          let str=''
          for(let j=0;j<buf.length;j+=16384) str+=String.fromCharCode(...buf.subarray(j,j+16384))
          batch.push([chunk.type==='key',chunk.timestamp,btoa(str)])
        },
        error(e){failure=e}
      })
      const send=async()=>{
        const payload=batch
        batch=[]
        if(payload.length) await window.receiveFrames(payload)
      }
      encoder.configure(config)
      try {
        for(let i=0;i<count;i++){
          if(failure) throw failure
          const time=Date.parse(start)+Math.floor(i*1000*speed/fps)
          player.draw(studio.world.at(time))
          const timestamp=Math.round(i*1e6/fps)
          const frame=new VideoFrame(canvas,{timestamp,duration:Math.round((i+1)*1e6/fps)-timestamp})
          encoder.encode(frame,{keyFrame:i%(fps*2)===0})
          frame.close()
          if((i+1)%(fps*2)===0) {
            await encoder.flush()
            await send()
          } else if(encoder.encodeQueueSize>5) {
            await new Promise(resolve=>encoder.addEventListener('dequeue',resolve,{once:true}))
          }
        }
        await encoder.flush()
        await send()
        if(failure) throw failure
      } finally {
        if(encoder.state!=='closed') encoder.close()
        ctl.abort()
        player.dispose()
      }
    },settings)
    assert.equal(frames.length,count)
    bytes=webm(frames,settings)
    console.log('Silent VP9',frames.length,'frames',bytes.length,'bytes',new Date().toISOString())
  }

  // Decode through Chromium's WebM demuxer and compare independently rendered
  // world instants to actual video pixels near the start, middle and end.
  const result=await page.evaluate(async ({width,height,count,start,speed,fps})=>{
    const video=document.createElement('video')
    video.muted=true
    function once(type) {
      return new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(Error('Timed out waiting for '+type)),12000)
        video.addEventListener(type,()=>{clearTimeout(timeout);resolve()},{once:true})
        video.onerror=()=>reject(Error('WebM error: '+video.error.message))
      })
    }
    document.body.append(video)
    const initial=new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('No initial frame')),12000)
      video.requestVideoFrameCallback(()=>{clearTimeout(timeout);resolve()})
    })
    const ready=once('loadeddata')
    const blob=await (await fetch('motion.webm')).blob()
    video.src=URL.createObjectURL(blob)
    await ready
    await initial
    const a=document.createElement('canvas')
    a.width=width;a.height=height
    const ca=a.getContext('2d',{willReadFrequently:true})
    const cv=document.querySelector('canvas')
    const ctl=new AbortController()
    const player=await studio.mount(cv,ctl.signal)
    player.resize({widthCss:width,heightCss:height,dpr:1},{renderScale:1,motion:'full'})
    const cb=cv.getContext('2d')
    const errors=[]
    for(const i of [0,count/2,count-1]){
      if(i){
        const done=once('seeked')
        const decoded=new Promise((resolve,reject)=>{
          const limit=setTimeout(()=>reject(Error('No decoded frame '+i)),8000)
          video.requestVideoFrameCallback((_,info)=>{clearTimeout(limit);resolve(info.mediaTime)})
        })
        video.currentTime=(i+.4)/fps
        await done
        const tag=await decoded
        if(Math.abs(tag-i/fps)>.001) throw Error('Seeked '+tag+' expected '+i/fps)
      }
      ca.drawImage(video,0,0)
      player.draw(studio.world.at(Date.parse(start)+Math.floor(i*1000*speed/fps)))
      const p=ca.getImageData(0,0,width,height).data
      const q=cb.getImageData(0,0,width,height).data
      let sum=0
      for(let j=0;j<p.length;j++) sum+=Math.abs(p[j]-q[j])
      errors.push(+(sum/(3*width*height)).toFixed(3))
    }
    ctl.abort()
    player.dispose()
    const meta={width:video.videoWidth,height:video.videoHeight,duration:video.duration,
      hasAudio:video.captureStream().getAudioTracks().length!==0,errors}
    URL.revokeObjectURL(video.src)
    return meta
  },settings)
  console.log('Decoded',result)
  assert.equal(result.width,width)
  assert.equal(result.height,height)
  assert.ok(Math.abs(result.duration-count/fps)<.002)
  assert.ok(!result.hasAudio)
  assert.ok(result.errors.every(e=>e<7))
  if(!probe&&!verifyOnly) await writeFile(file,bytes)
  console.log('PASS',probe?'probe only':verifyOnly?'verification':'evidence/motion.webm')
} finally {
  await browser.close()
}
