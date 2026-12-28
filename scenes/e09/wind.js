import { brush, dab, line, field, tint, ink } from './paint.js'

const tau=2*Math.PI
const hues=['#46462f','#6c6732','#9f8f47','#ada45c','#d3b36a','#f6d78a','#ffe4a9']

// Store roots and lengths, never the last pose. A gust runs from the
// stile across the field. Tall stems lag, and the cut stems disappear.
export function ears(marks) {
  const r=brush(marks.stile+7)
  const tufts=[]
  for(let j=0; j<97; ++j) {
    const x=r(-25,1300), y=r(479,791)
    const s=(y-392)/297
    for(let i=0;i<11;i++){
      const h=s*r(17,82)
      tufts.push({x:x+r(-31,31),y:y+r(-10,10),h,c:Math.floor(r(0,hues.length)),lean:r(-0.32,0.46)})
    }
  }
  const clutch=Array.from({length:83},()=>({ x:r(-100,101),y:r(-4,14),
    h:r(24,61),c:Math.floor(r(1,hues.length)),lean:r(-0.28,0.32)}))
  const tips=[]
  for (const [x,y] of [[731,285],[785,236],[808,199],[868,172],[921,108],
    [997,141],[1066,211],[1100,181],[1165,236],[1131,302],[913,285],[1079,340]]){
    for(let i=0;i<27;i++) {
      tips.push({x:x+r(-20,20), y:y+r(-8,6), k:r(), c:tint(0x646239,r(-0.37,0.42))})
    }
  }
  return {tufts,clutch,tips}
}

function bend(g, stalks, s, ox, oy, strength=1) {
  // Batch each colour. A lower arc of the stem supports each fine head.
  const strokes=hues.map(()=>new Path2D())
  const grain=hues.map(()=>new Path2D())
  for (const stem of stalks) {
    const x=stem.x+ox, y=stem.y+oy, len=stem.h
    const wave = Math.sin(tau*s.breeze-0.0133*x-0.025*y+len*0.031)
    const kick = Math.sin(tau*s.sway-0.031*x+0.032*y)
    const wind = (0.24+0.19*wave+0.09*kick)*s.gust
    const d=stem.lean+wind
    const topX = x + d*len
    const topY = y - len + len*d*d*0.35
    const p=strokes[stem.c], q=grain[stem.c]
    p.moveTo(x,y)
    p.quadraticCurveTo(x+len*(0.26*stem.lean-0.09*wind), y-len*0.57, topX, topY)
    q.moveTo(topX,topY)
    q.lineTo(topX+len*d*0.21,topY-len*0.117)
  }
  g.lineCap='round'
  for (let i=0;i<hues.length;i++) {
    g.strokeStyle=hues[i]
    g.globalAlpha=0.23*strength
    g.lineWidth=0.87
    g.stroke(strokes[i])
    g.globalAlpha=0.48*strength
    g.lineWidth=1.79
    g.stroke(grain[i])
  }
  g.globalAlpha=1
}

export function breeze(g, art, s) {
  bend(g, art.tufts, s, 0, 0)
  for(const {x,y,k,c} of art.tips) {
    const a=3.3*s.gust*Math.sin(s.breeze*tau-y*0.027+x*0.019)
    const b=1.7*Math.sin(s.sway*tau+k)
    dab(g,x+a+k,y+b,2.1+k*2.2,0.82+k,0.22*a-0.42,c,0.38)
  }
  g.globalAlpha=1
}
export function sheltered(g,art,s,nest) {
  bend(g,art.clutch,s,nest.x,nest.y,s.patch)
}
