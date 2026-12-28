import { PI, TAU, cos, sin, arc, band, polar, project, spoke, ring, star, path,
  lineGrad, stroke, box, oval, haze, stream } from './paint.js'

const R=914, step=TAU/19, offset=-.133, floor=39, spring=167
function vault(x,y,r,bottom) {
  const p=[[x-r,bottom],[x-r,y]]
  for(let i=0;i<=56;i++) p.push([x-r*cos(PI*i/56),y+r*sin(PI*i/56)])
  p.push([x+r,bottom])
  return p
}

// Drawn in elevation and projected tangent to the drum.
function bay(c,i,rand) {
  const az = offset + i*step
  const X=(a,y,d=0)=>project((R-d)*sin(az)+a*cos(az),y,(R-d)*cos(az)-a*sin(az))
  const points=(ps,d)=>ps.map(([a,y])=>X(a,y,d))
  const poly=(p,col,d=0)=>path(c,points(p,d),col)
  const line=(p,col,w=1,d=0)=>stroke(c,points(p,d),col,w)
  const arch=(r,col,w,d=0,y=spring,b=floor)=>line(vault(0,y,r,b),col,w,d)
  const vert=(a,b,y,h,col,d=0)=>poly([[a,y],[a,h],[b,h],[b,y]],col,d)
  const sliver=(a,b,y,h,col,d=0)=>line([[a,y],[b,h]],col,1,d)
  const [x,y,k]=X(0,0), light=i===-1||i===-2
  const deep=i>=2||i < -2
  const wash=(t,h,...cols)=>lineGrad(c,x,X(0,t)[1],x,X(0,h)[1],...cols)
  vert(-162,162,3,318,wash(floor,320,'#45413c','#715c4b','#af8760','#7b6050'))
  for(let j=0;j<12;j++) {
    const h=47+21*j,a=-150+rand()*68,b=150-rand()*60
    sliver(a,b,h,h,'#2a211d4a')
    sliver(a,b,h+.9,h+.9,'#ffe2ae45')
    for(let n=0;n<3;n++) {
      const x0=a+rand()*(b-a)
      vert(x0,x0+rand()*65,h+1,h+21,(n%2?'#cea46e':'#56372e')+'18')
    }
  }
  arch(114,'#301b1f6c',10*k)
  arch(114,'#f8d5a485',2*k,2)
  arch(109,'#453531',4*k,2)
  arch(105,'#d3a77d',6*k,3)
  arch(102,'#4a2b24',2*k,3)
  arch(98,'#ffda9e9b',5*k,4)
  poly(vault(0,spring,96,floor),wash(80,255,'#4c4033','#39302d','#201f24'),4)
  poly(vault(0,spring,92,floor),wash(floor,265,'#383733','#272528','#161b20'))
  for(let n=0;n<21;n++) {
    const t=n/21*PI
    sliver(-100*cos(t),-116*cos(t),spring+100*sin(t),spring+116*sin(t),'#412622a5',5)
    sliver(-100*cos(t-.009),-110*cos(t-.009),spring+100*sin(t-.009),spring+110*sin(t-.009),'#f5deb892',5)
  }
  // Recess and jamb in shadow.
  c.save()
  path(c,points(vault(0,spring,94,floor),3))
  c.clip()
  if(light) {
    vert(-132,132,floor,300,wash(floor,285,'#b78864','#ffdaa0','#ffedbd','#fff9d8'))
    for(let n=0;n<5;n++) {
      let a=-112+rand()*215
      const h=45+rand()*80
      for(let j=0;j<120;j++) {
        const v=rand(), u=a+8*(rand()+rand()+rand()-1.5)*(1-v)
        const [m,p]=X(u,35+h*v)
        oval(c,m,p,1+rand()*5,rand()*5,'#88734c18')
      }
    }
    for(let a=-120;a<=121;a+=24) {
      vert(a-1,a+1,44,284,'#7353384b')
      if(a%48===0) vert(a-3,a+3,43,292,'#46352daf')
    }
    for(let v=68;v<250;v+=26) vert(-120,120,v,v+1,'#71443257')
    for(let v of [167,174,73,80]) vert(-120,120,v,v+3,'#6f473694')
    for(let a of [-72,-24,24,72]) line(vault(a,163,23,70),'#694c37ad',2.5)
    for(let r of [23,28,39,84,88]) {
      const p=[]
      for(let n=0;n<=80;n++) p.push([r*cos(n*TAU/80),213+r*sin(n*TAU/80)])
      line(p,'#976a497f',1.7)
    }
    for(let n=0;n<12;n++) {
      const t=TAU*n/12
      sliver(29*cos(t),80*cos(t),213+29*sin(t),213+80*sin(t),'#a47c55a0')
    }
    vert(-128,128,39,63,'#4b3a2a')
    vert(-128,128,63,67,'#ecc486')
  } else {
    const portal = i%2 === 0
    const tint=deep?'#393235':'#694b3a'
    poly(vault(0,spring,94,floor),wash(floor,275,'#393837',tint,'#77513d','#251e20'),-30)
    arch(85,'#dfa36f69',1.3,-32)
    arch(82,'#180d14ac',2,-32)
    arch(76,'#ffe1a948',1,-32)
    arch(68,'#211d2454',.8,-32)
    for(let n=0;n<150;n++) {
      const j=rand()*188-94,b=44+rand()*206
      vert(j,j+rand()*4,b,b+rand()*68,n%2?'#ffcc7f0d':'#24191f21',-32)
    }
    for(let h of [67,73,77,132,157,161,162]) vert(-95,95,h,h+2,'#251a2085',-32)
    for(let h of [73,162]) vert(-95,95,h+2,h+3,'#e5b1787d',-32)
    const ry = portal?202:168
    for(let r of [28,25,21]) {
      const p=[]
      for(let n=0;n<49;n++) p.push([r*cos(n*TAU/48),ry+r*sin(n*TAU/48)])
      line(p,'#c19664ac',r===25?2:.8,-36)
    }
    for(let m=0;m<16;m++) {
      const t=TAU*m/16
      sliver(6*cos(t),19*cos(t),ry+6*sin(t),ry+19*sin(t),'#bc8d56',-36)
    }
    if(portal) {
      arch(46,'#231a1d',6,-29,109)
      arch(43,'#d2af89',2,-28,109)
      arch(40,'#18161a',7,-28,109)
      poly(vault(0,108,37,floor),'#11161d',-28)
      vert(21,24,floor,125,'#e4a66477',-28)
      vert(21,22,floor,125,'#ffce89',-28)
      vert(-34,35,floor,floor+1.25,'#b8875b',-28)
      for(let e of [-1,1]) {
        for(let h of [48,55,108,112]) vert(43*e,53*e,h,h+3,'#251419',-26)
        for(let h of [51,115]) vert(43*e,53*e,h,h+1,'#fec995',-26)
      }
    } else {
      for(let a of [-62,-31,0,31,62]) {
        vert(a-12,a+12,80,127,'#25151947',-31)
        vert(a-12,a+12,80,82,'#e3af7948',-31)
        vert(a+10,a+12,80,127,'#fed29238',-31)
      }
    }
    vert(-145,145,40,285,wash(75,266,'#0f222732','#211c2300','#20181b90','#14131afb'))
  }
  c.restore()
  for(let sign of [-1,1]) {
    const a=sign*106
    for(let h of [42,46,49,54,spring-4,spring+1]) {
      vert(a-13,a+13,h,h+4,'#35251e',6)
      vert(a-13,a+13,h+4,h+5,'#f4c88e',6)
    }
    vert(a-4,a+5,55,spring-5,sign>0?'#c98b5b':'#644231',6)
    vert(a-5,a-3,55,spring-5,'#faddab',6)
  }
  poly([[-8,262],[-13,291],[13,291],[7,262]],'#4a2e28',8)
  vert(-9,9,270,287,'#af8258',9)
  if(deep) vert(-157,157,20,299,'#101c25a3',15)
}

