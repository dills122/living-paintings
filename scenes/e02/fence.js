import { lerp, clamp, paper, ink, PI, block } from './block.js'

// Feet, height above the sand and wind lean. The return on the dune is
// deliberately foreshortened. Build from the nearer end, print far end first.
export const stakes = [
  [-185,929,303,-32],[64,807,259,-19],[266,745,218,-15],
  [428,697,176,6],[557,653,149,-6],[649,611,123,-10],
  [703,572,101,2],[714,536,86,-5],[689,507,73,-6],
  [643,484,63,1],[600,465,54,2],[585,451,46,-1],
  [603,442,40,-2],[638,436,35,-2],[678,431,32,1],
  [713,428,28,-1]
]

function cord(b,x1,y1,x2,y2,w,sag) {
  const {c,path,cut} = b
  function strand(d, offset, color) {
    let p=new Path2D()
    p.moveTo(x1,y1+offset)
    p.quadraticCurveTo((x1+x2)*.5,(y1+y2)*.5+sag+offset,x2,y2+offset)
    path(p,null,color,d)
  }
  strand(w*1.22,0,'#1a2028')
  if(w<1.5)return
  strand(w*.63,-w*.08,'#644a37')
  strand(w*.19,-w*.32,'#d4a666')
  const n=Math.floor(Math.abs(x2-x1)/w*1.5)
  for(let j=1;j<n;j++){
    const t=j/n
    const x=lerp(x1,x2,t),y=lerp(y1,y2,t)+2*t*(1-t)*sag
    cut(x-w*.18,y-w*.44,x+w*.27,y+w*.44,w*.18,ink)
  }
}

function stake(b, [x,y,h,lean], i, tied) {
  const {path,poly,line,grad,clip,pick,r,cut,oval,c,at} = b
  const k=h*.01
  at(x,y,k,()=>{
    const l=lean/k
    const rad = i%3===0 ? 5.5 : 4.35
    const f=grad(-100,4,'#372c2b','#2a2829','#172338')
    const p=poly([-rad*1.15,3, l*.71-rad,-76,l-rad,-99,l-.65*rad,-101,l+rad,-99,l+rad*.9,-86,l*.59+rad,-55,rad,1],f,'#101c2b',.9)
    clip(p,()=>{
      poly([l+rad*.2,-101,l+rad*.75,-102,rad,4,rad*.35,3,rad*.42+l*.22,-29,l*.5+rad*.1,-53],'#8e5632')
      for(let n=0;n<19;n++){
        const u=r(.14,1),len=r(3,32)
        const start=r(-rad,rad)
        cut(l*u+start,-u*100,l*(u-len/100)+start,-u*100+len,r(.15,.95),pick(['#ca8843','#281f21','#815133','#0e1c29']),r(-1,1))
      }
      line(l+rad-.5,-98,rad-.55,0,'#efa558',.7)
    })
    if(tied){
      for(const [level,d] of [[.696,1],[.294,-1]]){
        const m=l*level,v=-100*level
        at(m,v,1,()=>{
          poly([-rad-2,-2,rad+2,-3,rad+1,4,-rad-2,5],ink)
          for(let z=-1;z<=1;z++){
            cord(b,-rad-1.2,1.2+z*1.9,rad+1.25,-.4+z*1.9,2.05,1.5)
          }
          cord(b,-rad-1.6,-3.9,rad+.9,4.1,1.85,.82)
          cord(b,-rad-.1,4.7,rad+.2,-3.55,1.8,.24)
          oval(rad*.5,0,2.05,1.3,'#422d1e',-.45,'#241f27',.63)
          cut(rad*.5,0,rad*1.9*d,10,1.43,'#171b23',3)
        })
      }
    }
    // Snow hangs off one side of each rough-sawn post.
    at(l,-99,rad/5,()=>{
      path('M-6 2 Q-7 -2 -5 -3 Q-2 -6 2 -4 Q7 -4 6.3 0 Q5.9 2 4 1 C3 3 1 1 0 3 Q-1 6 -2 2 Q-6 3 -6 2Z','#abbed0','#253343',.35)
      path('M-6 0 Q-5 -5 -2 -4.6 Q2 -6 5 -3 Q8 -1 4.8 0.2 Q0 -1 -1 1 Q-3 .3 -6 0Z',paper)
    })
    if(!tied){
      poly([-rad*2,0,-rad,-3,rad,-2,rad*1.6,.5,-rad,1],'#4d4243')
      cut(-rad*3,1,rad*3,1,1.3,'#ceb68f')
    }
  })
}

