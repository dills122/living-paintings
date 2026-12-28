import {brush,noise,stream,clamp,tau} from './paint.js'
import {sheet} from './works.js'

// An independent bank of broken cloud. Periodic lattice coordinates keep
// one continuous edge while it crosses the moon, including after a seek.
function scud(seed) {
  const layer=sheet(960,270)
  const c=layer.getContext('2d')
  const n=noise(seed^19331)
  const pixels=c.createImageData(960,270)
  const d=pixels.data
  for(let j=0,p=0;j<270;j++) for(let i=0;i<960;i++,p+=4) {
    const x=i/960,y=j/270
    const wind=n(x*8,y*6)
    const high=n(x*22+wind*.7,y*14+wind)
    const rough=n(x*91+high*.5,y*45)
    const f=.54*wind+.39*high+.19*rough+.116*n(i*.5,j*.6)
    const edge=Math.sin(y*Math.PI)**2
    const q=clamp(.28+f*1.4)*edge
    d[p]=29+f*11; d[p+1]=45+f*14; d[p+2]=53+f*13
    d[p+3]=205*q*clamp(Math.min(i,960-i)/40)
  }
  c.putImageData(pixels,0,0)
  return layer
}

export function atmosphere(seed) {
  const r=stream(seed^96531)
  const drops=Array.from({length:1340},()=>[r(),r(),r(.57,1.4),r(.2,1.1)])
  const flock=Array.from({length:12},()=>[r(0,204),r(-18,28),r(2.7,6),r(0,tau)])
  return {scud:scud(seed),drops,flock}
}

function pigeons(b,s,flock,reduced) {
  if(s.storm>.5) return
  const {line,c}=b
  const t=reduced?35:s.elapsed/1000
  const head=(t*13)%2981
  if(head>1940) return
  c.save()
  c.globalAlpha=.83*(1-s.storm*2)
  for(const [offset,h,span,angle] of flock) {
    const x=head-offset
    const y=314+h+.18*offset+26*Math.sin(x*.006)+6*Math.sin(t*.4+angle)
    const flap=Math.sin(t*4+angle)
    line('#1c2b2d',1,x-span,y+flap*span,x-span*.5,y-1.4,x,y+1,
      x+span*.41,y-1,x+span,y+flap*span)
  }
  c.restore()
}

function glints(b,s,reduced) {
  const {glow,drag,oval}=b
  const time=reduced?0:s.elapsed/1000
  const lights=[[764,750,833],[1421,720,804],[1119,779,799],[1177,748,813],[218,777,811]]
  for(const [x,y,sill] of lights){
    const pulse=.6+.16*Math.sin(time*1.11+x)+.13*Math.cos(time*.73+x*.18)
    glow(x,y,85,89,[255,148,27],pulse*.24)
    glow(x,sill+14,65,89,[255,107,22],pulse*.24)
    for(let i=0;i<24;i++) {
      const t=time*.49+i*1.7+x
      if(Math.sin(t)<.3) continue
      drag('#ffb24a66',x+Math.cos(i*32)*17-7,sill+5+i*2,9+Math.sin(i)*5,
        (1+Math.cos(t*2))*1.08,x===218?.17:0)
    }
  }
  // Scattered windows brighten and dim independently.
  for(let j=0;j<34;j++){
    const x=404+(j*281)%522, y=613+Math.cos(j*.64)*19
    const t=time*.025+j*.85
    const power=clamp(1.68*Math.sin(t)-.38)
    if(power>0) {
      glow(x,y,17,18,[255,159,44],power*.37)
      oval('rgba(255,186,99,'+power*.89+')',x,y,1.12,1.78)
    }
  }
}

export function skyLight(c,seed,air,s,reduced) {
  const b=brush(c,seed^427)
  const {box,glow}=b
  const t=reduced?56:s.elapsed/1000
  // Local winter night. Slow changes in the green light and sea mist.
  box('rgba(6,20,35,'+(.05*s.cloud+.35*s.storm+.095*s.rain)+')',-1,-750,1602,2502)
  glow(541,240,388,253,[206,231,178],.14*(1-s.cloud))
  const offset=(t*5.6)%1920
  c.save()
  c.globalAlpha=.34+.34*s.cloud+.23*s.storm
  c.drawImage(air.scud,offset-1920,-65,1920,585)
  c.drawImage(air.scud,offset,-65,1920,585)
  c.globalAlpha=.17+.25*s.storm
  const lower=(t*8.5+483)%1920
  c.drawImage(air.scud,lower-1920,133,1920,301)
  c.drawImage(air.scud,lower,133,1920,301)
  c.restore()
  // The brass hands are small enough to read on a second visit.
  const minutes=s.minuteOfDay
  const m=minutes*tau/60,h=minutes*tau/720
  b.line('#d19b59ce',1.72,342+Math.sin(h)*6.3,557-6.6*Math.cos(h),342,557,
    342+8.6*Math.sin(m),557-9.4*Math.cos(m))
  b.oval('#ffca6eaa',342,557,1.15)
  pigeons(b,s,air.flock,reduced)
  glints(b,s,reduced)
  glow(588,596,630,131,[168,177,155],s.environment.fog*.16)
  const density=.08+s.gust*.08
  for(let j=0;j<7;j++) {
    const u=(j/7+t/62)%1
    glow(114+252*u*u,437-110*u-9*Math.sin(u*14),25+97*u,22+54*u,
      [198,195,166],density*(1-u))
  }
}

export function showers(c,air,s,reduced) {
  if(reduced || s.rain<.18) return
  const t=s.elapsed/1000
  const count=Math.floor(air.drops.length*clamp((s.rain-.18)/.82))
  const dx=.18+s.gust*.25+.21*s.storm
  // Drops further away are shorter, thinner and slower.
  c.save()
  c.lineWidth=.92
  c.strokeStyle='rgba(208,226,220,'+(.056+.137*s.rain)+')'
  c.beginPath()
  for(let j=0;j<count;j++) {
    const [u,v,f,k]=air.drops[j]
    const dist=t*134*f
    const y=(v*1950+dist)%1950-603
    const x=(u*1830+dist*.27+12*Math.sin(t*.76+v*tau))%1830-115
    const len=f*k*(12+s.rain*20)
    c.moveTo(x,y)
    c.lineTo(x+dx*len,y+len)
  }
  c.stroke()
  c.lineWidth=1.2
  c.strokeStyle='rgba(224,194,131,'+s.rain*.39+')'
  c.beginPath()
  for(let j=0;j<count*.19;j++){
    const [u,v,f,k]=air.drops[j]
    const a=(t*.89*f+u)%1
    if(a>.52) continue
    const x=787+624*u, y=814+61*v
    const w=(a+.08)*k*18
    c.moveTo(x+w,y)
    c.ellipse(x,y,w,w*.26,0,0,Math.PI)
  }
  c.stroke()
  c.restore()
}
