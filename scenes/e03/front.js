import { paints } from './oil.js'
import { person } from './quays.js'

const flash = '#fff1ce', ochre = '#e99a54', sun = '#ffc67a'
const ink = '#212335', iron = '#393345', slate = '#4b4a60', snow = '#ced2d2'
const tilts=['#71839f','#ada6ae','#b3b1ba','#b7bbc8','#9ba7b9','#9998a9','#e9c4ab',flash]
const darks=['#342d3b','#514453','#333248','#353756','#654c4a','#45485e','#594f59']
const rim=x=>556+x*.407-x*x*.000157

function causeway(p) {
  const {r,n,pick,poly,grad,mark,line,dot,glow} = p
  const band = (a,b,c) => {
    const path = []
    for(let x=-100;x<=1370;x+=10) path.push(x,rim(x)+a)
    for(let x=1370;x>=-100;x-=10) path.push(x,rim(x)+b)
    poly(path,c)
  }
  band(-6,590,grad(561,623,513,814,[[0,'#8e8092'],[.5,'#bbb3b5'],[1,'#686d89']]))
  band(-9,6,slate)
  band(-10,-6,snow)
  for(let i=0;i<1870;i++) {
    const x=r(-46,1351)
    const y=rim(x)+r(6,167)
    const s=r(2,26)
    mark(x,y,s,s*(.38-x*.0003)+n()*3,r(1,8),pick(tilts),r(.14,.68),true)
  }
  for(let i=0;i<38;i++) {
    const x=r(-46,826), w=r(42,263),o=r(9,146)
    line([x,rim(x)+o,x+w*.5,rim(x+w*.5)+o+n()*3,x+w,rim(x+w)+o],r(.8,4),pick(darks),.46)
  }
  for(let x=-15;x<936;x+=37) {
    const y=rim(x)
    const yy=rim(x+37)
    line([x,y-28,x+37,yy-28],2.3,iron)
    line([x,y-17,x+37,yy-17],1.75,iron)
    mark(x,y-1,0,-30,5,iron)
    mark(x+2,y-2,0,-29,1.5,sun,.86)
    mark(x-1,y,-30,9,3,slate,.69)
    dot(x,y-31,6,5,ink)
    dot(x+1,y-33,5,2.5,flash)
  }
  for(let i=0;i<29;i++) {
    const x=r(42,883)
    if(x<468 || x>667) person(p,x,rim(x)+r(9,77),r(26,46),.027)
  }
}

function watchers(p) {
  const {r,pick,mark,dot,poly,line}=p
  // A child stands on the lower rail, one mitten lifted toward the boat.
  mark(592,765,-75,13,9,slate,.7)
  mark(569,761,-60,12,7,slate,.55)
  mark(580,758,-2,-21,5,ink)
  mark(592,760,-4,-26,5,ink)
  mark(593,760,5,0,3,ink)
  poly([565,751,574,724,573,710,580,704,590,707,590,726,602,750,587,754],ink)
  mark(581,710,3,32,9,'#393347',.92)
  mark(590,724,10,23,4,'#925b44')
  mark(581,711,-8,31,4,'#59445a')
  dot(581,700,12,13,'#492f32')
  dot(586,701,4.5,6,'#e69559')
  mark(570,697,20,1,4,ink)
  mark(575,694,12,0,7,'#2b2330')
  dot(587,692,4,6,ochre)
  mark(576,707,13,-1,3,'#b04e31')
  mark(591,712,12,9,5,iron)
  mark(592,711,9,7,2,ochre)
  mark(604,737,0,-12,3,ink)
  mark(612,738,1,-12,4,ink)
  mark(607,709,1,20,11,'#8a432b')
  dot(608,720,12,15,'#ba5727')
  mark(610,711,4,13,3,sun)
  mark(611,714,10,-9,4,'#b3582e')
  mark(620,706,1,-4,4,ink)
  dot(608,706,8,9,iron)
  dot(610,707,4,5,'#e39254')
  mark(603,703,10,.6,5,'#9b3321')
  dot(607,700,5,3.6,ochre)
  mark(598,718,7,2,4.6,ink)
  mark(584,740,-3,10,2,'#67454a')
}

