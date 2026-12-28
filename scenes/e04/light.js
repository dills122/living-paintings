import { brush, grad, oval, plane, rect, stroke } from './paint.js'

export function pool(c,x,y,w,h,power,body='#ffe19695') {
  c.save()
  c.translate(x,y)
  c.scale(w,h)
  c.globalAlpha *= power
  const halo=c.createRadialGradient(0,0,0,0,0,1)
  halo.addColorStop(0,body)
  halo.addColorStop(.24,'#ffcf7647')
  halo.addColorStop(.62,'#f9aa441a')
  halo.addColorStop(1,'#ef903100')
  rect(c,halo,-1,-1,2,2)
  c.restore()
}

export function beacon(c,x,y,r,power) {
  if(power<=0) return
  c.save()
  c.globalAlpha *= power
  pool(c,x,y,15*r,15*r,1)
  pool(c,x,y,5*r,5*r,1)
  for(let i=0;i<8;i++) {
    const a=i*Math.PI/4
    const length=r*(i%2?3:5)
    stroke(c,'#ffeda991',.35*r,[x,y],[x+length*Math.cos(a),y+length*Math.sin(a)])
  }
  oval(c,'#fffde4',x,y,r)
  c.restore()
}

// The flood lamp grazes the white cylinders and throws a sharp
// trapezoid across the apron just below the elevator.
function elevatorLights(c,{w,horizon,tall},night) {
  c.save()
  c.translate(.796*w,horizon+9)
  const s = 1+.07*tall
  c.scale(s,s)
  c.globalAlpha=night
  plane(c,grad(c,0,1,0,8,[0,'#f5c78397'],[1,'#d3954d13']),
    [-18,-1],[29,-1],[68,7],[-33,8])
  for(let i=0;i<3;i++) {
    const x=-11+14*i
    rect(c,grad(c,x,0,x+14,0,[0,'#ffe39837'],[.19,'#ffdf8fb2'],[.52,'#dda15374'],
      [.58,'#a768310b'],[1,'#a05c2600']),x,-43,14,42)
  }
  for(let i=0;i<2;i++) rect(c,'#ffe390',-46+i*5.5,-73,2.3,3)
  for(const i of [1,3,4,6]) rect(c,'#fabe62',-20+i*5.9,-52,1.5,2.2)
  rect(c,'#ff9a42',-34,-44,1.9,4)
  rect(c,'#e27c2f',-82,-11,7,10)
  rect(c,'#592c23',-81,-9,4,8)
  beacon(c,-16,-14,1.25,night)
  beacon(c,-34,-94,.66,night*.82)
  pool(c,-78,0,19,5,.84)
  c.restore()
}

export function daylight(c,cam,key,{dark,high}) {
  const {w,h,horizon:y}=cam
  c.save()
  if(high>.002) {
    c.globalAlpha=high
    rect(c,grad(c,0,y,0,h,[0,'#faf4c405'],[.6,'#eafac50f'],[1,'#8ba59a29']),0,y,w,h-y)
  }
  if(dark>.001) {
    c.globalAlpha=dark
    c.globalCompositeOperation='multiply'
    rect(c,grad(c,0,0,0,h,[0,'#253150'],[y/h*.8,'#182845'],[y/h,'#493a50'],
      [y/h+.1,'#3e4e6a'],[.72,'#405584'],[1,'#30476c']),0,0,w,h)
    c.globalCompositeOperation='source-over'
    rect(c,grad(c,0,0,0,h,[0,'#07112548'],[y/h,'#07152d31'],[.6,'#18365b24'],[1,'#19233a33']),0,0,w,h)
    const afterglow=4*dark*(1-dark)
    c.globalAlpha=afterglow
    rect(c,grad(c,0,0,0,y,[0,'#31244035'],[.67,'#85476223'],[.95,'#ff7b395a'],[1,'#ffa75a08']),0,0,w,y)
    const r=brush(key,29)
    for(let i=0;i<125;i++) {
      const x=r()*w, v=r()
      c.globalAlpha=dark**2*(1-v*.92)*(.3+r()*.63)
      oval(c,'#fff0d1',x,v*y*.92,.29+r()**4*.86)
    }
    for(let i=0;i<50;i++) {
      const x=r()*w
      if(x>.70*w && x<.89*w) continue
      c.globalAlpha=dark*(.36+r()*.64)
      const py=y+4+r()*8
      const size=.35+r()**2*.76
      oval(c,'#ffce6b',x,py,size,size*.79)
      pool(c,x,py,5*size,4*size,.81)
    }
    elevatorLights(c,cam,dark)
  }
  c.restore()
}
