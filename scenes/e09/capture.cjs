// Optional, private review only. Run in Node with Playwright available.
// The public scene does not import this file.
const {chromium} = require('playwright')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const manifest = require('./manifest.json')

const start = Date.parse('2026-12-28T07:18:00Z')
const fps = 24, width = 1280, height = 800, seconds = 30
const filename = path.join(__dirname,'evidence','motion.webm')
const url = new URL(process.argv[2])
assert.equal(url.hostname,'127.0.0.1')
assert.equal(url.search,'')

// WebM, one video track with two-second clusters and seek points.
// Timestamps are in milliseconds. The last frame holds until 30 s.
function uint(value, size=Math.max(1,Math.ceil(Math.log2(value+1)/8))) {
  const bytes=Buffer.alloc(size)
  bytes.writeUIntBE(value,0,size)
  return bytes
}
function element(id,...parts) {
  const payload=Buffer.concat(parts)
  let count=1
  while (payload.length >= 2**(7*count)-1) count++
  return Buffer.concat([uint(id),uint(payload.length+2**(7*count),count),payload])
}
function webm(frames) {
  const e=element, n=(id,v)=>e(id,uint(v)), text=(id,v)=>e(id,Buffer.from(v))
  const header=e(0x1a45dfa3,n(0x4286,1),n(0x42f7,1),n(0x42f2,4),n(0x42f3,8),
    text(0x4282,'webm'),n(0x4287,4),n(0x4285,2))
  const duration=Buffer.alloc(8)
  duration.writeDoubleBE(frames.length*1000/fps)
  const info=e(0x1549a966,n(0x2ad7b1,1000000),text(0x4d80,'WebCodecs'),text(0x5741,'WebCodecs'),e(0x4489,duration))
  const tracks=e(0x1654ae6b,e(0xae,n(0xd7,1),n(0x73c5,1),n(0x83,1),n(0x9c,0),
    text(0x86,'V_VP9'),n(0x23e383,Math.round(1e9/fps)),e(0xe0,n(0xb0,width),n(0xba,height))))
  const clusters=[], cues=[]
  let offset=info.length+tracks.length
  for(let i=0;i<frames.length;i+=fps*2) {
    const base=Math.round(frames[i].time/1000)
    assert.equal(frames[i].type,'key')
    const blocks=frames.slice(i,i+fps*2).map(frame=>{
      const delta=Math.round(frame.time/1000)-base
      return e(0xa3,Buffer.from([0x81]),uint(delta,2),uint(frame.type==='key'?128:0),frame.bytes)
    })
    const cluster=e(0x1f43b675,n(0xe7,base),...blocks)
    clusters.push(cluster)
    cues.push(e(0xbb,n(0xb3,base),e(0xb7,n(0xf7,1),n(0xf1,offset))))
    offset+=cluster.length
  }
  return Buffer.concat([header,e(0x18538067,info,tracks,...clusters,e(0x1c53bb6b,...cues))])
}

