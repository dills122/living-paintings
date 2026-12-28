import { paints, ramp, mix, blend, bezier } from './oil.js'
import { edge } from './city.js'

export const LIP = .448
const near = [1040,744,916,629,236,704,474,487]
const fish = [474,487,624,398,884,391,920,294]
const old = [474,487,490,428,272,454,279,378]
const frost = '#fff2d8'
const colour = ['#586787','#687ea1','#7387a2','#8a9fbb','#c2b6c5','#edcbc9','#ffe4c9','#fff4d8']
const lights = ['#fff9db','#fff1b5','#fee4a8','#ffdb9d','#ffe8b3','#ffefd4','#fff3df','#f7d6ad','#fffbda','#ffffe4']
const cool = ['#5c799c','#7592b3','#9e9ab5','#a4b2c7','#7387a9','#b1aec6','#6996ac','#aca5bc','#7b8fba','#83a3b9']
const greys = ['#879aaa','#9a9fba','#ccb9bc','#c2bdc6','#adacc2','#d3cbd0','#e9c6b5','#d3c4bf']
const chunks = ['#d3d4d1','#a7b1c9','#edf0db','#fff2c9','#e9decd','#7896ae','#6089a0']
function along(c,t) {
  return [bezier(c[0],c[2],c[4],c[6],t),bezier(c[1],c[3],c[5],c[7],t)]
}

export function route(progress, stairs=true) {
  const c=progress<LIP ? near : stairs?fish:old
  const a=progress<LIP ? progress/LIP : (progress-LIP)/(1-LIP)
  const [x,y] = along(c,a)
  const [xx,yy]=along(c,a+.002)
  const d = Math.hypot(xx-x,(yy-y)*2.3)
  // Measure the normal in river space, then project the two banks.
  const u=-(yy-y)*2.3/d, v=(xx-x)/d
  const radius=37+(y-287)*.146
  return {x,y,u:u*radius,v:v*radius*.435,angle:Math.atan2(yy-y,xx-x),radius}
}

function riverTint(x,y) {
  const direct = Math.exp(-Math.pow((x-847)/(104+.26*(y-250)),2))
  const d = x - 406 + 108*Math.cos(y*.036) + 73*Math.cos(x*.009+y*.037) + (y-400)*.7
  return .26+ramp(-150,500,d)*.43+direct*.35-ramp(406,709,y)*.45+
    Math.cos(x*.024-y*.045)*.034+Math.sin(y*.089+x*.017)*.029
}

export function river(g,seed) {
  const p=paints(g,seed+103)
  const {r,n,pick,grad,glow,mark,box} = p
  box(-96,215,1460,825,grad(100,180,106,803,[[0,'#e5c799'],[.31,'#ede1d0'],[.6,'#c3b7bb'],[1,'#6c7d9c']]))
  for(let pass=0;pass<3;pass++) {
    const size = [1.95,.98,.52][pass]
    for(let i=0;i<[3500,6080,14100][pass];i++) {
      const x = r(-140,1332), y = r(222,884)
      if(y<edge(x)-14) continue
      const t = riverTint(x,y)+n()*(.12+pass*.07)
      const c = t<.37?pick(cool):t<.59?pick(greys):pick(lights)
      const l = r(7,57)*size
      const tilt=-.07 + Math.sin((x-y)*.013)*.117+Math.sin(y*.044+x*.016)*.087
      const v=n()*l*.11+tilt*l
      mark(x,y,l,v,r(1.3,14.7)*size,c,r(.24,.75),pass>0)
    }
  }
  glow(855,344,259,230,'#ffe9a2',.45)
  glow(167,485,255,150,'#7694c2',.3)
  for(let i=0;i<3200;i++) {
    const y=r(246,696)
    const x=831+n()*(62+(y-210)*.23)
    const a=.67-ramp(272,610,y)*.48
    mark(x,y,r(2,24),n()*2,r(.8,5),pick(lights),r(.11,a),i%3===0)
  }
  for(let i=0;i<5000;i++) {
    const x=r(-29,1300),y=r(edge(x),819)
    mark(x,y,r(2,23),n()*4,r(.75,4),pick(colour),r(.09,.37),true)
  }
  // Broad scumbles on the flat sheet. Leave a rest between rough edges.
  for(let i=0;i<42;i++){
    const x=r(70,1352),y=r(351,678)
    const sunlit = x>583 && y<614
    const c=sunlit ? pick(['#fff0c9','#ffdfac','#ffeaca','#eae1d6','#faf1d0']) : pick(['#a5afc9','#879bbc','#bbb7c3'])
    for(let j=0;j<47;j++){
      const xx=x+n()*61, yy=y+n()*18
      const w=r(18,91)
      mark(xx,yy,w,w*r(-.13,.12),r(2,15),c,r(.045,.21),true)
    }
  }
  for(let i=0;i<73;i++) {
    const x=r(-92,1267),y=r(edge(x),803)
    const u=r(-3.14,3.14),len=r(22,203)
    fissure(p,x,y,Math.cos(u)*len,Math.sin(u)*len*.55,r(.07,.32))
  }
  const cast=[...cool,...colour]
  for(let i=0;i<6110;i++) {
    const x=r(-44,1310),offset=r()**2 * (26+Math.abs(856-x)*.045)
    const y=edge(x)+offset
    mark(x,y,r(1,27),n()*3,r(.84,6),r()<.67?pick(cool):pick(cast),r(.1,.67)*(1-offset/96))
  }
}

