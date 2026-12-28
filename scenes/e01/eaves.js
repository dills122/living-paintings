import {brush, mix, tint, clamp} from './paint.js'
import {brickwork} from './mill.js'

const tar='#101317'
function chimney(b,x,y,s,pots=2) {
  const {c,r,line,box,oval,poly,grad,drag}=b
  c.save(); c.translate(x,y); c.scale(s,s)
  const w=20*pots+8
  brickwork(b,[0,0,w,6,w,163,1,171],[26,28,28],7)
  brickwork(b,[w,6,w+17,1,w+16,158,w,163],[50,47,39],7)
  poly(grad(0,22,0,148,'#0e141655','#0a101297'),-1,1,w+16,2,w+16,159,w,166,0,170)
  for(let j=0;j<4;j++){
    const top=6+j*4
    line('#101315',4,-5+j,top-5,w,top,w+21-j,top-4)
    line('#5c5d4b',.95,w,top,w+18,top-4)
  }
  poly('#252a29',-6,1,w,6,w+21,1,w+1,-6)
  line('#877c62',1.45,0,1,w,6,w+21,1)
  for(let i=0;i<pots;i++){
    const X=17+i*20, Y=r(-50,-23)
    poly(grad(X-8,0,X+8,0,'#111416','#1e1e1b','#3e372b','#19191a'),X-9,1,X-6,Y,X+8,Y,X+9,3)
    box('#181919',X-8,Y,17,5)
    oval('#0d1417',X,Y,9,2.3)
    line('#a39c7580',1,X+7,Y+4,X+8,0)
    line('#4b4536',1,X-8,Y+3,X+7,Y+4)
  }
  for(let j=0;j<164;j++) drag('#81806619',r(-1,w),r(12,129),r(1,10),r(.4,1.7),.1)
  c.restore()
}

function slate(b, points, base, count, shine, light) {
  const {poly,grad,r,line,clip,drag}=b
  const [x,y,u,v,X,Y,U,V]=points
  poly(grad(x,y,U,V,tint(base,-9),tint(base,5),tint(base,-6)),...points)
  // Each row narrows independently towards the far edge of the roof.
  clip(points,()=>{
    for(let k=0;k<count;k++) {
      const t=k/count
      const x0=mix(x,U,t), x1=mix(u,X,t), y0=mix(y,V,t), y1=mix(v,Y,t)
      const slope=(y1-y0)/(x1-x0)
      const dh=(V-y)/count,du=(Y-v)/count
      const dy=(U-x)/count, dv=(X-u)/count
      const widths= Math.ceil((x1-x0)/((dh+du)*.52))
      line('#050d117d',1.4,x0,y0,x1,y1)
      for(let j=0;j<widths;j++) {
        const f=j/widths,g=(j+1)/widths
        const a=mix(x0,x1,f), h=mix(y0,y1,f), A=mix(x0,x1,g), H=mix(y0,y1,g)
        const d=mix(dy,dv,f), D=mix(dh,du,f)
        const wet = Math.max(0,1-Math.abs(a-shine)/155)
        poly(tint(base,r(-9,4)+wet*r(1,16)),a+.5,h+1,A-.8,H+1,A+d,H+D-.6,a+d+.2,h+D-.7)
        line('#0c111348',r(.8,1.5),a,h+1,a+d,h+D-1)
        drag(tint([148,157,134],0,(r(.03,.24)+wet*.3)*r(.27,1)),a+d,h+D-1,A-a,r(.7,2.6),slope)
        if(r()<.16+wet*.3) {
          drag(tint([161,179,158],0,r(.07,.28)),a+d*.73,h+D*.75,(A-a)*r(.2,1.2),r(.8,2.2),slope)
        }
      }
    }
    if(light) {
      const [lx,ly]=light
      b.glow(lx,ly,119,122,[221,93,16],.38)
      for(let j=0;j<300;j++){
        const X=lx+(r()+r()+r()-1.5)*56, Y=ly+r(0,104)
        drag(tint([255,149,55],r(-16,27),r(.11,.49)*clamp(1-(Y-ly)*.008)),X,Y,r(2,17),r(.6,3),r(-.09,.29))
      }
    }
  })
  line('#0d1214',6,x,y,u,v)
  line('#787c69',1.35,x,y-3,u,v-3)
  line('#0c1014',7,U,V,X,Y)
  line('#79786197',2,U,V-3,X,Y-3)
}

