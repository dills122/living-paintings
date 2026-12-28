// Reproduce the silent crossing from the local preview. WebCodecs produces
// compressed video packets. The small WebM writer below adds a single track,
// keyframe clusters and seek points, so no native encoder package is needed.
import { createRequire } from 'node:module'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import manifest from './manifest.json' with {type:'json'}

const width=1280, height=800, fps=24
const start='2026-12-28T09:12:00Z'
const [playwright,base,mode]=process.argv.slice(2)
if(new URL(base).hostname!=='127.0.0.1' || new URL(base).search) throw Error('Pass the local live URL')
const count=mode==='--probe'?24:30*fps
const id=hex=>Buffer.from(hex,'hex')
const cat=(...chunks)=>Buffer.concat(chunks)
function uint(n) {
  let s=BigInt(n).toString(16)
  return id((s.length%2?'0':'')+s)
}
function vint(n) {
  let len=1
  while(n>=2**(7*len)-1) len++
  return uint((1n<<BigInt(7*len))+BigInt(n))
}
const tag=(key,...parts)=>{
  const bytes=cat(...parts)
  return cat(id(key),vint(bytes.length),bytes)
}
const num=(key,n)=>tag(key,uint(n))
const str=(key,s)=>tag(key,Buffer.from(s))
function mux(packets,codec) {
  const header=tag('1a45dfa3',num('4286',1),num('42f7',1),num('42f2',4),
    num('42f3',8),str('4282','webm'),num('4287',4),num('4285',2))
  const duration=Buffer.alloc(8)
  duration.writeDoubleBE(1000*packets.length/fps)
  const info=tag('1549a966',num('2ad7b1',1000000),tag('4489',duration),
    str('4d80','WebCodecs'),str('5741','WebM'))
  const video=tag('e0',num('b0',width),num('ba',height))
  const track=tag('ae',num('d7',1),num('73c5',1),num('83',1),num('9c',0),
    num('23e383',Math.round(1e9/fps)),str('86',codec==='vp8'?'V_VP8':'V_VP9'),video)
  const tracks=tag('1654ae6b',track)
  const clusters=[],points=[]
  let pos=info.length+tracks.length
  for(let i=0;i<packets.length;) {
    assert(packets[i].key)
    const time=Math.round(packets[i].timestamp/1000)
    const blocks=[]
    do {
      const pkt=packets[i++]
      const pre=Buffer.alloc(4)
      pre[0]=0x81
      pre.writeInt16BE(Math.round(pkt.timestamp/1000)-time,1)
      pre[3]=pkt.key?0x80:0
      blocks.push(tag('a3',pre,Buffer.from(pkt.bytes,'base64')))
    } while(i<packets.length && !packets[i].key)
    const cluster=tag('1f43b675',num('e7',time),...blocks)
    clusters.push(cluster)
    points.push(tag('bb',num('b3',time),tag('b7',num('f7',1),num('f1',pos))))
    pos+=cluster.length
  }
  const cues=tag('1c53bb6b',...points)
  return cat(header,tag('18538067',info,tracks,...clusters,cues))
}

// Drive the existing preview's frame callback at exact review instants.
// A fractional millisecond margin keeps the studio's integer floor exact.
function align({epoch,first,speed}) {
  let now=first
  Date.now=()=>epoch+(now-epoch+.125)/speed
  let id=0
  const frames=new Map()
  window.requestAnimationFrame=fn=>{frames.set(++id,fn);return id}
  window.cancelAnimationFrame=k=>frames.delete(k)
  let draws=0
  const draw=CanvasRenderingContext2D.prototype.drawImage
  CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
    if(this.canvas.isConnected && source.width===1288 && source.height===1260) draws++
    return draw.call(this,source,...args)
  }
  window.advance=(ms,index)=>{
    now=ms
    const tasks=[...frames.values()]
    frames.clear()
    const n=draws
    for(const tick of tasks) tick(1e7+index*42)
    if(draws!==n+1 && index!==0) throw Error('Missed draw '+index)
    if(epoch+Math.floor((Date.now()-epoch)*speed)!==ms) throw Error('Inexact world time')
  }
}

