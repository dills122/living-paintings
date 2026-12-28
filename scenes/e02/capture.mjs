// Local capture and playback test. This file is never bundled into the scene.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { readFile, writeFile } from 'node:fs/promises'
import manifest from './manifest.json' with {type:'json'}

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const root=new URL(process.argv[2])
assert.equal(root.hostname,'127.0.0.1')
assert.equal(root.search,'')
const movie=manifest.motion
const file=new URL(movie.file,import.meta.url)
const {width,height,fps,seconds}=movie
const start=Date.parse(movie.startUTC)
const epoch=Date.parse(manifest.epoch)
const count=fps*seconds
assert.equal(start+seconds*1000*manifest.speed,Date.parse(movie.endExclusiveUTC))

// Compact WebM container for a single VP9 track. Each two-second cluster
// begins with a full keyframe. Cue positions are relative to the segment.
function uint(n) {
  let w=1
  while(n>=2**(8*w))w++
  const buf=Buffer.alloc(w)
  buf.writeUIntBE(n,0,w)
  return buf
}
function element(tag,...parts) {
  const body=Buffer.concat(parts)
  let w=1
  while(body.length>=2**(w*7)-1)w++
  const size=uint(2**(7*w)+body.length)
  return Buffer.concat([uint(tag),size,body])
}
const num=(tag,n)=>element(tag,uint(n))
const str=(tag,s)=>element(tag,Buffer.from(s))
function webm(frames) {
  const doc=element(0x1a45dfa3,num(0x4286,1),num(0x42f7,1),num(0x42f2,4),num(0x42f3,8),
    str(0x4282,'webm'),num(0x4287,4),num(0x4285,2))
  const duration=Buffer.alloc(8)
  duration.writeDoubleBE(seconds*1000)
  const info=element(0x1549a966,num(0x2ad7b1,1000000),element(0x4489,duration),
    str(0x4d80,'Canvas'),str(0x5741,'WebCodecs'))
  const tracks=element(0x1654ae6b,element(0xae,num(0xd7,1),num(0x73c5,1),
    num(0x83,1),num(0x9c,0),str(0x86,'V_VP9'),num(0x23e383,Math.round(1e9/fps)),
    element(0xe0,num(0xb0,width),num(0xba,height))))
  let position=info.length+tracks.length
  const clusters=[],cues=[]
  assert.equal(frames.length,count)
  for(let i=0;i<count;i+=2*fps){
    const base=Math.round(i*1000/fps)
    const blocks=[]
    assert.ok(frames[i].key)
    for(let j=i;j<Math.min(i+2*fps,count);j++){
      const frame=frames[j]
      assert.equal(frame.ts,Math.round(j*1e6/fps))
      const tag=Buffer.from([0x81,0,0,frame.key?0x80:0])
      tag.writeInt16BE(Math.round(frame.ts/1000)-base,1)
      blocks.push(element(0xa3,tag,Buffer.from(frame.bytes,'base64')))
    }
    const cluster=element(0x1f43b675,num(0xe7,base),...blocks)
    clusters.push(cluster)
    cues.push(element(0xbb,num(0xb3,base),element(0xb7,num(0xf7,1),num(0xf1,position))))
    position+=cluster.length
  }
  return Buffer.concat([doc,element(0x18538067,info,tracks,...clusters,element(0x1c53bb6b,...cues))])
}

