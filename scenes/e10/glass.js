import { PI, TAU, deg, project, polar, path, oval, lineGrad, haze, stream, star,
  sin, cos, min, max, abs, stroke, box, surface } from './paint.js'
import { bearingDegrees, OPEN_SLOTS, SECTORS } from './world.js'
import { finish } from './patina.js'

const reach=403
const course = n => bearingDegrees(n)*deg
export function point(n,u,h=3,drift=0) {
  const a=course(n)+.007*u
  const d=reach*u
  return project(d*cos(a)-drift*sin(a),h,d*sin(a)+drift*cos(a))
}

function stars(c,seed) {
  const rand=stream(seed+1788)
  box(c,72,250,1120,500,lineGrad(c,630,271,660,679,'#607380','#222f44','#0f162d','#101733','#2e485c','#b09a7e'))
  haze(c,420,568,284,140,'#1372857e',-.53)
  haze(c,718,379,254,104,'#24545ec2',-.53)
  haze(c,372,466,251,73,'#52234766',-.49)
  // Two veils of the Milky Way reflected in the exposed glass.
  for(let i=0;i<210;i++) {
    const x=224+rand()*751, y=632-(x-224)*.373+sin(x*.016)*28
    const z=(rand()+rand()+rand()-1.5)*51
    haze(c,x,y+z,11+rand()*64,2+rand()*19,i%3===0?'#06092e34':'#7fb2d51b',-.55)
  }
  for(let i=0;i<2960;i++) {
    let x=207+rand()*877,y=264+rand()*438
    if(i%3===0) y=632-(x-224)*.373+sin(x*.016)*28+(rand()+rand()+rand()-1.5)*54
    const r=.15+rand()**5*1.08
    const gold=i%4===0
    if(r>.95) haze(c,x,y,r*3,r*3,gold?'#ffd57737':'#9fd6ff43')
    oval(c,x,y,r*.88,r,gold?'#ffe3aaed':'#def3ffbc')
  }
  for(const [x,y,d] of [[375,546,5],[421,534,4],[402,584,3],[442,511,5],[531,504,5],[534,574,4],[543,556,5],[585,503,3],[627,470,4],[687,453,5],[698,425,4],[725,425,7],[763,404,4],[794,430,6],[857,380,4],[842,401,3],[893,415,4],[395,379,5],[475,416,3],[537,404,5],[612,368,3],[499,352,4],[731,584,6],[770,610,4],[807,571,4],[856,548,6],[789,519,3],[932,510,4]]) {
    haze(c,x,y,2*d,2*d,'#ffdc8f4d')
    star(c,x,y,d*.76,'#fffbd9',4,.23,d,.05)
    oval(c,x,y,1.3,1.3,'#fffce0')
  }
  const x=474,y=507,r=20
  haze(c,x,y,69,69,'#93c4ee4d')
  haze(c,x,y,34,34,'#fbd18f40')
  // The moon is only here in the floor. Its edge is cut off by unbroken salt.
  c.save()
  c.translate(x,y)
  c.rotate(-.66)
  c.beginPath()
  c.arc(0,0,r,.09,PI-.09)
  c.bezierCurveTo(-r*.67,r*.75,r*.67,r*.75,r,.09*r)
  c.fillStyle='#ffedb5'
  c.fill()
  c.strokeStyle='#ffe8b6'
  c.lineWidth=.65
  c.stroke()
  c.restore()
}

// Raised edges are irregular. Old furrows silt in from their outer ends.
function cut({lane:n,width:size},rng,age) {
  const left=[], right=[],saltL=[],saltR=[]
  const steps=176
  for(let j=0;j<=steps;j++) {
    const u=1-2*j/steps
    const weather=1-.75*age*age*abs(u)
    const width=(7.7+.6*sin(u*11+n)+.9*sin(u*6-1.7*n))*weather
    const w=width*(.94+rng()*.15)*size
    const s=(j===0||j===steps) ? .55 : 1
    const offset=(rng()-.5)*.9
    left.push(point(n,u,3,w*s+offset))
    right.push(point(n,u,3,-w*s+offset))
    saltL.push(point(n,u,3+1.1*rng(),w+1+3*rng()))
    saltR.push(point(n,u,3+rng(),-w-1-4*rng()))
  }
  return {left,right,saltL,saltR,outline:left.concat([...right].reverse())}
}


const L=167,T=276,W=960,H=440

function tile(scale) {
  const c=surface(W*scale,H*scale)
  c.setTransform(scale,0,0,scale,-L*scale,-T*scale)
  c.lineJoin='round'
  return c
}

function outline(c,p) {
  c.moveTo(p[0][0],p[0][1])
  for(let i=1;i<p.length;i++) c.lineTo(p[i][0],p[i][1])
  c.closePath()
}

