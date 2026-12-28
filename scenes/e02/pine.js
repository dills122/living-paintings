import { lerp, PI, paper, clamp } from './block.js'

const soot='#101e2a'
const needles=['#10212c','#0e2029','#11212a','#142937','#1b373b','#213b3c']

function bough(b,d) {
  const {path,clip,r,cut,poly,pick,grad} = b
  const trunk=path(d,grad(32,252,'#382c2a','#44312c','#282327'),soot,3)
  clip(trunk,()=>{
    path('M-64 260 L122 86 351 41 460 51 540 102 803 6 300 304 -120 327Z','#151e29')
    for(let i=0;i<1100;i++) {
      const x=r(-75,640),y=r(-18,284)
      const slope=x<133?-.69:x>280?.09:-.32
      const l=r(4,29)
      const col=pick(['#131c26','#55382b','#20232c','#131d28','#72412e','#1a2129','#1d2732'])
      cut(x,y,x+l,y+slope*l+r(-9,9),r(.7,6),col,r(-6,6))
    }
    for(let i=0;i<160;i++){
      const x=r(-50,450),y=r(18,230)
      const w=r(1,9), k=r(2,7)
      poly([x-w,y,x-w*.64,y-k,x+w*.8,y-k*1.06,x+w,y-1,x+w*.8,y+k,x-w*.7,y+k*.7],pick(['#191e27','#352526','#382c2c','#4a3029']),soot,.86)
    }
  })
}

function spray(b,x,y,k,angle,far) {
  const {at,r,pick,cut,oval} = b
  const base=pick(needles)
  at(x,y,k,()=>{
    const n=18,spread=r(.88,1.7),len=r(15,24)
    oval(0,-5,6,9,base)
    for(let j=0;j<n;j++){
      const a=lerp(-spread,spread,(j+r(-.53,.53))/n)
      const rad=len*r(.56,1.42)
      const u=Math.sin(a)*rad,v=-Math.cos(a)*rad
      const col=far?'#263e43':pick(needles)
      cut(0,1,u,v,r(1.1,3.7),col,r(-2,2))
      cut(0,.5,u+r(-3,3),v+r(-3,3),r(.35,1.15),r()<.95?soot:'#876438')
    }
  },angle)
}

// Snow is applied in two impressions. A cool underprint peeps out at the lip.
function pillow(b,x,y,len,thick,tilt) {
  const {at,path,r,oval,c,clip} = b
  const n=Math.max(5,Math.floor(len/13))
  at(x-len*.5,y-tilt*len*.5,1,()=>{
    const p=new Path2D()
    p.moveTo(0,1)
    for(let i=0;i<n;i++) {
      const f=(i+1)/n
      const v=thick*(Math.sin(f*PI)**.68)*r(.72,1.12)
      p.quadraticCurveTo((f-.65/n)*len,-v-r(.13,.3)*thick,f*len,-v)
    }
    for(let i=n;i>0;i--){
      const f=(i-1)/n
      const dx=f*len
      const v=thick*r(.09,.38)*Math.sin(f*PI)
      p.bezierCurveTo(dx+.7*len/n,v+r(0,3),dx+.43*len/n,v+r(-3,4),dx,v)
    }
    path(p,'#95aec7',soot,1)
    clip(p,()=>{
      c.save()
      c.translate(-len*.006,-thick*.26)
      path(p,'#dfe4dd')
      c.translate(len*.036,-thick*.16)
      path(p,paper)
      c.restore()
      for(let j=0;j<len*.2;j++) {
        const x=r(0,len),y=r(-thick*.49,3)
        oval(x,y,r(.36,1.7),r(.26,1.34),r()<.4?'#d1dadd':'#feefd7')
      }
    })
  },tilt)
}

function pad(b,x,y,k,angle,load,far=false) {
  const {at,r,cut,pick,line} = b
  at(x,y,k,()=>{
    cut(-52,5,54,-5,4.1,soot,14)
    for(let j=0;j<17;j++){
      const dx=r(-53,48)
      const dy=r(-9,13)-Math.pow(dx/54,2)*6
      line(dx*.63,9,dx,dy,soot,r(.87,2.6))
      const a=dx/38+r(-1.9,2)
      spray(b,dx,dy,r(.5,1.14),a,far)
    }
    for(let j=0;j<4;j++){
      const dx=r(-48,50)
      spray(b,dx,8,r(.53,.94),r(1.77,4.76),false)
    }
    if(load){
      pillow(b,-6,-11,110*r(.9,1.18),load*r(.79,1.08),r(-.04,.09))
      if(k>1.2)pillow(b,36,4,51,load*.45,-.12)
    }
    for(let i=0;i<12;i++) {
      const dx=r(-54,54),dy=r(-9,4)
      cut(dx,dy,dx+r(-10,12),dy+r(1,14),r(.5,1.57),pick(['#183038','#4a5a4b','#364d45','#142432','#937342']),r(-3,3))
    }
  },angle)
}

