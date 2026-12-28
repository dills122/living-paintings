import {swell} from './tides.js'
import {beachY} from './strand.js'

// Atlas extents include the little reflections under each floe. A turn
// exposes another side and draws out the reflected patch under the keel.
const pans=[
  [226,470,38,15],[430,450,18,11],[507,477,30,14],
  [978,478,49,16],[1026,482,17,11],[380,528,76,24],
  [826,510,47,15],[737,594,32,18],[1090,567,172,40]
]
export function floating(p,m,plates) {
  const {ctx,line}=p
  const t=m.turn
  for(let i=0;i<pans.length;i++){
    const [x,y,w,h]=pans[i]
    const q=i*2.31
    const push=swell(m,x,y)
    const scale=(y-379)*.009
    const roll=m.reduced?0:Math.cos(t*.47+q)*.038+Math.sin(t*1.58+q)*.017
    const u=x+scale*(22*m.current+32*Math.sin(t*.078+q)+4*Math.cos(t*.41-q))+push*5
    const v=y+scale*(5*(1-m.tide)+7*Math.cos(t*.144+q)+1.42*Math.sin(t*1.32+q))-push*11
    const heading=1+.21*Math.cos(q+t*.152)-.08*m.tide
    const liveness=1+roll+push*.08
    ctx.save()
    ctx.translate(u,v)
    ctx.scale(heading,liveness)
    ctx.rotate(roll+push*.087)
    ctx.globalAlpha=.97
    ctx.drawImage(plates.floes,x-w,y-h-400,2*w,2*h,-w,-h,2*w,2*h)
    ctx.restore()
    const width=w*heading*.71
    line(`M${u-width} ${v+1}q${width*.71} ${3*roll} ${width*1.98} 0`,'#a8d9de',1.1,.3)
  }
}

// Paint thin ribbons from the plate at the local current. Individual
// intervals respond as the surge passes under them.
export function reflections(p,m,plates) {
  const {ctx,line,oval}=p
  const {left,top,width}=plates.box
  const t=m.turn
  const plate=m.front&&!m.primary?plates.whole:plates.broken
  for(let i=0;i<111;i++){
    const y=442+i*2.87
    const q=4.37*i+t*.61
    const d=(y-389)/345
    const offset=d*(17*Math.sin(q)+8*Math.cos(i*.81-t*.84))
    const x=125+555*Math.cos(i*7.31)+width*.37
    const h=.9+2.64*d
    ctx.globalAlpha=(.28+.19*Math.cos(t*.39+i*.76))*m.wind
    ctx.drawImage(plate,x-left,y-top,620,h,x+offset,y+Math.sin(q)*1.8*d,620,h)
  }
  const r=p.rand('surface pearls')
  for(let i=0;i<360;i++){
    const u=r()*1740-246
    const d=r()**1.85, v=454+d*269
    const phase=r()*6.28
    const flash=Math.max(0,Math.sin(phase+t*(.72+.5*r())))**3
    const bright=r()>.62
    const extent=(r()**2*51+3)*(1+d)
    if(flash<.03) continue
    const push=swell(m,u,v)
    const x=u+17*m.current+Math.sin(t*.33+phase)*23
    const y=v+3*Math.sin(t*.65+phase)-8*push
    const l=extent*(.3+.7*flash)
    const color=x<495&&v<574?'#ffdfac':bright?'#c6f1ea':'#427fbc'
    oval(x,y,l*.5,.29+ripple(i,d),color,(.22+.44*m.wind)*flash,-.014)
  }
  for(let i=0;i<16;i++){
    const x=160+i*69
    const y=473+i*11+4*Math.cos(t*.5+i*2.8)
    const d=50+17*Math.sin(t*.3+i)
    line(`M${x} ${y} q${d} -2 ${d*2} -3`,i<4?'#ffdebe':'#85d1ec',1.1,.11+.1*Math.sin(i+t*.45))
  }
}

function ripple(i,d){return (Math.sin(i*16.8)*.31+.54)*(.57+d)}

// The moving line of foam climbs the low shingle shore and drains away.
// Long trailing wet stones mark the higher reach of the flood.
export function wash(p,m,box) {
  const {line,fill}=p
  const t=m.turn
  const start=Math.max(347+Math.max(0,box.left*.86),box.left)
  const end=Math.min(1510,box.left+box.width)
  const lip=new Path2D(), stones=new Path2D()
  const edge=[]
  for(let x=start;x<end+3;x+=4) {
    const y=beachY(x)
    const crest=swell(m,x,y)
    const extra=3.8*Math.sin(.99*t-x*.024)+1.6*Math.cos(.044*x+1.31*t)
    const z=y-11+18*m.tide+extra+22*crest+Math.sin(x*.64)*1.3
    lip.lineTo(x,z)
    stones.lineTo(x,z)
    edge.push([x,y,crest])
  }
  const sheet=new Path2D(lip)
  for(let i=edge.length-1;i>=0;i--){
    const [x,y]=edge[i]
    sheet.lineTo(x,y-15)
    stones.lineTo(x,y+16)
  }
  fill(stones,'#020b22',.44)
  fill(sheet,'#183963',.46)
  line(lip,'#7399b6',2.25,.44)
  line(lip,'#b4e3eb',.91,.44)
  for(const [x,y,crest] of edge){
    const a=.5+.5*Math.sin(t*1.08+x*.041)
    if(a<.36)continue
    const z=y-13+18*m.tide+3.8*Math.sin(.99*t-x*.024)+1.6*Math.cos(.044*x+1.31*t)+22*crest
    p.oval(x,z-2*Math.sin(x*1.8),1+4*a,.5+a,'#add6de',Math.min(1,a*.41+Math.max(0,crest)),.27*Math.cos(x*.02))
  }
}