function pilaster(c,a) {
  const P=(u,h)=>polar(874,a+u/874,h)
  const [x,y,k]=P(0,43), [xx,yy]=P(0,284)
  const slab=(w,h,t,col)=>{
    const u=900-w, v=21+(w-26)*.7
    path(c,[polar(u,a-v/u,h),polar(u,a-v/u,h+t),polar(u,a+v/u,h+t),polar(u,a+v/u,h)],col)
    stroke(c,[polar(u,a-v/u,h+t),polar(u,a+v/u,h+t)],'#e4bb85b5',.95)
    stroke(c,[polar(u,a-v/u,h),polar(u,a+v/u,h)],'#190e14a1',1.7)
  }
  const fill=lineGrad(c,x-25*k,y,x+25*k,y-(xx-x)*50*k/(yy-y),
    '#48352b','#d5a86f','#936345','#513636','#302729')
  slab(38,39,17,'#523b2e')
  slab(39,56,4,'#73503a')
  slab(32,60,6,'#8f674a')
  path(c,[P(-22,66),P(-18,259),P(18,259),P(22,66)],fill)
  for(let j=-8;j<=8;j++) {
    const v=sin(j/17*PI)
    stroke(c,[P(v*22,66),P(v*18,260)],j%2?'#2f191e70':'#fad8b056',.9)
  }
  slab(29,65,3,'#694537')
  slab(24,67,2,'#997046')
  slab(23,252,5,'#3d2929')
  slab(29,257,3,'#8c5e40')
  slab(32,260,12,'#55352a')
  for(let j=-3;j<=3;j++) {
    const t=j*7
    path(c,[P(t,259),P(t-3,267),P(t+.5,272),P(t+3,266)],j<2?'#d4a26e':'#775344')
  }
  slab(36,272,4,'#a56d4b')
  slab(40,276,5,'#483333')
  slab(44,281,5,'#886146')
}

