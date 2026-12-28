import {tau} from './paint.js'
import {pearl} from './dress.js'

// Longitudinal folds in a single piece of cotton. All seams, printed
// motifs, pins and threads take their coordinates from this same surface.
const {sin,cos,exp,hypot,max,min}=Math
function fold(u,v){
  const bend=max(0,v+.117*u-107)
  const back=max(0,-v-113)
  const wave=sin(v*.018+u*.014)
  const w=u+8*wave+11*sin(u*.027-v*.01)
  const lift=sin(w*.045+.5)*7+sin(w*.022-.8)*9+sin(w*.092)*2
  const k=min(1.5,.25+Math.abs(u)/465+Math.abs(v)/464)
  const x=409+u*(1+min(v,151)*.00034)-min(v,142)*.14+back*.12+
    k*(5*wave+3*sin(u*.042+v*.027))+min(1,bend/68)*lift*1.35
  const y=603+.116*u+v*.566+.439*bend-k*lift+4*sin(v*.031+u*.009)+2*sin(.055*u+v*.076)
  return [x,y]
}

function through(points,closed=false){
  const p=new Path2D()
  p.moveTo(...fold(...points[0]))
  for(let i=0;i<points.length-1+(closed?1:0);i++){
    const [u,v]=points[i],[s,t]=points[(i+1)%points.length]
    const n=Math.ceil(hypot(s-u,t-v)/6)
    for(let j=1;j<=n;j++)p.lineTo(...fold(u+(s-u)*j/n,v+(t-v)*j/n))
  }
  if(closed)p.closePath()
  return p
}
function box(u,v,w,h){
  return through([[u,v],[u+w,v],[u+w,v+h],[u,v+h]],true)
}

// Repeats of two block-printed leaves and the tiny roses.
function sprigs({E,S,R},a,b,r,t,floral){
  for(let u=a;u<r;u+=24)
    for(let v=b;v<t;v+=27){
      const [x,y]=fold(u+R(-4,4),v+R(-4,4))
      E(x-4,y+1,3.8,1.5,floral?'#87974dc4':'#61794664',.42)
      E(x+4,y-2,3.7,1.3,floral?'#a59f5bcc':'#79845071',-.58)
      E(x,y,3,2,floral?'#ffce83c6':'#a9432e6a',-.3)
      E(x+1,y-1,1.3,1,floral?'#fff2acdd':'#df584595')
    }
}

function patch(p,d,kind,bounds){
  const {F,S,clip,dash,R,E}=p
  const [a,b,r,t]=bounds
  const fabrics={rose:'#b94028',russet:'#922f26',cream:'#f0d69c',indigo:'#355671',ocean:'#3d7779',blue:'#bacdb9',honey:'#d38632',clay:'#d6562b',gap:'#f1e6c3'}
  F(d,fabrics[kind],'#643a2c8b',2)
  clip(d,()=>{
    if(kind==='blue'){
      for(let u=a;u<r;u+=16) S(through([[u,b],[u,t]]),'#224779ba',8)
      for(let v=b;v<t;v+=16) S(through([[a,v],[r,v]]),'#1b4c78b9',5)
    }else if(kind==='rose'||kind==='indigo'||kind==='ocean'||kind==='clay'){
      sprigs(p,a,b,r,t,true)
    }else if(kind!=='gap'){
      for(let i=a;i<r;i+=14)for(let j=b;j<t;j+=14)
        E(...fold(i+(j%28)*.42,j),1.7,1.25,'#ffeaa68f')
    }
    S(d,'#29162625',10)
    S(d,'#260c1c3a',3.5)
  })
  dash(d,kind==='gap'?'#432533':'#ffe9aaab',kind==='gap'?4:1.5,kind==='gap'?[9,7]:[3,4])
}

