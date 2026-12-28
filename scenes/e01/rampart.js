import {brush, mix, tint} from './paint.js'
import {brickwork} from './mill.js'

const iron='#111518'

function lantern(b,x,y,s) {
  const {c,box,oval,poly,line,lamp,glow}=b
  c.save()
  c.translate(x,y)
  c.scale(s,s)
  oval('#111015aa',2,1,14,3)
  poly(iron,-6,0,-5,-15,-2,-25,-1.6,-89,2,-89,2.7,-21,6,-15,7,0)
  line('#ab7752',1,1,-77,3,-28)
  for(const j of [-16,-20,-77,-81]) oval(iron,0,j,4,1.7)
  poly('#191817',-6,-83,-10,-104,10,-104,6,-83)
  poly('#fe9a36',-5,-86,-7,-102,7,-102,4,-86)
  box('#382010',-2,-103,2,19)
  poly('#191818',-12,-104,-2,-112,1,-116,4,-111,12,-104)
  oval('#1c1714',1,-116,1.8,3)
  glow(0,-94,87,90,[253,125,43],.49)
  lamp(-1,-94,6.3)
  line('#732d0e',1.4,1,-104,1,-84)
  c.restore()
}

function walker(b,x,y,s,hat=false) {
  const {c,line,oval,poly}=b
  c.save(); c.translate(x,y); c.scale(s,s)
  oval('#150f0e9c',0,1,10,2)
  poly('#15161a',-6,-4,-6,-21,-4,-25,0,-24,-2,-11,-3,-4,-2,0,-7,0)
  poly('#0e1215',1,-23,5,-22,7,-12,9,-1,12,0,5,1,2,-10)
  poly('#14171a',-9,-12,-6,-25,-7,-37,-3,-43,4,-42,7,-37,6,-28,10,-14,6,-14,0,-16,-4,-12)
  line('#201b19',4,-6,-35,-9,-26,-6,-20)
  line('#171618',4,5,-36,9,-28,12,-23)
  line('#bb783b',1,3,-41,7,-37,10,-30)
  oval('#201a16',0,-45,4.5,6,.22)
  if(hat) {
    oval('#121214',1,-48,8,1.7)
    poly(iron,-4,-49,-4,-54,6,-53,5,-48)
  }
  line('#93552c',1,3,-47,4,-44,3,-42)
  c.restore()
}

function miller(b) {
  const {poly,oval,box,line}=b
  const coat='#211a15'
  oval('#1c130f90',1129,796,19,3)
  // The miller leans against the jamb facing the two visitors.
  poly(coat,1117,794,1121,791,1125,772,1130,772,1128,796,1117,796)
  poly('#1b1814',1130,772,1137,771,1137,795,1126,795,1132,791)
  poly('#211b16',1119,780,1122,767,1122,756,1128,752,1134,753,1137,764,1139,779)
  oval('#291e15',1128,748,4.45,5.6,-.16)
  poly('#251c16',1123,748,1121,751,1125,751,1125,756,1132,753,1131,747)
  oval('#211815',1126,745,7.6,1.6,.09)
  oval('#231815',1128,744,5.4,3.2,.13)
  line('#201711',4.5,1125,757,1122,766,1112,764)
  line('#42271b',3.4,1114,764,1111,762)
  line('#2a201a',4,1133,757,1138,761,1144,750)
  line('#935020',1.2,1121,755,1119,763,1114,762)
}

export function wagon(b,count,turn) {
  const {c,box,poly,line,grad,oval,stroke,r}=b
  for(let i=0;i<54;i++) {
    const x=r(818,921)
    line('#0b101568',r(.5,3.5),x,817,x-r(0,35),r(820,833))
  }
  line(iron,4,855,802,787,815)
  line('#8c6940',1,855,800,788,813)
  line(iron,4,865,813,809,826)
  function wheel(x,y,R) {
    for(let k=0;k<6;k++){
      const dx=Math.cos(.524*k+turn)*R*.87, dy=Math.sin(.524*k+turn)*R
      line('#121416',1.9,x+dx,y+dy,x-dx,y-dy)
    }
    c.beginPath(); c.ellipse(x,y,R*.85,R,0,0,Math.PI*2); stroke('#131315',3)
    oval('#0c1013',x,y,4.7)
    oval('#695038',x+1,y-1,2)
    c.beginPath(); c.ellipse(x+1,y,R*.85,R,0,-1.35,1.09); stroke('#bf7635',1.5)
  }
  wheel(878,798,17)
  poly('#111316',829,789,912,787,922,800,895,812,841,808)
  for(let i=0;i<count;i++){
    const x=844+14*i,y=779+r(-8,4)
    oval(grad(x-3,y+5,x+7,y-11,'#221c18','#593e28','#a1723a'),x,y,10,14,r(-.5,.5))
    box('#48301c',x-4,y-16,6,5)
  }
  poly('#241912',829,786,900,789,893,810,837,806)
  poly('#51351d',900,789,918,782,914,802,893,810)
  for(let k=0;k<4;k++){
    line('#815832',1,832,786+k*5,899,789+k*5,917,782+k*5)
    line('#1d1716',2,843+17*k,779,844+17*k,810)
  }
  wheel(872,809,20)
}

