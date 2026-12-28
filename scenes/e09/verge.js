import { W, brush, field, tint, mix, path, wash, line, dab, veil, ease } from './paint.js'

function slab(g, n, r, x, y, w, h, tilt, light) {
  g.save()
  g.translate(x,y)
  g.rotate(tilt)
  const d = new Path2D()
  d.moveTo(-0.02*w, h*0.24)
  d.lineTo(0, h*0.06)
  for(let a=0.05; a<1; a+=0.08) d.lineTo(w * a, n((x + a*w)/16,y)*5 + r(-2.6,2.6))
  d.lineTo(w*0.99, 0.11*h)
  d.lineTo(w*1.04, h*0.76)
  d.lineTo(w*0.93, h*0.94)
  d.lineTo(w*0.29, h)
  d.lineTo(w*0.05, h*0.92)
  d.closePath()
  g.clip(d)
  const face = mix(0x3d3b38, 0x77736a, light)
  path(g,d,wash(g,0,h,[[0,tint(face,0.07)],[0.48,face],[1,0x2a2e2a]]))
  const a = new Path2D()
  a.moveTo(0,-18)
  a.lineTo(w,-18)
  for(let i=w; i>=-2; i-=4) a.lineTo(i, h*0.19 + 5*n((i+x)/24,45)+r(-2.3,2.3))
  a.closePath()
  path(g,a,mix(0x776b52,0xd4b379,light))
  for(let i=0;i<w*3.7;i++) {
    const xx = r(-2,w+3), yy = r(-5,h)
    const v = n((xx+x)/19, (yy+y)/16)
    const col = v > 0.2 ? 0x958679 : v < -0.2 ? 0x272725 : 0x515058
    dab(g,xx,yy,r(1,9),r(0.7,3.3),r(-0.53,0.32),col,r(0.05,0.38))
  }
  for(let i=0;i<w*1.9;i++){
    const xx = r(0,w), yy = r(-6,h*0.36)
    const moss = n((x+xx)/19, yy/15)
    const col = moss > 0.17 ? 0x90904b : 0x373b2a
    if(moss>-0.12) dab(g,xx,yy,r(1.6,9.4),r(0.4,4.2),r(-0.5,0.5),tint(col,r(-0.32,0.16)),r(0.18,0.8))
  }
  for(let i=0;i<3;i++){
    let xx = r(0,w), yy = r(1,h*0.3)
    for(let j=0;j<6;j++){
      const dx = r(-7,4), dy = r(1.5,7)
      line(g,0x242323,r(0.51,2.7),xx,yy,xx+dx,yy+dy,0.53)
      xx+=dx
      yy+=dy
    }
  }
  g.restore()
}

function stile(g,n,r) {
  path(g, 'M-15 609 L61 631 L151 655 L174 695 L237 735 L258 808 H-15Z', 0x272a25)
  const stones = [
    [-17,695,112,85,0.08,0.37],[82,715,126,67,-0.07,0.35],[182,749,95,49,0.13,0.19],
    [40,681,72,49,0.13,0.24],[65,680,140,49,-0.058,0.26],[-41,636,111,63,0.21,0.29],
    [-14,595,112,76,0.173,0.51],[96,623,67,59,0.06,0.33],[137,680,106,50,0.065,0.41],
    [-23,586,76,49,0.14,0.59],[48,607,132,52,0.09,0.64],[146,658,131,49,0.055,0.76]
  ]
  for (const args of stones) slab(g,n,r,...args)
}

// Worn grass opens at the step. Behind it the bracken has a broken
// skyline, lower at the centre so that the blade remains in view.
function ridge(x,n) {
  return 680 - 92 * Math.pow(Math.abs((x-514)/720), 1.35)
    + 25 * n(x/213,71) + 12*n(x/49,55)
}

function stroke(g, x, y, len, dx, curve, width, color, alpha) {
  const stem = new Path2D()
  stem.moveTo(x,y)
  stem.quadraticCurveTo(x+dx*0.5+curve,y-len*0.63,x+dx,y-len)
  path(g,stem,color,alpha,width)
}

// A branching umbel of cow parsley or an oat head, in profile.
function herb(g, r, x, y, size, head, light) {
  const len = r(52,149)*size
  const dx = r(-0.28,0.53)*len, sway = r(-0.19,0.17)*len
  const c = mix(0x313322,0xaea05a,light)
  const tipX = x+dx, tipY = y-len
  stroke(g,x,y,len,dx,sway,1.72*size,c,0.88)
  for(let i=1;i<5;i++){
    const t=r(0.11,0.79)
    const sx=x+dx*t+2*sway*t*(1-t), sy=y-len*t*(1.26-0.26*t)
    const dir=r()<0.5?-1:1
    const h=r(9,29)*size
    stroke(g,sx,sy,h,h*dir*r(0.5,1.4),-3*dir,r(0.7,3.6)*size,tint(c,r(-0.18,0.17)),r(0.45,0.94))
  }
  if(head==='oat'){
    const a = Math.atan2(-len,dx-sway*2)
    const col=tint(c,r(0.02,0.29))
    dab(g,tipX,tipY,r(5,14)*size,1.5*size,a,col,0.9)
    for(let j=0;j<5;j++) {
      const u=r(-9,8)*size
      const xx=tipX+u*Math.cos(a), yy=tipY+u*Math.sin(a)
      dab(g,xx,yy,3.1*size,0.71*size,a+r(-0.73,0.77),tint(col,r(-0.11,0.37)),0.83)
    }
  } else {
    const col = head==='umbel' ? mix(0x8d8565,0xffe8b9,light) : mix(0x7a4631,0xd2703a,light)
    const count = head==='umbel'?8:3
    for(let j=0;j<count;j++){
      const k = r(-1,1)
      const ex=tipX+k*(count+4)*size, ey=tipY+(3*k*k-6+r(-2,2))*size
      line(g,c,r(0.6,1.3),tipX,tipY+6*size,ex,ey,0.92)
      for(let m=0;m<6;m++) {
        const xx = ex + r(-3.6,3.6)*size, yy=ey+r(-1.8,1.8)*size
        dab(g,xx,yy,r(0.7,2.6)*size,r(0.45,1.81)*size,r(-0.6,0.6),tint(col,r(-0.22,0.19)),r(0.63,0.97))
      }
    }
  }
}