function distantGallery(c) {
  box(c,-920,-2200,3200,2770,lineGrad(c,700,-1000,700,300,'#191720','#525253','#d9b584','#97694a'))
  for(let j=-5;j<=5;j++) {
    const a=offset+j*step,b=step*.46
    const wall=i=>polar(944,a+i,315), top=i=>polar(944,a+i,876)
    path(c,[wall(-b),wall(b),top(b),top(-b)],'#383035')
    const pts=vault(0,563,98,373).map(([x,y])=>polar(941,a+x/941,y))
    const x=wall(0)[0]
    const window = j===-1||j===-2||j===0||j===2
    path(c,pts,window?lineGrad(c,x,-307,x,-45,'#ffeab9','#e8b782','#b98861'):'#262329','#815d4b',8)
    for (const d of [-.045,0,.045]) stroke(c,[polar(938,a+d,372),polar(938,a+d,613)],'#332623',6)
    for (const h of [385,472,477,561,564]) stroke(c,arc(935,h,a-.105,a+.105),'#322729',4)
    for (const d of [-b,b]) stroke(c,[wall(d),top(d)],'#664639',14)
    stroke(c,arc(940,686,a-b,a+b),'#cc9b6928',6)
  }
  for(const [r,y,h,tint] of [[910,302,33,'#775140'],[895,319,6,'#ca955e'],[899,322,4,'#38292b'],
      [894,328,4,'#b07c58'],[899,337,36,'#413332'],[887,369,9,'#91634d']]) {
    band(c,r,r,y,y+h,tint)
    stroke(c,arc(r,y+h,-1.57,1.57),'#e1b982',1)
  }
  for(let i=-114;i<=114;i++) {
    const a=i*.012
    stroke(c,[polar(893,a,338),polar(893,a,369)],i%7?'#a67b54':'#a68358',i%7?3:7)
  }
  haze(c,300,-256,590,620,'#ffc77b9f')
  haze(c,1169,-300,880,800,'#112634c3')
  // Beyond the gallery only a few of the vault ribs can still be seen.
  for(let j=-5;j<=5;j++){
    const t=j*step+offset
    const points=[]
    for(let m=0;m<=54;m++){
      let q=m/54
      points.push(polar(941*(1-q*q),t,685+430*(2*q-q*q)))
    }
    stroke(c,points,'#1c131ed4',11)
    stroke(c,points,'#9679607c',3)
  }
  for(let h of [675,681,697,725,735,746,754]){
    stroke(c,arc(925,h,-1.57,1.57),'#19182382',6)
    stroke(c,arc(925,h-2,-1.57,1.57),'#efbd8154',1.5)
  }
  haze(c,308,-241,564,504,'#ecb5774f')
  box(c,-820,-2200,3300,2111,lineGrad(c,0,-902,0,-70,'#0f151f',[.39,'#141c24f2'],[.64,'#14202cb7'],'#48302900'))
}

