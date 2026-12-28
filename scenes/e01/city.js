import {brush, tint, noise} from './paint.js'

function spire(b,x,y,s,ink,type=0) {
  const {c,box,line,poly,oval,r}=b
  c.save(); c.translate(x,y); c.scale(s,s)
  box(ink,-17,-90,34,105)
  poly(ink,-16,-87,-27,-88,-17,-105,0,-198,18,-104,26,-88,15,-87)
  if(type===1){
    box(ink,-20,-117,40,30)
    for(let i=-1;i<=1;i+=2){
      poly(ink,19*i,-93,23*i,-157,27*i,-93)
      oval(ink,22*i,-146,2,3)
      box(ink,20*i-3,-96,6,67)
    }
  }
  if(type===2) {
    oval(ink,0,-134,18,23)
    box(ink,-12,-165,24,36)
    oval(ink,0,-165,12,9)
    line(ink,4,-15,-157,16,-157)
  }
  line(ink,2,0,-191,0,-220)
  line(ink,1.7,-8,-212,8,-212)
  oval(ink,0,-201,3.6)
  line('#20252a4f',2,-14,-88,0,-182,11,-98)
  for(let i=-1;i<=1;i++) {
    box('#0c141956',i*9-2.4,-78,4.8,22)
    oval('#0c141955',i*9,-78,2.46,6)
    if(r()<.15) box('#eda6609c',i*9-1,-73,2,7)
  }
  line(ink,4,-21,-51,21,-51)
  c.restore()
}

function clocktower(b) {
  const {c,poly,box,line,oval,lamp,glow,grad,drag,r}=b
  c.save()
  c.translate(352,629)
  const stone='#394446', shadow='#283337'
  poly(stone,-165,0,-165,-66,-109,-99,-55,-98,-34,-63,24,-43,54,-70,148,-53,157,8)
  poly('#2b393b',-177,-61,-128,-84,-106,-115,-54,-115,-16,-66,-94,-66)
  for(let i=0;i<12;i++){
    const x=-161+i*11
    box('#222c2f',x,-53,4,33)
    oval('#222c2f',x+2,-53,2.2,5)
    if(i===5||i===6||i===7) line('#e3944f',2,x+2,-54,x+2,-40)
  }
  spire(b,-79,-68,.55,'#384245',0)
  spire(b,95,-24,.47,'#3f4847',1)
  poly(shadow,-40,0,-31,-123,-26,-145,10,-149,34,-143,43,3)
  poly(grad(0,-136,30,-136,'#3f4a4c','#303c3d'),7,-149,30,-143,39,-8,7,-6)
  poly('#273538',-35,-142,-21,-153,10,-155,36,-140,6,-138)
  for(let i=-1;i<=1;i+=2){
    const x=i*29
    box(stone,x-2,-159,4,92)
    poly(shadow,x-5,-151,x,-185,x+5,-151)
    oval(shadow,x,-177,1.8)
  }
  for(const x of [-25,-15,-5,13,22]){
    box('#152428aa',x,-130,4,29)
    oval('#18272b',x+2,-130,2,4)
  }
  line('#546055',1.8,-33,-96,4,-94,35,-95)
  line('#1f2c2f',3,-33,-91,4,-90,37,-91)
  oval('#1d282a',-10,-72,13,14)
  oval('#65513e',-10,-72,11,12)
  oval('#263337',-10,-72,9.5,11)
  for(let a=0;a<6.28;a+=.524){
    oval('#c38c50',-10+Math.cos(a)*9.6,-72+Math.sin(a)*10.4,.8,1)
  }
  for(const x of [-25,1,15,28]) line('#152427a8',2,x,-85,x,-5)
  box(shadow,-22,-172,44,25)
  for(const x of [-20,-13,-6,4,12,18]) line('#172627',3,x,-166,x,-151)
  line(shadow,5,-25,-169,26,-169)
  // Open bell stage
  poly('#283337',-26,-171,-18,-176,-12,-187,12,-187,19,-178,29,-171)
  for(const x of [-11,-5,4,11]) line(shadow,3,x,-185,x,-210)
  line(shadow,3,-15,-185,16,-185)
  oval('#344143',1,-215,13,13)
  line(shadow,3,-18,-204,18,-204)
  poly('#2d393c',-13,-217,-5,-234,1,-275,7,-234,13,-218)
  line(stone,1.5,1,-268,1,-299)
  oval(stone,1,-276,3.7,4)
  line(stone,1.5,-7,-293,14,-293)
  poly(stone,2,-296,14,-297,10,-293,18,-290,3,-291)
  for(let j=0;j<116;j++) drag('#72837428',r(-26,25),r(-143,-28),r(1,6),r(.6,2.4))
  lamp(6,-161,1.5,.6)
  glow(-7,-3,143,92,[180,137,87],.4)
  c.restore()
}

