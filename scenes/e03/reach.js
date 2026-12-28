import { paints, ramp, mix } from './oil.js'
import { edge } from './city.js'
import { person } from './quays.js'

const gold='#ffad48', cream='#ffe4a4', oil='#ff802c', white='#fff7c9'
const ice='#eee3d2'
const frac=t=>t-Math.floor(t)
const tau=2*Math.PI

function landing(g,seed,signals,east) {
  const [x,w,d]=east?[901,64,19]:[243,91,36]
  const station=east===signals.stairs
  const s=w/100, y=edge(x), a=x+d, b=y+w*.62
  const p=paints(g,seed+x)
  const xx=a+w*.325, yy=b-(station?71:37)*s
  const lift=Math.sin(signals.transport*4.8+x)*4
  p.poly([xx,yy, xx-23*s,yy+(-6+lift)*s, xx-19*s,yy+(6+lift)*s, xx,yy+10*s],
    station?'#bb3b25':'#ce8c43')
  // Individual coats and hats stay the same on the steps and on the ramp.
  const arrival=signals.returning ? .45*ramp(.2,1,signals.fraction) :
    .45+.55*ramp(.03,.64,signals.fraction)
  const called=signals.returning ? 0 : ramp(.82,.99,signals.fraction)
  for(let i=0;i<36;i++) {
    const q=paints(g,seed+57*x+i)
    const {r}=q
    const delay=r(-.14,.17)
    const onPier=station?ramp(.04,.88,arrival+delay):0
    const t=mix(onPier*r(.23,.85),1.24,ramp(delay*.37,.93+delay*.37,called))
    const j=Math.sin(signals.transport*3.4+i)*1.4
    const px=x+t*d+r(-.31,.21)*w+j-(1-onPier)*r(1,51)
    const py=y+t*w*.57-(1-onPier)*r(14,36)*s
    if(t<1.02 && (i<6 || onPier>.08)) person(q,px,py,r(13,20)*s,.14)
  }
}

// Coats from the stranded queue travel together, passing the tree trunks
// on the quay before merging with the line at the other staircase.
function transfer(g,seed,signals) {
  if(!signals.transfer) return
  const {east,progress}=signals.transfer
  for(let i=0;i<21;i++) {
    const p=paints(g,seed+619+i)
    const u=(progress-p.r(0,.24))/.71
    const q=east ? u : 1-u
    const x=mix(239,906,q)
    if(q<=0 || q>=1) continue
    const s=.4+Math.abs(900-x)*.00076
    const y=edge(x)-s*p.r(31,53)+Math.sin(7*signals.transport+i)
    person(p,x,y,s*p.r(15,22),.1,i%5===0?'#bd562d':undefined)
  }
}

function south(g,seed,signals) {
  const p=paints(g,seed+1379)
  const amount=signals.waiting
  const group=[]
  for(let i=0;i<41;i++) {
    const q=paints(g,seed+889+i)
    const x=1119+q.n()*44, y=799-(x-1126)*.21+q.n()*21
    const offset=q.r(-.36,.15)
    const travel=i%5===0 ? .93 : ramp(.09,.88,amount+offset)
    const boarding=i%5!==0 && signals.returning && signals.fraction>.83
    const toBoat=ramp(.834,.983,signals.fraction+offset*.12)
    const dx=boarding?(1008-x)*toBoat:(1-travel)*84
    const dy=boarding?(731-y)*toBoat:(1-travel)*131
    if((!boarding || toBoat<.97) && y+dy>728) group.push([q,x+dx,y+dy,i])
  }
  group.sort((a,b)=>a[2]-b[2])
  for(const [q,x,y,i] of group) {
    person(q,x+Math.sin(signals.transport*2.35+i)*1.7,y,q.r(31,47),0,i===7?'#b34427':undefined)
  }
  person(p,963,805,51,0,'#253043')
  person(p,1004,792,46,0,'#583d42')
}

export function exchange(g,seed,signals,near) {
  if(near) return south(g,seed,signals)
  const t=signals.transport
  for(let i=0;i<40;i++){
    const p=paints(g,seed+2213+i)
    const dir=i%2===0?1:-1
    const x=1350*frac(p.r()+dir*t*(4+i%5)/600)-35
    const s=.4+Math.abs(900-x)*.00076
    person(p,x,edge(x)-s*p.r(32,46)+.63*Math.sin(i+5*t),s*p.r(13,20),.42-.29*s)
  }
  transfer(g,seed,signals)
  landing(g,seed,signals,false)
  landing(g,seed,signals,true)
}