// Draw the banks first so intersecting cuts share a single, continuous sky.
function stratum(c,sky,marks,slot,seed,active=false) {
  c.clearRect(L,T,W,H)
  if(!marks.length) return
  const holes=[]
  for(const mark of marks) {
    const {lane,slot:m}=mark
    const rng=stream(seed ^ (m+1)*73471)
    const {left,right,saltL,saltR,outline:p}=cut(mark,rng,(slot-m)/35)
    holes.push(p)
    path(c,saltL.concat(left.reverse()),'#887562')
    path(c,saltR.concat(right.reverse()),'#fff1c7')
    stroke(c,saltL,'#fef7d2c8',1.4)
    stroke(c,saltR,'#9580689a',1.1)
    for(let j=0;j<52;j++) {
      const u=(1+rng()*.056)*(j%2===0?1:-1)
      const [x,y,k]=point(lane,u,3,18*(rng()-.5))
      const r=.3+2.3*rng()**4
      oval(c,x+k,y+.6*k,r*k,r*k*.51,'#4936326d')
      oval(c,x,y,r*k,r*k*.62,j%2?'#efdfb9':'#fff4d3')
    }
  }
  if(!active) bank(c,marks[0].lane,-1,1,1,seed)
  bank(c,marks.at(-1).lane,-1,1,-1,seed)
  c.save()
  c.beginPath()
  for(const p of holes) outline(c,p)
  c.clip()
  c.drawImage(sky.canvas,L,T,W,H)
  for(const {slot:m,lane} of marks) {
    const frost=stream(seed+271+m*733)
    for(let i=0;i<26;i++) {
      const u=(i%2?-1:1)*(.45+frost()*.55)
      const span=frost()**3*.17
      const offset=(frost()-.5)*19
      const p=[point(lane,u,3,offset),point(lane,u-span*Math.sign(u),3,offset)]
      stroke(c,p,i%3===0?'#ebccb943':'#0a102d3c',.24+frost()*.55)
    }
    for(let i=0;i<24;i++) {
      const u=(i%2?-1:1)*(.99-frost()**4*.19)
      const offset=(frost()-.5)*15
      const [x,y,k]=point(lane,u,3,offset)
      const r=k*frost()**3*.94+.21
      oval(c,x,y,r,r*.67,i%2?'#e1dbbdbd':'#fdf0d08d')
    }
  }
  c.restore()
}

// At the perimeter the salt from older strokes forms low paired ridges.
function deposits(c,ledges,slot,seed) {
  for(let j=0;j<ledges.length;j++) {
    const last=ledges[j]
    if (!last || last.slot>slot) continue
    const strength=last.load*Math.exp((last.slot-slot)/147)
    const rand=stream(seed+643*j)
    for(let side=0;side<2;side++) {
      const a=PI/2-PI*j/SECTORS+PI*side
      const s=min(strength*.82,1.8)
      const [px,py,k]=polar(424+4*s,a,3)
      haze(c,px+1,py+2*s,24*k,6*k,'#5332272a')
      for(let q=0;q<38*s;q++) {
        const v=(rand()+rand()-1)*.034
        const r=416+rand()*18*s
        const size=(.45+rand()**2*1.5)*s*k
        const [x,y]=polar(r,a+v,3+rand()*3)
        oval(c,x+size,y+.58*size,1.34*size,.74*size,'#62403069')
        oval(c,x,y,size,size*.68,q%3?'#fff0ceea':'#fff9edc0')
      }
    }
  }
}

// Paint the exact surface at a turning point. At a cold read in the second
// half of a swing, the ledge already contains the fresh deposit. Restore just
// its former contents when painting the start of this same swing.
function surfaceAt(dest,sky,state,slot) {
  const marks=state.history.filter(m=>m.width && m.slot<slot && slot-m.slot<=OPEN_SLOTS)
  stratum(dest,sky,marks,slot,state.pigment)
  const ledges=state.ledges.slice()
  if(state.previousLedge && state.history.at(-1)?.slot===slot) {
    const {sector,last}=state.previousLedge
    ledges[sector]=last
  }
  deposits(dest,ledges,slot,state.pigment)
}

