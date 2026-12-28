// Minimal single-track WebM for browser-encoded VP8 frames.
// Every key frame begins a seekable cluster. Timestamps are in milliseconds.
const assert=require('node:assert/strict')
const fs=require('node:fs/promises')
const path=require('node:path')
const { chromium }=require(process.env.PLAYWRIGHT || 'playwright')

const origin=new URL(process.argv[2])
assert.equal(origin.hostname,'127.0.0.1')
origin.search=''
const test=process.argv[3]==='check'
const settings={
  width:1280, height:800, fps:24, count:test ? 24 : 720,
  start:'2026-12-28T01:31:00.000Z'
}

function uint(value) {
  let hex=value.toString(16)
  if(hex.length%2) hex='0'+hex
  return Buffer.from(hex,'hex')
}

function lengthTag(n) {
  for(let size=1;size<=5;size++) {
    if(n<2**(7*size)-1) return uint(n+2**(7*size))
  }
  throw Error('WebM element too large')
}

function item(id,contents) {
  const payload=Array.isArray(contents) ? Buffer.concat(contents)
    : typeof contents==='number' ? uint(contents) : Buffer.from(contents)
  return Buffer.concat([uint(id),lengthTag(payload.length),payload])
}

function webm(packets) {
  const {width,height,fps,count}=settings
  assert.equal(packets.length,count)
  const header=item(0x1a45dfa3,[
    item(0x4286,1),item(0x42f7,1),item(0x42f2,4),item(0x42f3,8),
    item(0x4282,'webm'),item(0x4287,4),item(0x4285,2)
  ])
  const duration=Buffer.alloc(8)
  duration.writeDoubleBE(count*1000/fps)
  const info=item(0x1549a966,[
    item(0x2ad7b1,1000000),item(0x4489,duration),
    item(0x4d80,'WebM'),item(0x5741,'WebCodecs')
  ])
  const tracks=item(0x1654ae6b,[item(0xae,[
    item(0xd7,1),item(0x73c5,1),item(0x83,1),item(0x9c,0),
    item(0x86,'V_VP8'),item(0x23e383,Math.round(1e9/fps)),
    item(0xe0,[item(0xb0,width),item(0xba,height)])
  ])])
  const clusters=[],cues=[]
  let blocks=[],time=0,pos=info.length+tracks.length
  function flush() {
    if(!blocks.length) return
    const cluster=item(0x1f43b675,[item(0xe7,time),...blocks])
    cues.push(item(0xbb,[item(0xb3,time),item(0xb7,[item(0xf7,1),item(0xf1,pos)])]))
    clusters.push(cluster)
    blocks=[]
    pos+=cluster.length
  }
  for(const [i,packet] of packets.entries()) {
    assert.equal(packet.us,Math.round(i*1e6/fps))
    const stamp=Math.round(packet.us/1000)
    if(packet.key) { flush(); time=stamp }
    const tag=Buffer.from([0x81,0,0,packet.key?0x80:0])
    tag.writeInt16BE(stamp-time,1)
    blocks.push(item(0xa3,[tag,packet.data]))
  }
  flush()
  return Buffer.concat([header,item(0x18538067,[info,tracks,...clusters,item(0x1c53bb6b,cues)])])
}