function arcade(c,rng) {
  distantGallery(c)
  for(let i=-5;i<=5;i++) bay(c,i,rng)
  for(let i=-5;i<5;i++) pilaster(c,offset+(i+.5)*step)
  for(const [r,y,h,col] of [[897,285,37,'#785741'],[872,286,7,'#b48c5d'],[877,294,4,'#38222a'],[878,300,16,'#5f463a'],[863,317,6,'#a66e45'],[857,325,5,'#dfa451']]) {
    band(c,r,r,y,y+h,col)
    stroke(c,arc(r,y+h,-1.57,1.57),'#dfb278',1)
  }
  for(let j=-12;j<12;j++) {
    const a=j*step/2+offset
    for(let m=-3;m<=3;m++) {
      const [x,y]=polar(875,a+m*.018,307)
      star(c,x,y,m===0?5:2,'#c1945d96')
    }
  }
  band(c,915,813,39,39,'#84654c')
  for(let j=0;j<6;j++) {
    const r=816-j*15, h=39-j*6.5
    band(c,r,r,h,h-6.6,'#302429')
    band(c,r,r-16,h-6.4,h-6.4,j===5?'#503832':'#896752')
    stroke(c,arc(r,h,-1.7,1.7),'#d3a673',1.6)
    stroke(c,arc(r-2,h-5,-1.7,1.7),'#130c14bd',1)
    for(let m=-34;m<34;m++) spoke(c,r,r-15,m*TAU/108,h-6,'#311c1f94',.7)
  }
  // A gilt lattice standing in fragments between the stair heads.
  for(let j=-5;j<=5;j++) {
    const a=offset+j*step
    const lo=a-step*.45, hi=a+step*.45
    if(j%2===0) continue
    for(let h of [40,43,77,81]) stroke(c,arc(823,h,lo,hi),'#372329',2)
    stroke(c,arc(823,83,lo,hi),'#f8c68e',1)
    for(let m=0;m<=20;m++) {
      const t=lo+(hi-lo)*m/20
      stroke(c,[polar(823,t,40),polar(823,t,79)],'#241c1d',m%10?1.7:5)
      if(m%10===0) {
        const [x,y]=polar(823,t,87)
        oval(c,x,y,4,4.5,'#382b2a')
        oval(c,x-1,y-1.4,2,1.8,'#cca679')
      } else {
        const [x,y]=polar(823,t,61)
        oval(c,x,y,1.8,3,'#43302b')
      }
    }
  }
}

