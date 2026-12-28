// Optional reproduction and validation of the silent clip. No recorder code
// or test controls are imported by the public painting.
const assert=require('node:assert/strict')
const {writeFileSync}=require('node:fs')
const {join}=require('node:path')
const {buildSync}=require('esbuild')
const {chromium}=require('playwright')
const manifest=require('./manifest.json')
const start='2026-12-28T06:43:00Z'
const fps=24, gop=48, width=1280, height=800
const probe=process.argv.includes('--probe')
const frames=probe ? 4 : 30*fps
const step=1000*manifest.speed/fps
const output=join(__dirname,'evidence','motion.webm')

// Minimal WebM writer. Each 2-second cluster starts at a key frame. The
// 100-microsecond timebase keeps every relative time inside a signed short.
const concat=(...parts)=>Buffer.concat(parts)
function uint(n) {
  let hex=n.toString(16)
  if(hex.length%2)hex='0'+hex
  return Buffer.from(hex,'hex')
}
function size(n) {
  let bit=128
  while(n>=bit-1)bit*=128
  return uint(n+bit)
}
function element(id,...parts) {
  const bytes=Buffer.concat(parts)
  return concat(uint(id),size(bytes.length),bytes)
}
const integer=(id,n)=>element(id,uint(n))
const str=(id,s)=>element(id,Buffer.from(s))
function webm(packets) {
  const header=element(0x1a45dfa3,
    integer(0x4286,1),integer(0x42f7,1),integer(0x42f2,4),integer(0x42f3,8),
    str(0x4282,'webm'),integer(0x4287,4),integer(0x4285,2))
  const duration=Buffer.alloc(8)
  duration.writeDoubleBE(10000*frames/fps)
  const info=element(0x1549a966,integer(0x2ad7b1,100000),element(0x4489,duration),
    str(0x4d80,'WebCodecs'),str(0x5741,'WebCodecs'))
  const track=element(0x1654ae6b,element(0xae,integer(0xd7,1),integer(0x73c5,1),
    integer(0x83,1),integer(0x9c,0),str(0x86,'V_VP9'),
    integer(0x23e383,Math.round(1e9/fps)),
    element(0xe0,integer(0xb0,width),integer(0xba,height))))
  let offset=info.length+track.length
  const clusters=[], cues=[]
  for(let i=0;i<frames;i+=gop) {
    const first=packets[i].ticks
    assert.ok(packets[i].key)
    const blocks=packets.slice(i,i+gop).map(({key,ticks,data})=>{
      const prefix=Buffer.from([0x81,0,0,key?0x80:0])
      prefix.writeInt16BE(ticks-first,1)
      return element(0xa3,prefix,data)
    })
    const cluster=element(0x1f43b675,integer(0xe7,first),...blocks)
    cues.push(element(0xbb,integer(0xb3,first),
      element(0xb7,integer(0xf7,1),integer(0xf1,offset))))
    clusters.push(cluster)
    offset+=cluster.length
  }
  return concat(header,element(0x18538067,info,track,...clusters,element(0x1c53bb6b,...cues)))
}

