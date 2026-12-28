import { studio } from './paint.js'
import { rise, position, swell } from './tides.js'
import { openCrack, profiles } from './rupture.js'
import { FLOOD } from './world.js'

function smallPlate(p,ice) {
  const {fill,grad,line}=p
  const edge=profiles[ice.variant]
  const outline=edge+' L52 49 L-52 49Z'
  fill(outline,grad(-31,-64,18,-3,'#dbe8d9','#7bc9d9','#2266a9','#102863'))
  p.clip(outline,()=>{
    fill('M-19 -101 L76 -101 L63 48 L9 49 L15 -11 L5 -19 L8 -36 L-5 -40Z',
      grad(0,-91,24,-29,'#9ccbe0','#487fc3','#132968'))
    fill('M-78 -36 L-30 -47 L-14 -81 L-15 -51 L-24 -42 L-29 -25Z','#eaf3d4')
    fill('M-6 -71 L-3 -57 L-8 -36 L-1 -21 L-2 1 L-13 -23Z','#a1e5ec',.51)
    fill('M-65 -7 L-31 -31 L-8 -22 L44 23 L13 6 L-19 -18Z','#b4eeea',.55)
    const r=p.rand('frost'+ice.id)
    for(let i=0;i<76;i++){
      const x=-54+100*r(), y=-94+83*r()
      line(`M${x} ${y} l-2 16 l5 6 l4 17`,i%2?'#65d9e6':'#0e3a83',r()*3,.06+r()*.25)
    }
  })
  line(edge,grad(-46,-22,38,-24,'#fff5d8','#bbe8db','#639aca'),2,.93)
}

const facets=[
  'M-33 0 L-27 -7 L-19 -8 L-6 -24 L8 -20 L12 -11 L19 -8 L31 1Z',
  'M-33 0 L-30 -9 L-1 -13 L9 -7 L24 -6 L31 1Z',
  'M-31 0 L-12 -5 L9 -20 L14 -14 L26 -12 L31 0Z',
  'M-32 0 L-27 -7 L-15 -12 L5 -9 L9 -19 L27 -15 L31 1Z'
]

function chip(p,x,y,w,depth,wave,variant) {
  const {move,fill,line,oval}=p
  if(w<.16) return
  move(x,y,w/30,depth*w/30,()=>{
    oval(0,1,39,2.1,'#031537',.91)
    fill('M-24 2 L-8 9 L-16 13 L-1 14 L-3 19 L9 15 L6 10 L29 2Z','#62a9ca',.36)
    line('M-26 7 L17 6','#071c48',1.6)
    p.ctx.rotate(wave*.16)
    const shape=facets[variant%4]
    fill(shape,p.grad(-12,-18,8,0,'#dde9d3','#7bc4d9','#195399'))
    p.clip(shape,()=>{
      fill('M-10 -27 L19 -28 L31 1 L5 0 L0 -10Z','#24457e')
      fill('M-26 -6 L-19 -14 L5 -25 L-6 -14 L-13 -9Z','#e7e8cb')
      line('M-41 -10 L-9 -13 L-1 -11 L12 -16','#b9d8e4',1.6,.9)
    })
    line('M-26 0 L2 1 L25 0','#70abce',1.5)
  })
}