// Tessellated pavement. Lighter stone follows the tangent to the drum.
function pavement(c,rng) {
  const shade=lineGrad(c,420,181,580,844,'#715648','#5b5445','#262f32','#201d23')
  path(c,[...arc(730,0,-1.5,1.5),[2500,2750],[-1240,2750]],shade)
  ring(c,732,0,shade)
  c.save()
  c.clip()
  for(let i=0;i<96;i++) {
    const a=i*TAU/96,b=a+TAU/96,t=(a+b)/2
    for(let j=0;j<5;j++) {
      const r=520+j*41
      const dark=(i+j)%2
      path(c,[polar(r,a),polar(r,b),polar(r+41,b),polar(r+41,a)],
        dark?'#141d2596':'#b7a07c35','#0c1e214c',.85)
      spoke(c,r,r+41,a+.0012,0,'#e6cc9b3b',.65)
    }
    if(i%2) {
      const rays=[polar(535,t),polar(661,a),polar(710,t),polar(661,b)]
      path(c,rays,'#a2774249','#261e22',1)
    }
    // Inlays in the range gallery.
    if(i%4===0) {
      const p=[]
      for(let n=0;n<16;n++) {
        const t0=n*TAU/16,d=n%2?12:(n%4?28:48)
        p.push(polar(615+cos(t0)*d,a+sin(t0)*d/615))
      }
      path(c,p,'#201923b8','#b7915d',1)
    }
  }
  for(let r of [531,546,551,674,681,697,712]) {
    ring(c,r,0,null,'#120d16a9',4)
    ring(c,r+2,0,null,'#f5d9976b',1.4)
  }
  for(let j=0;j<4600;j++) {
    const t=TAU*rng(), r=508+223*rng()
    const [x,y,k]=polar(r,t)
    stroke(c,[[x,y],[x+k*19*rng(),y+k*rng()]],j%2?'#14112a20':'#fed79023',rng()*1.7)
  }
  for(let j=-4;j<4;j++) {
    const a=j*step+offset
    const [x,y]=polar(717,a)
    const [u,v]=polar(510,a)
    path(c,[...arc(723,0,a-.13,a+.13),...arc(431,0,a+.2,a-.2)],
      lineGrad(c,x,y,u,v,j===-1||j===-2?'#ffd38db6':'#38222cb3','#82655100'))
  }
  c.restore()
}

function giltRim(c) {
  const metal=lineGrad(c,30,360,1172,635,'#4c352a','#ac774b','#ffd493','#715040','#30242a')
  ring(c,535,0,null,'#120d18c9',4)
  ring(c,527,0,null,'#d6ad728a',1)
  ring(c,517,0,'#1f1820','#130c14',2)
  ring(c,519,8,metal,'#b1976b',1)
  ring(c,513,9,'#29272b','#251c24',2)
  ring(c,510,9,null,metal,1.65)
  ring(c,504,9,null,metal,1)
  ring(c,475,9,null,metal,1)
  for(let i=0;i<360;i++) {
    const a=i*TAU/360
    const long=i%15===0
    if(long) {
      path(c,[polar(470,a,9),polar(491,a-.018,9),polar(506,a,9),polar(491,a+.018,9)],metal)
      path(c,[polar(480,a,9),polar(491,a-.006,9),polar(500,a,9),polar(491,a+.006,9)],'#331712')
    } else {
      spoke(c,478,i%5===0?503:486,a,9,metal,i%5===0?1.6:.9)
      if(i%5===0) spoke(c,493,502,a+.005,9,'#d4a669',1)
    }
  }
  ring(c,470,9,'#312420',metal,5)
  ring(c,466,5,'#3e302b','#261821',3)
  ring(c,463,3,null,'#b98f64',2)
}

function salt(c,rng) {
  const white=lineGrad(c,611,294,682,755,'#988975','#d2bea1','#eddebe','#cfc5ab','#8f8a80')
  ring(c,460,2,white)
  c.save()
  c.clip()
  haze(c,838,528,810,290,'#fbeacaca')
  // Shadows of the ribs of the windows, and a cool open pool on the right.
  path(c,[[-20,510],[491,265],[1162,574],[904,761],[355,635]],lineGrad(c,300,300,667,647,'#ffda92b8','#fff0cb81','#f9dd9900'))
  for(let i=0;i<6;i++) {
    let x=230+103*i
    path(c,[[x-95,264],[x+8,264],[x+618,722],[x+430,715]],
      lineGrad(c,612,301,607,634,i%2?'#50374328':'#ffe8bc12','#5b3f3700'))
  }
  haze(c,1167,402,453,380,'#2533399f')
  haze(c,289,655,473,206,'#13213482')
  haze(c,280,415,547,178,'#ffefc0b3',-.12)
  for(let i=0;i<3400;i++) {
    const t=TAU*rng(), r=461-156*pow2(rng())
    const [x,y,k]=polar(r,t,2)
    const w=rng()**4
    oval(c,x,y,k*(.6+w*5),k*(.2+w*.68),i%4?'#fff9df52':'#3a333d33',null,1,.13*cos(t))
  }
  for(let i=0;i<560;i++) {
    const t=TAU*rng(), r=454-78*rng()**4
    stroke(c,arc(r,2,t,t+.04*rng(),4),i%2?'#ffedc686':'#48302952',rng()+.35)
  }
  // A broken lip of salt catches against the brass.
  for(let i=0;i<3200;i++){
    const t=TAU*rng(), r=458-22*rng()**3
    const [x,y,k]=polar(r,t,3)
    const w=.35+1.8*rng()**2
    oval(c,x+w,y+.6,k*w*1.4,k*w*.61,'#42282457')
    oval(c,x,y,k*w,k*w*.72,i%3?'#fff4ce82':'#e7d6bd7f')
  }
  for(let r of [452,450,439]) ring(c,r,2,null,r===450?'#fff7dc82':'#8b6d5350',.9)
  c.restore()
}
const pow2=x=>x*x

