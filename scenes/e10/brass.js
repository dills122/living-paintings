import { PI, TAU, project, path, oval, lineGrad, glow, haze, stream,
   sin, cos, max, abs, sqrt, stroke, box } from './paint.js'
import { point } from './glass.js'
import { finish } from './patina.js'
import { surface, ring } from './paint.js'

const radius=86

// A horizontal ring seen from the musicians' seats.
function latitude(r,y,depth,a=-PI/2,b=PI/2,steps=90) {
  const p=[]
  for(let i=0;i<=steps;i++) {
    const t=a+(b-a)*i/steps
    p.push([r*sin(t),y+depth*cos(t)])
  }
  return p
}

function gilt(c,r) {
  return lineGrad(c,-r,0,r,0,'#3e2116',[.09,'#b06c29'],[.21,'#ffe99a'],[.29,'#e8a34a'],
    [.42,'#95602a'],[.62,'#4d2416'],[.81,'#251716'],[.9,'#78482b'],'#261619')
}
function turned(c,r,y,h,d=r*.35) {
  oval(c,0,y+h,r,d,'#261416')
  path(c,[...latitude(r,y,d),...latitude(r,y+h,d).reverse()],gilt(c,r))
  oval(c,0,y,r,d,gilt(c,r),'#46281a',.8)
  stroke(c,latitude(r,y,d,-1.36,.55),'#ffe29ba8',.9)
  stroke(c,latitude(r,y+h-1,d,-1,.29),'#ffe4a58d',.6)
}

function crown(c) {
  const p=[[-6,-143],[-6,-127],[-11,-115],[-9,-106],[-11,-95],[-24,-83],
           [-24,-74],[24,-74],[24,-83],[11,-95],[9,-106],[11,-115],[6,-127],[6,-143]]
  path(c,p,gilt(c,13),'#23130f',1.5)
  turned(c,9,-143,5)
  turned(c,8,-134,2)
  turned(c,9,-126,2)
  oval(c,0,-117,12.6,11.2,glow(c,-6,-122,18,'#fff3ae','#d08a3a','#482116','#160f12'),'#423123',1)
  stroke(c,latitude(12,-117,3),'#482716',2)
  stroke(c,latitude(12,-118,3,-1.57,.7),'#fbdc89',.9)
  turned(c,10,-109,4)
  turned(c,12,-102,3)
  turned(c,15,-96,3)
  turned(c,21,-91,6)
  turned(c,27,-86,4)
  turned(c,31,-82,4)
}

function lowerCap(c,length) {
  const p=[[-20,78],[-18,87],[-9,93],[-7,106],[-3.2,116],[-2,length-5],
           [0,length],[2,length-5],[3.2,116],[7,106],[9,93],[18,87],[20,78]]
  path(c,p,gilt(c,10),'#26141a',1.35)
  turned(c,12,93,3)
  turned(c,9,99,4)
  turned(c,7,107,3)
  turned(c,5,112,3)
  turned(c,3.5,length-13,4)
  stroke(c,[[-2,115],[-1.4,length-6]],'#ffefa0',1.05)
  stroke(c,[[.2,116],[0,length-1]],'#341817',1.1)
}