// Only the capture page has its wall clock held. The studio still owns
// worldTime, requestAnimationFrame, the device size and the draw call.
async function sample(page) {
  const packets=[]
  await page.exposeFunction('sendGroup',group=>{
    for(const p of group) packets.push({...p,data:Buffer.from(p.data,'base64')})
    console.log('Encoded',packets.length,'frames')
  })
  await page.addInitScript(start=>{
    window.sampleTime=Date.parse(start)
    Date.now=()=>window.sampleTime
    const proto=CanvasRenderingContext2D.prototype
    const reset=proto.resetTransform
    proto.resetTransform=function(...args) {
      if(this.canvas.isConnected) window.drawnAt=Date.now()
      return reset.apply(this,args)
    }
  },settings.start)
  await page.goto(origin.href)
  await page.waitForFunction(()=>window.drawnAt===window.sampleTime)
  await page.evaluate(async ({width,height,fps,count,start})=>{
    const canvas=document.querySelector('canvas')
    if(canvas.width!==width || canvas.height!==height) throw Error('Unexpected capture dimensions')
    const config={codec:'vp8',width,height,framerate:fps,bitrate:9000000,latencyMode:'quality'}
    if(!(await VideoEncoder.isConfigSupported(config)).supported) throw Error('No VP8 encoder')
    let error
    let chunks=[]
    const encoder=new VideoEncoder({
      output(chunk) {
        const bytes=new Uint8Array(chunk.byteLength)
        chunk.copyTo(bytes)
        let text=''
        for(let i=0;i<bytes.length;i+=8192) text+=String.fromCharCode(...bytes.subarray(i,i+8192))
        chunks.push({us:chunk.timestamp,key:chunk.type==='key',data:btoa(text)})
      },
      error(e) { error=e }
    })
    encoder.configure(config)
    const us=i=>Math.round(1e6*i/fps)
    for(let i=0;i<count;i++) {
      const instant=Date.parse(start)+Math.round(i*1000/fps)
      window.sampleTime=instant
      const began=performance.now()
      while(window.drawnAt!==instant || encoder.encodeQueueSize>10) {
        if(error) throw error
        if(performance.now()-began>10000) throw Error('Frame timeout '+i)
        await new Promise(requestAnimationFrame)
      }
      const frame=new VideoFrame(canvas,{timestamp:us(i),duration:us(i+1)-us(i)})
      encoder.encode(frame,{keyFrame:i%(2*fps)===0})
      frame.close()
      if(i%120===119 || i===count-1) {
        await encoder.flush()
        await window.sendGroup(chunks)
        chunks=[]
      }
    }
    encoder.close()
  },settings)
  return webm(packets)
}

async function verify(page,bytes) {
  // Decode and seek the exact container in memory before saving it.
  const url=new URL('/local-review.webm',origin).href
  await page.route(url,route=>route.fulfill({contentType:'video/webm',body:bytes}))
  const report=await page.evaluate(async ({url,seconds})=>{
    const video=document.createElement('video')
    video.muted=true
    const loaded=new Promise((resolve,reject)=>{
      video.onloadeddata=resolve
      video.onerror=()=>reject(Error('Could not decode WebM'))
    })
    const file=URL.createObjectURL(await (await fetch(url)).blob())
    video.src=file
    await loaded
    const out={width:video.videoWidth,height:video.videoHeight,duration:video.duration}
    const c=document.createElement('canvas').getContext('2d')
    c.canvas.width=160
    c.canvas.height=100
    const images=new Set()
    for(const t of [.04,seconds/2,seconds-.08]) {
      const seeked=new Promise(r=>video.onseeked=r)
      video.currentTime=t
      await seeked
      c.drawImage(video,0,0,160,100)
      images.add(c.canvas.toDataURL())
    }
    URL.revokeObjectURL(file)
    out.distinctSamples=images.size
    return out
  },{url,seconds:settings.count/settings.fps})
  console.log('Playback',report)
  assert.equal(report.width,settings.width)
  assert.equal(report.height,settings.height)
  assert(Math.abs(report.duration-settings.count/settings.fps)<.01)
  assert.equal(report.distinctSamples,3)
}

async function main() {
  const browser=await chromium.launch({headless:true})
  try {
    const page=await browser.newPage({viewport:{width:settings.width,height:settings.height},deviceScaleFactor:1})
    page.on('pageerror',e=>console.error(e))
    console.log('Capture UTC',new Date().toISOString(),'world UTC',settings.start)
    const bytes=await sample(page)
    await verify(page,bytes)
    if(!test) await fs.writeFile(path.join(__dirname,'evidence','motion.webm'),bytes)
    console.log(test?'In-memory check':'Saved motion.webm',bytes.length,'bytes')
  } finally { await browser.close() }
}
main().catch(e=>{console.error(e); process.exitCode=1})