function lamp(p,x,y,s) {
  const {mark,glow,poly,oval,dot,g}=p
  g.save()
  g.translate(x,y)
  g.scale(s,s)
  mark(-13,2,25,-2,5,ink)
  mark(0,0,.5,-131,5,ink)
  mark(1,0,-1,-28,12,ink)
  for(const j of [25,34,92,115,118]) mark(-5,-j,10,.6,3,iron)
  mark(2,-8,0,-116,1.4,ochre,.91)
  mark(4,-4,.3,-23,2,ochre)
  poly([-9,-144,10,-144,6,-118,-5,-118],ink)
  poly([-11,-143,0,-152,12,-143],ink)
  dot(0,-151,3,11,ink)
  mark(-9,-146,11,-5,2.4,flash)
  glow(0,-134,36,38,ochre,.63)
  poly([-6,-141,7,-141,4,-123,-4,-123],'#ffb144')
  oval(.6,-133,4.2,8.4,'#fff3ac')
  glow(0,-134,15,17,'#ffdc61',.76)
  mark(0,-138,0,10,3,flash)
  g.restore()
}

function homePier(p) {
  const {n,r,pick,poly,mark,line,box,dot,oval} = p
  poly([916,776,1142,711,1370,790,1330,893,981,824],ink)
  poly([924,759,1143,695,1353,790,993,831],'#998689')
  for(let i=0;i<350;i++){
    const t = r(),x=937+t*200,y=760-t*59
    const off=r(0,103)
    mark(x+off,y+off*.51,r(11,64),r(-17,-4),r(1,6),pick([...tilts,...darks]),r(.26,.88),true)
  }
  for(let j=0;j<20;j++){
    const dx=j*6.8,dy=j*3.4
    mark(928+dx,759+dy,214,-61,r(1.2,4.8),pick([flash,'#585266',iron,snow]),.85)
  }
  // Landing chains in shallow swags.
  for(let i=0;i<7;i++) {
    const x=929+i*35.5,y=760-i*10.4
    mark(x,y,0,-26,6.9,ink)
    dot(x,y-26,9,5,ink)
    mark(x-3,y-28,7,-1,2.6,flash)
    if(i!==2 && i<6) line([x,y-22,x+15,y-19,x+35,y-32],2.6,ink)
  }
  for(let k=0;k<3;k++) {
    const x=1144+k*56,y=697+k*27
    mark(x,y,0,-37,11,iron)
    mark(x-4,y-37,8,1,3.2,flash)
    if(k) line([x,y-32,x-55,y-59],3,ink)
  }
  lamp(p,1192,739,1.11)
}

function stack(p,x,y,s) {
  const {g,r,n,pick,poly,box,mark,oval,line} = p
  g.save()
  g.translate(x,y)
  g.scale(s,s)
  poly([0,0,49,13,49,144,0,120],iron)
  poly([49,13,77,0,77,129,49,144],'#a76044')
  for(let j=0;j<11;j++) {
    const yy=j*11
    const f=j%2===0?0:14
    for(let i=-f;i<43;i+=23) {
      const u=Math.max(1,i)
      const w=Math.min(49-u,i+21-u)
      mark(u,yy+u*.3,w,w*.28,8,pick(['#604145','#3f3443','#534351','#483944','#533b42']),.94,true)
    }
    mark(50,yy+12,25,-10,8,pick(['#ac6040','#cf7c4c','#ef9859','#904a35']),.85,true)
  }
  poly([-7,-12,54,3,54,22,-7,7],ink)
  poly([54,3,81,-8,81,12,54,22],'#bc6944')
  poly([-7,-13,25,-22,81,-9,54,4],'#dec2ac')
  mark(-5,-13,58,14,5,snow)
  mark(49,3,33,-12,4,flash)
  for(let i=0;i<(s<1?2:3);i++) {
    const xx=14+i*(s<1?28:22), yy=-12+i*4.1, h=r(34,55)+(i===0?12:0)
    mark(xx,yy,n()*1.3,-h,17,ink)
    mark(xx+3,yy,1,-h,10,'#793d37')
    mark(xx+6,yy,-1,-h,5,'#d67b4b')
    mark(xx-11,yy-h,22,3,9,'#44303a')
    mark(xx+2,yy-h,10,1,6,'#a85539')
    mark(xx-9,yy-h-4,18,2,2.6,flash)
    oval(xx,yy-h-4,7.6,1.9,ink,.89,.13)
  }
  for(let i=0;i<311;i++) {
    const xx=r(0,72),yy=r(-13,104)
    mark(xx,yy,r(-4,4),r(-7,6),r(1,6),pick([sun,...darks,ink]),r(.1,.67))
  }
  g.restore()
}