// Carve the gilt shell in local coordinates. Windows and shadow of the arcade
// curve sharply as the reflection approaches the outside of the sphere.
function orb(c,seed) {
  const r=radius,rng=stream(seed+3869)
  c.save()
  oval(c,0,0,r,r,glow(c,-56,-36,151,'#ffe88d',[.25,'#da8a32'],
    [.54,'#814019'],[.81,'#401c11'],'#150e12'),'#311910',1.8)
  c.clip()
  oval(c,12,-34,78,53,glow(c,-13,-31,73,'#d180338f','#39191c6f','#1e141229'))
  haze(c,59,-2,83,96,'#1b1414c5')
  haze(c,-56,-52,78,48,'#ffea94c8',-.9)
  // The distant pilasters inside the bronze.
  function reflection(t,h) {
    const v=t*1.51
    return [(85-h*.064)*sin(v),7*cos(v)-h*sqrt(abs(cos(v))+.02)-5]
  }
  for(let j=-7;j<7;j++) {
    const a=j/7,b=(j+1)/7,left=j<0
    const p=[reflection(a,0),reflection(a+.018,19),reflection(a+.052,24),reflection(b-.039,26),
      reflection(b-.012,20),reflection(b,0)]
    path(c,p,j===-6||j===-5?'#ffdf7e90':left?'#6e301778':'#2813159c')
    stroke(c,[reflection(a,0),reflection(a+.012,27)],left?'#ffd76a8c':'#eea34d49',1.1)
  }
  // Reflection of pale floor and the black arc of the rim.
  const sweep=(y,depth)=>latitude(89,y,depth,-1.57,1.57)
  path(c,[...sweep(-4,13),[90,106],[-90,106]],
    lineGrad(c,0,4,0,85,'#342015','#c9833b','#92522b','#39201b','#25181a'))
  path(c,[...sweep(-1,19),...sweep(7,32).reverse()],
    lineGrad(c,-84,-15,61,57,'#fff1a6','#f0ae51','#996231','#5d301b'))
  stroke(c,sweep(-1,14),'#2d1415',5)
  stroke(c,sweep(-1,14),'#b06c32',1)
  stroke(c,sweep(-2,18),'#fee29896',1.8)
  stroke(c,sweep(3,32),'#2e131486',1.8)
  stroke(c,sweep(8,39),'#452013a4',2)
  haze(c,-53,25,60,70,'#ffe58c8a')
  haze(c,34,12,109,105,'#190e13da')
  haze(c,79,-4,28,54,'#be6f3e77')
  haze(c,-7,81,82,26,'#e592447d')
  // Light leaking around the curvature.
  stroke(c,latitude(85,0,-84,-1.48,.02),'#ffe587d0',2.4)
  stroke(c,latitude(81,0,-81,-1.45,-.39),'#ffd4658f',4)
  stroke(c,latitude(85,0,85,-1.54,1.6),'#f0b46182',2.4)
  for(let i=0;i<650;i++) {
    const t=rng()*TAU,rr=85*sqrt(rng())
    const x=sin(t)*rr,y=cos(t)*rr
    oval(c,x,y,rng()**2*8+.1,rng()*2+.35,i%2?'#2e131421':'#ffdf8718',null,1,-t+.17)
  }
  // Circular tooling marks, almost lost on the unlit side.
  for(let i=0;i<280;i++) {
    const d=rng()*166-83,t=rng()*2.8-1.45
    const w=sqrt(86**2-d*d)
    stroke(c,latitude(w,d*.95,w*.33,t,t+.07+rng()*.42,9),
      i%3?'#50261342':'#ffe4895b',rng()*.8+.16)
  }
  for(let i=0;i<2300;i++) {
    const x=rng()*172-86,y=rng()*172-86
    box(c,x,y,.15+1.15*rng(),.32+1.4*rng(),i%3?'#27150f36':'#ffeab14b')
  }
  // Wear and screws along the joint.
  for(let [d,w,tint] of [[-4,1,'#e69f52aa'],[-3,1.1,'#2a1513'],[1,4,'#321510'],
      [1.5,2,gilt(c,86)],[4,1.3,'#241012'],[5,.7,'#dd874782']]) {
    stroke(c,latitude(86,d,29),tint,w)
  }
  for(let i=-8;i<=8;i++) {
    const a=i*PI/16
    const x=85*sin(a),y=29*cos(a)
    oval(c,x,y,1.6*cos(a)+.35,1.9,'#311411')
    oval(c,x-.45,y-.55,1.15*cos(a)+.22,1.2,i<0?'#fff2a4':'#d89c50')
  }
  // On the west, the paired panes flare to white.
  haze(c,-55,-34,44,45,'#ffcd46fc')
  haze(c,-58,-32,27,38,'#ffefa0df',.4)
  for(let i=0;i<4;i++) {
    const x=-75+i*8.2
    const y=-33-i*3.4
    for(let j=0;j<4;j++) {
      const d=j*6.6
      const a=x-d*.38,b=y+d
      path(c,[[a,b],[a+6.3,b-2.4],[a+3.7,b+3.1],[a-2,b+5.7]],i===3?'#fffbd89c':'#fffce5')
    }
  }
  haze(c,-62,-30,20,24,'#fffbc2f5')
  haze(c,-49,-25,29,12,'#fff8af9c')
  oval(c,-55,-34,3.5,8.6,'#fffef2',null,1,.53)
  // Narrow bands of light on the opposite edge and heel.
  for(let i=0;i<20;i++) {
    const t=.81+rng()*.62
    stroke(c,latitude(82-rng()*5,0,84,t,t+.12,5),'#ffc9844f',.89)
  }
  c.restore()
  crown(c)
  stroke(c,latitude(31,-78,10),'#f2b758ab',1)
  haze(c,-59,-36,41,41,'#fff29355')
}

