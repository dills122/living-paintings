// Optional motion evidence check for the private studio preview.
// No part of this file is imported by the painting.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const {join} = require('node:path')
const {chromium} = require('playwright')
const manifest = require('./manifest.json')
const [address,mode='--verify'] = process.argv.slice(2)
const base = new URL(address)
assert.ok(['localhost','127.0.0.1'].includes(base.hostname))
assert.ok(['--verify','--capture','--probe'].includes(mode))
const output = join(__dirname,'evidence','motion.webm')
const startUTC = '2026-12-28T06:57:00Z'
const fps = 24
const count = mode==='--probe' ? 12 : 30*fps
const viewport = {width:1280,height:800}

// Minimal single-track WebM writer. Offsets are relative to the Segment
// payload. Every cluster starts with a keyframe and has its own cue.
function number(n) {
  const size = Math.max(1,Math.ceil(Math.log2(n+1)/8))
  const bytes = Buffer.alloc(size)
  bytes.writeUIntBE(n,0,size)
  return bytes
}
function element(id,...parts) {
  const body = Buffer.concat(parts.map(part => typeof part==='number' ? number(part) : Buffer.from(part)))
  const len = body.length
  let size = 1
  while(len>=2**(7*size)-1) size++
  const vint = Buffer.alloc(size)
  vint.writeUIntBE(2**(7*size)+len,0,size)
  return Buffer.concat([number(id),vint,body])
}
function webm(chunks) {
  const e=element
  const header=e(0x1a45dfa3,e(0x4286,1),e(0x42f7,1),e(0x42f2,4),e(0x42f3,8),
    e(0x4282,'webm'),e(0x4287,2),e(0x4285,2))
  const duration=Buffer.alloc(8)
  duration.writeDoubleBE(count*1000/fps)
  const info=e(0x1549a966,e(0x2ad7b1,1000000),e(0x4489,duration),
    e(0x4d80,'WebCodecs'),e(0x5741,'WebCodecs'))
  const video=e(0xe0,e(0xb0,viewport.width),e(0xba,viewport.height))
  const tracks=e(0x1654ae6b,e(0xae,e(0xd7,1),e(0x73c5,1),e(0x83,1),
    e(0x9c,0),e(0x86,'V_VP9'),e(0x23e383,Math.round(1e9/fps)),video))
  const sections = [info,tracks]
  const cues=[]
  let offset=info.length+tracks.length
  for(let i=0;i<chunks.length;){
    const time=Math.round(chunks[i].time/1000)
    assert.ok(chunks[i].key)
    const blocks=[e(0xe7,time)]
    do{
      const c=chunks[i]
      assert.equal(c.time,Math.round(i*1e6/fps))
      const h=Buffer.from([0x81,0,0,c.key?128:0])
      h.writeInt16BE(Math.round(c.time/1000)-time,1)
      blocks.push(e(0xa3,h,Buffer.from(c.bytes,'base64')))
      i++
    }while(i<chunks.length && !chunks[i].key)
    const cluster=e(0x1f43b675,...blocks)
    sections.push(cluster)
    cues.push(e(0xbb,e(0xb3,time),e(0xb7,e(0xf7,1),e(0xf1,offset))))
    offset+=cluster.length
  }
  sections.push(e(0x1c53bb6b,...cues))
  return Buffer.concat([header,e(0x18538067,...sections)])
}

