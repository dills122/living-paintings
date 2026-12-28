import { blend, ramp, mix, paints } from './oil.js'

const chalk = '#fff3d7'
const air = '#f7dcb8'
const slate = '#525164'
const spruce = '#364454'
const swatches = ['#c5aa94','#d3aa82','#d49065','#e2c59d','#e7d1a9','#dbb395','#dfad76','#c88861','#e4bc85']
const walls = ['#826f72','#858390','#997775','#82818c','#ab8581','#76828e','#a69a95']
const tile = ['#745b60','#625569','#7f757a','#866361','#404e60','#5c6273']
const cloud = ['#fff4cf','#ffecd0','#fff0cf','#f8dec5','#fcd7b8','#f9dec5','#e1c9c2','#ffffff']
export const edge = x => 254 + (900-x)**2 * .000146
const slope = x => (x-900)*.000292
const scale = x => .43 + .74*Math.max(0,(868-x)/868) + Math.max(0,(x-960)/800)

export function sky(g,seed) {
  const {r,n,pick,box,grad,mark,glow,oval} = paints(g,seed+382)
  box(-120,-550,1520,970,grad(75,-140,0,244,[
    [0,'#8194b1'],[.29,'#aeb8c3'],[.53,'#e5d2c6'],[.8,'#ffe1b6'],[1,'#f7d1a9']
  ]))
  glow(866,131,663,285,'#fff2c9',.96)
  glow(319,0,335,142,'#9d9db3',.57)
  const blue = ['#95afbf','#abc1cd','#c7c3c6','#c5cdd0','#e2ceca','#ede0d1']
  for(let k=0;k<4500;k++) {
    let x=r(-80,1380), y=r(-190,257)
    const mixSun = ramp(0,165,y-79+Math.cos((x-900)/200)*55)
    const c = r()<mixSun+.21 ? pick(cloud) : pick(blue)
    const l = r(6,53)
    mark(x,y,l,l*(n()*.24-.25),r(2,15),c,r(.03,.22),true)
  }
  for(let k=0;k<86;k++) {
    const x=r(-130,1320), y=r(-230,161)
    const v = r(-.34,.1)
    const c = pick(cloud)
    for(let j=0;j<18;j++) {
      const u=n()*45
      mark(x+u,y+v*u+n()*9,r(8,49),v*29+n()*3,r(3,12),c,r(.06,.31),true)
    }
  }
  glow(852,108,296,152,'#ffeba8',.75)
  glow(852,108,88,76,'#ffffd1',.86)
  oval(852,108,16.4,16.4,'#fffedb',.98)
  for(let i=0;i<180;i++) {
    const x=801+n()*110,y=103+n()*33
    mark(x,y,r(9,105),r(-8,3),r(1,8),pick(cloud),r(.06,.47))
  }
  glow(852,108,28,28,'#ffffef',.83)
  const upper=paints(g,seed+6363)
  for(let i=0;i<6300;i++){
    const x=upper.r(-114,1364),y=upper.r(-438,-108)
    mark(x,y,upper.r(-3,53),upper.r(-27,5),upper.r(3,18),upper.pick(['#5e809c','#849db5','#8b9eaf','#778aa6','#c6bdb9','#f3dac8']),upper.r(.03,.29),true)
  }
  glow(852,108,31,28,'#ffef9c',.76)
  oval(852,108,14.8,14.8,'#fffde4',.93)
  mark(832,115,48,-4,4.6,'#ffddb6',.43)
  mark(840,107,23,-6,8,'#ffffeb',.73)
}