function star(p,u,v,r,kinds){
  for(let i=0;i<8;i++){
    const a=i*tau/8
    const corner=(offset,k)=>[u+r*k*cos(a+offset),v+r*k*sin(a+offset)]
    const lo=corner(-tau/16,.5412),hi=corner(tau/16,.5412)
    const pts=[[u,v],lo,corner(0,1),hi]
    const xs=pts.map(a=>a[0]),ys=pts.map(a=>a[1])
    const bounds=[min(...xs)-9,min(...ys)-9,max(...xs)+9,max(...ys)+9]
    patch(p,through(pts,true),kinds[i],bounds)
    if (kinds[i]==='gap') continue
    const d=through([[u,v],lo,corner(0,1)])
    p.S(d,'#ffe6a752',2.5)
  }
}

export function pin({E,S,G},x,y,a,r,col){
  const u=x+31*cos(a),v=y+17*sin(a)
  S([x+2,y+4,u,v],'#552e2779',2.5)
  S([x,y,u,v],'#453a32',2)
  S([x,y,u,v],'#fffbd2',.86)
  E(x+1,y+4,r*1.28,r*.84,'#442924a0')
  E(x,y,r,r,G(x-r*.43,y-r*.47,r*1.45,'#fffbb5',col,'#441920'),0,'#5c3d2d',.7)
  E(x-r*.35,y-r*.47,r*.34,r*.25,'#fffed6')
}

