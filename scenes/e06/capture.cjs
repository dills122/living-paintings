// Reproduce the silent review clip from the local studio. Neither the
// production renderer nor its world definition needs a recording mode.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const {readFileSync,writeFileSync}=require('node:fs')
const manifest=require('./manifest.json')
const port=Number(process.argv[2])
const mode=process.argv[3]||'verify'
const fps=24, seconds=30, count=seconds*fps
const start='2026-12-28T08:12:00Z'
const file=__dirname+'/evidence/motion.webm'

// A small single-track WebM writer. Every two seconds a fresh key frame
// starts a cluster and has its own cue. Timecodes have 100 microsecond units.
function uint(n,width=1) {
  while(n>=256**width)width++
  const b=Buffer.alloc(width)
  b.writeUIntBE(n,0,width)
  return b
}
function float(n) {
  const b=Buffer.alloc(8)
  b.writeDoubleBE(n)
  return b
}
function el(id,...parts) {
  const data=Buffer.concat(parts.map(p=>typeof p==='string'?Buffer.from(p):p))
  let size=1
  while(data.length>=2**(7*size)-1)size++
  return Buffer.concat([Buffer.from(id,'hex'),uint(2**(7*size)+data.length,size),data])
}
function mux(chunks,frames) {
  assert.equal(chunks.length,frames)
  const header=el('1a45dfa3',el('4286',uint(1)),el('42f7',uint(1)),el('42f2',uint(4)),
    el('42f3',uint(8)),el('4282','webm'),el('4287',uint(4)),el('4285',uint(2)))
  const info=el('1549a966',el('2ad7b1',uint(100000)),el('4489',float(frames*10000/fps)),
    el('4d80','WebCodecs'),el('5741','WebCodecs'))
  const tracks=el('1654ae6b',el('ae',el('d7',uint(1)),el('73c5',uint(1)),el('83',uint(1)),
    el('9c',uint(0)),el('86','V_VP9'),el('23e383',uint(Math.round(1e9/fps))),
    el('e0',el('b0',uint(1280)),el('ba',uint(800)))))
  let offset=info.length+tracks.length
  const clusters=[], cues=[]
  for(let i=0;i<frames;i+=fps*2){
    const begin=Math.round(i*10000/fps)
    assert.ok(chunks[i].key)
    const blocks=[]
    for(let j=i;j<Math.min(frames,i+fps*2);j++){
      const {key,timestamp,bytes}=chunks[j]
      assert.equal(timestamp,Math.round(j*1e6/fps))
      const delta=Math.round(j*10000/fps)-begin
      blocks.push(el('a3',uint(129),uint(delta,2),uint(key?128:0),Buffer.from(bytes,'base64')))
    }
    const cluster=el('1f43b675',el('e7',uint(begin)),...blocks)
    clusters.push(cluster)
    cues.push(el('bb',el('b3',uint(begin)),el('b7',el('f7',uint(1)),el('f1',uint(offset)))))
    offset+=cluster.length
  }
  return Buffer.concat([header,el('18538067',info,tracks,...clusters,el('1c53bb6b',...cues))])
}

async function prepare(page,base){
  await page.addInitScript(({origin,first,speed,fps})=>{
    let wall=origin+(first-origin)/speed
    let token=0
    const queue=new Map()
    Date.now=()=>wall
    window.requestAnimationFrame=fn=>{queue.set(++token,fn);return token}
    window.cancelAnimationFrame=id=>queue.delete(id)
    // Separate scheduling timestamps from the wall time sampled by the
    // engine. One tick per movie frame, even if encoding runs slowly.
    let next=1000000
    window.paintFrame=index=>{
      const instant=first+Math.round(index*1000*speed/fps)
      wall=origin+(instant-origin)/speed
      // Correct a possible sub-millisecond rounding error in the wall clock.
      if(origin+Math.floor((wall-origin)*speed)<instant) wall+=.0005
      if(origin+Math.floor((wall-origin)*speed)!==instant)throw Error('Unrepresentable instant')
      const callbacks=[...queue.values()]
      if(!callbacks.length)throw Error('The live preview did not schedule its next frame')
      queue.clear()
      next+=100
      callbacks.forEach(fn=>fn(next))
      return document.querySelector('canvas')
    }
  },{origin:Date.parse(manifest.epoch),first:Date.parse(start),speed:manifest.speed,fps})
  await page.goto(base)
  await page.waitForFunction(()=>document.querySelector('canvas')?.width===1280,null,{polling:50})
}