function roofs(p) {
  const {r,n,pick,poly,mark,grad,line} = p
  // A zinc roof turns out of the lower left corner of the canvas.
  poly([-100,553,684,841,1330,1047,1330,1300,-100,1300],grad(0,601,-90,903,[[0,'#5e5e76'],[.62,ink],[1,'#342831']]))
  poly([-100,547,702,835,544,885,-100,673],'#a5adbe')
  for(let i=0;i<1760;i++) {
    const x=r(-78,730),y=589+x*.352+r(-2,182)
    const w=r(2,37)
    mark(x,y,w,w*.35+n()*6,r(1,12),pick(y<691+x*.287?tilts:darks),r(.18,.77),true)
  }
  for(let i=0;i<12;i++) {
    const x=i*58, y=590+x*.359
    mark(x,y,-124,74,5,slate)
    mark(x+4,y+2,-126,77,3,flash,.84)
  }
  line([-80,563,331,708,587,797],9,iron,.91)
  line([-80,559,331,705,587,794],5,flash,.86)
  for(let i=0;i<450;i++) {
    const x=r(-38,474),y=610+x*.35+r(4,78)
    const w=r(2,29)
    mark(x,y,-w,w*.55+n()*5,r(1.3,7.4),pick(tilts),r(.28,.86),true)
  }
  poly([145,719,206,761,95,792,10,752],'#434163',.48)
  poly([326,756,381,781,297,826,214,798],'#3e3b56',.58)
  for(let k=0;k<195;k++){
    const x=r(40,305),y=762+n()*18+x*.08
    mark(x,y,-r(7,36),r(1,13),r(.8,6.2),pick([...darks,...tilts]),r(.11,.66),true)
  }
  stack(p,325,710,.76)
  stack(p,144,639,1.25)
  for(let i=0;i<97;i++) {
    const x=194+n()*27,y=767+(x-194)*.52+n()*9
    mark(x,y,-r(3,33),r(1,12),r(1,8),pick(tilts),r(.26,.85))
  }
}

// In a tall window the near roof occupies the foot of the composition.
function dormers(p) {
  const {r,n,pick,poly,mark,line}=p
  const zinc = ['#52465a','#363143','#3c3c54','#574950','#5a5364','#242336','#66535b']
  for(let i=0;i<3700;i++) {
    const x = r(110,1210), y=r(624+x*.37,1285)
    if(y<804) continue
    mark(x,y,r(2,29),r(1,32),r(3,19),pick(zinc),r(.22,.65),i%3===0)
  }
  for(let x=280;x<1230;x+=61) {
    const y=679+x*.35
    mark(x,y,-64,335,6,ink)
    mark(x-4,y,-64,335,3,'#897581',.67)
  }
  for(let i=0;i<3;i++) {
    const x=306+i*254, y=842+90*i
    poly([x-58,y+53,x-9,y+11,x+75,y+46,x+72,y+178,x-58,y+135],iron)
    poly([x+75,y+46,x+112,y+39,x+100,y+127,x+72,y+178],'#965944')
    poly([x-65,y+46,x+15,y-13,x+111,y+38,x+68,y+51,x-11,y+12],slate)
    mark(x+13,y-11,102,51,8,snow)
    mark(x-5,y+8,77,43,10,snow)
    for(let j=0;j<2;j++) {
      const xx=x-36+j*46, yy=y+53+j*14
      mark(xx,yy,1,75,37,ink)
      for(let k=0;k<4;k++) {
        const u=xx+k%2*14-9,v=yy+6+Math.floor(k/2)*32
        mark(u,v,0,26,10,i===1?pick([ochre,'#ae7140','#f8b563']):pick(zinc))
      }
      mark(xx-24,yy+69,43,15,6,snow)
    }
    for(let j=0;j<87;j++) {
      const u=x+n()*37, v=y+57+n()*31
      mark(u,v,r(-8,22),r(-11,18),r(2,7),pick(zinc),r(.19,.62),true)
    }
  }
}