// The join and reflected arcade can be engraved once. Shaft, glint, lifting
// sleeve and the cast shadow are redrawn from the instantaneous pose.
export function weight(seed) {
  const image=surface(384,488)
  image.setTransform(2,0,0,2,192,296)
  orb(image,seed)
  finish(image,seed,{scale:2,x:-96,y:-148,local:true})
  return image.canvas
}

export function pendulum(c,image,{lane,position,lift,glint}) {
  const [x,y,k]=point(lane,position)
  const [u,v]=project(0,1364,0)
  const a=Math.atan2(x-u,y-v)
  // The 16 m suspension raises the weight. A sliding nib keeps contact.
  const reach=403*position
  const arm=1594
  const elevation=155+arm-sqrt(arm*arm-reach*reach)
  const length=.89*elevation/max(.75,cos(a))
  const up=lift*Math.min(51,length-115)
  c.save()
  ring(c,461,2)
  c.clip()
  const sx=x+elevation*.8*k, sy=y+elevation*.372*k
  haze(c,x+34*k,y+5*k,131*k,42*k,'#664b3939')
  const angle=Math.atan2(sy-y,sx-x)
  haze(c,sx,sy,174*k,69*k,'#46313890',angle*.64)
  c.save()
  c.translate(sx,sy)
  c.rotate(angle*.65)
  c.scale(137*k,48*k)
  box(c,-1,-1,2,2,glow(c,0,0,1,'#261c3370',[.76,'#2c1d3481'],[.87,'#30203362'],'#37283900'))
  c.restore()
  stroke(c,[[x+up*.8*k,y+up*.372*k],[sx,sy]],lineGrad(c,x,y,sx,sy,'#292037cb','#2a1b3644','#38213600'),2.2*k)
  const tail=lineGrad(c,sx,sy,sx+190*k,sy+82*k,'#35243100','#35253326','#2b1a3114')
  stroke(c,[[sx,sy],[sx+754*k,sy+337*k]],tail,3*k)
  haze(c,sx-77*k,sy-36*k,27*k,8*k,'#3c273a7d',angle)
  haze(c,sx+117*k,sy+51*k,56*k,13*k,'#2e233555',angle)
  haze(c,sx+146*k,sy+65*k,19*k,9*k,'#2a1c2c6c',angle)
  c.globalAlpha=1-lift
  haze(c,x,y,15*k,5*k,'#231721cd')
  c.restore()
  c.save()
  c.translate(x,y)
  c.rotate(-a)
  c.scale(k,k)
  c.translate(0,-length)
  box(c,-3,-2500,6,2370,'#291712')
  box(c,-2.55,-2500,1.5,2370,'#ab7844')
  box(c,-2.6,-2500,.65,2370,'#ffe58c')
  box(c,1.3,-2500,1.1,2370,'#0d1315')
  for(let j=0;j<5;j++) {
    turned(c,5.3,-190-267*j,12)
    turned(c,6,-189-267*j,2)
    turned(c,6,-181-267*j,2)
  }
  lowerCap(c,length-up)
  c.drawImage(image,-96,-148,192,244)
  const exposure=.54-.26*(x-640)/414+.09*cos(TAU*glint)
  c.globalAlpha=exposure
  const u0=-59-(x-640)*.021, v0=-29+(y-458)*.058
  haze(c,u0,v0,29,18,'#ffed8f9e',-.55)
  oval(c,u0,v0,3.1,7.5,'#fffde7',null,1,.53)
  haze(c,26+(x-640)*.071,28,25,4.5,'#df9c4598',-.04)
  if(lift>0) {
    c.globalAlpha=lift
    turned(c,7,101,5)
    haze(c,0,length-up-8,11,10,'#ffdb7864')
  }
  c.restore()
}