async function main() {
  // Bundle the scene and studio modules in memory, using their shipped exports.
  const source=buildSync({stdin:{resolveDir:__dirname,contents:`
    import {buildWorld} from '../../jam/runtime.js'
    import definition from './world.js'
    import manifest from './manifest.json'
    import {mount} from './index.js'
    window.studio={mount,world:buildWorld(manifest,definition)}
  `},bundle:true,write:false,platform:'browser',format:'iife'}).outputFiles[0].text
  const args=process.platform==='darwin'?['--enable-gpu','--use-angle=metal']:['--enable-gpu']
  const browser=await chromium.launch({headless:true,args})
  const packets=[]
  try {
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
    // Entirely in-memory loopback origin for WebCodecs, including the decoder.
    await page.route('http://127.0.0.1/painting',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><canvas></canvas>'}))
    await page.goto('http://127.0.0.1/painting')
    await page.addScriptTag({content:source})
    await page.exposeFunction('sendPackets',group=>{
      for(const [us,key,encoded] of group){
        assert.equal(us,Math.round(packets.length*1e6/fps))
        packets.push({ticks:Math.round(us/100),key,data:Buffer.from(encoded,'base64')})
      }
      if(packets.length%240===0)console.log('Encoded',packets.length)
    })
    const middle=(Date.parse(manifest.reviewUTC[1])-Date.parse(start))/step
    assert.equal(middle,13*fps)
    const samples=[0,probe?1:middle,frames-1]
    console.log({start,frames,fps,step,renderer:browser.version()})
    const results=await page.evaluate(async({width,height,start,step,frames,fps,gop,samples})=>{
      const config={codec:'vp09.00.40.08',width,height,framerate:fps,bitrate:10000000,
        latencyMode:'quality',hardwareAcceleration:'no-preference'}
      if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('VP9 encoder unavailable')
      const canvas=document.querySelector('canvas')
      const world=studio.world
      const controller=new AbortController()
      const scene=await studio.mount(canvas,controller.signal)
      scene.resize({widthCss:width,heightCss:height,dpr:1},{renderScale:1,motion:'full'})
      const pending=[]
      let failure
      const encoder=new VideoEncoder({
        output:chunk=>{
          const bytes=new Uint8Array(chunk.byteLength)
          chunk.copyTo(bytes)
          let encoded=''
          for(let j=0;j<bytes.length;j+=8192)encoded+=String.fromCharCode(...bytes.subarray(j,j+8192))
          pending.push([chunk.timestamp,chunk.type==='key',btoa(encoded)])
        },error:e=>{failure=e}
      })
      encoder.configure(config)
      // Compare decoded frames against these small source samples after muxing.
      const check=document.createElement('canvas')
      check.width=80
      check.height=50
      const ctx=check.getContext('2d',{willReadFrequently:true})
      window.sample=image=>{
        ctx.drawImage(image,0,0,80,50)
        return Array.from(ctx.getImageData(0,0,80,50).data)
      }
      window.expected=[]
      const time=i=>Math.round(i*1e6/fps)
      const began=performance.now()
      try {
        for(let i=0;i<frames;i++){
          const instant=start+i*step
          scene.draw(world.at(instant))
          const frame=new VideoFrame(canvas,{timestamp:time(i),duration:time(i+1)-time(i)})
          encoder.encode(frame,{keyFrame:i%gop===0})
          frame.close()
          if(samples.includes(i))expected.push(sample(canvas))
          if(encoder.encodeQueueSize>6)await new Promise(resolve=>encoder.addEventListener('dequeue',resolve,{once:true}))
          if(failure)throw failure
          if((i+1)%gop===0 || i===frames-1){
            await encoder.flush()
            await window.sendPackets(pending.splice(0))
          }
        }
        return {elapsedMs:Math.round(performance.now()-began),sizes:[canvas.width,canvas.height]}
      }finally{
        if(encoder.state!=='closed')encoder.close()
        controller.abort()
        scene.dispose()
      }
    },{width,height,start:Date.parse(start),step,frames,fps,gop,samples})
    assert.deepEqual(results.sizes,[width,height])
    assert.equal(packets.length,frames)
    const data=webm(packets)
    await page.route('http://127.0.0.1/clip',r=>r.fulfill({contentType:'video/webm',body:data}))
    const validation=await page.evaluate(async({samples,fps})=>{
      const video=document.createElement('video')
      // Seek in a local blob. The intercepted response does not serve byte ranges.
      const local=URL.createObjectURL(await (await fetch('http://127.0.0.1/clip')).blob())
      video.src=local
      const wait=event=>new Promise((resolve,reject)=>{
        video.addEventListener(event,resolve,{once:true})
        video.onerror=()=>reject(Error(video.error.message))
        setTimeout(()=>reject(Error('Decoder timeout '+event)),12000)
      })
      await wait('loadeddata')
      const errors=[]
      for(const [k,index] of samples.entries()){
        const ready=wait('seeked')
        video.currentTime=(index+.25)/fps
        await ready
        const raw=sample(video)
        const mean=raw.reduce((sum,v,i)=>sum+Math.abs(v-expected[k][i]),0)/raw.length
        errors.push(+mean.toFixed(3))
        if(expected[k].filter((v,i)=>i%4!==3 && v>90).length<100)throw Error('Blank source frame')
      }
      URL.revokeObjectURL(local)
      return {duration:video.duration,dimensions:[video.videoWidth,video.videoHeight],errors}
    },{samples,fps})
    console.log(results,validation,'bytes',data.length)
    assert.ok(Math.abs(validation.duration-frames/fps)<.001)
    assert.deepEqual(validation.dimensions,[width,height])
    assert.ok(validation.errors.every(x=>x<3.5))
    if(!probe)writeFileSync(output,data)
    console.log(probe?'PASS in-memory probe':'PASS evidence/motion.webm')
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

