import { paints, mix, blend } from './oil.js'
import { edge } from './city.js'

const lamp = '#ffde8a', frost = '#fef0d0', ink = '#292937'
const blue = '#48465c', char = '#443038', gold = '#d8985e'
const coats = ['#43303a','#1d2940','#322e37','#4d4352','#282639','#3a4b58','#78524c','#3f3c52','#272334','#453e49','#977359']
const snow = ['#ecd1b7','#dcbdac','#fff1cf','#ecc69e','#b7a2a6','#b2adb2','#eacdbd']

// A few near-black marks do the work of a winter coat. Keep different
// weights to a family group and leave the snow showing between their feet.
export function person(p,x,y,h,shade=0,colour,shadow=true) {
  const {r,mark,dot} = p
  const s=h/14
  const tint = c=>blend(c,'#e6c3a4',shade)
  const c = tint(colour || (r()<.055?'#b25033':p.pick(coats)))
  const spread = r(.42,1.86)*s, lean = r(-.82,.88)*s
  const w=r(3.2,5.4)*s
  if(shadow) mark(x+2*s,y,-h*r(.35,1.42),h*.2,s*2.08,tint('#57516a'),.52)
  mark(x-spread,y,spread,-s*6,s*1.33,tint(ink),.96)
  mark(x+spread,y,-spread,-s*5,s*1.18,tint(ink),.95)
  mark(x,y-s*3,lean,-s*8,w,c,.98)
  dot(x+lean,y-s*10,w*.87,s*2.89,c)
  if(r()<.4) mark(x-s*2,y-s*3,s*5,-.85*s,3*s,c,.94)
  dot(x+lean,y-s*12.2,s*2.3,s*3.25,tint('#312a35'))
  mark(x+lean+s*1.05,y-s*12.5,-.22*s,s*1.52,s*1.27,r()<.66?'#c88a63':frost,.95)
  const cap = r()<.13?p.pick([frost,'#a14b35',gold]):tint(ink)
  mark(x+lean-s*1.82,y-s*13.1,3.7*s,-.2*s,r(.86,2.16)*s,cap)
  mark(x+lean+w*.4,y-s*10,s*.58,r(2.8,6)*s,s*.9,tint(r()<.64?'#c88d60':frost),.69)
  if(r()<.15) mark(x+lean-s*2.4,y-s*10,s*4.2,s*.14,s*1.1,r()<.5?gold:'#d8c5b2')
}

export function tree(p,x,y,h,fog=0) {
  const {r,n,pick,line,mark} = p
  const s=h/100
  const tint = c=>blend(c,'#efc89d',fog)
  const trunk = tint(pick(['#3d303b','#292936','#493642','#45323b']))
  const wood = tint('#6e524c')
  const branch = (xx,yy,ang,len,w,depth) => {
    const dx = Math.sin(ang)*len, dy=-Math.cos(ang)*len
    const mx = xx+dx*.57+n()*len*.12, my=yy+dy*.6
    const X=xx+dx, Y=yy+dy
    line([xx,yy,mx,my,X,Y],w,depth>1?trunk:wood,r(.65,1))
    if(depth>2 || r()<.19) mark(mx+w*.42,my,X-mx,Y-my,Math.max(.7,w*.26),r()<.42?frost:'#c28b60',.7)
    if(depth===0) {
      for(let i=0;i<3;i++) mark(X+n()*4*s,Y+n()*4*s,dx*r(.24,1),dy*r(.4,1.5),s*r(1,3.7),pick([frost,wood,wood,trunk,'#987367']),r(.15,.62))
      return
    }
    const count = depth===4? 4: (r()<.12?3:2)
    for(let j=0;j<count;j++) {
      const f=(j===0?1:r(.64,1.06))
      branch(xx+dx*f,yy+dy*f,ang*.74+(j%2===0?-1:1)*r(.09,.89),len*r(.55,.94),Math.max(w*r(.48,.72),s*.38),depth-1)
    }
  }
  mark(x-5*s,y,9*s,-s,4*s,trunk)
  mark(x,y,0,-h*.18,5*s,trunk)
  const dx=n()*3*s
  branch(x+dx,y-h*.14,r(-.18,.18),h*.28,4.1*s,4)
  for(let i=0;i<75;i++) {
    const u = n()*h*.193, v = n()*h*.134
    if(Math.abs(u)>.42*h) continue
    mark(x+u,y-h*.74+v,s*r(-4,5),-s*r(3,12),r(1,4)*s,pick([trunk,wood,'#bf8a55',frost]),r(.11,.54))
  }
}

function lampPost(p,x,y,h,fog=.1) {
  const {dot,mark,glow} = p
  const s=h/40
  const c=blend(ink,'#e3c2a3',fog)
  mark(x,y,.33*s,-h,1.53*s,c)
  dot(x,y-s*4,3*s,8*s,c)
  dot(x,y-h,5.1*s,8*s,c)
  mark(x-s*3,y-h-3*s,s*6,.5*s,1.7*s,c)
  dot(x,y-h-4.3*s,2*s,4*s,c)
  glow(x,y-h,8*s,8*s,lamp,.5)
  dot(x+.27*s,y-h,s*3.18,s*4.2,'#fff1ab')
}