// Simulate the wall clock on a private live preview tab. Calling the
// host's refresh path for each sample makes capture independent of load.
async function encode(page,framesWanted) {
  const frames=[]
  await page.exposeFunction('saveFrame',(type,time,data)=>{
    frames.push({type,time,bytes:Buffer.from(data,'base64')})
  })
  await page.addInitScript(({manifest,start})=>{
    const epoch=Date.parse(manifest.epoch)
    window.worldMS=start
    // Stay in the middle of the millisecond selected by the host's floor.
    Date.now=()=>epoch+(window.worldMS-epoch+0.5)/manifest.speed
  },{manifest,start})
  await page.goto(url.href)
  await page.waitForFunction(()=>document.querySelector('canvas')?.width===1280)
  await page.evaluate(async ({manifest,start,fps,width,height,count})=>{
    const canvas=document.querySelector('canvas')
    const writes=[]
    let failure
    const encoder = new VideoEncoder({
      output(chunk) {
        const bytes=new Uint8Array(chunk.byteLength)
        chunk.copyTo(bytes)
        let data=''
        for(let p=0;p<bytes.length;p+=8192) data+=String.fromCharCode(...bytes.subarray(p,p+8192))
        writes.push(window.saveFrame(chunk.type,chunk.timestamp,btoa(data)))
      },
      error(err) {failure=err}
    })
    encoder.configure({codec:'vp09.00.40.08',width,height,framerate:fps,
      bitrate:8400000,latencyMode:'realtime'})
    for(let i=0;i<count;i++) {
      if(failure) throw failure
      window.worldMS=start+i*1000*manifest.speed/fps
      window.dispatchEvent(new Event('resize'))
      const timestamp=Math.round(1e6*i/fps)
      const frame=new VideoFrame(canvas,{timestamp,duration:Math.round(1e6*(i+1)/fps)-timestamp})
      encoder.encode(frame,{keyFrame:i%(fps*2)===0})
      frame.close()
      if (encoder.encodeQueueSize>5) await new Promise(resolve=>encoder.addEventListener('dequeue',resolve,{once:true}))
    }
    await encoder.flush()
    if(failure) throw failure
    encoder.close()
    await Promise.all(writes)
  },{manifest,start,fps,width,height,count:framesWanted})
  assert.equal(frames.length,framesWanted)
  frames.forEach((frame,i)=>assert.equal(frame.time,Math.round(1e6*i/fps)))
  console.log('VP9 frames',frames.length, 'first world time',new Date(start).toISOString(),
    'last world time',new Date(start+(framesWanted-1)*1000*manifest.speed/fps).toISOString())
  return webm(frames)
}

// Ask a separate document in the same browser to read the real encoded
// bytes. Seek to the rise and the return before accepting the file.
async function verify(browser,bytes,count) {
  const test=await browser.newPage()
  await test.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<body></body>'}))
  await test.goto(url.href)
  for(let j=0;j<bytes.length;j+=400000) {
    await test.evaluate(data=>{
      window.parts??=[]
      parts.push(Uint8Array.from(atob(data),c=>c.charCodeAt(0)))
    },bytes.subarray(j,j+400000).toString('base64'))
  }
  const report=await test.evaluate(async()=>{
    const video=document.createElement('video')
    const ready=event=>new Promise((resolve,reject)=>{
      video.addEventListener(event,resolve,{once:true})
      video.onerror=()=>reject(Error(video.error?.message||'Decode failure'))
    })
    const loaded=ready('loadeddata')
    video.src=URL.createObjectURL(new Blob(parts,{type:'video/webm'}))
    await loaded
    const c=document.createElement('canvas')
    c.width=256
    c.height=160
    const g=c.getContext('2d')
    const images=[]
    for(const t of [0.05,0.15,0.64,0.978]){
      const done=ready('seeked')
      video.currentTime=video.duration*t
      await done
      g.drawImage(video,0,0,c.width,c.height)
      images.push(c.toDataURL())
    }
    return {width:video.videoWidth,height:video.videoHeight,duration:video.duration,images}
  })
  assert.equal(report.width,width)
  assert.equal(report.height,height)
  assert.ok(Math.abs(report.duration-count/fps)<0.002)
  assert.ok(new Set(report.images).size>1)
  console.log('Decoded',report.width,report.height,report.duration,'seconds, four seeks, bytes',bytes.length)
  await test.close()
}

async function main(){
  const mode=process.argv[3] || '--verify'
  assert.ok(['--verify','--render','--probe'].includes(mode))
  const count=mode==='--probe'?12:fps*seconds
  const browser=await chromium.launch({headless:true})
  try{
    const errors=[]
    let bytes
    if(mode==='--verify') bytes=fs.readFileSync(filename)
    else {
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
      page.on('pageerror',err=>errors.push(err.message))
      bytes=await encode(page,count)
      await page.close()
      assert.deepEqual(errors,[])
    }
    await verify(browser,bytes,count)
    if(mode==='--render')fs.writeFileSync(filename,bytes,{flag:'wx'})
  }finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1})