// The near plane tree is pollarded. Its thick elbows carry a brush
// of last year's slim shoots, with just a few leaves still hanging.
function nearPlane(p) {
  const {line,r,n,pick,mark,dot,poly}=p
  const umber='#42313a'
  const bark=[ink,umber,'#483748','#544453','#2e2631','#5b4848']
  const leaves=['#8b5133','#643c36','#392d38','#60465a','#b07640','#b47039','#693f3b']
  function limb(chain,weight) {
    for(let k=0;k+1<chain.length;k++) {
      const [x,y]=chain[k], [u,v]=chain[k+1]
      const width = weight*(1-k/chain.length*.79)
      line([x,y,u,v],width,umber)
      mark(x,y,u-x,v-y,width*.61,pick(bark),.99,true)
      dot(u,v,width*.73,width*.77,umber)
      mark(x+width*.36,y,u-x,v-y,width*.22,pick(['#b77b52','#a56c44','#93604b']),.73)
      for(let i=0;i<23;i++) {
        const t=r()
        mark(x+(u-x)*t+n()*width*.3,y+(v-y)*t,n()*3,-r(4,16),r(1,5),pick(bark),r(.18,.74),i%2===0)
      }
    }
  }
  function twig(x,y,angle,length,width,k) {
    const c=pick(bark)
    const u=x+Math.sin(angle)*length, v=y-Math.cos(angle)*length
    const X=(x+u)/2+n()*.09*length, Y=(v+y)/2+n()*.07*length
    line([x,y,X,Y,u,v],width,c,r(.74,1))
    if(r()<.48) mark(X,Y,u-X,v-Y,.87,'#c2936f',.65)
    if(k===0) {
      let c=pick(leaves)
      if(r()<.46) {
        for(let j=0;j<r(1,6);j++) {
          mark(u+n()*4,v+n()*5,n()*4,r(-5,6),r(.85,4.6),j===1?pick(leaves):c,r(.22,.78))
        }
      }
      return
    }
    twig(u,v,angle*.9+n()*.25,length*r(.46,.79),width*.74,k-1)
    twig(X,Y,angle*.68+n()*.52,length*r(.51,.91),width*.54,k-1)
    if(r()<.42) twig(u,v,angle*.52+n()*.55,length*r(.25,.76),width*.51,k-1)
  }
  const knots = [
    [[65,606],[71,552],[68,526],[87,490],[85,472]],
    [[76,505],[58,487],[28,469],[12,442],[-6,436]],
    [[81,495],[110,469],[128,464],[154,445]],
    [[68,528],[91,511],[129,492],[155,490],[181,479]],
    [[84,490],[71,450],[72,430]],
    [[58,488],[50,462],[35,449]]
  ]
  for(let j=0;j<knots.length;j++) {
    const chain=knots[j]
    limb(chain,[20,10,12,7.5,8,5][j])
    const [x,y]=chain[chain.length-1]
    dot(x,y,10,13,umber)
    for(let i=0;i<6;i++) {
      const a=n()*.5+(x-79)/125
      const len=r(21,52)
      twig(x,y,a,len,r(1.8,3.1),4)
    }
  }
  for(let i=0;i<210;i++) {
    const x=r(-52,192),y=430+n()*36
    mark(x,y,r(-7,7),r(-14,3),r(.71,4),pick(leaves),r(.05,.45))
  }
}

export function foreground(g,seed) {
  causeway(paints(g,seed+696))
  homePier(paints(g,seed+899))
  const p=paints(g,seed+60)
  g.save()
  g.translate(-10,57)
  g.scale(.84,.905)
  nearPlane(p)
  g.restore()
  lamp(p,284,682,1.03)
  watchers(paints(g,seed+445))
  roofs(paints(g,seed+214))
  dormers(paints(g,seed+405))
}
