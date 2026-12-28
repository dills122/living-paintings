import { paints, blend, ramp } from './oil.js'
import { person } from './quays.js'
import { floe } from './ice.js'
import { position } from './navigation.js'

const black = '#182032', coal = '#292235', rust = '#81262a'
const red = '#e44020', vermilion = '#fd521e', gold = '#ffb035'
const ivory = '#fff2cc', snow = '#fff8df'
const wash = ['#577e91','#85a5af','#acc1bd','#98b2b5','#fff5d5','#e7dfca','#eeece0']
const glare = ['#f9d580','#eb8b43','#c44325','#ee5122','#ffcf78','#bf3e20','#a7332b','#6a3630']

// The wake is sampled along the actual track. The induced current
// spreads the two lines of foam until they touch the ice.
function wake(p,signals,keel) {
  const {r,n,pick,mark}=p
  const {distance,stairs,returning,throttle,transport:t}=signals
  for(let i=0;i<288;i++){
    const trail=r(.01,.244)
    const q=distance+trail*(returning?1:-1)
    const {x,y,u,v}=position(q,stairs)
    const d=(r()<.5?-1:1)*Math.min(.9,.21+trail*2.8)+n()*.13
    const w=r(2,15)*keel.scale
    const swirl=Math.sin(2.7*t+i)
    const a=q<0||q>1?0:ramp(0,.12,throttle)
    const alpha=r(.28,.94)*(1-trail*3.95)*a
    mark(x+d*u+swirl*3,y+d*v+swirl*2,w,-n()*2-w*.18,r(.55,3.21)*keel.scale,pick(wash),alpha,i%5===0)
  }
}

// Catch the low sun on the bow wave and catch it again behind the rudder.
function crests(p,project,s,fore,side,throttle,time) {
  const P=(f,d,h)=>project(f*fore,d*side,h)
  const {r,n,pick,mark}=p
  const pearl=['#bfdadd','#c5dcd4','#e0e3d8','#fff8d8','#fffef3']
  for(let i=0;i<258;i++) {
    const f=r(-155,-76), age=(-f-76)/79
    const depth=Math.sin(i+time*2)*4+n()*7 + (r()<.5?-1:1)*(7+age*25)
    const [x,y]=P(f,depth,0)
    mark(x,y,r(2,14)*s,r(-6,1)*s,r(.6,3.2)*s,pick(pearl),r(.5,1)*(1-age)*throttle,i%3===0)
  }
  for(let i=0;i<113;i++) {
    const f=r(37,102)
    const q = Math.min(1, (102-f)/31)
    const [x,y]=P(f,q*(29+n()*5),0)
    mark(x,y,r(1,8)*s,r(-4,3)*s,r(.46,2.86)*s,pick(pearl),r(.4,.91)*throttle)
  }
  for(let j=0;j<35;j++) {
    const [x,y]=P(r(-71,58),r(27,48),0)
    mark(x,y,r(-9,3)*s,n()*1.5*s,r(.66,2.1)*s,pick(glare),r(.48,.99))
  }
}

function smoke(p,x,y,s,ship,signals) {
  const {r,n,pick,glow,mark} = p
  const {transport:time,wind,throttle}=signals
  const palette=['#514d5e','#505161','#8b8390','#6e6471','#93848a','#726477','#ac9793']
  // Each curl comes from an earlier position of the stack. Advection
  // continues while moored, with a quieter plume between crossings.
  for(let i=42;i>=0;i--) {
    const a = (i/43+time/5)%1
    const trail=ship.previous(a*3.4)
    const bend=Math.sin(13*a-1.26*time)
    const xx=x+.79*(trail.x-ship.x)-s*(a*(62+92*wind)+8*bend*Math.sqrt(a))
    const yy=y+.44*(trail.y-ship.y)-s*(Math.sqrt(a)*(66+14*wind)+6*Math.sin(15*a-time*2)*Math.sqrt(a))
    const radius=s*(7+Math.sqrt(a)*23)
    const c=blend('#363241','#dacaba',Math.sqrt(a)*.9)
    const density=(1-a)*(.52+.48*throttle)*Math.min(1,a*24)
    glow(xx,yy,radius*1.52,radius,c,.89*density)
    for(let j=0;j<9;j++) {
      const dx=n()*radius*.54,dy=n()*radius*.55
      mark(xx+dx,yy+dy,r(-22,-3)*s,n()*6*s,r(2,13)*s,blend(pick(palette),'#eee2d5',ramp(.15,.62,-dy/radius)),r(.07,.55)*density,true)
    }
  }
}

