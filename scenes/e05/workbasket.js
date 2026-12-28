import {tau} from './paint.js'
import {pearl} from './dress.js'

const {cos,sin,min,max,floor}=Math
export function ramp(a,b,x){
  const r=max(0,min(1,(x-a)/(b-a)))
  return r*r*(3-2*r)
}
const dyes={
  madder:'#b23f2a', willow:'#53836a', indigo:'#264768',
  apricot:'#da733c', mulberry:'#87354c', cornflower:'#4779a5',
  butter:'#e5b158', brick:'#963d2c', juniper:'#244f50', linen:'#f7daa2'
}

// Four bursts of sewing with a pause to turn the cotton. Express the
// integral in complete turns so the machine parks with its needle down.
export function feed({state,signals},reduced) {
  const t=signals.progress
  const cuts=state.project?.kind==='sleeve'
  const turns=cuts ?
    6*ramp(.19,.40,t)+6*ramp(.419,.634,t)+5*ramp(.717,.90,t) :
    5*ramp(.013,.207,t)+6*ramp(.248,.473,t)+6*ramp(.49,.716,t)+5*ramp(.746,.944,t)
  return {
    angle:reduced?0:turns*tau,
    sewn:turns/(cuts?17:22),
    advance:cuts||reduced ? 0 : ramp(.76,1,t),
    reduced,
    handling:cuts?1-ramp(.014,.082,Math.min(Math.abs(t-48/270),Math.abs(t-185/270))):0
  }
}

export function openSleeve(p) {
  const {F,S,L,dash,clip,R}=p
  const d='M316 429 Q363 417 397 437 Q440 459 478 464 Q513 468 540 502 L583 498 Q607 526 606 554 L565 564 Q535 581 492 564 Q421 532 365 487 Q324 464 316 429'
  const strip=F(d,L(432,463,407,524,'#e2dcaf','#b6c6bb','#8ba6a4'))
  clip(strip,()=>{
    for(let y=360;y<657;y+=17){
      S('M305 '+y+' q126 79 313 95','#174a80bd',8.8)
    }
    for(let x=189;x<645;x+=18) {
      S('M'+x+' 408 q4 72 -82 171','#1b4d7eac',9)
    }
    for(let i=0;i<24;i++){
      const x=R(330,600)
      S([x,430,x-67,575],'#fff6b531',1.1)
    }
    F(strip,L(389,449,541,559,'#fdac4143','#dcecbd39','#0928449c','#e2c8772f','#0c243e80'))
    S('M424 458 Q415 487 398 489 M535 498Q501 522 488 551','#c8e0d884',5)
    S('M429 461 Q418 496 401 505 M549 496Q509 518 498 559','#1b2e467f',9)
    dash(d,'#f9dbacba',4,[3,5])
    S('M496 543 Q551 530 543 502','#0f1f3773',7)
  })
  F('M553 501 Q582 530 576 565 L612 555 Q615 525 589 490 Z',
    L(570,492,598,564,'#aebfb1','#fceec5','#e2d7aa','#809590'),'#5d6c6c',2.2)
  dash('M588 494 Q613 525 609 554','#ffffc7',3,[3,4])
  dash('M558 502 Q579 528 579 563','#786953',1.5,[3,3])
  pearl(p,593,538,10)
}

// The warp follows a single line from the presser foot, over the
// near edge of the table. The weft rolls with the folds in the cotton.
// Both sides of each seam evaluate to the same points as the strip moves.
const rail=[
  [416,464,26],[297,451,27],[203,485,33],[162,560,33],
  [130,646,36],[106,743,37],[95,850,39]
]
function ribbon(t,u){
  const i=min(5,max(0,floor(t))),a=t-i
  const A=rail[max(0,i-1)],B=rail[i],C=rail[i+1],D=rail[min(6,i+2)]
  const sample=j=>{
    const m=(C[j]-A[j])*.5,n=(D[j]-B[j])*.5
    const q=C[j]-B[j]
    return B[j]+a*(m+a*((3*q-2*m-n)+a*(m+n-2*q)))
  }
  const left=sample(0),top=sample(1)
  const roll=.76*sin(9*t)+1.1*sin(5*t+u)
  const turn=tau/4*ramp(.45,3.4,t)+.13*sin(2.7*t)
  const side=u*sample(2)
  return [left+side*sin(turn)+roll,top+side*cos(turn)+1.74*roll+2*sin(u*4+t)]
}