export function quilt(p) {
  const {S,F,E,L,G,clip,group,c,stain,R,pick,dash}=p
  const d=through([[-605,-224],[-495,-263],[-283,-268],[-196,-260],[-148,-278],[-101,-293],[-12,-290],[31,-318],[89,-309],[126,-281],[139,-215],[174,-168],[246,-141],[268,-98],[294,-62],[333,-46],[354,-21],[353,13],[380,70],[357,106],[360,224],[391,335],[370,529],[376,934],[-594,934]],true)
  // The piled far end rises on the other side of the foot.
  stain(565,491,163,45,'#16151cbf',.2)
  stain(690,644,190,80,'#43131bbd',.5)
  group(()=>{
    c.translate(11,13)
    F(d,'#563721c7','#49201497',10)
  })
  F(d,L(402,430,356,780,'#d69856','#f0c880','#f8dfaa','#ddaa6c','#cd935a'),'#82412c',8)
  clip(d,()=>{
    const quiltTop=L(208,418,511,714,'#e0bd7c','#ffedb4','#ffe7a9','#eed9a1','#ecc782')
    F(d,quiltTop)
    // A second star disappears off the left edge.
    const neighbors=['ocean','rose','honey','russet','ocean','rose','honey','russet']
    star(p,-478,0,209,neighbors)
    for(const u of [-249,217]){
      F(box(u,-245,30,1150),'#c4522e')
      F(box(u+7,-245,16,1150),'#f0bc6b')
      for(let v=-235;v<896;v+=30){
        F(through([[u+15,v],[u+25,v+14],[u+15,v+27],[u+4,v+12]],true),'#4e7973')
        E(...fold(u+15,v+14),2.4,1.8,'#ffc876')
      }
    }
    for(const v of [-247,218,683]){
      F(box(-605,v,1100,30),'#9f3827')
      F(box(-605,v+6,1100,18),'#e29f48')
      for(let u=-480;u<412;u+=27) E(...fold(u+13,v+16),4,3,'#8d372c')
    }
    for(let v=-232;v<916;v+=465) for(let u=-234;u<450;u+=464){
      F(through([[u-63,v],[u,v-57],[u+60,v],[u,v+59]],true),'#984126')
      F(through([[u-36,v],[u,v-33],[u+36,v],[u,v+33]],true),'#dec48e')
      F(through([[u-19,v],[u,v-20],[u+19,v],[u,v+20]],true),'#427177')
    }
    for(const u of [-216,125]){
      for(const v of [-210,133,251,585]) sprigs(p,u,v,u+90,v+79,false)
    }
    for(let u of [-211,210,-255,255]) {
      const line=through([[u,-305],[u,855]])
      S(line,'#8e583766',1.5)
      dash(line,'#fff9c4c4',2,[4,5])
    }
    for(let s=-3;s<=3;s++){
      for(let t=-3;t<=3;t++){
        const u=195*s, v=195*t
        const seam=through([[u-195,v],[u,v-195],[u+195,v],[u,v+195]],true)
        dash(seam,'#88523553',1.5,[4,6])
      }
    }
    star(p,0,0,213,['rose','gap','russet','honey','indigo','clay','blue','ocean'])
    star(p,466,0,212,['blue','honey','rose','indigo','blue','rose','indigo','rose'])
    star(p,0,464,213,['ocean','clay','indigo','rose','honey','blue','rose','indigo'])
    star(p,-466,464,213,neighbors)
    // Undulating bands of cool half-light, broken where folds turn.
    for (let u=-605;u<415;u+=5) {
      for(let v=-362;v<923;v+=10){
        const [x,y]=fold(u,v),[xx,yy]=fold(u+5,v),[nx,ny]=fold(u,v+10),[px,py]=fold(u+5,v+10)
        const t=min(1,max(0,(v+u*.117-66)/84))
        const falloff=(yy-y-.58)/5*(1-t)+(5-xx+x)/6.6*t
        if(Math.abs(falloff)<.035)continue
        c.globalAlpha=Math.min(.49,.77*Math.abs(falloff))
        F([x,y,xx,yy,px,py,nx,ny],falloff>0?'#261d37':'#ffefaf')
      }
    }
    c.globalAlpha=1
    F(d,L(430,435,380,687,'#7e372b5c','#fff89c0b','#ffe99e00','#28264408','#1920412d'))
    F(d,L(320,632,301,754,'#fdf2a000','#ffed981c','#42275050','#212239bf'))
    stain(582,460,248,135,'#412136bb',.38)
    stain(143,524,274,177,'#fff1a056',-.14)
    stain(483,461,170,60,'#272437bf',.16)
    stain(337,459,125,37,'#fffed1a9',-.15)
    stain(382,482,83,10,'#3e273c90',.19)
    stain(290,542,119,75,'#fff4a85b')
    stain(702,612,223,181,'#84472132',.18)
    stain(98,670,298,231,'#273f7168',.38)
    stain(146,999,237,476,'#aa793748',-.27)
    stain(79,1346,475,326,'#19183088',.32)
    stain(690,1106,297,522,'#140e219a',-.38)
    stain(460,631,171,112,'#ffff901d',.3)
    S(d,'#a43628',14)
    S(d,'#51232d77',6)
    dash(d,'#ffcc7f',2,[3,6])
  })
}
// The cuff is cut down to the same diamond as the paper pattern. Keep
// the button at the same stitch, even after the other pieces change.
export function lastPoint(p){
  const {S,F,E,L,dash,stain,clip}=p
  const d=through([[0,0],[107,44],[151,151],[44,107]],true)
  F(d,'#e1e5cb','#5a3b32',3.3)
  clip(d,()=>{
    for(let u=-10;u<167;u+=16) S(through([[u,-4],[u,170]]),'#174a81c9',8.9)
    for(let v=-12;v<160;v+=16) S(through([[-4,v],[168,v]]),'#1e4f8fbd',5.8)
    F(d,L(427,606,533,713,'#efd88450','#fffabe0c','#26326760'))
    S(d,'#201d3c45',7)
    const cuff=through([[32,71],[144,130],[164,164],[28,124]],true)
    F(cuff,L(449,659,527,716,'#a7b3a0','#eae2bd','#a5aa99'),'#4a5460',2)
    dash(cuff,'#ffffc9',2,[3,5])
  })
  dash(d,'#ffe4a7',2.4,[5,4])
  stain(486,670,21,10,'#3d282eac',.16)
  pearl(p,484,668,10)
}

export function basting(p){
  const {S,dash}=p
  dash(through([[11,11],[98,45],[144,145],[43,101]],true),'#623332b4',2.5,[8,6])
  const [x,y]=fold(87,89)
  pin(p,x,y,-2.36,6.5,'#ae1d1c')
  S('M'+(x+9)+' '+y+' q55 11 41 50 t34 60','#a14332',1.5)
}