function fissure(p,x,y,u,v,a) {
  const {r,n,line,mark} = p
  const count = Math.ceil(Math.hypot(u,v)/19)
  for(let j=0;j<count;j++) {
    const dx=u/count+n()*6,dy=v/count+n()*3
    const width = r(.52,2.15)
    line([x,y,x+dx,y+dy],width,'#4e6387',a)
    mark(x,y+1.3,dx,dy,width*1.6,frost,a*1.48)
    x+=dx
    y+=dy
  }
}

export function floe(p,x,y,size,h,bright,shadow=true) {
  const {poly,mark,r,pick} = p
  const a=size*r(.19,.55),b=size*r(.12,.41)
  const c=bright||pick(chunks)
  if(shadow) poly([x-size,y,x+b,y+h*.29,x+size*.77,y-h*.14,x+size*.8,y+h*.51,x+size*.16,y+h,x-a,y+h*.81],'#52778f',.87)
  poly([x-size,y-h*.27,x-a,y-h*.8,x+size*.6,y-h*.84,x+size,y-h*.3,x+b,y+h*.53,x-size*.71,y+h*.34],c,r(.74,1))
  if(size>4) mark(x-size*.55,y-h*.64,size*1.21,-h*.1,.7+h*.24,frost,.84)
}

// Draw a cold shoulder, the torn edge, a dark lead and the floes riding it.
function lead(p,lo,hi,stairs,age) {
  const {r,pick,poly,n,g,mark,grad} = p
  const cold = age>0
  const sides = [[],[]], ridge=[[],[]], pool=[[],[]]
  const count = Math.ceil(415*(hi-lo))
  for(let k=0;k<=count;k++) {
    const t=mix(lo,hi,k/count)
    const {x,y,u,v}=route(t,stairs)
    for(let s=0;s<2;s++) {
      const q = s===0?-1:1
      const d = q*(1+n()*.067 + Math.cos(84*t+s)*.043+Math.sin(49*t)*.08)
      sides[s].push([x+d*u,y+d*v])
      pool[s].push([x+(d+q*.09)*u,y+(d+q*.09)*v])
      ridge[s].push([x+(d+q*r(.12,.48))*u,y+(d+q*r(.12,.48))*v])
    }
  }
  const enclose = pair => [...pair[0].flat(), ...pair[1].slice().reverse().flat()]
  poly(enclose(ridge),cold?'#8795b0':'#93a6bc',.62)
  const bits=[...chunks,...colour]
  for(let i=0;i<count*3;i++) {
    const side=r()<.5?0:1
    const ind=Math.floor(r()*count)
    const [x,y]=ridge[side][ind]
    if(r()<.12) fissure(p,x,y,n()*43,n()*24,r(.13,.54))
    mark(x-14,y,r(5,36),r(-6,6),r(1,8),pick(bits),r(.27,.89),true)
  }
  poly(enclose(pool),cold?'#b3bed2':'#acc3cd')
  const deep=grad(720,274,488,689,[[0,'#8c8078'],[.18,'#685967'],[.42,'#3f4d61'],[.7,'#19374a'],[1,'#202e42']])
  poly(enclose(sides),cold?blend('#273e56','#4a879a',age):deep)
  g.save()
  g.clip()
  const water = ['#33455d','#1b2940','#415165','#173549','#34617a','#346177','#477991','#516278','#303446','#222b38','#152735']
  const oldIce = ['#39516b','#427c84','#6294a7','#446880','#779bb6','#3b5e77','#87b8c6']
  const reflected = ['#eea353','#f7d273','#eda275','#f5e4a0','#f5c891']
  for(let i=0;i<count*23;i++) {
    const t=r(lo,hi)
    const {x,y,u,v}=route(t,stairs)
    const d=r(-1,1)
    const xx=x+u*d, yy=y+v*d
    const w=r(2,25)
    const sun = Math.exp(-Math.pow((xx-842)/(32+r(0,113)),2)) * ramp(601,341,yy)
    const col = r()<sun*.67 && !cold ?pick(reflected) : pick(cold?oldIce:water)
    mark(xx-w*.5,yy,w,r(-3,3),r(.72,4.5),col,r(.17,.78),i%4===0)
  }
  if(cold) {
    for(let i=0;i<24;i++) {
      const {x,y}=route(r(lo,hi),stairs)
      fissure(p,x+n()*27,y+n()*17,n()*29,n()*16,.72)
    }
  }
  g.restore()
  for(let k=0;k<count*6;k++) {
    const j=Math.floor(r()*count),side=r()<.5?0:1
    const [x,y]=sides[side][j]
    let scale = .57+(y-270)/446
    const w = r(1.7,10)*scale*(cold?.61:1)
    const X=x+n()*11*scale, Y=y+n()*6*scale
    if(k%3===0) floe(p,X,Y,w,w*r(.26,.65),cold?pick(greys):undefined,w>3.6)
    else mark(X,Y,r(2,12)*scale,n()*3,r(1.2,5)*scale,pick(chunks),r(.32,1)*(cold?.62:1),true)
  }
  for(let i=0;i<count*.84;i++) {
    const {x,y,u,v}=route(r(lo,hi),stairs)
    const d=Math.sign(n())*Math.pow(r(),.65)
    let size=r(.86,6.1)*(.48+(y-280)/436)
    floe(p,x+d*u,y+d*v,size,size*r(.29,.72),cold?pick(greys):pick(chunks),false)
  }
}

