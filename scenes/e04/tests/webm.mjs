// Single-track WebM with cues at each key frame. A millisecond timecode
// scale keeps all SimpleBlock offsets small. The track carries no audio.
import assert from 'node:assert/strict'

function unsigned(value, width=1) {
  let n=BigInt(value)
  while(n >= 1n << BigInt(8*width)) width++
  const b=Buffer.alloc(width)
  for(let i=width-1;i>=0;i--) {
    b[i]=Number(n&255n)
    n>>=8n
  }
  return b
}

function size(length) {
  let n=1
  while(length>=2**(7*n)-1) n++
  return unsigned(BigInt(length) | (1n<<BigInt(7*n)), n)
}

function element(id,...parts) {
  const data=Buffer.concat(parts.map(p=>typeof p==='number'?unsigned(p):Buffer.from(p)))
  return Buffer.concat([unsigned(id),size(data.length),data])
}

export function mux(frames,width,height,fps) {
  const e=element
  const header=e(0x1a45dfa3,e(0x4286,1),e(0x42f7,1),e(0x42f2,4),e(0x42f3,8),
    e(0x4282,'webm'),e(0x4287,4),e(0x4285,2))
  const d=Buffer.alloc(8)
  d.writeDoubleBE(frames.length*1000/fps)
  const info=e(0x1549a966,e(0x2ad7b1,1000000),e(0x4489,d),
    e(0x4d80,'WebM'),e(0x5741,'WebCodecs'))
  const tracks=e(0x1654ae6b,e(0xae,e(0xd7,1),e(0x73c5,1),e(0x83,1),
    e(0x9c,0),e(0x86,'V_VP9'),e(0x23e383,Math.round(1e9/fps)),
    e(0xe0,e(0xb0,width),e(0xba,height))))
  const clusters=[], points=[]
  let offset=info.length+tracks.length
  assert(frames[0].key)
  for(let i=0;i<frames.length;) {
    const start=Math.round(frames[i].timestamp/1000)
    const blocks=[]
    do {
      const frame=frames[i]
      assert.equal(frame.timestamp,Math.round(i*1e6/fps))
      const delta=Math.round(frame.timestamp/1000)-start
      assert(delta>=0 && delta<32768)
      blocks.push(e(0xa3,0x81,unsigned(delta,2),frame.key?0x80:0,frame.data))
      i++
    } while(i<frames.length && !frames[i].key)
    const cluster=e(0x1f43b675,e(0xe7,start),...blocks)
    points.push(e(0xbb,e(0xb3,start),e(0xb7,e(0xf7,1),e(0xf1,offset))))
    clusters.push(cluster)
    offset+=cluster.length
  }
  return Buffer.concat([header,e(0x18538067,info,tracks,...clusters,e(0x1c53bb6b,...points))])
}