function sewBlock(p,work,t,n,opacity){
  const {group,c,F,E,S,L,dash}=p
  const point=(u,v)=>ribbon(t+.5+v*.5,u)
  const [x,y]=point(0,0)
  const bounds=[]
  for(let i=0;i<=13;i++)bounds.push(...point(-1,i/6.5-1))
  for(let i=0;i<=13;i++)bounds.push(...point(1,1-i/6.5))
  bounds.push(bounds[0],bounds[1])
  group(()=>{
    c.globalAlpha=opacity
    group(()=>{
      c.translate(3,5)
      F(bounds,'#40132173','#37192a38',4)
    })
    const edge=dyes[work.trim]
    F(bounds,'#e5c280','#7e422b',3)
    for(let i=0;i<n;i++){
      const angle=i*tau/8+.34
      const tip=(r,s)=>point(r*cos(angle+s),r*sin(angle+s))
      const shape=[x,y,...tip(.465,-tau/16),...tip(.867,0),...tip(.465,tau/16),x,y]
      const ink=i%2?dyes[work.print]:(work.usesCheck?'#4674a0':edge)
      F(shape,ink,'#674025b5',1.4)
      S(shape.slice(0,6),'#fff2b67e',1.1)
      for(let j=0;j<4;j++) {
        const mid=tip(.22+.137*j,.06*sin(17*j+i))
        E(...mid,1.5,1.2,'#ffeaa58a',angle)
      }
    }
    E(x,y,3,3,'#eeac56')
    S(bounds,edge+'8a',2.6)
    dash(bounds,'#fff8c6b8',1.8,[2.6,4.2])
    F(bounds,L(x-30,y-19,x+33,y+26,'#fff2852c','#4720352c','#ffe38d25','#36273374'))
    for(let i=0;i<36;i++){
      const u=.91*sin(17*i),v=.95*cos(23*i)
      S([...point(u,v),...point(u+.044,v+.071)],i%2?'#27404740':'#ffdf985f',1.68)
    }
  })
}

export function binding(p,{state,signals},{advance,sewn}){
  const {project,hem}=state
  for(let i=hem.length-1;i>=0;--i){
    const t=i+1+advance
    sewBlock(p,hem[i],t,8,(1-ramp(4,4.96,t))*(.72-.35*ramp(1.7,4.4,t)))
  }
  if(project?.kind==='border'){
    const n=min(8,1+floor(sewn*9.3))
    sewBlock(p,project,advance,n,ramp(0,.04,signals.progress)*(1-.28*advance))
  }
}