function lamp(p,x,y,r,a) {
  const {glow,dot}=p
  glow(x,y,r*2,r*2,oil,.57*a)
  glow(x,y,r*.87,r,gold,.9*a)
  dot(x,y,r*.22,r*.36,white,a)
}

// The lamps come up through the same brushwork as the morning view.
export function evening(g,seed,signals,ship) {
  const night=1-signals.light
  const t=signals.transport
  if(night<.001) return
  const p=paints(g,seed+2957)
  const {r,pick,n,dot,glow,mark,box,grad}=p
  const curtain=grad(0,-290,0,901,[
    [0,'#071028'],[.22,'#111638'],[.342,'#3e355b'],[.435,'#34253b'],
    [.607,'#0b2148'],[.83,'#14234a'],[1,'#1c1633']
  ])
  box(-60,-435,1410,1780,curtain,night*.69)
  glow(832,149,758,218,'#f57c39',signals.twilight*.38)
  glow(852,108,130,113,'#fff0b9',night*.22)
  p.oval(852,108,14,14,'#ffedbd',night*.9)
  // Reflections break up in the open lead and vanish where the ice has set.
  for(let i=0;i<106;i++) {
    const y=r(282,455), x=852+n()*(31+(y-250)*.21)
    mark(x,y,r(1,23),n()*1.1,r(.7,3.2),pick([cream,'#ffbea2','#dfb188']),night*r(.01,.37))
  }
  glow(850,343,155,125,cream,night*.13)
  for(let i=0;i<118;i++) {
    const x=r(-10,1310),s=.4+Math.abs(900-x)*.00076
    const y=edge(x)-s*r(44,88)
    const a=night*r(.47,.99)
    dot(x,y,r(1,4)*s,r(1,5)*s,pick([cream,gold,oil,white]),a)
    if(i%4===0) glow(x,y,18*s,16*s,gold,.51*a)
  }
  for(let i=0;i<24;i++) {
    const x=21+i*54
    const s=.4+Math.abs(900-x)*.00076
    const y=edge(x)-s*53
    const a=night*(.93+.07*Math.sin(i+t*2.02))
    lamp(p,x,y,11*s,a)
    mark(x+1,y+13*s,-11*s,7*s,4*s,cream,a*.64)
  }
  // Lanterns on the two ramps, on the near quay and on the ferry.
  for(const [x,y,size] of [[284,545,28],[1192,591,31],[239,332,15],[892,266,11]]) {
    lamp(p,x,y,size,night)
  }
  const {P,a,scale}=ship
  const side=a<0?-1:1
  for(let j=-46;j<48;j+=11) {
    const [x,y]=P(j,18*side,26)
    dot(x,y,5.7*scale*Math.abs(a)+1,7*scale,cream,night*.97)
    glow(x,y,11*scale,14*scale,gold,night*.49)
    const [u,v]=P(j,side*28,-3)
    for(let k=0;k<4;k++) {
      const ww=Math.sin(t*2.3+j*.3+k)
      mark(u-4+ww*3,v+k*3*scale,9*scale,ww,scale*r(1,3),pick([gold,cream,oil]),night*r(.19,.81))
    }
  }
  for(const end of [-1,1]) {
    const [x,y]=P(end*73,14*side,25)
    lamp(p,x,y,12*scale,night)
  }
  const [x,y]=P(0,0,21)
  glow(x,y,98*scale,45*scale,'#f45922',night*.26)
}

export function weather(g,seed,signals) {
  const p=paints(g,seed+571)
  const {r,mark,glow}=p
  const {flurries:snow,transport:t,wind,fog}=signals
  if(fog>.42) {
    for(let j=0;j<6;j++){
      const x=195+j*210+Math.sin(t*tau/60+j)*71
      glow(x,188+17*Math.sin(j),252,81,'#f2dcc7',(fog-.42)*.34)
    }
  }
  if(snow<.08) return
  for(let j=0;j<414;j++) {
    const v=r(.31,1)
    const fall=.019+.065*v
    const x=-35+1350*frac(r()-t*fall*.29)+(8+12*wind)*Math.sin(j+1.2*t)
    const y=-439+1750*frac(r()+t*fall)
    mark(x,y,-v*(wind+1.3),v*3.3,v*2.6,ice,r(.4,.97)*ramp(.08,.94,snow))
  }
}