async function record(page) {
  // Drive only the studio's wall time and RAF deliveries. Leave its seed,
  // current-world lookup, environment, event handling and drawing unchanged.
  await page.addInitScript(({epoch,start,speed,fps})=>{
    let now=epoch+(start-epoch)/speed, next=0
    const frames=new Map()
    Date.now=()=>now
    window.requestAnimationFrame=fn=>{frames.set(++next,fn);return next}
    window.cancelAnimationFrame=id=>frames.delete(id)
    window.stepStudio=i=>{
      const world=start+i*speed*1000/fps
      // The sub-millisecond bias compensates for binary rounding when the
      // host floors elapsed wall milliseconds times the speed.
      now=epoch+(world-epoch)/speed+.001
      if(epoch+Math.floor((now-epoch)*speed)!==world)throw Error('time quantization')
      const ready=[...frames.values()]
      frames.clear()
      if(!ready.length)throw Error('host did not schedule a frame')
      for(const fn of ready)fn(100000+Math.ceil(1000/fps)*i)
    }
  },{epoch,start,speed:manifest.speed,fps})
  page.on('pageerror',e=>console.error(String(e)))
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  const response=await page.goto(root.href)
  assert.ok(response.ok())
  await page.waitForFunction(([w,h])=>{
    const c=document.querySelector('canvas')
    return c?.width===w&&c?.height===h
  },[width,height],{polling:60,timeout:4500})
  const stamp=new Date().toISOString()
  console.log('Started recording at wall UTC',stamp,'from world UTC',movie.startUTC)
  const result=await page.evaluate(async ({count,width,height,fps})=>{
    const canvas=document.querySelector('canvas')
    if(canvas.width!==width||canvas.height!==height)throw Error('unexpected canvas size')
    const chunks=[]
    const samples=[]
    let failure
    const encoder=new VideoEncoder({
      output(chunk) {
        const data=new Uint8Array(chunk.byteLength)
        chunk.copyTo(data)
        let s=''
        for(let j=0;j<data.length;j+=16384)s+=String.fromCharCode(...data.subarray(j,j+16384))
        chunks.push({ts:chunk.timestamp,key:chunk.type==='key',bytes:btoa(s)})
      },
      error(e){failure=e}
    })
    encoder.configure({codec:'vp09.00.41.08',width,height,bitrate:8000000,
      framerate:fps,latencyMode:'realtime'})
    for(let i=0;i<count;i++){
      if(failure)throw failure
      window.stepStudio(i)
      if(i===30||i===288)samples.push(canvas.toDataURL().split(',')[1])
      const timestamp=Math.round(i*1e6/fps)
      const frame=new VideoFrame(canvas,{timestamp,duration:Math.round((i+1)*1e6/fps)-timestamp})
      encoder.encode(frame,{keyFrame:(i%(2*fps)===0)})
      frame.close()
      while(encoder.encodeQueueSize>3)
        await new Promise(ok=>encoder.addEventListener('dequeue',ok,{once:true}))
    }
    await encoder.flush()
    encoder.close()
    if(failure)throw failure
    return {samples,chunks}
  },{count,width,height,fps})
  for(const [i,label] of ['before','during'].entries()){
    const proof=await readFile(new URL('./evidence/'+label+'.png',import.meta.url))
    assert.ok(Buffer.from(result.samples[i],'base64').equals(proof),'capture deviated at '+label)
  }
  console.log('Both in-range PNGs match the source frames exactly.')
  return webm(result.chunks)
}

// Seek using the browser's normal WebM decoder. Also compare decoded
// luminance and colour with the full-size proofs at 1.25 and 12 seconds.
async function check(browser,video) {
  const p=await browser.newPage({viewport:{width,height}})
  const images=await Promise.all(['before','during'].map(async name=>
    'data:image/png;base64,'+(await readFile(new URL('./evidence/'+name+'.png',import.meta.url))).toString('base64')))
  await p.route(root.href,route=>route.fulfill({body:'<!doctype html><body></body>',contentType:'text/html'}))
  await p.route(root.href+'movie',route=>route.fulfill({body:video,contentType:'video/webm'}))
  await p.goto(root.href)
  const result=await p.evaluate(async images=>{
    const v=document.createElement('video')
    const wait=event=>new Promise((ok,fail)=>{
      v.addEventListener(event,ok,{once:true})
      v.addEventListener('error',()=>fail(new Error(v.error?.message)),{once:true})
    })
    const loaded=wait('loadeddata')
    v.src=URL.createObjectURL(await (await fetch('/movie')).blob())
    await loaded
    const c=document.createElement('canvas')
    c.width=v.videoWidth
    c.height=v.videoHeight
    const ctx=c.getContext('2d',{willReadFrequently:true})
    const errors=[]
    for(const [i,t] of [1.26,12.01,29.95].entries()){
      const seek=wait('seeked')
      v.currentTime=t
      await seek
      ctx.drawImage(v,0,0)
      if(!images[i])continue
      const sample=ctx.getImageData(0,0,c.width,c.height).data
      const img=new Image()
      img.src=images[i]
      await img.decode()
      ctx.drawImage(img,0,0)
      const ref=ctx.getImageData(0,0,c.width,c.height).data
      let sum=0
      for(let j=0;j<ref.length;j++)sum+=Math.abs(ref[j]-sample[j])
      errors.push(sum/(c.width*c.height*3))
    }
    return {duration:v.duration,width:v.videoWidth,height:v.videoHeight,errors,
      audio:v.captureStream().getAudioTracks().length}
  },images)
  console.log('WebM metadata and mean RGB error',result)
  assert.equal(result.width,width)
  assert.equal(result.height,height)
  assert.equal(result.audio,0)
  assert.ok(Math.abs(result.duration-seconds)<.01)
  assert.ok(result.errors.every(e=>e<9))
  await p.close()
}

const browser=await chromium.launch({headless:true})
try {
  const make=process.argv.includes('--record')
  let bytes
  if(make){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
    bytes=await record(page)
    await page.close()
  }else{
    bytes=await readFile(file)
  }
  await check(browser,bytes)
  if(make)await writeFile(file,bytes)
  console.log('PASS',bytes.length,'bytes')
} finally {
  await browser.close()
}