function roofs(p) {
  const {n,r,pick,poly,box,mark,dot,glow} = p
  // Three receding sweeps of small roofs flank the gap in the river haze.
  for(let k=0;k<4;k++) {
    for(let x=-30;x<1340;) {
      const y = 167+k*17 - (1-Math.cos((x-873)*.0047))*(23-2*k) + Math.sin(x*.021+k*4.2)*6 + n()*4
      const w = r(4,25)+k*4
      const h = r(3,10)+k*1.9
      const c = blend(pick(walls),air,.77-.15*k+r(-.1,.13))
      box(x,y,w,175,c)
      poly([x-2,y,x+w*.24,y-h,x+w*.87,y-h+r(-3,3),x+w+1,y],blend(pick(tile),air,.73-.13*k),.84)
      mark(x-1,y,w*.63,-h*.26,2,chalk,.6)
      if(r()<.67) dot(x+w*.64,y-h,r(1,3),r(7,17),c)
      if(r()<.15) {
        const z = r(16,55)
        box(x+w*.52,y-z,w*.35,z,c)
        poly([x+w*.5,y-z,x+w*.69,y-z-r(7,34),x+w*.92,y-z],c)
        box(x+w*.585,y-z+4,1.6,z-2,chalk,.6)
      }
      for(let j=0;j<8;j++) dot(x+r()*w,y+r(1,27),r(1,3),r(2,6),r()<.4?chalk:slate,r(.05,.32))
      x+=w-1
    }
    glow(839,175+k*10,469,120,'#fff1c8',.37)
  }
  for(let i=0;i<2600;i++) {
    const x = r(-20,1300)
    const y = 169 + (1-Math.cos((x-873)*.0047))*(-23)+r(-8,74)
    mark(x,y,r(2,13),n()*3,r(1,5),pick([...cloud,'#585875','#585875']),r(.05,.26))
  }
  glow(796,178,305,122,'#ffdfab',.45)
}

function cupola(p,x,y,s) {
  const {g,r,pick,dot,box,mark,poly,line,oval} = p
  g.save()
  g.translate(x,y)
  g.scale(s,s)
  const wall = '#ac8b76', lit = '#f1ba77', dark = '#605361', green = '#42676c'
  box(-44,-70,89,109,wall)
  box(-44,-70,35,109,dark,.68)
  box(19,-70,22,109,lit)
  box(-50,-80,100,9,dark)
  box(-48,-82,96,5,'#c7a78c')
  for(let k=-4;k<=4;k++) {
    const i = k*9.2
    const tone = k>0 ? lit : '#bf9992'
    box(i-3,-66,6,28,k<2?'#493e50':'#7e5142')
    oval(i,-66,3.2,4.2,k<2?'#4d475e':'#805644')
    mark(i-4,-71,0,39,2.4,tone,.86)
    box(i-5,-39,4,3,tone)
  }
  box(-49,-38,101,5,'#765a58')
  mark(-39,-36,87,0,2.8,'#ffe2a7')
  // A copper dome in ribs. Leave the lit contour broken by patches of snow.
  for(let k=0;k<15;k++) {
    const top = [], bottom = []
    for(let j=0;j<=14;j++) {
      let z=j/14
      const radius = 47*Math.cos(z*1.398) + 1
      const yy = -82-47*Math.sin(z*1.37)-z**5 * 8
      top.push(-Math.cos(Math.PI*k/15)*radius,yy)
      bottom.unshift(-Math.cos(Math.PI*(k+1)/15)*radius,yy)
    }
    poly(top.concat(bottom),blend(k<6?'#384e5f':green,k>10?'#edb773':'#8b9b86',k/19+r(-.09,.16)))
    line(top,1.2,k>6?'#e5d3ae':'#86838a',.79)
  }
  box(-9,-139,18,4,dark)
  box(-6,-150,12,12,green)
  box(2,-150,3,12,lit)
  oval(0,-151,8,4,green)
  poly([-7,-152,0,-170,7,-152],green)
  box(-.7,-180,1.4,19,dark)
  dot(.2,-169,4,4,lit)
  for(let k=0;k<130;k++) {
    const i=r(-47,47), j=r(-122,-43)
    if(j < -80 && Math.hypot(i,j+80)>46) continue
    mark(i,j,3.5,r(-6,3),r(1,6),pick([chalk,wall,green,dark]),r(.04,.29))
  }
  mark(-46,-80,53,-1,2,'#eed2ac')
  mark(12,-81,36,-2,3,'#fff2c8')
  g.restore()
}