export function ferry(g,seed,signals,ship) {
  const {scale:s, P, a, b}=ship
  const {transport:time,returning,throttle}=signals
  const side=a>=0?1:-1
  const fore=returning?-1:1
  const p=paints(g,seed+484)
  const {mark,dot,r,n,pick,line,poly,oval,glow}=p
  wake(paints(g,seed+712),signals,ship)
  const face=(verts,c,alpha=1)=>poly(verts.flatMap(v=>P(...v)),c,alpha)
  const rod=(start,end,c,w=1,alpha=1)=>line([...P(...start),...P(...end)],w*s,c,alpha)
  function plank(start,end,c,w=1,alpha=1) {
    const [xx,yy]=P(...start), [u,v]=P(...end)
    mark(xx,yy,u-xx,v-yy,w*s,c,alpha,true)
  }
  const deck = [[-92,-8],[-81,-20],[-56,-25],[54,-25],[81,-15],[100,0],[83,17],[50,25],[-65,25],[-88,16]]
  const h = f=>15+Math.pow(Math.abs(f)/100,3)*7
  function ring(z) {
    return deck.map(([f,d])=>[f,d,h(f)*z])
  }
  // Floating shards, painted reflections and the narrow pressure wave.
  for(let i=0;i<420;i++) {
    const f=r(-86,89), d=r(18,41)
    const [xx,yy]=P(f,d*side)
    mark(xx,yy+n()*2+Math.sin(i+time*2.1)*1.7,r(-14,3)*s,r(-2.5,2.5),s*r(.65,4),d<32?black:pick(wash),r(.31,.87))
  }
  for(let i=0;i<180;i++) {
    const f=r(-70,82)
    const [xx,yy]=P(f,24*side,-r(0,17)+2.3*Math.sin(3*time+i))
    mark(xx,yy,r(-13,4)*s,r(-1.5,1.5),s*r(.8,3.1),pick(glare),r(.22,.85))
  }
  for(let i=0;i<60;i++) {
    const f=r(56,111), d= (r()<.6?-1:1)*r(23,41)*(120-f)/60
    const [xx,yy]=P(f*fore,d+3*Math.sin(time*3+i))
    floe(p,xx,yy,r(.9,6)*s,r(.4,2)*s,pick(wash))
  }

  crests(paints(g,seed+531),P,s,fore,side,throttle,time)

  // A black hull, vermilion bulwark and a gilt rubbing strake.
  face(deck.map(([f,d])=>[f*.87,d*.86,0]),black)
  for(let i=0;i<deck.length;i++) {
    const [f,d]=deck[i], [u,v]=deck[(i+1)%deck.length]
    if((u-f)*a-(v-d)*b>0) continue
    const top=[[f,d,h(f)],[u,v,h(u)]]
    face([...top,[u*.87,v*.86,0],[f*.87,d*.86,0]],i===6?'#182235':coal)
    face([...top,[u*.98,v*.98,h(u)*.49],[f*.98,d*.98,h(f)*.49]],i===5?vermilion:red)
    rod([f*.97,d*.97,h(f)*.46],[u*.97,v*.97,h(u)*.46],rust,1.6)
    rod([f,d,h(f)-2],[u,v,h(u)-2],gold,1.2)
    rod(...top,black,1.7)
  }
  face(ring(1),'#ad6741')
  for(let i=-63;i<=51;i+=11) {
    plank([i,24*side,12],[i+5,24*side,13],vermilion,4)
    if(i%2===0) rod([i,23*side,5],[i+3,23*side,5],gold,1.25)
  }

  function rail(f1,f2,d,h1=16) {
    rod([f1,d,h1+9],[f2,d,h1+9],coal,1.46)
    rod([f1,d,h1+10],[f2,d,h1+10],ivory,.82)
    for(let k=f1;k<=f2;k+=10) rod([k,d,h1],[k,d,h1+9],coal,1.26)
  }
  rail(-75,76,-17*side)
  for(let i=0;i<18;i++) {
    const [u,v]=P(r()<.53?r(-75,-47):r(47,73),r(-16,10)*side,17)
    person(p,u,v,r(11,17)*s,0,undefined,false)
  }
  function cabin(f1,f2,d,z,top,count,body) {
    const u=d+2
    const near=a>=0?d:-d
    face([[f1,near,z],[f2,near,z],[f2,near,top],[f1,near,top]],body)
    const end=b<0?f1:f2
    face([[end,d,z],[end,-d,z],[end,-d,top],[end,d,top]],rust)
    for(let i=0;i<4;i++) {
      const dd = -d+(i+.17)*d*.5
      face([[end,dd,top-3],[end,dd+d*.3,top-3],[end,dd+d*.3,z+5],[end,dd,z+5]],i===1?gold:coal)
    }
    const step=(f2-f1)/count
    for(let i=0;i<count;i++) {
      const f=f1+step*(i+.14), w=step*.66
      face([[f,near,top-2],[f+w,near,top-2],[f+w,near,z+5],[f,near,z+5]],r()<.68?coal:'#734339')
      plank([f+1,near,z+6],[f+w-2,near,z+6],r()<.8?gold:ivory,3)
      if(r()<.52) plank([f+w-1,near,z+6],[f+w-1,near,top-4],ivory,1.6,.8)
    }
    face([[f1-3,-u,top],[f2+3,-u,top],[f2+3,u,top],[f1-3,u,top]],'#eed8ac')
    rod([f1-4,near,top],[f2+5,near,top],coal,3.5)
    rod([f1-4,near,top+2],[f2+5,near,top+2],ivory,2.55)
    for(let i=0;i<50;i++) {
      const f=r(f1,f2),dd=r(-d,d)
      plank([f,dd,top+1],[f+r(1,10),dd+1,top+1],pick([snow,gold,'#ad7d62',ivory]),r(1,3.4),r(.24,.92))
    }
  }
  cabin(-52,49,18,16,35,9,'#c42b15')
  cabin(14,43,13,36,51,3,red)
  for(let j=0;j<5;j++) {
    const [u,v]=P(r(-71,-55),r(12,16)*side,16)
    person(p,u,v,r(14,17)*s,.01,undefined,false)
  }
  rail(-66,56,24*side)
  for(let j of [-42,14,49]) {
    const [u,v]=P(j,25*side,16)
    oval(u,v,4.2*s,4.6*s,ivory,ramp(.06,.36,Math.abs(a)))
    oval(u,v,2.2*s,2.6*s,red,ramp(.06,.36,Math.abs(a)))
  }

  // Taut stays, a small streaming pennant and the steam pipe.
  rod([59,0,17],[59,0,74],coal,1.73)
  rod([59,0,70],[94,0,21],coal,.8,.93)
  rod([59,0,64],[21,0,52],coal,.87,.88)
  const [mx,my]=P(59,0,74)
  const flutter=3*s*Math.sin(5.5*time)
  poly([mx,my,mx-12*s,my-2*s+flutter,mx-27*s,my+2*s-flutter,mx-12*s,my+5*s+flutter,mx,my+8*s],red)
  dot(mx,my-2,2.9*s,3.4*s,gold)
  const [fx,fy]=P(-15,0,76)
  smoke(paints(g,seed+945),fx,fy,s,ship,signals)
  plank([-14,0,36],[-16,0,75],coal,18)
  plank([-13,0,43],[-15,0,66],red,16.5)
  plank([-8,2,45],[-9,2,65],vermilion,6)
  plank([-10,3,48],[-11,3,66],gold,2.25)
  dot(fx-1,fy+s*1.5,21*s,5*s,black)
  mark(fx-7*s,fy+8*s,14*s,-.6*s,2*s,gold,.86)
  const [lx,ly]=P(51,10,36)
  glow(lx,ly,s*11,s*11,gold,.6)
  dot(lx,ly,3.4*s,4*s,snow)
  for(let i=0;i<92;i++) {
    const [u,v]=P(r(-72,72),r(-17,17),r(13,34))
    mark(u,v,r(-1,5),r(-3,2),r(1,3.8)*s,pick([red,rust,ivory,coal,gold]),r(.16,.51))
  }
}