async function encode(page,frames) {
  const chunks=await page.evaluate(async({frames,fps})=>{
    const output=[]
    let failure
    const encoder=new VideoEncoder({
      output(chunk){
        const a=new Uint8Array(chunk.byteLength)
        chunk.copyTo(a)
        let s=''
        for(let i=0;i<a.length;i+=16384)s+=String.fromCharCode(...a.subarray(i,i+16384))
        output.push({key:chunk.type==='key',timestamp:chunk.timestamp,bytes:btoa(s)})
      },
      error(e){failure=e}
    })
    encoder.configure({codec:'vp09.00.41.08',width:1280,height:800,framerate:fps,
      bitrate:9000000,latencyMode:'realtime',hardwareAcceleration:'prefer-software'})
    for(let i=0;i<frames;i++){
      while(encoder.encodeQueueSize>3&&!failure)await new Promise(done=>setTimeout(done,4))
      if(failure)throw failure
      const canvas=window.paintFrame(i)
      const timestamp=Math.round(1e6*i/fps)
      const frame=new VideoFrame(canvas,{timestamp,duration:Math.round(1e6*(i+1)/fps)-timestamp})
      encoder.encode(frame,{keyFrame:i%(2*fps)===0})
      frame.close()
      if(i%120===119)console.log(i+1+' frames submitted')
    }
    await encoder.flush()
    if(failure)throw failure
    encoder.close()
    return output
  },{frames,fps})
  return mux(chunks,frames)
}

async function verify(page,base,bytes,frames) {
  const url=base+'private-motion.webm'
  await page.route(url,route=>route.fulfill({status:200,contentType:'video/webm',body:bytes}))
  const metrics=await page.evaluate(async({url,frames,fps})=>{
    const file=await (await fetch(url)).blob()
    const src=URL.createObjectURL(file)
    const video=document.createElement('video')
    video.muted=true
    const on=event=>new Promise((done,fail)=>{
      video.addEventListener(event,done,{once:true})
      video.onerror=()=>fail(Error(video.error.message))
    })
    const ready=on('loadeddata')
    video.src=src
    await ready
    const tmp=document.createElement('canvas')
    tmp.width=320;tmp.height=200
    const ctx=tmp.getContext('2d',{willReadFrequently:true})
    function image(element) {
      ctx.drawImage(element,0,0,tmp.width,tmp.height)
      return ctx.getImageData(0,0,tmp.width,tmp.height).data
    }
    function difference(a,b) {
      let sum=0
      for(let i=0;i<a.length;i+=4)for(let j=0;j<3;j++)sum+=Math.abs(a[i+j]-b[i+j])
      return sum/(a.length*.75)
    }
    const errors=[]
    let first,last
    for(const i of [0,Math.floor(frames*.3),Math.floor(frames*.6),frames-1]){
      const sought=on('seeked')
      video.currentTime=(i+.25)/fps
      await sought
      const data=image(video)
      if(!i)first=data
      last=data
      errors.push(difference(data,image(window.paintFrame(i))))
    }
    URL.revokeObjectURL(src)
    return {width:video.videoWidth,height:video.videoHeight,duration:video.duration,
      errors,change:difference(first,last),audioBytes:video.webkitAudioDecodedByteCount||0}
  },{url,frames,fps})
  console.log('Decoded',metrics)
  assert.equal(metrics.width,1280)
  assert.equal(metrics.height,800)
  assert.ok(Math.abs(metrics.duration-frames/fps)<.002)
  assert.equal(metrics.audioBytes,0)
  assert.ok(Math.max(...metrics.errors)<8,'The clip must match the rendered scene')
  assert.ok(metrics.change>.02,'The clip must move')
}

async function main() {
  assert(port>=1&&port<=65535)
  assert(['capture','verify','probe'].includes(mode))
  const base='http://127.0.0.1:'+port+'/'
  const browser=await chromium.launch({headless:true})
  const errors=[]
  try {
    const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1})
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.on('console',msg=>console.log(msg.text().slice(0,120)))
    await prepare(page,base)
    const frames=mode==='probe'?12:count
    console.log('World start',start,'speed',manifest.speed,'UTC run',new Date().toISOString())
    const bytes=mode==='verify'?readFileSync(file):await encode(page,frames)
    await verify(page,base,bytes,frames)
    assert.deepEqual(errors,[])
    if(mode==='capture')writeFileSync(file,bytes)
    console.log('PASS',mode,frames,'frames',bytes.length,'bytes')
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