function screen(b,a,z) {
  const {r,grad,pick,poly,line,cut,path,c,oval} = b
  const [x,y,h,dx]=a,[xx,yy,hh,ddx]=z
  const k=(h+hh)/200
  const span=Math.abs(xx-x)
  const count=Math.max(14,Math.round(span/(1.48*k)))
  const pos=(u,v)=>{
    const bulge=Math.sin(u*Math.PI)
    return [lerp(x+dx*v,xx+ddx*v,u)+bulge*k*2,lerp(y-h*v,yy-hh*v,u)+bulge*k*4]
  }
  const pigment=grad(Math.min(y-h,yy-hh),Math.max(y,yy),'#9b6437','#603e31','#393337','#253040')
  poly([...pos(0,0),...pos(0,.79),...pos(1,.79),...pos(1,0)],pigment)
  const cols=['#ae6c37','#86512f','#b77532','#835138','#c18440','#764532','#634334']
  for(let j=0;j<=count;j++){
    const u=j/count
    const tip = .83+.022*Math.sin(13*u)+r(-.028,.037)+(r()<.06?r(.02,.068):0)
    const [xb,yb]=pos(u,0),[end,ye]=pos(u,tip)
    const xe=end+r(-1.45,1.55)*k
    const w=Math.max(.52,(span/count)*r(.78,1.32))
    const twist=r(-.57,.57)
    const col=pick(cols)
    const lower = r(.014,.19)
    const start = lerp(xb,xe,lower)+twist
    const base = lerp(yb,ye,lower)
    line(xb,yb,xe,ye,'#362a28',w*1.17)
    line(start,base,xe,ye,col,w*.86)
    cut(start,base,xe,ye,w*.43,'#4a322c',twist)
    line(lerp(xb,xe,.85),lerp(yb,ye,.85),xe,ye,pick(['#dfa249','#edb457','#b18042','#916036']),w*.83)
    line(xe+.23*w,ye, lerp(xb,xe,.57)+.23*w, lerp(yb,ye,.57),pick(['#fdc878','#f2b363','#dc9548']),w*.18)
    if(r()<.55) cut(xe,ye,xe+r(-4,7)*k,ye-r(2,9)*k,w*.41,'#a96d2f',k)
    if(r()<.5) {
      const [mx,my]=pos(u,r(.24,.65))
      line(mx-w*.41,my,mx+w*.46,my+r(-1,1),'#301f19',w*.42)
    }
    if(j%7===0) {
      const [x1,y1]=pos(u,.68),[x2,y2]=pos(u,.3)
      cut(x1,y1,x2,y2,.85*k,'#3c2a24',r(-1,1))
    }
  }
  poly([...pos(0,0),...pos(0,.44),...pos(.6,.52),...pos(1,.42),...pos(1,0)],'#0e213944')
  for(const t of [.29,.7]){
    cord(b,...pos(0,t),...pos(1,t),k*2.65,k*7)
    for(let i=1;i<6;i++) {
      const [m,n]=pos(i/6,t)
      line(m-k*.5,n-2.6*k,m+.5*k,n+2.3*k,'#1d232e',k*1.7)
      line(m,n-2.15*k,m+k,n+1.95*k,'#b0783e',k*.6)
    }
  }
  // Small scallops of old snow stay lodged on the windward cord.
  if(span>38) {
    let cap=r(.13,.5)
    for(let j=0;j<9;j++){
      const [m,n]=pos(cap,.73)
      if(cap>.91)break
      oval(m,n,k*r(1,4.8),k*r(.54,1.45),'#dccfb0',-.25)
      cap+=r(.018,.051)
    }
  }
}

function drift(b,a,z,i,amount) {
  const {r,grad,cut,path,poly} = b
  const [x,y,h]=a,[xx,yy,hh]=z
  const f=h*(.13+.13*amount+.067*Math.cos(i*4))
  const end=hh*(.14+.09*amount+.05*Math.sin(3*i))
  const p = new Path2D()
  p.moveTo(x-h*.06,y-f*.34)
  p.bezierCurveTo(x-h*.02,y-f*1.1,lerp(x,xx,.21),lerp(y,yy,.28)-f*.9,lerp(x,xx,.38),lerp(y,yy,.38)-f*.68)
  p.quadraticCurveTo(lerp(x,xx,.8),lerp(y,yy,.8)-end*.55,xx,yy-end)
  p.quadraticCurveTo(xx+hh*.09,yy-end*1.16,xx+.45*hh,yy-end*.39)
  p.bezierCurveTo(xx+.16*hh,yy+end*.45,x+h*.41,y+f*.46,x-h*.06,y-f*.34)
  path(p,grad(yy-end,y+f,'#f6ebd1','#ced9d9','#a5bed4'))
  cut(x,y-f*.3,xx+.22*hh,yy-end*.55,.21*f,'#fdf1d3',-f*.66)
  if(i%2===0)cut(xx+.02*hh,yy-end*.7,xx+.52*hh,yy-.42*end,.18*end,'#fff1d4',-end*.22)
}

export function fence(b,state) {
  const {bays,loose}=state
  const tied=i=>bays[i]!=null
  for(let i=bays.length-1;i>=0;i--){
    if(!tied(i)) scour(b,i,loose[i])
  }
  // Independent mark streams keep undisturbed panels exactly in register.
  for(let i=stakes.length-1;i>=0;i--){
    const a=stakes[i]
    const [x,y,h]=a
    const k=h*.01
    const lashed=tied(i)||tied(i-1)
    b.cut(x+3*k,y,x-.77*h,y+.14*h,9*k,lashed?'#496589':'#534951a8')
    if(tied(i)) screen(section(b,i),a,stakes[i+1])
    stake(section(b,100+i),a,i,lashed)
  }
}