// Ice washes up on the outside of the elbow. Break the common edge of the
// plates with a throat of short water strokes, freezing from the banks in.
export function throat(g,seed,cold) {
  const {n,r,pick,mark}=paints(g,seed+9011)
  const palette = cold ? ['#6a91a3','#adc2cd','#6f9eaf','#6b96b0','#477987'] :
    ['#153148','#273f52','#476685','#415671','#395472']
  for(let i=0;i<680;i++) {
    const t=r()
    const x=396+t*80+n()*14
    const y=433+t*35+n()*8.5
    const a=Math.sin(t*Math.PI)**.79
    mark(x,y,r(4,21),r(-1,5.4),r(1,6),pick(palette),r(.24,.96)*a,true)
  }
  for(let k=0;k<75;k++) {
    const x=r(404,481), y=437+(x-402)*.45+n()*11
    mark(x,y,r(1,13),r(-3,2),r(.9,3.1),pick(chunks),r(.12,.62))
  }
}

export function bend(g,seed) {
  lead(paints(g,seed+18),0,LIP+.018,true,0)
}

export function branch(g,seed,stairs,frozen) {
  lead(paints(g,seed+(stairs?188:17)),LIP-.017,1,stairs,frozen?.88:0)
  // At the elbow the two offset curves turn back on themselves.
  // Tie the mouth to the common lead with short strokes of the same paint.
  const p=paints(g,seed+51)
  const swatch=frozen?['#7c9fb4','#547b95','#83a1ad','#6c9cae']:['#34526a','#192f41','#2a4b5a','#213047','#335e79']
  for(let k=0;k<1410;k++) {
    const t=p.r(.413,stairs?.52:.687)
    const {x,y}=route(t,stairs)
    const theta=p.r(0,2*Math.PI)
    const offset=Math.sqrt(p.r())
    const u=x+Math.cos(theta)*offset*(stairs?46:48)
    const v=y+Math.sin(theta)*offset*(stairs?20:23)
    p.mark(u-6,v,p.r(5,19),p.n()*2.1,p.r(1,6.7),p.pick(swatch),p.r(.37,.89)*(1-offset**6),true)
  }
  const merge=g.createLinearGradient(0,482,0,527)
  merge.addColorStop(0,'#000')
  merge.addColorStop(1,'#0000')
  g.save()
  g.globalAlpha=1
  g.globalCompositeOperation='destination-in'
  g.fillStyle=merge
  g.fillRect(0,0,1280,800)
  g.restore()
}