function thicket(g,n,r, count, front) {
  for(let i=0;i<count;i++){
    const x=r(-32,W+32)
    const y=front? r(747,907) : ridge(x,n)+r(4,152)
    const t=n(x/62,y/56)
    const l = r(0.4,1.1)*(0.57 + ease(Math.abs(x - 484)/485)*0.54)
    const col = mix(0x252922,0x8b8242,0.32 + 0.26*t + r(-0.21,0.19))
    const angle = -1.37 + t*0.82 + r(-1,0.95)
    const len = r(8,49)*l
    const dx=len*Math.cos(angle), dy=len*Math.sin(angle)
    line(g,col, r(0.8,6.7)*l,x,y,x+dx,y+dy,r(0.39,0.86))
    if(r()<0.47){
      dab(g,x+dx,y+dy,r(4,15)*l,r(1.2,5.1)*l,angle,tint(col,r(-0.21,0.18)),r(0.61,0.97))
      line(g,tint(col,r(0.07,0.26)),1.2,x+dx,y+dy,x+dx*0.5,y+dy*0.5,0.72)
    }
  }
}

export function verge(g, seed, bottom) {
  const r = brush(seed), n = field(seed)
  g.globalAlpha=1
  g.fillStyle=wash(g,596,841,[[0,'#58573600'],[0.47,'#48492d87'],[1,'#292f29']])
  g.fillRect(0,596,W,bottom-596)
  const fieldEdge=new Path2D()
  fieldEdge.moveTo(0,bottom)
  for(let x=0;x<=W;x+=4) fieldEdge.lineTo(x,ridge(x,n)+r(-1.8,2.5))
  fieldEdge.lineTo(W,bottom)
  path(g,fieldEdge,wash(g,520,824,[[0,0x8a7b4d],[0.47,0x5e6439],[1,0x2b3028]]),0.78)
  for(let i=0;i<(800-546)*19;i++) {
    const x=r(0,W), y=r(591,800)
    if(y<ridge(x,n)-5) continue
    const d=n(x/145,y/71)*0.38+n(x/35,y/18)*0.25
    const c=mix(0x282e29,0x73653f,0.29+d)
    dab(g,x,y,r(4,29),r(0.3,5.9),r(-0.71,0.81),tint(c,r(-0.22,0.123)),r(0.12,0.69))
  }
  if (bottom > 800) {
    const extra = brush(seed+23)
    for (let i=0; i < 7200; i++) {
      const x=extra(0,W), y=extra(797,1200)
      const d=n(x/145,y/71)*0.33+n(x/32,y/23)*0.27
      const c=mix(0x222a26,0x645c3e,0.36+d)
      dab(g,x,y,extra(4,32),extra(0.3,6),extra(-0.68,0.71),tint(c,extra(-0.22,0.15)),extra(0.13,0.72))
    }
    // Only the tall view sees the stones immediately beneath the viewer.
    slab(g,n,extra,213,876,272,126,-0.084,0.22)
    slab(g,n,extra,279,957,351,140,-0.087,0.13)
    for (let i=0; i<250; i++) {
      const x=extra(360,1170), y=extra(953,1249)
      if (x < 593 && y < 1040) continue
      herb(g, extra, x, y, extra(0.63,1.32),'oat',extra(0.01,0.28))
    }
    veil(g,692,1093,697,316,0x262e2a,0.67)
  }
  thicket(g,n,r,7300,false)
  for(let i=0;i<485;i++) {
    const x=r(-20,1310)
    const t = n(x/86,24)
    const sz=(0.73+0.36*t)*(0.45+0.66*ease(Math.abs(x-501)/464))
    herb(g,r,x,ridge(x,n)+r(6,117),sz,'oat',r(0.05,0.87))
  }
  stile(g,n,r)
  thicket(g,n,r,3400,true)
  for(const [x,y,s,count] of [[11,726,1,26],[153,771,0.67,11],[277,752,0.93,19],
    [314,777,0.68,18],[567,795,0.6,6],[786,766,0.82,9],[908,711,0.66,14],
    [1055,708,1.08,26],[1134,768,1.13,26],[1249,780,1.05,34]]) {
    for(let i=0;i<count;i++){
      const kind=r()
      herb(g,r,x+r(-35,38),y+r(-19,37),s*r(0.66,1.32),
        kind<0.18?'umbel':kind<0.31?'sorrel':'oat',r(0.12,0.93))
    }
  }
  veil(g,476,737,367,164,0x9c8051,0.18)
  veil(g,1210,826,572,212,0x252936,0.22)
}