const browser=await createRequire(import.meta.url)(playwright).chromium.launch({headless:true})
try {
  const capturedAt=new Date().toISOString()
  console.log('Run UTC',capturedAt,'world frame zero',start,'speed',manifest.speed)
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(align,{epoch:Date.parse(manifest.epoch),first:Date.parse(start),speed:manifest.speed})
  await page.goto(base)
  await page.waitForFunction(()=>document.querySelector('canvas').width===1280,null,{polling:70})
  const codec=await page.evaluate(async ({width,height,fps})=>{
    const config={width,height,framerate:fps,bitrate:12_000_000,latencyMode:'realtime'}
    const supported=await VideoEncoder.isConfigSupported({...config,codec:'vp09.00.40.08'})
    const codec=supported.supported?'vp09.00.40.08':'vp8'
    window.packets=[]
    window.encoder=new VideoEncoder({
      error:e=>{window.problem=e.message},
      output:c=>{
        const bytes=new Uint8Array(c.byteLength)
        c.copyTo(bytes)
        let str=''
        for(let i=0;i<bytes.length;i+=16384) str+=String.fromCharCode(...bytes.subarray(i,i+16384))
        packets.push({timestamp:c.timestamp,key:c.type==='key',bytes:btoa(str)})
      }
    })
    encoder.configure({...config,codec})
    return codec
  },{width,height,fps})
  const frames=[]
  const batch=24
  console.log(browser.version(),codec,width,height,fps,'fps')
  for(let begin=0;begin<count;begin+=batch) {
    const fresh=await page.evaluate(async ({begin,end,count,fps,first,speed})=>{
      const canvas=document.querySelector('canvas')
      for(let i=begin;i<end;i++) {
        while(encoder.encodeQueueSize>=3 && !window.problem) await new Promise(r=>setTimeout(r,3))
        if(window.problem) throw Error(window.problem)
        window.advance(first+i*1000*speed/fps,i)
        const stamp=Math.round(i*1e6/fps)
        const frame=new VideoFrame(canvas,{timestamp:stamp,duration:Math.round((i+1)*1e6/fps)-stamp})
        encoder.encode(frame,{keyFrame:i%(2*fps)===0})
        frame.close()
      }
      if(end===count) {
        await encoder.flush()
        encoder.close()
      }
      return packets.splice(0)
    },{begin,end:Math.min(count,begin+batch),count,fps,first:Date.parse(start),speed:manifest.speed})
    frames.push(...fresh)
    if((begin+batch)%120===0) console.log('Rendered',begin+batch)
  }
  assert.deepEqual(errors,[])
  assert.equal(frames.length,count,'Encoded frame count')
  frames.forEach((p,i)=>assert.equal(p.timestamp,Math.round(i*1e6/fps)))
  const movie=mux(frames,codec)
  console.log('Packets',frames.length,'bytes',movie.length)
  // Decode the actual muxed file before saving. Check the metadata and
  // sample the beginning, middle and end, including independent seeks.
  await page.evaluate(()=>{window.parts=[]})
  for(let i=0;i<movie.length;i+=768*1024) {
    await page.evaluate(s=>{parts.push(Uint8Array.from(atob(s),c=>c.charCodeAt(0)))},
      movie.subarray(i,i+768*1024).toString('base64'))
  }
  const info=await page.evaluate(async ()=>{
    const video=document.createElement('video')
    const wait=event=>new Promise((resolve,reject)=>{
      video.addEventListener(event,()=>resolve(),{once:true})
      video.onerror=()=>reject(Error(video.error.message))
      setTimeout(()=>reject(Error(event+' timed out')),10000)
    })
    const loaded=wait('loadeddata')
    video.preload='auto'
    video.src=URL.createObjectURL(new Blob(parts,{type:'video/webm'}))
    await loaded
    const sample=document.createElement('canvas')
    sample.width=160
    sample.height=100
    const ctx=sample.getContext('2d',{willReadFrequently:true})
    const boat=[]
    for(const t of [.06,.33,.70,.97]){
      const done=wait('seeked')
      video.currentTime=t*video.duration
      await done
      ctx.drawImage(video,0,0,160,100)
      const pix=ctx.getImageData(0,0,160,100).data
      let sum=0,x=0,y=0
      for(let j=30*160;j<16000;j++){
        const weight=Math.max(0,pix[4*j]-pix[4*j+1]-94)
        sum+=weight
        x+=weight*(j%160)
        y+=weight*(j/160|0)
      }
      if(!sum) throw Error('Missing red ferry')
      boat.push([Math.round(8*x/sum),Math.round(8*y/sum)])
    }
    URL.revokeObjectURL(video.src)
    return {width:video.videoWidth,height:video.videoHeight,duration:video.duration,boat}
  })
  console.log('Decoded',JSON.stringify(info))
  assert.equal(info.width,width)
  assert.equal(info.height,height)
  assert(Math.abs(info.duration-count/fps)<.001)
  if(mode!=='--probe') {
    assert(info.boat[0][0]-info.boat[1][0]>200 && info.boat[0][1]-info.boat[3][1]>200)
    await writeFile(new URL('./evidence/motion.webm',import.meta.url),movie)
    console.log('Saved motion.webm')
  }
} finally {await browser.close()}