function house(p,x,b,w,h,skew,fog) {
  const {r,n,pick,g,mark,dot,poly,box,line} = p
  g.save()
  g.transform(1,skew,0,1,x,b)
  const tint = c => blend(c,'#efcfae',fog)
  const lit = r()<.23
  const sun = tint(pick(swatches)), cold = tint(pick(walls))
  const plane = lit? sun:cold
  const side = lit?cold:sun
  const shade = tint(pick(tile))
  const black = tint(pick(['#353746','#493845','#454756']))
  const gold = tint('#ffd596')
  const snow = tint('#fff4dc')
  const m = Math.min(w*.32,h*.28), z = w-m, unit=h/80
  const roof = r(.152,.31)*h
  const bottom=25, y = -h
  box(0,y,z+2,h+bottom,plane)
  poly([z,y,w,y+m*.57,w,bottom,z,bottom],side)
  const cols = Math.max(2,Math.round(z/(unit*14)))
  const rows = Math.max(2,Math.round(h/(unit*21)))
  const dx = z/(cols+.38), dy = h/(rows+.2)
  for(let i=0;i<rows;i++) {
    const yy = y+(i+.29)*dy
    if(r()<.66) mark(-1,yy-dy*.27,z+1,0,r(.7,2.5)*unit,lit?gold:shade,.72)
    for(let j=0;j<cols;j++) {
      if(r()<.05) continue
      const xx = (j+.42)*dx+n()*.55
      const ww = dx*r(.29,.46)
      const hh = dy*r(.42,.65)
      box(xx,yy,ww,hh,r()<.13?gold:black,r(.51,.96))
      if(r()<.6) mark(xx-1,yy+hh,ww+3,0,unit*1.58,snow,r(.37,.78))
      if(r()<.31) mark(xx,yy,0,hh,1,gold,.76)
    }
    for(let j=0;j<Math.floor(m/6.5);j++) {
      const off = m*(.17+.86*j/Math.floor(m/6.5))
      dot(z+off,yy+off*.57+dy*.3,unit*2.9,dy*.53,black,r(.4,.93))
    }
  }
  const cap = r(.12,.35)*m
  poly([-2,y,cap,y-roof,z-3,y-roof,z+1,y],shade)
  poly([z-4,y-roof,w,y+.57*m,z,y],r()<.53?snow:tint('#bd9993'))
  mark(0,y-roof,z-4,0,unit*r(2,6),snow,.9)
  mark(-1,y+2,z+3,0,unit*3.2,black,.84)
  mark(0,y+4,z-1,0,1.63*unit,snow,.72)
  mark(z,y,m,m*.57,2.6*unit,gold)
  for(let i=0;i<cols;i++) {
    const xx = (i+.52)*dx
    if(r()<.54) {
      const yy = y-roof*.55
      box(xx-1,yy,5*unit,roof*.54,black,.88)
      mark(xx-3,yy,unit*6,-unit,unit*2,snow,.79)
    }
    if(r()<.73) {
      const xx=r(cap,z)
      const hh = r(4,24)*unit
      box(xx,y-roof-hh,unit*r(2,6),hh+4,r()<.5?shade:black)
      dot(xx+unit*3.4,y-roof-hh*.52,1.8*unit,hh,gold,.8)
      mark(xx-1,y-roof-hh,unit*6,0,unit*2,black)
    }
  }
  for(let i=0;i<w*h*.028;i++) {
    const px=r(0,w), py=r(y-roof*.91+Math.max(0,px-z)*.86,0)
    const paint = pick([plane,side,plane,shade,black,snow,gold])
    mark(px,py,r(-3,6),r(-9,4),r(.8,5)*unit,paint,r(.08,.47),i%3===0)
  }
  g.restore()
}

function bridge(p) {
  const {poly,box,oval,mark,line} = p
  garch(697,189,88,.63,blend('#6b6170',air,.51))
  box(697,183,88,5,blend('#6b6170',air,.51))
  for(let i=0;i<6;i++) {
    const x=785+i*88, s=.67+i*.11, y=191+i*1.84
    const c=blend('#6b6170',air,.46-i*.041)
    garch(x,y,88,s,c)
    box(x,y-6,88,5,c)
    mark(x-2,y-6,92,.4,1.4,chalk)
    line([x,y-6,x,y-19],1.2,c)
    oval(x,y-20,2,2,c)
  }
  function garch(x,y,w,s,c) {
    const shape=[x,y-2,x+w,y-2,x+w,y+31*s]
    for(let j=0;j<=18;j++) {
      const a=j*Math.PI/18
      shape.push(x+w*.5+36*Math.cos(a),y+31*s-28*s*Math.sin(a))
    }
    shape.push(x,y+31*s)
    poly(shape,c)
  }
}