export function glassPlate(seed,scale) {
  const sky=tile(scale), start=tile(scale), leading=tile(scale)
  const end=tile(scale), mix=tile(scale)
  stars(sky,seed)
  finish(sky,seed+921,{x:L,y:T,scale})
  let index=-1, settled=false
  function paint(c,frame) {
    const {signals}=frame
    const state=signals.plate ?? frame.state
    const {slot,current,swing,position}=signals
    const outward=swing<.5
    if(index!==slot || (outward && settled)) {
      surfaceAt(start,sky,state,slot)
      stratum(leading,sky,current.width?[current]:[],slot,seed,true)
      index=slot
      settled=false
    }
    if(outward) {
      c.drawImage(start.canvas,L,T,W,H)
      if(!current.width) return
      // Clip across the meridian at the true contact point in floor space.
      const v=current.lane
      c.save()
      path(c,[point(v,position,3,-48),point(v,1.12,3,-48),
        point(v,1.12,3,48),point(v,position,3,48)])
      c.clip()
      c.globalAlpha=min(1,swing*34)
      c.drawImage(leading.canvas,L,T,W,H)
      c.restore()
      return
    }
    if(!settled) {
      // Both ends of the channel have now been reached. Retain the loose
      // upper grains on the return, then leave only what settled on the ledge.
      start.resetTransform()
      start.drawImage(leading.canvas,0,0)
      start.setTransform(scale,0,0,scale,-L*scale,-T*scale)
      surfaceAt(end,sky,state,slot+1)
      settled=true
    }
    const progress=.5+.5*cos(TAU*swing)
    // Premultiplied interpolation leaves the untouched glass fully opaque.
    mix.resetTransform()
    mix.globalCompositeOperation='copy'
    mix.globalAlpha=1-progress
    mix.drawImage(start.canvas,0,0)
    mix.globalCompositeOperation='lighter'
    mix.globalAlpha=progress
    mix.drawImage(end.canvas,0,0)
    c.drawImage(mix.canvas,L,T,W,H)
  }
  return {paint,dispose() {
    for(const layer of [sky,start,leading,end,mix]) layer.canvas.width=0
  }}
}

// Salt pushed aside by a pass. The long flanks are mostly quiet; crystals
// catch the light along the terminal banks and the edges of a missed swing.
function bank(c,n,u0,u1,side,seed) {
  const rand=stream(seed+n*22177+side*22521)
  const p0=[],p1=[],p2=[]
  const steps=Math.ceil(abs(u1-u0)*138)
  for(let j=0;j<=steps;j++){
    const u=u0+(u1-u0)*j/steps
    const s=abs(u)
    const d=(6.5+.7*sin(u*11+n)+.9*sin(u*6-1.7*n))*side
    const h=(.74+rand()*.68)*(.35+s*.91)
    p0.push(point(n,u,3.1,d))
    p1.push(point(n,u,3.7+h*1.8,d+2*side*h))
    p2.push(point(n,u,2.9,d+(2+rand()*4)*side*h))
  }
  path(c,p2.concat([...p1].reverse()),side===1?'#fff5d7a4':'#67443171')
  path(c,p1.concat([...p0].reverse()),side===1?'#5e402fe5':'#ffefc4e3')
  stroke(c,p1,'#fff5cbcd',1.1)
  for(let i=0;i<steps*1.4;i++) {
    const u=u0+(u1-u0)*rand()
    const d=(9+(rand()-.1)*rand()*17)*side
    const [x,y,k]=point(n,u,2+rand()*2,d)
    const size=(.18+rand()**3*1.5)*k*max(.28,abs(u)+.2)
    oval(c,x+size*1.25,y+size*.45,size*1.6,size*.49,'#4a343356')
    oval(c,x,y,size,size*.72,i%3?'#ffecc6ef':'#fffae4af')
  }
}


// Particles stay born at their own point on the arc. Height is ballistic,
// so a grain falls back to the salt even as the point runs ahead of it.
export function spray(c,seed,{current,slot,swing}) {
  if(!current.width) return
  const rand=stream(seed+slot*10445)
  const t=swing*8
  const [tx,ty,k]=point(current.lane,cos(swing*TAU))
  const intensity=abs(sin(swing*TAU))
  if(intensity>.1) {
    c.globalAlpha=intensity*(swing<.5?.96:.43)
    haze(c,tx,ty,28*k,7*k,'#ffe6bd56')
    c.globalAlpha=1
  }
  for(let i=0;i<124;i++) {
    const life=.16+rand()*.34
    const age=(t+rand()*life)%life
    const born=t-age
    const p=cos(TAU*born/8)
    const speed=sin(TAU*born/8)
    const force=abs(speed)*min(1,abs(p)*2.8)
    const dy=2*rand()-1
    const x=p-age*speed*(.15+rand()*.58)
    const z=age*57*dy
    const h=3+age*(life-age)*470*force
    const [px,py,s]=point(current.lane,x,h,z)
    const r=(.4+rand()**2*1.6)*s*(1-age/life*.7)
    const toss=rand()
    if (born<0 || toss>force*(born<4?1:.39)) continue
    oval(c,px+.6,py+.85,r,r*.91,'#27172b57')
    oval(c,px,py,r,r*.82,i%4?'#ffedbbd3':'#fffde5f5')
  }
}