export function boulevard(g,seed) {
  const p=paints(g,seed+35)
  const {r,n,pick,mark,dot,poly,box,line,glow,grad} = p
  const band = (a,b,c) => {
    const shape = []
    for(let x=-80;x<=1380;x+=10) shape.push(x,edge(x)+a(x))
    for(let x=1380;x>=-80;x-=10) shape.push(x,edge(x)+b(x))
    poly(shape,c)
  }
  const s = x=>.4+Math.abs(900-x)*.00076
  const high = x => -s(x)*31, base=x=>-s(x)*74
  band(base,high,grad(0,0,1300,0,[[0,'#b99e9c'],[.64,'#f2d4b1'],[1,'#dbb9a3']]))
  // Distant line of roofed stalls in front of the street.
  for(let x=-40;x<1290;) {
    const u = s(x)
    const w = r(18,66)*u
    const y = edge(x)-72*u
    if (r()<.74) {
      box(x,y-u*9,w,u*11,blend(pick(coats),'#d3ab90',1.01-u*.72))
      mark(x,y-u*9,w,-w*.13,4*u,pick([frost,'#cf7849','#efd1ad']))
      for(let i=0;i<4;i++) dot(x+r()*w,y-u*4,1.63,5*u,lamp,.89)
    }
    x+=w+2
  }
  for(let i=0;i<2200;i++) {
    let x=r(-40,1320), y=edge(x)-s(x)*r(29,68)
    mark(x,y,r(1,19),r(-3,2),r(.6,3.4),pick([...snow,blue]),r(.32,.76))
  }
  for(let i=0;i<242;i++) {
    const x=r(-2,1286)
    person(p,x,edge(x)-s(x)*r(39,65),s(x)*r(11,21),.52-.37*s(x))
  }
  for(let x=-14;x<1320;x+=r(41,105)*s(x)) {
    const y=edge(x)-s(x)*r(34,49)
    if(x>762 && x<951) continue
    tree(p,x,y,r(59,105)*s(x),.6-.42*s(x))
    if(r()<.47) lampPost(p,x+s(x)*19,y+s(x)*6,s(x)*38,.51-s(x)*.28)
  }
  band(high,()=>0,grad(84,0,1268,0,[[0,'#574a58'],[.49,'#877478'],[.69,'#ab8a77'],[1,'#736471']]))
  for(let i=0;i<2640;i++) {
    let x=r(-40,1320), y=edge(x)-s(x)*r(1,31)
    const col=pick([gold,'#5c4751','#715a62','#e99959',blue,frost,'#987275'])
    mark(x,y,r(1,12),r(-3,2),r(1,5),col,r(.15,.52))
  }
  band(x=>high(x)-3,x=>high(x)+1,'#edccaa')
  for(let x=-10;x<1310;x+=r(14,34)) {
    const d = s(x), y=edge(x)+high(x)
    dot(x,y-3*d,3*d,9*d,blue,.8)
    mark(x,y+3*d,.6*d,25*d,3*d,blue,.47)
    mark(x+4*d,y+4*d,0,17*d,2*d,gold,.5)
  }
  for(let x=-35;x<1300;x+=r(3,11)) {
    const y=edge(x)
    mark(x,y-1,r(7,26),r(-4,3),r(2,5),pick([blue,ink,'#947470',frost]),r(.46,.91))
    mark(x,y+3,r(4,29),r(-4,2),r(.5,4),pick(snow),r(.37,.94))
  }
  glow(831,231,310,69,'#ffdeaa',.52)
}

// A landing is a broad snow cap on dark piles, with stairs back up
// through the quay. Its near corner is also a route endpoint.
export function wharf(g,seed,x,w,d,open) {
  const p = paints(g,seed+Math.round(x)*8)
  const {r,n,pick,mark,dot,box,poly,line} = p
  const y=edge(x), a=x+d, b=y+w*.62, e=w*.5
  const s=w/100
  const dark = open?'#514551':'#433a47'
  poly([x-e,y-8,x+e,y-10,a+e,b-8,a+e,b+6,a-e,b+11,x-e,y],dark)
  poly([x-e,y-7,x+e,y-10,a+e,b-8,a-e,b-3],open?'#c4997f':'#a98c83')
  for(let j=0;j<18;j++) {
    const t=j/18
    mark(x-e+d*t,y-8+w*t*.65,w,-5,2,pick(snow),r(.3,.8))
  }
  for(let q=0;q<2;q++) {
    const off=(q===0?-e:e)
    line([x+off,y-14,a+off,b-11],1,dark)
    for(let j=0;j<=5;j++) {
      const t=j/5
      dot(x+off+d*t,y-8+w*t*.62,3*s,18*s,dark)
    }
  }
  for(let k=0;k<10;k++) {
    const px=a-e+w*k/9
    dot(px,b+1-(px-a)*.05,4*s,24*s,dark)
    dot(px,b-9-(px-a)*.05,4*s,3*s,frost)
    mark(px-1,b+12,2,5,2,dark,.59)
  }
  const left = x-w*.21
  poly([left-13,y-31*s,left+22,y-34*s,left+49,y-3,left+7,y-1],blue)
  for(let i=0;i<11;i++) mark(left-13+2*i,y-31*s+(31*s-3)*i/11,36,-2,s*1.49,pick(snow),.84)
  for(let i=0;i<24;i++) {
    const xx=x+r(-52,86)*s
    person(p,xx,edge(xx)-s*r(29,44),r(12,19)*s,.25)
  }
  // A tiny ochre booking shed and the semaphore.
  const bx=x+12*s, by=y+11*s
  box(bx,by-22*s,32*s,22*s,'#9a4b34')
  box(bx,by-22*s,11*s,22*s,'#543944')
  mark(bx-3*s,by-22*s,37*s,-2*s,7*s,dark)
  mark(bx-2*s,by-24*s,35*s,-3*s,3*s,frost)
  dot(bx+19*s,by-14*s,7*s,7*s,lamp)
  dot(bx+28*s,by-8*s,6*s,16*s,dark)
  const xx=a+e*.65
  mark(xx,b-13*s,0,-s*61,1.7*s,ink)
  lampPost(p,a-e*.88,b-6*s,s*45,.12)
}