// The new lead opens progressively under the bow, not on a timer at the
// destination. The clip follows the same projected centre line as the ship.
export function track(g,plates,signals,ship) {
  const {mainFrost,stairsFrost,stairsVisible,stairs,fresh,stairsAge}=signals
  const sheet = (fish,frost,weight) => {
    if(!weight) return
    const water=fish?plates.east:plates.west
    const cold=fish?plates.eastCold:plates.westCold
    if(frost<1) water.draw(g,weight*(1-frost))
    if(frost>0) cold.draw(g,weight*frost)
  }
  // Lay the used lane down last at the fork.
  if(stairs) {
    sheet(false,mainFrost,1)
    if(!fresh) sheet(true,0,1)
    else if(stairsVisible) sheet(true,stairsFrost,1-stairsAge*.54)
  } else {
    if(stairsVisible) sheet(true,stairsFrost,1-stairsAge*.54)
    sheet(false,fresh?mainFrost:0,1)
  }

  if(fresh && ship.progress>=LIP-.042) {
    reveal(g,stairs?plates.east:plates.west,stairs,ship)
  }
  if(stairs) {
    const opacity=fresh ? ramp(LIP,LIP+.09,ship.progress) : 1
    if(mainFrost<1) plates.throat.draw(g,(1-mainFrost)*opacity)
    if(mainFrost>0) plates.frozenThroat.draw(g,mainFrost*opacity)
  }
}

function reveal(g,lead,stairs,ship) {
  g.save()
  g.beginPath()
  const end=ship.progress
  // Stagger the ice chips around the stem. The ragged cap travels with it.
  for(let t=LIP-.035;t<end-.017;t+=.008) {
    const {x,y,radius}=route(t,stairs)
    const w=radius*1.5
    g.moveTo(x+w,y)
    g.ellipse(x,y,w,w*.43,0,0,Math.PI*2)
  }
  const {x,y,radius}=ship
  for(let i=0;i<=60;i++) {
    const angle=i*Math.PI/30
    const w=radius*(1.61+.1*Math.cos(i*39)+.14*Math.sin(i*1.8))
    const xx=x+w*Math.cos(angle), yy=y+w*.435*Math.sin(angle)
    if(i===0) g.moveTo(xx,yy)
    else g.lineTo(xx,yy)
  }
  g.closePath()
  if(end>.864) {
    const p=route(1,stairs)
    const r=ramp(.864,.9,end)*110
    g.moveTo(p.x+r,p.y)
    g.ellipse(p.x,p.y,r,r*.48,0,0,Math.PI*2)
  }
  g.clip()
  lead.draw(g,ramp(LIP-.042,LIP+.01,end))
  g.restore()
}

