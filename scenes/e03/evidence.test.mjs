// Offline structural checks of the final evidence. No browser or encoder needed.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import manifest from './manifest.json' with { type:'json' }

const read=name=>readFileSync(new URL('./evidence/'+name,import.meta.url))
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const unique=new Set()
for(const name of ['first','before','during','after']){
  const image=read(name+'.png')
  assert.equal(image.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
  assert.equal(image.readUInt32BE(16),1280)
  assert.equal(image.readUInt32BE(20),800)
  if(name==='first') assert.equal(hash(image),'ed52291d9cc7e301bcc898eb9d05029ac32b791b8f9e515668c6c5f33704ce2d')
  unique.add(hash(image))
}
assert.equal(unique.size,4)
assert.equal(manifest.reviewUTC.length,3)
assert(manifest.reviewUTC.every((s,i)=>s.endsWith('Z') && Date.parse(s)>Date.parse(i?manifest.reviewUTC[i-1]:manifest.epoch)))
console.log('PASS four distinct 1280x800 PNGs, first preserved, ordered UTC times')

// Read the finite EBML elements written by capture.mjs.
const movie=read('motion.webm')
function elements(bytes){
  const parts=[]
  let i=0
  const take=(size=false)=>{
    const n=Math.clz32(bytes[i])-23
    assert(n>0 && n<=6)
    const value=bytes.readUIntBE(i,n)
    i+=n
    return size?value-2**(7*n):value
  }
  while(i<bytes.length){
    const id=take()
    const n=take(true)
    assert(n>=0 && i+n<=bytes.length)
    parts.push({id,data:bytes.subarray(i,i+n)})
    i+=n
  }
  return parts
}
const all=(bytes,id)=>elements(bytes).filter(e=>e.id===id).map(e=>e.data)
const one=(bytes,id)=>{
  const group=all(bytes,id)
  assert.equal(group.length,1)
  return group[0]
}
const num=(bytes,id)=>{ const b=one(bytes,id); return b.readUIntBE(0,b.length) }
const segment=one(movie,0x18538067)
const info=one(segment,0x1549a966)
assert.equal(num(info,0x2ad7b1),1000000)
assert.equal(one(info,0x4489).readDoubleBE(),30000)
const track=one(one(segment,0x1654ae6b),0xae)
assert.equal(num(track,0x83),1)
assert.equal(num(track,0xd7),1)
const codec=one(track,0x86).toString()
assert(['V_VP8','V_VP9'].includes(codec))
assert.equal(num(track,0x23e383),Math.round(1e9/24))
const pixels=one(track,0xe0)
assert.equal(num(pixels,0xb0),1280)
assert.equal(num(pixels,0xba),800)
let frames=0
const clusters=all(segment,0x1f43b675)
for(const cluster of clusters){
  const t=num(cluster,0xe7)
  const blocks=all(cluster,0xa3)
  assert(blocks[0][3]&0x80)
  for(const b of blocks){
    assert(b.length>4 && b[0]===0x81)
    assert.equal(t+b.readInt16BE(1),Math.round(frames*1000/24))
    frames++
  }
}
assert.equal(frames,720)
assert.equal(all(one(segment,0x1c53bb6b),0xbb).length,clusters.length)
console.log('PASS one video track, no audio,',codec,frames,'frames at 24 fps, 30 seconds,',clusters.length,'keyframe clusters')
console.log('motion.webm SHA-256',hash(movie))

