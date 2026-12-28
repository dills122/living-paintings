import {brush,mix,clamp,tau} from './paint.js'
import {wagon} from './rampart.js'
import {sack} from './mill.js'
import {step} from './world.js'

const black='#161517'
function route(t,waypoints) {
  for(let i=1;i<waypoints.length;i++){
    const [t1,x1,y1]=waypoints[i-1], [t2,x2,y2]=waypoints[i]
    if(t<=t2) {
      const u=step(t1,t2,t)
      const speed=4*u*(1-u)
      return [mix(x1,x2,u),mix(y1,y2,u),Math.sign(x2-x1)||1,speed]
    }
  }
  return [0,0,1,0]
}

function walker(b,x,y,face,speed,size,phase,task,still=false) {
  const {c,poly,line,oval,box,lamp,glow,drag}=b
  const stride=phase*.177
  const bend=still?0:Math.sin(stride)*speed
  const gait=still?0:Math.cos(stride)*speed
  const load=task==='porter'
  c.save()
  c.translate(x,y)
  c.scale(size*face,size)
  oval('#12101178',1,1,12,3)
  poly('#1a121053',-6,-2,6,-2,-6*face+7,16,-11*face-9,22)
  for(let j=-1;j<=1;j+=2) {
    const knee=j*(1+4*bend)+2*gait*gait
    const foot=j*(2+9*bend)
    const h=-2-3*Math.max(0,gait*j)
    line('#151313',4.3,2*j,-19,knee,-11,foot,h)
    line('#131315',3,foot-1,h,foot+4,h)
  }
  c.translate(0,Math.abs(bend)*1.6)
  const lean=load?3:1
  poly(black,-8,-14,-5,-32,-6+lean,-39,lean+1,-43,6+lean,-39,6,-28,8,-14,1,-16)
  oval('#211b18',lean+1,-45,4.2,6,.16)
  poly('#402315',lean+4,-46,lean+7,-43,lean+4,-42)
  oval('#171718',lean,-48,7,1.8,-.11)
  box(black,lean-4,-52,8,5)
  line('#87502b',1.25,lean+4,-46,lean+5,-42)
  if(load) {
    c.save()
    c.translate(-21,-60)
    c.rotate(-.54)
    c.scale(.72,.73)
    c.translate(-1309,-491)
    sack(b)
    c.restore()
    line('#1c1714',5,5,-36,8,-30,15,-43)
    line('#a9723f',1.3,9,-29,16,-43)
  } else if(task==='light') {
    const dx=12+gait*2,dy=-27+2*bend
    line('#171517',4,1,-37,6,-27,dx,dy)
    line('#ae7540',1,5,-26,dx,dy+2)
    line('#251913',1.4,dx,dy,dx-bend*3,dy+8)
    box('#332015',dx-4-bend*3,dy+5,8,11)
    lamp(dx-bend*3,dy+10,3.2)
    glow(dx,-2,55,22,[248,123,38],.33)
    for(let i=0;i<16;i++) drag('#e6923a74',dx-8+Math.sin(i)*8,i*1.4,8+Math.cos(i)*4,1.6)
  } else if(task==='cart') {
    line(black,4,3,-36,9,-22,17,-17)
  } else {
    line('#261b17',4,-1,-36,2-5*bend,-25,1-9*bend,-18)
  }
  c.restore()
}

