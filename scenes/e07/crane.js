function truss(p,col,x,y,u,v,w,h,n,thick) {
  const {poly,line,oval}=p
  const l=Math.hypot(u-x,v-y), nx=(v-y)/l, ny=(x-u)/l
  const point=(t,s)=>[x+(u-x)*t+nx*(w+t*(h-w))*s,y+(v-y)*t+ny*(w+t*(h-w))*s]
  for(const s of [-1,1])line(col,thick,...point(0,s),...point(1,s))
  for(let i=0;i<n;i++){
    const t=i/n,b=(i+1)/n
    line(col,thick*.56,...point(t,-1),...point(t,1),...point(b,-1))
    line(col,thick*.36,...point(t,-1),...point(b,1))
    if(i%3===0)oval(col,...point(t,-1),thick,thick)
  }
  poly(col,[...point(.97,1),...point(1.01,1),...point(1.01,-1),...point(.97,-1)])
}

function distantCrane(p,x,y,s,col,dir) {
  const {c,poly,rect,line}=p
  c.save()
  c.translate(x,y)
  c.scale(s*dir,s)
  poly(col,[-34,0,-8,-67,5,-67,30,0,16,0,0,-46,-18,0])
  rect(col,-22,-83,54,22)
  truss(p,col,-17,-75,-123,-143,6,3,10,2.5)
  line(col,4,2,-80,11,-124,24,-79)
  line(col,1.7,11,-124,-124,-143,-48,-74)
  line(col,1.1,-121,-143,-121,-56)
  rect(col,-124,-56,5,8)
  c.restore()
}

export function coast(p) {
  const {c,r,pick,line,rect,poly,oval,grad,glow}=p
  rect(grad(0,649,0,773,'#df935f','#f9bd71','#8a4937'),-240,653,2060,122)
  glow(993,649,414,36,'#fff6bc','#ffb45900')
  // Low slivers of land with a scatter of sheds, masts and spoil heaps.
  for(let k=0;k<3;k++){
    const y=654+8*k
    const col=['#ad6e55','#9e5940','#774534'][k]
    let land=[1017+113*k,y+3]
    for(let x=1037+113*k;x<1850;x+=4) {
      const top=y-Math.max(1,(x-1000)*.027)*(1+.25*Math.sin(x*.044+k)+.36*Math.sin(x*.019))+r(-3,3)
      land.push(x,top)
      if (r()<.14)rect(col,x,top-r(2,19),r(1,12),24)
      if (r()<.065)line(col,r(.7,2.1),x,top,x-1,top-r(21,59))
    }
    poly(col,[...land,1860,y+8])
  }
  distantCrane(p,1220,647,.42,'#a46145',1)
  distantCrane(p,1633,638,.91,'#985740',1)
  distantCrane(p,1448,647,.76,'#95573f',-1)
  distantCrane(p,1769,644,1.2,'#8a4d40',1)
  for(let i=0;i<12;i++){
    const x = r(1450,1890),y=r(611,641),h=r(24,82)
    rect('#855143',x,y-h,r(1,6),h+13)
    for(let j=0;j<12;j++) glow(x+9*j,y-h-3*j,6+6*j,5+j,'#64474b16','#85615300')
  }
  for(let i=0;i<180;i++){
    const x=r(720,1800),y=r(656,717)
    line(pick(['#fff1b475','#ad6c4044','#69353155']),r(.8,2),x,y,x+r(3,55),y)
  }
  // Beach below the highest water mark
  poly(grad(0,670,0,777,'#7b3c28','#321e21','#211922'),
    'M1205 688 Q1362 679 1412 667 L1850 650 L1850 777 L1096 758 L1197 743 L966 733 L1277 715 L1140 707 L1390 701Z')
  poly('#361e1c','M-200 692 L788 687 L821 698 L944 705 L878 713 L1012 718 L925 740 L1150 752 H-200Z')
  glow(608,688,344,46,'#f76616cf','#f4691100')
  for(let i=0;i<160;i++) {
    const x=r(1161,1800),y=684-(x-1170)*.042+r(0,13)
    rect(pick(['#452528','#5f3326','#7d4836']),x,y-r(1,12),r(3,23),r(3,12))
  }
  glow(1195,654,335,101,'#ffc05f59','#ff892600')
}