// Black-headed gulls, wheeling at different angles above the bell tower.
export function gulls(g,seed,signals) {
  const p=paints(g,seed+56)
  const {mark,oval,dot}=p
  oval(852,108,14.5,14.5,'#fffdeb',.88)
  const group = [
    [466,92,9,-.48,-.81],[512,84,15,.17,-.73],[541,62,11,-.31,-.37],
    [525,113,6,-.48,.17],[612,96,8,.16,-.43],[586,118,4,-.18,-.36],
    [625,91,4,-.26,-.5]
  ]
  for(const [cx,cy,w,rise,fall] of group) {
    const t=signals.transport
    const beat=Math.sin(4*t+w)
    const x=cx+118*Math.sin(t*.116+cy*.003)
    const y=cy+14*Math.sin(t*.19+cx*.011)+2*beat
    const u=rise+.42*beat,v=fall+.39*beat
    const c = blend('#403541','#cda88d',.79-w*.038)
    const h=w*.13
    mark(x-w,y+u*w,w*.46,w*(-u*.7-.16),h,c)
    mark(x-w*.54,y+w*(.3*u-.16),w*.58,w*(.14-.31*u),h*1.36,c)
    mark(x,y,w*.45,w*(v*.53-.16),h*1.54,c)
    mark(x+w*.44,y+w*(v*.53-.16),w*.57,w*(v*.47+.16),h*.86,c)
    mark(x,y,w*.44,w*(v*.53-.16),h*.69,chalk,.94)
    dot(x+.2*w,y+.02*w,w*.26,h*1.53,c)
    mark(x-w*.24,y+w*.07,w*.46,-w*.066,h*.9,chalk)
  }
}

export function city(g,seed) {
  const p = paints(g,seed+212)
  const {r,n,pick,mark,poly,glow,grad,box} = p
  roofs(p)
  for(let x=-20;x<740;) {
    const w=r(14,44)
    house(p,x,edge(x)-86*scale(x),w,r(36,80)*scale(x),slope(x),.44+x*.00027)
    x+=w-1
  }
  // A lift of gold in the distance under the arches.
  box(713,197,639,99,grad(800,208,800,266,[[0,'#e5c4a8'],[.4,'#fff1cb'],[1,'#d8c6b9']]))
  bridge(p)
  cupola(p,276,224,.975)
  for(let x=-66;x<704;) {
    const s=scale(x)
    const w=r(34,91)*s
    const h=(x<172?r(82,133):r(57,98))*s
    house(p,x,edge(x)-s*66,w,h,slope(x),.054+.43*(x/735))
    x+=w-1.4
  }
  for(let x=1090;x<1340;) {
    const w=r(34,87)*scale(x)
    house(p,x,edge(x)-scale(x)*56,w,r(62,123)*scale(x),slope(x),r(.32,.49))
    x+=w
  }
  glow(795,207,405,139,'#ffe0ac',.56)
  glow(392,223,420,68,'#f5cbab',.31)
  for(let i=0;i<1350;i++) {
    const x=r(-10,1304)
    const y=edge(x)-scale(x)*r(44,112)
    mark(x,y,r(2,17),n()*4,r(1,5),pick([chalk,air,slate,'#a2848a']),r(.05,.26))
  }
  for(let i=0;i<37;i++) {
    const x=r(-10,1250), y=edge(x)-scale(x)*r(63,166)
    if(x>660 && x<1060) continue
    for(let j=0;j<11;j++) {
      const f=j/11
      mark(x-f*60+n()*6,y-f*26+n()*6,-r(6,35),-r(1,10),r(3,13),r()<.42?'#a8a2a6':chalk,r(.03,.18))
    }
  }
}