export function carriers(c,seed,s,reduced) {
  const b=brush(c,seed^33902)
  const {sec,stock}=s
  const empty=stock===0
  const travel=empty ? step(728,942,sec)
    : (stock===5 && sec>=960 ? 1-step(960,1160,sec) : 0)
  if(travel<.99) {
    const dx=travel*490, dy=travel*119
    c.save()
    b.path([497,792,963,718,962,874,790,875,512,973,499,888])
    c.clip()
    c.translate(-dx,dy)
    wagon(brush(c,seed^321),stock,-dx/18)
    if(travel>0 || empty) {
      walker(b,784,839,empty?-1:1,1,1,dx,'cart',reduced)
    }
    c.restore()
  }
  const [x,y,face,speed] = route(sec,[
    [0,1286,818],[85,1260,822],[243,1078,829],[332,1108,805],
    [415,1118,804],[560,1054,832],[652,924,824],[668,924,824],
    [780,1289,820],[799,1289,820],[890,1223,833],[1045,1137,818],[1164,1286,818],[1200,1286,818]
  ])
  const scale=1.04+(y-810)*.004
  walker(b,x,y,face,speed,scale,x+2*y,sec>=668 && sec<799?'porter':'walk',reduced)
  // A second worker takes a lamp up the shaft ladder during the stoppage.
  if(s.repair<1) {
    const [u,v,dir,pace] = route(sec,[
      [0,678,881],[152,886,853],[253,1049,836],[397,1157,821],[497,1261,827],
      [591,1084,853],[739,865,845],[884,929,842],[1100,865,845],[1200,678,881]
    ])
    const transfer=s.repair
    if(transfer>.01) c.globalAlpha=1-transfer
    walker(b,u,v,dir,pace,.97,u+2*v,'light',reduced)
    c.globalAlpha=1
  }
}

export function mending(c,seed,s,reduced,front) {
  if(s.repair<=0) return
  const {line,box,poly,oval,glow,lamp,drag}=brush(c,seed^1998)
  const climb=step(775,905,s.sec)-step(926,1137,s.sec)*.94
  const x=mix(888,998,climb)
  const y=mix(796,634,climb)
  c.save()
  c.globalAlpha=s.repair
  if(!front) {
    glow(x-14,y-34,203,176,[255,156,44],.74)
    glow(951,712,82,155,[255,178,71],.67)
    glow(927,803,160,81,[255,109,12],.67)
    for(let i=0;i<35;i++) drag('#ffb94e69',905+Math.sin(i*4)*39,805+i*1.5,12,2)
  } else {
    const rise=s.repair
    const X=mix(786,1016,rise),Y=mix(801,573,rise)
    for(const k of [-14,14]){
      line('#2a1913',4.8,855+k,843,X+k,Y)
      line('#d29656',1.6,856+k,843,X+k+1,Y)
    }
    for(let i=0;i<17;i++){
      const l=mix(855,X,i/17),h=mix(843,Y,i/17)
      line('#231a18',3.7,l-14,h,l+14,h)
      line('#dca861',1.4,l-14,h-1,l+14,h-1)
    }
    const hand=reduced?0:Math.sin(.0034*s.elapsed)
    const foot=reduced?0:Math.sin(climb*tau*6)
    const lean=x-9+hand*1.6
    line(black,6,x-5,y-16,x-20,y-10,x-13,y+4*foot)
    line(black,6,x,y-16,x+2,y-10,x+6,y+4-4*foot)
    poly('#281d19',x-18,y-13,x-14,y-39,lean,y-48,x+3,y-38,x+5,y-15)
    oval('#221916',lean,y-49,6,7)
    oval('#312019',lean,y-52,9,2)
    line('#e2a664',1.4,lean-4,y-53,lean-6,y-46)
    line('#281916',5,x-3,y-38,x-19,y-34,x-22+hand*6,y-52+hand*5)
    line('#eead60',1,x-20,y-32,x-24+hand*6,y-52+hand*5)
    // The spare bolt of red sacking appears here before it reaches the sail.
    poly('#b23d22',x-30,y-42,x-19,y-47,x-19,y-16,x-34+hand*2,y-7)
    line('#ef9156',1.5,x-30,y-42,x-33+hand*2,y-11)
    box('#322513',x-44,y-31,12,16)
    lamp(x-38,y-23,5.7)
    glow(x-25,y-31,90,81,[251,123,21],.42)
    lamp(925,792,5.4)
  }
  c.restore()
}