function dormer(b,x,y,s,lit) {
  const {c,line,grad,box,poly,glow,r,drag}=b
  c.save(); c.translate(x,y); c.scale(s,s)
  poly('#0c101567',-52,6,62,9,85,18,-98,41)
  poly('#12171a',-40,0,-48,-54,-2,-104,36,-54,42,8)
  poly('#202020',-36,1,-36,-52,0,-95,34,-52,35,5)
  poly('#181616',-40,0,-43,-66,-6,-107,38,-59,40,7,31,6,30,-49,-5,-88,-33,-55,-32,3)
  poly('#232d32',-54,-53,-4,-109,41,-90,77,-54,38,-49,-3,-95,-49,-50)
  poly('#151719',39,-48,77,-55,73,-31,39,7)
  for(let i=0;i<7;i++) line('#a4a8854c',1,-4+i*6,-107+i*8,39+i*4,-88+i*6)
  line('#0b1014',5,-55,-51,-4,-109,43,-48,81,-53)
  line('#728176',1.6,-56,-52,-4,-112,44,-49,82,-54)
  box(tar,-28,-56,55,62)
  if(lit) {
    glow(-6,-17,140,160,[255,111,28],.24)
    box(grad(0,-53,6,0,'#824120','#e68532','#ffc460','#bd571a'),-22,-49,43,47)
    for(let i=0;i<60;i++) {
      const X=r(-21,19)
      line('#59231139',r(.6,2.1),X,-48,X+r(-2,2),r(-35,-2))
    }
    poly('#542818bf',-22,-49,-11,-49,-16,-22,-13,-2,-22,-2)
    poly('#6928109e',13,-48,21,-48,21,-2,18,-2)
    for(const h of [-34,-19]) line('#4d2216',2,-23,h,21,h)
    for(const X of [-11,0,11]) line('#481e12',X===0?4:1.7,X,-51,X,-1)
    glow(-1,-21,60,64,[255,135,20],.28)
  } else {
    box('#1f282a',-22,-48,44,22)
    line(tar,4,0,-50,0,1)
  }
  for(let j=0;j<150;j++) drag('#c6c98920',r(-17,22),r(-75,-58),r(2,7),1,.08)
  line('#100f0e',6,-43,2,41,7)
  line(lit?'#a26a3b':'#474638',1.75,-43,0,41,4)
  c.restore()
}

function tenement(b,x,y,w,s,light) {
  const {c,poly,box,grad,glow,line,r}=b
  c.save(); c.translate(x,y); c.scale(s,s)
  const wall=[0,5,w,21,w,358,0,358]
  brickwork(b,wall,[33,34,31],11)
  poly(grad(0,0,0,236,'#0c1012cd','#0a0e1033','#0e1012c9'),...wall)
  for(let i=0;i<4;i++) for(let j=0;j<3;j++){
    const X=w*(i+.5)/4-11,Y=40+4*i+j*72
    const on=r()<.17 && light
    box('#101316',X-3,Y-4,28,50)
    if(on) {
      box(grad(X,Y,X+9,Y+43,'#6b2d18','#ee8a2d','#9b4e1e'),X,Y,22,42)
      line('#372015',2.2,X+11,Y,X+11,Y+44)
      line('#301918',2,X,Y+16,X+22,Y+16)
      glow(X+10,Y+17,64,89,[242,114,30],.26)
    }
    line('#494334',2,X-4,Y+45,X+26,Y+45)
  }
  if(r()<.9 && x!==287 && x!==173) chimney(b,w-58,-136,.69,x===439 ? 1 : 2)
  const roof=[39,-124,w-21,-97,w+9,22,-12,5]
  slate(b,roof,[32,38,39],19,w*.7)
  dormer(b,w*.35,-18,.68,light)
  if (w>168) dormer(b,w*.68,-11,.6,false)
  c.restore()
}

export function rooftops(c,seed) {
  const b=brush(c,seed^97691)
  const {box,grad,poly,line,r,glow}=b
  // Houses descending towards the gate
  tenement(b,439,753,195,.59,false)
  tenement(b,287,770,239,.76,false)
  tenement(b,173,720,220,.87,true)
  tenement(b,3,736,245,1.06,false)
  tenement(b,1524,757,196,.9,true)
  glow(418,747,264,162,[195,132,62],.09)
  poly('#13191cb3',0,732,412,811,565,858,508,920,0,990)
  brickwork(b,[0,838,534,927,584,1388,0,1481],[23,25,25],18)
  chimney(b,24,500,1.55,3)
  chimney(b,303,666,.98,1)
  chimney(b,379,693,.62,1)
  slate(b,[-108,565,416,766,539,945,-166,856],[27,33,35],26,361,[220,792])
  dormer(b,66,767,1.1,false)
  dormer(b,226,800,.98,true)
  dormer(b,371,835,.81,false)
  poly('#0b0e12',422,758,537,942,528,956,410,763)
  line('#626759',2,422,758,538,942)
  for(let i=0;i<10;i++){
    line('#181918',3,12+i*53,876+i*6,12+i*53,890+i*6)
  }
  // Opposite roof, rising behind the near eaves
  tenement(b,1322,1035,294,1.5,false)
  chimney(b,1490,690,1.12,2)
  slate(b,[1260,927,1652,762,1652,1012,1162,1101],[22,28,31],24,1390)
  dormer(b,1443,981,1.05,false)
  dormer(b,1575,889,.86,false)
  // Belfry parapet below the frame on wide screens, visible on tall screens.
  box(grad(0,1030,0,1770,'#13181b','#202627','#0c1013'),0,1075,1600,3000)
  brickwork(b,[0,1051,865,1003,1660,1060,1660,1636,0,1636],[19,23,25],24)
  chimney(b,511,893,1.13,2)
  slate(b,[173,920,869,997,945,1261,114,1242],[22,27,31],23,602)
  slate(b,[814,997,1600,893,1610,1232,744,1262],[20,26,27],24,1372)
  dormer(b,715,1170,1.43,false)
  dormer(b,1150,1138,1.2,true)
  chimney(b,1422,1117,1.88,3)
  for(let j=0;j<10;j++) {
    const X=81+j*168
    box('#0e1114',X,1303,68,132)
    line('#292b29',3,X-7,1437,X+73,1437)
  }
  box(grad(0,989,0,1660,'#0e151900','#0a101472','#0a1014f9'),0,989,1600,2600)
}