function air(c,rng) {
  // The upper passage is almost lost in the dust.
  box(c,-1500,-2250,4200,2650,lineGrad(c,0,-796,0,400,'#86624a00',[.46,'#86624a41'],[.66,'#d9a26754'],[.84,'#e6b77c33'],'#99795b00'))
  haze(c,1213,166,890,508,'#08262bc7')
  haze(c,57,121,735,460,'#713c3651')
  haze(c,670,131,788,190,'#94564637')
  haze(c,650,223,693,64,'#ce92662c')
  haze(c,166,347,414,344,'#1c253457')
  // A hairline of daylight in the eastern doorway.
  const key=offset+2*step
  const [x1,y1]=polar(945,key+.022,39)
  const [x2,y2]=polar(945,key+.022,125)
  haze(c,x1,y1-13,30,70,'#eb683128')
  stroke(c,[[x1,y1],[x2,y2]],'#f590447d',2.6)
  stroke(c,[[x1,y1],[x2,y2]],'#ffe0a9cd',.9)
  stroke(c,[[x1-26,y1+1],[x1,y1]],'#ebb6789c',1)
  path(c,[[x1,y1],[x1-11,y1],[x1-48,y1+56],[x1-25,y1+59]],
    lineGrad(c,x1,y1,x1,y1+59,'#f59a4e64','#f7943b00'))
  for(let i=0;i<6;i++){
    const [x,y]=polar(817-i*15,key+.022,39-i*6.5)
    stroke(c,[[x-4,y],[x+2,y]],'#e8bc8273',.88)
  }
  // Far light and air in the shaft.
  for(let j of [-2,-1]) {
    const x=polar(915,offset+j*step,175)[0]
    haze(c,x,99,205,209,'#ffbc6a77')
    haze(c,x,91,100,125,'#fff0b590')
  }
  for(let j=0;j<68;j++) {
    const a=rng()*397-150,w=1+rng()**3*144
    path(c,[[a,-155],[a+w,-155],[a+880+w*1.2,485],[a+845,485]],
      lineGrad(c,a,-140,a+816,451,'#ffe6a700',[.26,j%6?'#ffe6a709':'#ffe6a719'],[.66,'#fff2c00a'],'#fdedba00'))
  }
  haze(c,272,138,455,222,'#ffd58d4b',.42)
  haze(c,160,73,388,105,'#ffeaaf47')
  haze(c,590,40,363,166,'#ffd38868',.74)
  haze(c,1087,294,652,490,'#14232a3c')
  haze(c,745,289,435,173,'#d6c19636')
  box(c,-1100,-2450,3600,5450,lineGrad(c,-200,250,1350,250,
    '#13111ce8',[.21,'#43272100'],[.64,'#4c2e2900'],'#0f1724c0'))
}

export function hall(c,seed) {
  const rng=stream(seed)
  arcade(c,rng)
  pavement(c,rng)
  air(c,rng)
  giltRim(c)
  salt(c,rng)
  haze(c,535,308,502,71,'#602e1e30')
}

