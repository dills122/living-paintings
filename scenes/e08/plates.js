import { upperAir, etchBlade, etchBank, rockLines, glints, flecks } from './accents.js'
import { finish } from './finish.js'
import { studio } from './paint.js'
import { sky, distance } from './air.js'
import { shelf, blade } from './ice.js'
import { foot, water, brash, pack } from './lagoon.js'
import { beach, openWater } from './strand.js'
import { bank, slab, seam, exposed } from './rupture.js'

export function framing(w,h) {
  const ratio=w/h
  const height=Math.round(Math.max(800,Math.min(1210,880/Math.sqrt(ratio))))
  const width=Math.round(Math.max(535,Math.min(2410,height*ratio)))
  const top=Math.round((800-height)*.59)
  const left=Math.round((1280-width)*(width < 1280 ? .45 : .5))
  return {left,top,width,height}
}

function surface(box,seed,opaque=false) {
  const canvas=document.createElement('canvas')
  canvas.width=box.width
  canvas.height=box.height
  const ctx=canvas.getContext('2d',{alpha:!opaque,willReadFrequently:opaque})
  ctx.translate(-box.left,-box.top)
  return [canvas,studio(ctx,seed)]
}

function coast(box,seed,broken) {
  const [plate,p]=surface(box,seed,true)
  sky(p)
  distance(p)
  shelf(p)
  if(broken) {
    p.clip(bank,()=>blade(p))
    exposed(p,false)
  } else blade(p)
  foot(p)
  water(p,box)
  brash(p)
  beach(p,box)
  finish(p,box)
  upperAir(p)
  etchBank(p)
  if(broken) {
    p.clip(seam+' L890 488 L889 74 L675 77Z',()=>etchBlade(p))
    exposed(p,true)
  } else etchBlade(p)
  openWater(p,box,()=>glints(p))
  rockLines(p,box)
  return plate
}

// A full-size detail of the painted ice. Turn this same contour on its
// side after the impact. Its bright top and seam survive on the beach.
function shard(seed) {
  const area={left:449,top:49,width:250,height:420}
  const [ground,p]=surface(area,seed,true)
  blade(p)
  finish(p,area)
  etchBlade(p)
  const [cut,q]=surface(area,seed)
  q.clip(slab,()=>{
    q.ctx.drawImage(ground,area.left,area.top)
    q.line(seam,'#52c5db',9,.79)
    q.line(seam,'#ddfff0',3.3,.96)
  })
  ground.width=0
  return cut
}

export function makePlates(box,seed,needWhole) {
  const [floes,p]=surface({left:0,top:400,width:1280,height:235},seed)
  pack(p)
  flecks(p)
  const mirror=document.createElement("canvas")
  mirror.width=468
  mirror.height=122
  const plates={mirror,
    seed,box,floes,small:new Map(),cut:shard(seed),broken:coast(box,seed,true),
    whole:needWhole ? coast(box,seed,false) : null
  }
  return plates
}

export function free(plates) {
  if(!plates) return
  for(const canvas of [plates.mirror,plates.floes,plates.cut,plates.broken,plates.whole,...plates.small.values()]) {
    if(canvas) canvas.width=canvas.height=0
  }
}
