import { W, dab, veil, brush, path, plate, wash, ease, mix, field } from './paint.js'
const tau = Math.PI*2
const wrap = v => v - Math.floor(v)

// Thin veils of scumbled paint pass through the light and soften the
// foot of the downs. They are made once, in the same grain as the sky.
export function weather(marks) {
  const r = brush(marks.air+527)
  const n = field(marks.air+331)
  const mist = plate(692,102)
  for(let k=0;k<2106;k++) {
    const x=r(0,692), y=54+n(x/118,11)*14+r(-34,34)
    const weight = ease(Math.min(x,692-x)/120)*ease(1-Math.abs(y-51)/46)
    dab(mist,x,y,r(6,63),r(0.4,6),r(-0.075,0.076),0xffe4c1,r(0.03,0.12)*weight)
  }
  const stars = Array.from({length:176},()=>[r(6,W-6),r(-380,306),r(0.27,1.3),r(0,6.28)])
  const seeds = Array.from({length:79},()=>[r(),r(),r(),r()])
  const band = plate(392,104)
  for(let i=0;i<638;i++) {
    const x = r(0,392), y = 49+n(x/92,5)*15+r(-24,24)
    const a = ease(Math.min(x,392-x)/102) * 0.28
    dab(band,x,y,r(2,21),r(0.8,3.4),n(x/52,y/21)*0.29,
      r()<0.56 ? 0xf7cf78 : 0xffeca5, r(0.02,0.23)*a)
  }
  const sun = plate(184,184)
  veil(sun,92,92,92,92,0xffefb7,0.52)
  veil(sun,92,92,38,38,0xfff1c6,0.82)
  for(let i=0;i<390;i++) {
    const a=r(0,tau), d=Math.sqrt(r())*15.8
    dab(sun,92+Math.cos(a)*d,92+Math.sin(a)*d,r(1.6,4.8),r(0.6,2.8),r(-0.4,0.6),0xfffcd9,r(0.11,0.42))
  }
  return {mist:mist.canvas, stars, seeds, band:band.canvas, disc:sun.canvas}
}

export function sky(g,art,s,reduced) {
  const h=s.hour-5
  if(h>0 && h<6.44) {
    g.globalAlpha=ease(h/0.9)*ease((6.44-h)/2.5)
    g.drawImage(art.disc,281+h*40-92,389-h*40-92)
  }
  const t = reduced ? 0.37 : s.vapour
  for(let k=0;k<3;k++) {
    const x = -760+wrap(t+k/3)*2076
    g.globalAlpha = 0.134 + s.dew*0.127
    g.drawImage(art.mist,x,339,762,91)
    g.globalAlpha = 0.085 + 0.12*s.dew
    g.drawImage(art.mist,x+8,213,769,137)
  }
  if(!reduced) {
    // One distant group crossing the open sky. Wing shapes change
    // with their own stroke, not in unison.
    for(let i=0;i<6;i++){
      const x=-204+1334*s.flock-22*i
      const y=356-53*Math.sin(s.flock*4)+i*2.3+3*Math.sin(5*i+s.sway*tau)
      if(x>728 || x<0) continue
      const tilt=2.7*Math.sin(i*6.8+tau*s.pulse*12)
      const d=new Path2D()
      d.moveTo(x-3.8,y-tilt)
      d.quadraticCurveTo(x-1.8,y-1.7,x,y)
      d.quadraticCurveTo(x+1.3,y-1.4,x+4.7,y-0.6*tilt)
      path(g,d,0x4c463d,s.daylight*ease((728-x)/72)*0.75,1.13)
    }
  }
  g.globalAlpha=1
}

// A low, travelling wash catches each of the seed heads in turn.
export function lightOnHay(g,art,s,reduced) {
  const wind=reduced ? 0.37 : s.breeze
  for(let k=0;k<3;k++) {
    const x=-430 + wrap(wind+k/3)*1740
    const y=480 + k*89 + Math.sin(x*0.008)*24
    g.globalAlpha = (0.18+0.34*s.gust)*s.daylight
    g.drawImage(art.band,x,y,412,95)
  }
  g.globalAlpha=1
}

function insects(g,art,s,reduced) {
  if(reduced) return
  const night=1-s.daylight
  for(const [a,b,c,d] of art.seeds) {
    const time=wrap(s.pollen+a)
    const cycle=wrap(s.pulse + 2.4*c)
    const spark=ease(Math.min(cycle,1-cycle)*7)
    const flight=wrap(s.breeze + d)
    const sunlit = 0.28 + 0.72*Math.sin(flight*tau)**2
    const strength = ease(Math.min(time,1-time)*9) * spark * sunlit
    const x = a*1174+27+Math.sin(time*tau)*66 + Math.sin(cycle*tau)*6
    const y = 478+b*229-54*Math.sin(time*tau)+13*Math.sin(flight*tau)*d
    if (strength < 0.24 || (night>0.5 && d<0.56)) continue
    const size=0.3+1.17*c
    if (night>0.03) veil(g,x,y,size*6,size*5,0xffc26a,strength*night*0.5)
    dab(g,x,y,size,size*0.74,0.24,0xffe695,strength*0.83)
  }
}

export function glaze(g,art,s,reduced,margin) {
  const {hour,daylight}=s, night=1-daylight
  const bottom=800+2*margin
  const noon=Math.max(0,1-Math.abs(hour-13)/5)
  const dusk=Math.max(0,1-Math.abs(hour-18.93)/2.93)
  if(noon>0) {
    g.globalAlpha=noon*0.27
    g.fillStyle=wash(g,-180,759,[[0,'#8bb1cf'],[0.44,'#c0d1d9'],[0.7,'#fff2c400'],[1,'#34522a4e']])
    g.fillRect(0,-margin,W,bottom)
  }
  if(dusk>0) {
    g.globalAlpha=dusk*0.39
    g.fillStyle=wash(g,-80,680,[[0,'#736387'],[0.43,'#da7d75'],[0.64,'#ffad65'],[0.79,'#96564852'],[1,'#623b4881']])
    g.fillRect(0,-margin,W,bottom)
  }
  if(night>0) {
    g.save()
    g.globalCompositeOperation='multiply'
    g.globalAlpha=night
    g.fillStyle=wash(g,-263,754,[[0,0x1b355c],[0.6,0x3a6b9c],[0.71,0x456f9b],[1,0x556e9a]])
    g.fillRect(0,-margin,W,bottom)
    g.restore()
    g.globalAlpha=night*0.28
    g.fillStyle='#1a2b44'
    g.fillRect(0,-margin,W,bottom)
    const clock = (hour+6)%24
    const mx=241+clock*31, my=344-111*Math.sin(clock*Math.PI/12)
    g.globalAlpha = night*0.82
    g.drawImage(art.disc,mx-63,my-63,126,126)
    veil(g,mx,my,150,144,0xbee1ff,night*0.21)
    for(const [x,y,r,p] of art.stars){
      if(x>708 && y>40) continue
      const blink=reduced?0.7:0.7+0.2*Math.sin(p+s.pulse*tau)
      dab(g,x,y,r*0.82,r*0.71,0,0xffebcb,blink*night*night*ease((313-y)/190))
    }
    for(const [x,y] of [[202,422],[215,419],[219,420],[242,422]]) {
      const f=night*(reduced?1:0.9+0.1*Math.sin(x+tau*s.pulse))
      veil(g,x,y,16,12,0xf39737,f*0.5)
      dab(g,x,y,1.44,1.96,0,0xffcf73,f)
    }
  }
  insects(g,art,s,reduced)
  g.globalAlpha=1
}