async function capture(page){
  const epoch=Date.parse(manifest.epoch)
  const start=Date.parse(startUTC)
  const speed=manifest.speed
  // Isolate the host clock from the speed of the encoder. The fractional
  // 0.25 ms guard is discarded by the studio's integer world clock.
  await page.addInitScript(({epoch,start,speed,fps})=>{
    let wall,callback,sequence=0
    const setTime=i=>{
      const world=start+i*(speed*1000/fps)
      wall=epoch+(world-epoch+.25)/speed
      if(epoch+Math.floor((wall-epoch)*speed)!==world) throw Error('world time mismatch')
    }
    setTime(0)
    Date.now=()=>wall
    window.requestAnimationFrame=f=>{callback=f;return ++sequence}
    window.cancelAnimationFrame=id=>{if(id===sequence)callback=null}
    window.seekFrame=i=>{
      setTime(i)
      if(!callback)throw Error('no studio frame pending')
      const fn=callback
      callback=null
      fn(1e6+i*42)
      if(!callback)throw Error('unexpected end of preview')
    }
  },{epoch,start,speed,fps})
  await page.goto(base.href)
  await page.waitForFunction(()=>document.querySelector('canvas').width===1280,null,{polling:100})
  const middle=Date.parse(manifest.reviewUTC[1])
  const expected=fs.readFileSync(join(__dirname,'evidence','during.png')).toString('base64')
  const chunks=await page.evaluate(async({count,fps,middle,start,speed,expected})=>{
    const canvas=document.querySelector('canvas')
    const result=[]
    const config={codec:'vp09.00.31.08',width:canvas.width,height:canvas.height,
      bitrate:9000000,framerate:fps,latencyMode:'realtime',bitrateMode:'variable'}
    if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('VP9 unavailable')
    let failure
    const encoder=new VideoEncoder({
      output(chunk) {
        const data=new Uint8Array(chunk.byteLength)
        chunk.copyTo(data)
        let block=''
        for(let k=0;k<data.length;k+=8192)block+=String.fromCharCode(...data.subarray(k,k+8192))
        result.push({key:chunk.type==='key',time:chunk.timestamp,bytes:btoa(block)})
      },error(e){failure=e}
    })
    encoder.configure(config)
    const tick=i=>Math.round(i*1e6/fps)
    for(let i=0;i<count;i++){
      window.seekFrame(i)
      if(start+i*speed*1000/fps===middle && canvas.toDataURL().split(',')[1]!==expected)
        throw Error('Impact did not match the fixed PNG before encoding')
      const frame=new VideoFrame(canvas,{timestamp:tick(i),duration:tick(i+1)-tick(i)})
      encoder.encode(frame,{keyFrame:i%(fps*2)===0})
      frame.close()
      while(encoder.encodeQueueSize>2 && !failure) await new Promise(resolve=>setTimeout(resolve,4))
      if(failure)throw failure
    }
    await encoder.flush()
    encoder.close()
    return result
  },{count,fps,middle,start,speed,expected})
  assert.equal(chunks.length,count)
  console.log('Encoded',count,'frames from',startUTC,'at',speed+'x')
  return webm(chunks)
}

async function verify(page,bytes) {
  if(!page.url().startsWith(base.origin))await page.goto(base.href+'?at='+manifest.reviewUTC[0])
  const info=await page.evaluate(async({b64,count,fps})=>{
    const bytes=Uint8Array.from(atob(b64),x=>x.charCodeAt(0))
    const url=URL.createObjectURL(new Blob([bytes],{type:'video/webm'}))
    const movie=document.createElement('video')
    const wait=event=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('timeout '+event)),10000)
      movie.addEventListener(event,()=>{clearTimeout(timer);resolve()},{once:true})
      movie.onerror=()=>reject(Error(movie.error.message))
    })
    const ready=wait('loadeddata')
    movie.src=url
    await ready
    const canvas=document.createElement('canvas')
    canvas.width=320
    canvas.height=200
    const c=canvas.getContext('2d')
    const samples=new Set()
    for(const n of [1,Math.min(Math.floor(count/2),7*fps),count-1]){
      const done=wait('seeked')
      movie.currentTime=(n+.25)/fps
      await done
      c.drawImage(movie,0,0,320,200)
      samples.add(canvas.toDataURL())
    }
    URL.revokeObjectURL(url)
    return {width:movie.videoWidth,height:movie.videoHeight,seconds:movie.duration,distinct:samples.size}
  },{b64:bytes.toString('base64'),count,fps})
  console.log('Decoded',info,bytes.length,'bytes')
  assert.equal(info.width,viewport.width)
  assert.equal(info.height,viewport.height)
  assert.ok(Math.abs(info.seconds-count/fps)<.001)
  assert.equal(info.distinct,3)
}

async function main(){
  const browser=await chromium.launch({headless:true})
  try{
    const page=await browser.newPage({viewport,deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const bytes=mode==='--verify'?fs.readFileSync(output):await capture(page)
    await verify(page,bytes)
    assert.deepEqual(errors,[])
    if(mode==='--capture')fs.writeFileSync(output,bytes,{flag:'wx'})
    console.log('PASS ·',mode)
  }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})