function crown(b) {
  const {path,cut} = b
  pad(b,103,99,1.71,-.28,23,true)
  pad(b,312,39,1.4,.21,19,true)
  pad(b,476,48,.91,-.09,9,true)
  pad(b,538,39,.74,.15,15,true)
  bough(b,'M-740 328 Q-253 269 -61 154 Q-4 128 23 89 L20 67 52 44 Q90 0 93 -91 L131 -164 Q144 -17 117 31 L85 103 28 190 Q-4 224 -41 258 L-432 574Z')
  bough(b,'M-241 217 Q-121 195 -8 152 L28 143 86 104 Q114 102 146 80 L194 73 Q218 55 236 55 L262 57 281 47 Q315 54 338 65 L387 75 L411 87 Q456 89 506 64 L545 44 L604 50 L608 54 555 54 Q533 68 501 83 L486 89 Q455 100 417 102 L381 93 333 83 296 84 Q259 75 220 100 L178 106 145 130 Q102 141 75 169 L36 204 -18 222 -154 346Z')
  path('M-41 180 Q-1 184 57 141 C89 119 120 125 154 98 Q197 91 223 73 Q240 69 246 67 L213 86 172 110 142 121 98 137 Q18 216 -90 237Z','#18202a')
  path('M28 167 Q96 105 128 100 L109 114 132 108 111 120 86 124 72 137 71 132Z','#8e5333')
  path('M150 89 L188 80 202 75 225 65 208 79 175 91Z','#ba7644')
  path('M295 66 Q348 65 396 86 L355 76 349 79Z','#805036')
  path('M382 88 L418 92 Q454 93 510 69 L469 87 426 96Z','#64402b')
  path('M154 105 Q197 93 206 83 M85 129 L111 114 M465 86 Q497 78 536 56',null,'#c08956',1.65)
  path('M110 122 Q128 126 132 139 L129 154 Q157 162 188 189 L244 206 276 201 318 219 361 217 362 221 316 225 288 218 249 217 201 207 Q174 206 150 182 L119 170 102 145 82 138Z','#422e28',soot,3)
  cut(122,161,240,212,9,soot,19)
  path('M113 118 Q164 103 203 72 L238 40 Q227 5 204 -24 L236 -39 Q242 3 258 32 L278 52 260 49 231 66 173 99Z','#272329',soot,2)
  const spurs = [
    [331,75,381,46,413,42,450,8,10],[371,85,413,111,442,112,465,154,9],
    [412,108,465,118,509,111,533,129,5],[504,117,520,108,538,105,556,91,3],
    [482,89,534,78,546,92,591,78,6],[534,83,615,93,657,74,696,108,4],
    [626,86,656,60,668,74,704,55,3],[528,57,570,64,623,35,638,-10,5],
    [270,212,325,202,365,201,383,163,5],[181,196,216,169,246,191,268,153,5],
    [101,135,75,201,88,230,124,248,8],[88,222,69,253,49,277,40,315,7],
    [29,191,15,244,5,252,-4,257,13],[333,79,355,101,309,123,314,125,6]
  ]
  for(const [x,y,u,v,g,h,e,f,w] of spurs) {
    const p=new Path2D()
    p.moveTo(x-w*.3,y+w*.45)
    p.bezierCurveTo(u,v+w*.46,g,h+w*.3,e,f)
    p.bezierCurveTo(g,h-w*.33,u,v-w*.62,x,y-w*.64)
    p.closePath()
    path(p,'#382827',soot,1.44)
  }
  const pillows=[
    [187,74,86,11,-.34],[286,53,79,12,.15],[450,85,66,6,-.15],
    [200,192,74,10,.31],[603,83,53,5,-.14]
  ]
  for(const args of pillows)pillow(b,...args)
  const clusters=[
    [-96,164,2.5,-.52,26],[2,107,1.75,-.13,26],[187,8,1.83,-.37,24],
    [303,-8,1.87,.28,17],[396,31,1.04,-.15,15],[456,6,1.18,.07,20],
    [564,18,.94,-.08,18],[632,-5,1.08,.1,12],[640,54,.62,-.27,8],
    [697,59,.52,.24,8],[719,108,.73,.25,14],[654,98,.61,.07,6],
    [591,76,.68,.05,15],[502,121,.78,.08,12],[453,164,.73,.13,0],
    [310,134,.68,-.08,8],[369,184,.58,-.33,8],[332,213,.86,.17,10],
    [274,178,.78,.09,13],[229,218,.63,-.02,8],[232,228,.56,.26,0],
    [166,160,.81,-.11,15],[109,199,.93,.09,13],[124,246,.92,.3,15],
    [2,246,1.34,-.45,14],[41,302,.95,-.04,16],[-28,329,.81,-.31,17],
    [584,108,.53,.1,9],[316,44,.86,-.18,13],[106,29,1.25,.14,12],
    [3,157,.95,-.35,25],[247,150,.54,-.38,9]
  ]
  for(const row of clusters)pad(b,...row)
}

export function pine(b) {
  const f = clamp(-b.top/480)
  b.at(-15+f*64, Math.min(b.top,0)-4+f*54, 1+f*.107,()=>crown(b),-.017+f*.155)
}
