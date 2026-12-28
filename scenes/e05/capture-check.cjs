// Check the silent clip against five uncompressed samples of the actual
// painting. --encode can reproduce it in a copy without motion.webm.
const {withScene}=require('./browser-check.cjs')
const fs=require('node:fs'),path=require('node:path')
const assert=require('node:assert/strict')
const B=Buffer,concat=arr=>B.concat(arr)
const num=(v,k=1)=>{
  while(v>=2**(k*8))k++
  const b=B.alloc(k)
  b.writeUIntBE(v,0,k)
  return b
}
const real=v=>{const b=B.alloc(8); b.writeDoubleBE(v);return b}
const vint=v=>{
  let bytes=1
  while(v>=2**(bytes*7)-1)bytes++
  return num(v+2**(bytes*7),bytes)
}
function tag(id,...args){
  const payload=concat(args.map(a=>typeof a==='number'?num(a):B.from(a)))
  return concat([B.from(id,'hex'),vint(payload.length),payload])
}
function movie(frames){
  const head=tag('1a45dfa3',tag('4286',1),tag('42f7',1),tag('42f2',4),tag('42f3',8),tag('4282','webm'),tag('4287',4),tag('4285',2))
  const info=tag('1549a966',tag('2ad7b1',1000000),tag('4489',real(30000)),tag('4d80','WebM'),tag('5741','WebCodecs'))
  const track=tag('1654ae6b',tag('ae',tag('d7',1),tag('73c5',1),tag('83',1),tag('9c',0),tag('86','V_VP9'),
    tag('23e383',41666667),tag('e0',tag('b0',1280),tag('ba',800),tag('9a',0))))
  const segments=[info,track],cues=[]
  let offset=info.length+track.length
  for(let i=0;i<frames.length;i+=48){
    assert.equal(frames[i].type,'key')
    const time=Math.round(frames[i].t/1000)
    const blocks=frames.slice(i,i+48).map(f=>tag('a3',vint(1),num(Math.round(f.t/1000)-time,2),num(f.type==='key'?128:0),f.data))
    const cluster=tag('1f43b675',tag('e7',time),...blocks)
    cues.push(tag('bb',tag('b3',time),tag('b7',tag('f7',1),tag('f1',offset))))
    segments.push(cluster)
    offset+=cluster.length
  }
  segments.push(tag('1c53bb6b',...cues))
  return concat([head,tag('18538067',...segments)])
}

const encode=process.argv.includes('--encode')
const dst=path.join(__dirname,'evidence','motion.webm')
if(encode&&fs.existsSync(dst))throw Error('Refusing to replace the existing motion.webm')
withScene('chromium',async page=>{
  const packets=[]
  page.on('console',m=>console.log(m.text()))
  await page.exposeFunction('submit',(type,t,data)=>packets.push({type,t,data:B.from(data,'base64')}))
  await page.exposeFunction('checkStill',(name,encoded)=>{
    const source=fs.readFileSync(path.join(__dirname,'evidence',name+'.png'))
    assert.ok(source.equals(B.from(encoded,'base64')),'stamp differs from '+name)
    console.log('EXACT canvas match',name)
  })
  const probes=await page.evaluate(async generate=>{
    const {buildWorld,manifest,definition,mount}=scene
    const c=document.querySelector('canvas')
    const world=buildWorld(manifest,definition)
    const ctrl=new AbortController()
    const art=await mount(c,ctrl.signal)
    art.resize({widthCss:1280,heightCss:800,dpr:1},{motion:'full',renderScale:1})
    const config={codec:'vp09.00.31.08',width:1280,height:800,framerate:24,bitrate:5500000,latencyMode:'quality'}
    if(generate&&!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('VP9 unavailable')
    const writes=[]
    let error=null
    const encoder=generate&&new VideoEncoder({
      output(chunk){
        const bytes=new Uint8Array(chunk.byteLength)
        chunk.copyTo(bytes)
        let str=''
        for(let s=0;s<bytes.length;s+=16384)str+=String.fromCharCode(...bytes.subarray(s,s+16384))
        writes.push(window.submit(chunk.type,chunk.timestamp,btoa(str)))
      },
      error(e){error=e}
    })
    if(generate)encoder.configure(config)
    const start=Date.parse('2026-12-30T16:54:00Z')
    const thumb=document.createElement('canvas');thumb.width=128;thumb.height=80
    const tt=thumb.getContext('2d',{willReadFrequently:true})
    const probes={}
    console.log('Host start '+new Date().toISOString()+' world '+new Date(start).toISOString())
    const samples=[0,42,302,492,719]
    for(let i=0;i<720;i++){
      if(!generate&&!samples.includes(i))continue
      while(generate&&encoder.encodeQueueSize>5)await new Promise(r=>setTimeout(r,3))
      if(error)throw error
      const stamp=start+Math.round(i*1000*manifest.speed/24)
      art.draw(world.at(stamp))
      if(i===42||i===302)await window.checkStill(i===42?'before':'during',c.toDataURL().split(',')[1])
      if(samples.includes(i)){
        tt.drawImage(c,0,0,128,80)
        probes[i]=Array.from(tt.getImageData(0,0,128,80).data)
      }
      if(!generate)continue
      const ts=Math.round(i*1000000/24)
      const frame=new VideoFrame(c,{timestamp:ts,duration:Math.round((i+1)*1000000/24)-ts})
      encoder.encode(frame,{keyFrame:i%48===0})
      frame.close()
      if(i%120===119)console.log('Rendered '+(i+1)+' frames at '+new Date().toISOString())
    }
    if(generate)await encoder.flush()
    await Promise.all(writes)
    if(error)throw error
    if(generate)encoder.close()
    ctrl.abort()
    art.dispose()
    return probes
  },encode)
  if(encode){
    assert.equal(packets.length,720)
    packets.forEach(({t},i)=>assert.equal(t,Math.round(i*1000000/24)))
  }
  const data=encode?movie(packets):fs.readFileSync(dst)
  await verify(page,data,probes)
  if(encode)fs.writeFileSync(dst,data,{flag:'wx'})
}).catch(e=>{console.error(e);process.exitCode=1})

async function verify(page,data,probes){
  await page.route('http://127.0.0.1/check.webm',r=>r.fulfill({contentType:'video/webm',body:data}))
  const result=await page.evaluate(async refs=>{
    const blob=await (await fetch('/check.webm')).blob()
    const v=document.createElement('video')
    const load=new Promise((resolve,reject)=>{v.onloadeddata=resolve;v.onerror=()=>reject(new Error(v.error?.message))})
    v.muted=true;v.src=URL.createObjectURL(blob)
    await load
    const thumb=document.createElement('canvas');thumb.width=128;thumb.height=80
    const tt=thumb.getContext('2d',{willReadFrequently:true})
    const differences={}
    for(const [k,pixels] of Object.entries(refs)){
      const ready=new Promise((resolve,reject)=>{
        v.onseeked=resolve
        setTimeout(()=>reject(new Error('seek timeout '+k)),3500)
      })
      v.currentTime=(Number(k)+.4)/24
      await ready
      tt.drawImage(v,0,0,128,80)
      const values=tt.getImageData(0,0,128,80).data
      const delta=pixels.reduce((acc,x,i)=>acc+Math.abs(values[i]-x),0)
      differences[k]=delta/(3*128*80)
    }
    return {duration:v.duration,width:v.videoWidth,height:v.videoHeight,differences}
  },probes)
  console.log('Decoded',result)
  assert.equal(result.duration,30)
  assert.equal(result.width,1280)
  assert.equal(result.height,800)
  assert.ok(Object.values(result.differences).every(x=>x<15))
}
