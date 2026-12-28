// Single-track WebM for the offline evidence renderer. One closed cluster
// per keyframe. Timestamps come from the encoder, never the machine clock.
import assert from 'node:assert/strict'

function be(value, length) {
  const b=Buffer.alloc(length)
  b.writeUIntBE(value,0,length)
  return b
}
function uint(value) {
  const bytes=Math.max(1, Math.ceil(Math.log2(value+1)/8))
  return be(value,bytes)
}
function size(n) {
  let length=1
  while(n>=2**(7*length)-1) length++
  return be(2**(7*length)+n,length)
}
function tag(id,...parts) {
  const body=Buffer.concat(parts.map(p=>typeof p==='number'?uint(p):Buffer.from(p)))
  return Buffer.concat([Buffer.from(id,'hex'),size(body.length),body])
}

export function webm(frames,{fps,width,height}) {
  const duration=Buffer.alloc(8)
  duration.writeDoubleBE(frames.length*1000/fps)
  const header=tag('1a45dfa3',
    tag('4286',1),tag('42f7',1),tag('42f2',4),tag('42f3',8),
    tag('4282','webm'),tag('4287',4),tag('4285',2))
  const info=tag('1549a966',tag('2ad7b1',1000000),tag('4489',duration),
    tag('4d80','WebCodecs'),tag('5741','WebCodecs'))
  const tracks=tag('1654ae6b',tag('ae',
    tag('d7',1),tag('73c5',1),tag('83',1),tag('9c',0),
    tag('23e383',Math.round(1e9/fps)),tag('86','V_VP9'),
    tag('e0',tag('b0',width),tag('ba',height))))
  // Fixed-width offsets let the seek table point at the cue index.
  function seek(infoPos,tracksPos,cuesPos) {
    return tag('114d9b74',...[['1549a966',infoPos],['1654ae6b',tracksPos],['1c53bb6b',cuesPos]]
      .map(([id,pos])=>tag('4dbb',tag('53ab',Buffer.from(id,'hex')),tag('53ac',be(pos,4)))))
  }
  const start=seek(0,0,0).length
  let position=start+info.length+tracks.length
  const clusters=[], cues=[]
  for(let i=0;i<frames.length;) {
    assert.ok(frames[i].key)
    const base=Math.round(frames[i].pts/1000)
    cues.push(tag('bb',tag('b3',base),tag('b7',tag('f7',1),tag('f1',position))))
    const blocks=[]
    do {
      const {key,pts,data}=frames[i]
      assert.equal(pts,Math.round(i*1e6/fps))
      const elapsed=Math.round(pts/1000)-base
      assert.ok(elapsed>=0 && elapsed<=32767)
      blocks.push(tag('a3',Buffer.from([0x81]),be(elapsed,2),Buffer.from([key?128:0]),data))
      i++
    } while(i<frames.length && !frames[i].key)
    const cluster=tag('1f43b675',tag('e7',base),...blocks)
    clusters.push(cluster)
    position+=cluster.length
  }
  return Buffer.concat([header,tag('18538067',seek(start,start+info.length,position),
    info,tracks,...clusters,tag('1c53bb6b',...cues))])
}