export function jam(g,seed,state,signals,ship) {
  // A low berm pushed outwards by each recorded cut is still there beyond
  // the ice jam, including on a cold load while the other landing is in use.
  for(const record of state.shoals) {
    const p=paints(g,seed+Math.floor(record.drift*1e6))
    const {r,n,pick}=p
    const stairs=record.lane==='stairs'
    const centre=.57+record.drift*.29
    const side=record.drift<.55?1:-1
    for(let j=0;j<43;j++) {
      const t=centre+n()*.042
      const {x,y,u,v}=route(t,stairs)
      const d=side*(1.1+r(-.09,.43))
      const s=r(1.7,8.6)
      floe(p,x+d*u,y+d*v,s,s*r(.36,.89),pick(chunks))
    }
  }
  if(signals.fresh && ship.progress>LIP-.026 && signals.throttle>.05) {
    // Broken shards roll aside before the prow.
    const p=paints(g,seed+499)
    const {r,n,pick}=p
    const fade=ramp(LIP-.026,LIP+.09,ship.progress)*signals.throttle
    for(let i=0;i<90;i++) {
      const f=r(53,103)
      const d=(r()<.5?1:-1)*r(17,49)*Math.sqrt((114-f)/47)
      const [x,y]=ship.P(f,d)
      const w=r(2,10)*fade
      floe(p,x+n()*5,y+n()*3,w,w*r(.42,.83),pick(chunks))
    }
  }
  if(!state.pack || signals.packHeight===0) return
  const p=paints(g,seed+334+Math.floor(state.pack.pressure*8192))
  const {n,r,pick,mark,poly}=p
  const points=[]
  for(let i=0;i<132;i++) points.push([278+n()*30,387+n()*11])
  points.sort((a,b)=>a[1]-b[1])
  for(const [x0,y0] of points) {
    const t=signals.packHeight
    const x=x0+(1-t)*(x0<278?-50:52)
    const y=y0+(1-t)*n()*4
    const size=r(2,16)*Math.sqrt(t)*(.87+.3*state.pack.pressure)
    const h=size*r(.38,1.24)
    const c=pick(['#adc6cc','#7893ae','#8e9caf','#fce2ba','#fff1ce'])
    poly([x-size,y,x+r(-7,6),y-h,x+size,y+1,x+size*.54,y+3,x-size*.76,y+4],'#4a6380',t)
    poly([x-size,y,x-1,y-h,x+size*.31,y-h*.79,x+size*.37,y-1],c,t)
    mark(x-1,y-h,size*.7,h*.66,2.7,frost,.8*t)
  }
}

export function surface(g,seed,signals,ship) {
  const p=paints(g,seed+32)
  const {r,n,pick,mark}=p
  const {transport:time,stairs,returning,fresh,throttle}=signals
  for(let i=0;i<162;i++) {
    const t=r(.06,.97)
    const {x,y,u,v}=route(t,stairs)
    const d=r(-.91,.91)
    const alpha=fresh && t>LIP ? ramp(-.06,.04,ship.progress-t) : 1
    const q=Math.sin(i*17+time*(1.9+.32*Math.sin(i)))
    const col= x>785 && r()>.5 ? '#ffd067' : pick(['#cee2da','#84b8d5','#151d2e','#487791'])
    mark(x+d*u+q*5,y+d*v+q*1.34,r(4,16),n()*1.1,r(.6,2.2),col,alpha*(.27+q*.21))
    if(i>80) continue
    // Wake pressure lifts and separates fragments against the banks.
    const w=returning ? t-ship.progress : ship.progress-t
    const wave=throttle*ramp(-.055,.025,w)*ramp(.27,.04,w)
    const side=(d<0?-1:1)*(.74+.16*wave)
    const chipScale=r(1.2,6.8)*alpha
    floe(paints(g,seed+53*i),x+side*u+n()*4+q*1.4,y+side*v+n()*2-q*(3*wave+.49),chipScale,chipScale*r(.39,.67),pick(chunks),false)
  }
}