function roofs(b,y,size,values,n) {
  const {r,box,oval,poly,drag,line,glow}=b
  for(let x=-100;x<1600;){
    const w=r(.56,1.81)*size
    const a=y+(size===65 && x>650 && x<870 ? 64 : 0)+(n(x/190,y)*.77+r(-.48,.48))*size, h=r(.17,.75)*size
    const col=tint(values,r(-8,7)), dark=tint(values,r(-13,-4))
    box(col,x,a,w+1,3.1*size)
    const apex=x+w*r(.12,.54)
    if(r()<.38){
      poly(dark,x-1,a,apex,a-h,x+w+1,a)
    } else {
      poly(dark,x-1,a,x+r(.04,.3)*w,a-h,x+w*r(.78,.98),a-h,x+w+1,a)
    }
    for(let j=0;j<r(1,4);j++){
      const i=x+r(.1,.88)*w, t=a-r(.6,1.51)*h
      box(col,i,t,size*.1,a-t+1)
      box(col,i-.01*size,t,.13*size,.042*size)
    }
    if (r()<.27) line(dark,1,x,a-1,x+w,a-1)
    for(let k=0;k<3;k++) for(let i=x+.11*size;i<x+w-size*.09;i+=size*.24){
      const X=i+r(-.8,.8), Y=a+.18*size+k*.34*size
      const on=r()<.093
      box(on? (r()>.23?'#ffa74fbd':'#ffdb80ec'):'#07141c3d',X,Y,r(.04,.11)*size,r(.073,.19)*size)
      if(on && r()<.37) glow(X,Y,size*.58,size*.65,[255,152,50],.27)
    }
    for(let j=0;j<8;j++) drag('#e0be7c1a',r(x,x+w),a+r(-.38,1)*size,r(1,size*.31),r(.5,1.6))
    if(r()<.13) oval('#ffc26b',x,a+size*.55,r(.4,1.6))
    x+=w-.5
  }
}

export function veyr(c,seed){
  const b=brush(c,seed^5432), n=noise(seed^2008)
  const {r,poly,grad,box,glow,drag,line,lamp}=b
  // Low wooded hills and a sliver of estuary mist
  for(let i=0;i<3;i++){
    const points=[-10,720]
    for(let x=-10;x<=1610;x+=3) {
      const y=503+i*18+n(x/208,6*i)*26+n(x/78,3*i)*9+n(x/10,i)*2+r(-1.4,1.4)
      points.push(x,y)
    }
    poly(['#7585814a','#6a7c795e','#5d6f6d73'][i],...points,1610,720)
  }
  for(let i=0;i<29;i++) spire(b,r(0,1610),r(562,589),r(.14,.45),'#78837b',i%3)
  roofs(b,551,14,[118,128,119],n)
  box(grad(0,498,0,609,'#f7d89b00','#d8c99466','#cdb692'),0,500,1600,130)
  for(const [x,y,s,t] of [[161,603,.49,0],[487,622,.45,2],[647,603,.64,0],[659,606,.43,0],[890,593,.54,2],[1404,603,.59,1],[1515,600,.82,1]])
    spire(b,x,y,s,'#54635f',t)
  roofs(b,584,25,[82,96,93],n)
  glow(559,576,540,114,[227,205,151],.51)
  box(grad(0,530,0,651,'#d4ce9400','#dcbe8980','#c4a072c9'),0,535,1600,137)
  roofs(b,627,33,[63,76,74],n)
  glow(449,600,453,97,[253,160,71],.19)
  clocktower(b)
  for(const [x,y,s,t] of [[188,640,.58,1],[743,668,.62,2],[1449,664,.67,0],[1584,699,.61,1]])
    spire(b,x,y,s,'#384444',t)
  roofs(b,654,42,[47,58,58],n)
  for(let i=0;i<42;i++) {
    const x=r(1,1600),y=r(574,677)
    glow(x,y,r(71,270),r(11,46),[223,191,134],r(.027,.13))
  }
  box(grad(0,483,0,734,'#afbbac00','#a3b3a123','#93815f58','#7b695600'),0,482,1600,252)
  glow(571,621,373,134,[255,178,90],.26)
  for(let j=0;j<150;j++) {
    const x=r(0,1600),y=r(602,682)
    if(j%7===0) lamp(x,y,r(.55,1.5))
    else drag('#f2af5e83',x,y,r(.4,4),r(.6,2.5))
  }
  roofs(b,735,48,[40,46,48],n)
  roofs(b,711,65,[34,41,42],n)
  glow(724,663,306,149,[185,176,126],.26)
  box('#232729',0,798,1600,265)

}