export function crane(p,{x,y}) {
  const {r,poly,line,rect,grad,oval,glow}=p
  const col='#52342f', lit='#855031', shadow='#3c2730'
  // Travelling gantry and counterweight
  poly(col,[1258,674,1301,568,1352,568,1391,672,1361,672,1321,599,1281,674])
  truss(p,col,1375,661,1277,600,5,3,8,2)
  line(col,5,1269,649,1368,592)
  line(col,6,1273,640,1374,640)
  rect(shadow,1261,660,32,19)
  rect(shadow,1360,661,34,18)
  rect(col,1277,563,91,28)
  rect(shadow,1263,537,131,31)
  rect(lit,1263,542,30,22)
  rect(col,1292,511,71,51)
  for(let i=0;i<4;i++)rect('#221823',1299+i*13,517,10,11)
  rect(col,1360,526,47,36)
  rect(shadow,1356,547,55,15)
  rect(col,1350,503,6,26)
  for(let i=0;i<17;i++)line(col,1.4,1260+9*i,552,1260+9*i,536)
  line(col,1.8,1261,537,1407,537)
  line(shadow,4,1258,552,1409,552)
  line(col,1.4,1290,514,1365,514)
  // The head follows an arc as the jib turns over the lighter.
  truss(p,col,1277,548,x,y,16,6,19,3.9)
  truss(p,col,1292,552,x+2,y+2,9,3,20,1.5)
  truss(p,col,1310,522,1344,402,7,3,10,3)
  truss(p,col,1376,531,1344,402,7,4,10,2.5)
  line(col,3,1342,405,1389,539)
  line(col,1.7,1344,402,x,y-6)
  line(col,1.1,`M1344 409 Q${(x+1344)*.5} ${(y+428)*.5} ${x} ${y}`)
  line(col,1.25,`M1345 411 Q${(x+1259)*.5} ${(y+511)*.5} ${x} ${y-2}`)
  line(col,1.8,1263,529,x,y-8)
  line(col,1.55,1344,407,(1277+x)*.5,(548+y)*.5)
  oval(shadow,1344,403,7,8)
  oval(col,x,y-4,8.3,8.3)
  oval(lit,x,y-4,3.7,3.7)
  line(shadow,4,1332,410,1358,410)
  line(shadow,2,1346,401,1348,383)
  // A lop-sided ladder, access platform and hoist machinery
  line(col,3,1271,598,1380,598,1373,578,1276,578,1271,598)
  for(let i=0;i<11;i++)line(col,1.4,1276+10*i,578,1274+10*i,598)
  for(let i=0;i<16;i++)line(shadow,1.9,1251+1.2*i,533+8*i,1261+1.2*i,533+8*i)
  line(shadow,2,1251,533,1270,659,1280,659,1261,533)
  line(col,1.4,1245,532,1245,514,1283,514)
  poly(shadow,[1250,493,1284,498,1287,552,1251,552])
  rect(lit,1252,501,12,23)
  rect('#cf8d58',1254,502,8,19)
  for(let i=0;i<3;i++)rect('#995436',1266+5*i,504,3,13)
  line(col,3,1242,492,1288,497,1290,520)
  oval(shadow,1321,565,20,13)
  line('#713723',4,1330,566,1388,561)
  line('#442826',3,1356,500,1378,500,1378,531)
  glow(1287,620,263,137,'#ffa65c4d','#ff713500')
}

export function sling(p,rig) {
  const {head,x,y,angle,roll,load,full}=rig
  const { c,poly,line,rect,grad,oval,r } = p
  const metal='#342021'
  line(metal,1.9,head.x-6,head.y-5,x-3,y)
  line(metal,1.65,head.x+5,head.y-3,x+4,y)
  line(metal,1.25,head.x+9,head.y,x+6,y-5)
  oval(metal,x,y,6.7,10)
  line(metal,4,x,y,x,y+13,x-4,y+17,x-8,y+14)
  // The ship's own tackle hauls the block inboard to the next bay.
  if(rig.scoring || (load && full<1)) {
    c.save()
    c.globalAlpha=load ? 1-full : Math.min(1,rig.u*14)
    line('#161521',1.95,253,216,x,y)
    line('#c87837',.74,255,216,x+2,y)
    c.restore()
  }
  if(!load)return
  const height=64-48*roll
  const width=134+42*roll
  c.save()
  c.translate(x,y+14)
  c.rotate(angle)
  line(metal,1.9,-width*.39,52,-4,0,width*.35,52)
  line(metal,1.1,-width*.36,52,-4,0,width*.39,52)
  c.translate(0,50)
  c.scale(width/134,height/56)
  c.translate(0,-50)
  poly(grad(-40,45,55,96,'#943e20',patinas[load.patina],'#391f1f','#281c20'),
    [-67,46,-43,45,-42,48,34,45,39,49,60,47,60,60,56,67,63,66,65,105,39,104,31,98,-16,101,-19,95,-38,99,-40,107,-61,104,-67,89])
  for(let i=0;i<28;i++) {
    const a=r(-58,57)
    rect('#140d1b37',a,49,r(1,6),r(3,49))
  }
  line('#1e1820',3,-65,51,61,50)
  line('#ffaf56',1.5,-68,46,-61,104,35,101)
  line('#271619',3,-67,47,-69,103,-46,103)
  oval('#ffde8c',-52,55,4,4)
  oval('#ffda85',46,55,3.5,3.5)
  line('#ed7232',2.5,-62,97,-37+load.scar*60,97)
  c.restore()
}


export const patinas=['#663321','#5b3226','#a64421','#493035','#8e411c','#60403b']