function section(b,i) {
  return block(b.c,b,b.seed+0x632f9*i)
}

// A gap is readable at low light as well. Wind strips snow to the sand
// and leaves broken, recoverable bundles when a tie has snapped.
function scour(b,i,loose) {
  const {cut,r,pick,poly,at,line,oval}=section(b,200+i)
  const [x,y,h]=stakes[i], [xx,yy]=stakes[i+1]
  const cx=lerp(x,xx,.5), cy=lerp(y,yy,.5), k=h/160
  const sand=poly([x,y-9*k,cx-9*k,cy-11*k,xx,yy-3*k,xx+35*k,yy+3*k,xx+79*k,yy+17*k,cx+43*k,cy+14*k,cx+14*k,cy+23*k,x+8*k,y+9*k],'#ae8661')
  b.clip(sand,()=>{
    for(let j=0;j<113;j++) {
      const u=r()
      const a=lerp(x,xx,u)+r(-15,62)*k,d=lerp(y,yy,u)+r(-19,23)*k
      cut(a,d,a+r(2,21)*k,d+r(-1,3)*k,r(.6,2)*k,pick(['#664c3e','#836049','#cf9965','#e2b77a','#6e55454d']),1)
    }
  })
  cut(x-9*k,y-4*k,xx,yy-5*k,5*k,'#765544',7*k)
  cut(cx,cy+16*k,xx+113*k,yy+21*k,7*k,'#d3ab76',-4*k)
  for(let j=0;j<8;j++){
    const a=xx+r(33,89)*k,d=yy+r(10,22)*k
    cut(a,d,a+r(1,45)*k,d+r(1,6)*k,r(.4,1.8)*k,'#aa7d55')
  }
  if(!loose) return
  at(cx+25*k,cy+11*k,k,()=>{
    oval(2,4,51,6,'#463a3e9e',-.12)
    for(let j=0;j<48;j++){
      const a=r(-54,-38),p=r(-10,8)
      line(a,p, r(38,57),p*.82+r(-6,5),pick(['#4b3327','#ac6432','#d59040','#ffd28a']),1.3)
    }
    for(const a of [-24,19]){
      line(a,-10,a+3,7,ink,3)
      line(a,-10,a+3,6,'#d2984d',.7)
    }
    cut(-26,-8,44,-9,4,paper,-3)
  },-.18)
}

export function accretion(b,{state,signals},unroll) {
  const {lee}=signals
  const {cut,path,c}=b
  const job=state.task
  if(job&&unroll>0&&state.bays[job.i]===null){
    const i=job.i, a=stakes[i],z=stakes[i+1]
    const [x,y,h]=a, [xx,yy]=z
    c.save()
    c.beginPath()
    if(i<7)c.rect(x-2,y-h-50,Math.max(1,(xx-x+3)*unroll),h+80)
    else c.rect(x+7,y-h-40,(xx-x-8)*unroll,h+70)
    c.clip()
    screen(section(b,i),a,z)
    c.restore()
    stake(section(b,100+i),a,i,true)
  }
  for(let i=lee.length-1;i>=0;i--){
    if(!lee[i])continue
    const a=stakes[i],z=stakes[i+1], f=lee[i]
    // Accumulate a lip of snow, then let the downwind end spread.
    c.save()
    c.globalAlpha=clamp(f*4)
    const [x,y,h]=a, [xx,yy]=z
    if(i<6){
      drift(b,a,z,i,f)
      cut(x+.08*h,y,xx+.15*h+f*.37*h,yy+h*.09,h*f*.15,'#f6ecdb',-.11*h)
    }else{
      // Short drifts sit on the seaward side of the distant turn.
      const x1=x+h*.031
      const y1=y-6
      const toX=x1+h*(.2+.47*f)
      cut(x1,y1,toX,y1+5,h*f*.17,'#d5e0dd',-h*.08)
      cut(x1,y1-3,toX+9,y1+7,h*f*.08,'#fff0d4',-h*.16)
    }
    c.restore()
  }
  const bridge=Math.min(...lee.slice(0,5))
  if(bridge>0){
    c.save()
    c.globalAlpha=bridge
    path('M-330 1012 Q-5 760 208 738 Q297 731 466 660 C554 637 569 645 661 594 C542 668 475 673 419 696 Q498 678 561 669 C413 712 281 769 153 782 Q66 794 -330 1012Z',
      b.grad(625,824,'#f6eed6','#e2e4d8','#b2c9d7'))
    cut(239,739,407,685,7,'#fcf4dc',0)
    cut(448,673,653,605,7,'#faf0d4',17)
    path('M-320 923 C-104 814 66 749 98 750 Q175 747 208 746 Q55 779 -320 923Z','#f8edd6')
    c.restore()
  }
}