export function piecework(p,frame,feed,cache){
  const {state,signals}=frame, {project}=state
  const {c,S,stain,group,dash}=p
  const {angle,sewn,advance}=feed
  if (state.blueScraps) {
    c.drawImage(cache.scrap,792,515)
    if(state.blueScraps===2) group(()=>{
      c.translate(886,565); c.rotate(-.51); c.drawImage(cache.scrap,-69,-45)
    })
  }
  if(state.sleeve==='dress')c.drawImage(cache.sleeve,1080,192)
  if(state.pearl==='star') {
    c.drawImage(cache.diamond,388,582)
    p.E(481,664,3.3,1.8,'#fff9db',-.28)
  } else c.drawImage(cache.basting,380,570)
  c.drawImage(cache.strip(frame,feed),40,404,396,480)
  if(state.sleeve==='underFoot'){
    group(()=>{
      const t=signals.progress
      c.globalAlpha=ramp(48/270,.208,t)*(1-ramp(.667,185/270,t))
      const slide=feed.reduced ? 0 : 12-25*ramp(.20,.66,t)
      c.translate(slide,.39*slide+.6*sin(angle))
      stain(469,521,194,47,'#372340bf',.37)
      c.drawImage(cache.cuff,304,400)
      c.setLineDash([4,4])
      S([376,462,377+237*sewn,463+91*sewn],'#ffe3a3',2.4)
    })
  }
  if(!project || project.kind==='sleeve'&&state.sleeve!=='underFoot'){
    S('M378 457 Q378 479 426 490 C458 496 473 448 504 465 Q519 477 499 495 Q481 508 464 484','#842421bc',1.4)
    S('M391 479 Q415 488 430 488 M472 466 Q504 452 508 478','#ed724ca3',1.5)
  }else{
    S([377,458,376+2*cos(angle),473,345-82*advance,476+sin(angle)],'#ad4324e0',1.65)
    dash([377,458,378,447,356,445,302,464],'#fff0b6bc',2,[3,4])
  }
}

// Keep the previous thread on a little bobbin beside the open shears.
// The colour on the spindle is also the colour stitched into this block.
export function winding(p,name,radius,spare=false){
  const {F,E,L,S,R,group,c}=p
  const thread=dyes[name],r=radius
  group(()=>{
    if(spare){
      c.translate(929,563)
      c.rotate(1.12)
      c.scale(.73,.77)
      E(0,24,22,9,'#4b3021',0,'#c38647',3)
      E(0,20,21,7,'#98683b')
    } else c.translate(648,199)
    F('M-'+r+' -22 Q0 -16 '+r+' -22 L'+r+' 22 Q0 29 -'+r+' 22Z',thread,'#37272598',1.8)
    F('M-'+r+' -22 Q0 -16 '+r+' -22 L'+r+' 22 Q0 29 -'+r+' 22Z',
      L(-r,0,r,0,'#efb7726f','#ffd07917','#27142924','#13121b8a','#3a223a60'))
    for(let i=0;i<35;i++){
      const y=R(-20,19)
      S('M-'+r+' '+y+' q'+r+' 5 '+(r*2)+' '+R(-3,4),
        i%3?'#ffdc8463':'#291224a3',R(.6,1.3))
    }
    S('M-'+r+' -12 Q6 3 '+r+' 6','#ffdc8a88',1.5)
    S([-r,-21,-r+1,8],'#ffe498ac',2)
    if(spare){
      E(0,-23,22,9,'#502824')
      E(0,-27,22,10,L(-20,-28,21,-24,'#94623a','#d6a558','#865031'))
      E(0,-27,9,4,'#2e2322')
      S([-16,-32,4,-35],'#ffe4a5',3)
    }
  })
}

export function cottonThread({S,stain,c,group},state,feed,cache){
  const {thread,bobbin,project}=state
  const wound=project ? feed.sewn : (state.stars ? 1 : 0)
  const lift=4*(1-cos(feed.angle))
  const width=21-Math.floor(wound*7)
  c.drawImage(cache.spindle(thread,width),617,160)
  const line=new Path2D()
  line.moveTo(649-width,196+.24*lift)
  line.quadraticCurveTo(545,191+.57*lift,436,230)
  S(line,'#4a1e1a8c',2.8)
  S(line,dyes[thread],1.8)
  S([509,209+.28*lift,549,201+.34*lift],'#fff1b376',1.1)
  if(bobbin && !state.blueScraps) {
    stain(937,583,76,21,'#1e1016b8',-.18)
    S('M920 563 Q918 599 875 594 C851 586 841 621 878 605 Q914 583 941 615',dyes[bobbin]+'bd',1.6)
    c.drawImage(cache.spindle(bobbin,14,true),887,519)
  }
}