function reflection(b,x,y,length,width,strength) {
  const {r,glow,drag}=b
  glow(x,y+length*.26,width*2.2,length*1.25,[255,127,32],.32*strength)
  for(let j=0;j<340;j++){
    const t=r(), dx=(r()+r()+r()-1.5)*width*(.46+.7*t)
    const power=Math.max(.04,1.14-t*.88-Math.abs(dx/width))
    const ink=tint(r()<.27?[255,198,95]:[252,126,37],r(-32,35),r(.14,.87)*strength*power)
    drag(ink,x+dx-r(0,7),y+t*length,r(1,width*.48),r(.55,2.9),r(-.12,.11))
  }
}

export function court(c,seed) {
  const b=brush(c,seed^459)
  const {grad,glow,line,poly,box,drag,r,clip}=b
  const paving=[138,1048,649,837,745,787,961,732,1308,732,1600,801,1600,1009,775,1075]
  poly(grad(680,753,712,1004,'#22272a','#4d4740','#222627','#182026'),...paving)
  clip(paving,()=>{
    glow(903,815,470,124,[170,160,120],.32)
    glow(634,884,225,180,[119,148,143],.32)
    glow(1125,807,268,82,[235,99,19],.49)
    for(let i=0;i<15300;i++){
      const x=r(266,1604), y=r(736,1000)
      const sz=(y-540)/197
      drag(r()<.6?'#0b111752':'#9e99733e',x,y,r(1,13)*sz,r(.4,2.6)*sz,r(-.2,.1))
    }
    for(let j=0;j<1000;j++) {
      const x=r(370,731),y=r(815,960)
      drag('#bfb88a61',x,y,r(1,16),r(.5,2.5),-.21)
    }
    reflection(b,765,833,122,36,1.16)
    reflection(b,1119,793,117,72,.98)
    reflection(b,1178,809,114,26,.82)
    reflection(b,1019,803,69,32,.55)
    reflection(b,1421,802,66,24,.74)
    // Puddles break the doorway reflection into ribbons.
    for(let j=0;j<173;j++) {
      const t=r(), x=1119+(r()-r())*(33+t*23), y=804+t*64
      const gap=Math.abs(Math.sin(y*.21)+.4*Math.cos(y*.37))
      if(gap<.33) continue
      drag(tint([255,174,53],r(-27,57),r(.08,.58)*(1-.6*t)),x-9,y,r(2,24),r(.4,2.3),r(-.12,.1))
    }
    for (const x of [1209,1259,1280,1168,993,850]) {
      const y=r(802,859)
      line('#120f1099',2,x,y,x+26,y+1,x+39,y-2)
    }
  })
  // Back parapet and the timber fence at the mill's edge.
  for(const [x1,y1,x2,y2] of [[473,901,742,787],[742,787,966,733],[1246,734,1540,766]]) {
    for(let i=0;i<=13;i++){
      const x=mix(x1,x2,i/13),y=mix(y1,y2,i/13)
      line(iron,3.3,x,y+5,x,y-24)
    }
    for(const h of [8,20])line('#171a1a',3,x1,y1-h,x2,y2-h)
    line('#726b57',1,x1,y1-22,x2,y2-22)
    line('#101418',8,x1,y1,x2,y2)
  }
  lantern(b,1421,802,.88)
  lantern(b,764,833,.88)
  // Outer bastion
  const wall=[[475,1094],[800,894],[1014,903],[1237,895],[1449,855],[1630,823]]
  for(let i=1;i<wall.length;i++){
    const [x,y]=wall[i-1], [u,v]=wall[i]
    brickwork(b,[x,y,u+1,v,u+1,1095,x,1095],i===1?[47,42,33]:[31,33,31],14)
    poly(grad(0,v-17,0,v+12,'#524a3b','#17191b','#0b1014'),x,y-7,u,v-7,u,v+16,x,y+16)
    line('#676654',2,x,y-9,u,v-9)
    line('#111517',5,x,y-4,u,v-4)
    for(let z=0;z<7;z++){
      const X=mix(x,u,z/7), Y=mix(y,v,z/7)
      box('#15191b',X,Y-21,14,21)
      box('#5b5749',X-2,Y-24,18,3)
      line('#191a19',2,X,Y-11,mix(x,u,(z+1)/7),mix(y,v,(z+1)/7)-11)
    }
  }
}

export function yardLife(c,seed) {
  const b=brush(c,seed^98271)
  const {drag,r,line,glow}=b
  glow(1110,781,94,107,[255,174,61],.28)
  glow(1107,758,29,57,[255,217,86],.56)
  miller(b)
  for(let i=0;i<25;i++) {
    const x=1129
    const t=r()
    drag('#1a101296',x-10+r(-5,6)-6*t,796+t*49,r(2,17),r(.4,3))
  }
  for(let i=0;i<3;i++){
    const x=1348+i*25,y=i===1?811:800
    b.oval('#0b1015a8',x+5,y+4,23,5,.09)
    b.oval('#0b101555',x+14,y+6,39,7,.11)
    b.oval('#181818',x,y-15,14,21,.14)
    line('#724f2e',2,x-13,y-11,x+13,y-9)
    line('#724f2e',2,x-12,y-24,x+12,y-23)
    b.oval('#54432d',x+2,y-31,11,3)
  }
  glow(1102,795,157,93,[255,133,21],.2)
}