// Mirror the part above the waterline, then break the mirror with streaks.
// The landward end stays fixed, so falling water reveals more of the body.
function drawDeposit(p,m,ice,pos,cut,mirror) {
  const {x,y,line:level,angle,t,mile}=pos
  const {ctx,oval,line}=p
  const first=ice.id===0
  const size=first?1:ice.size
  const w=(first?206:56)*size
  const alpha=1-rise((m.time-ice.landed)/FLOOD,3.905,4)
  const appear=m.reduced?rise(t,.5,4):1
  const opacity=(first?1:alpha)*appear
  if(opacity<=0) return
  const wave=swell(m,x,level)
  function mass(c,opacity){
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(size,size)
    c.globalAlpha=opacity
    if(first)c.drawImage(cut,449-546,49-270)
    else c.drawImage(cut,-68,-105)
    c.restore()
  }
  const touch=rise(t,1.1,3.9)*opacity
  const contact=x+(first?97:0)*(1-rise(t,.5,4))
  const radius=w*(.24+.76*rise(t,1,4))
  if(touch>0){
    const deep=first?115:55*size
    const span=first?468:170
    const c=mirror.getContext('2d')
    c.clearRect(0,0,span,deep+6)
    c.save()
    c.translate(span/2-x,level*.81)
    c.scale(1,-.81)
    mass(c,1)
    c.restore()
    for(let dy=0,i=0;dy<deep;i++){
      const a=Math.sin(i*2.17+.63*m.turn)
      const b=Math.sin(i*97.12+m.turn*.89)
      const offset=(2+dy*.26)*(a+b*.81)
      const h=1.25+1.9*(a+1)
      ctx.globalAlpha=(.29+.052*b)*touch*(1-rise(dy/deep,.3,1))
      ctx.drawImage(mirror,0,dy,span,h,x-span/2+offset,level+dy,span,h)
      dy+=h-.43
    }
    for(let i=1;i<21;i++){
      const a=Math.sin(i*4.3+.26*m.turn), b=Math.sin(i*97.12+m.turn*.6)
      const z=level+deep*(i/21)**1.4+1.09*b
      const X=x-w+w*(1+a)*.67
      const length=12+w*(.17+.3*(1+b))
      line(`M${X} ${z}l${length} ${.9*b}`,i%5?'#061c4b':'#82bfde',i%5?.6+.66*(a+1):1.1,touch*(i%5?.27:.24))
    }
  }
  oval(contact,level+1,radius*1.15,3.9,'#05143b',.9*touch)
  ctx.save()
  ctx.beginPath()
  ctx.rect(x-w-132,level-550,2*w+264,551)
  ctx.clip()
  mass(ctx,opacity)
  ctx.restore()
  for(let i=0;i<20;i++) {
    const a=Math.sin(i*97.1+.34*m.turn)
    const u=contact-radius*1.1+radius*(i*.097)
    const v=level+1+1.38*a
    line(`M${u} ${v}q${radius*.13} 1 ${radius*.19} ${-a}`,
      i%4?'#76c6df':'#ffedc3',.56+.89*(1+a)*.5,touch*(.5+.33*a))
  }
  // A common destination, but each chip has a different size and run.
  for(const [i,item] of ice.chips.entries()){
    const reach=m.reduced?1:rise(t,2.25+(i%3)*.46,9.6+i*.5)
    const X=x+item.dx*(.18+.82*reach)+6*(1-mile)*Math.sin(t*.83+i*28)
    const Y=level+item.dy*reach
    chip(p,X,Y,item.width*reach*opacity,.43+.56*Math.abs(Math.sin(i*2.3+ice.id)),wave,ice.id+i)
  }
}

export function deposits(p,m,plates) {
  const {state,fracture}=m
  const objects=[state.tooth,...state.shoals,state.travelling].filter(Boolean)
    .map(ice=>({ice,pos:position(ice,m)})).sort((a,b)=>a.pos.line-b.pos.line)
  if(fracture) openCrack(p,fracture.data,fracture.progress)
  for(const {ice,pos} of objects){
    if(ice.id && !plates.small.has(ice.id)){
      if(plates.small.size>=8)plates.small.delete(plates.small.keys().next().value)
      const layer=document.createElement('canvas')
      layer.width=140
      layer.height=140
      const ctx=layer.getContext('2d')
      ctx.translate(68,105)
      smallPlate(studio(ctx,plates.seed),ice)
      plates.small.set(ice.id,layer)
    }
    const cut=ice.id ? plates.small.get(ice.id) : plates.cut
    drawDeposit(p,m,ice,pos,cut,plates.mirror)
  }
}
