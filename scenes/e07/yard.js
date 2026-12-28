// Figures are posed around the line of pull. Local origin is between the boots.
function figure(p,x,y,h,lean,carry=false,coat='#241922') {
  const {c,oval,line,poly,grad}=p
  c.save()
  c.translate(x,y)
  c.scale(h/50,h/50)
  const rim='#ff9a3c'
  oval('#130e18db',0,0,15,2.2)
  line('#1b131b',5,-2,-21,-4,-13,-7,-2,-9,-1)
  line('#13121a',5.7,2,-20,6,-11,7,-1,10,-1)
  line('#c55321',1.1,8,-15,9,-5)
  c.translate(0,-19)
  c.rotate(lean)
  poly(grad(-9,0,10,0,coat,'#1c151c',coat,'#bc4721'),[-7,-1,-5,-12,-7,-18,-4,-22,3,-23,8,-17,6,-3,8,1,4,3,-6,2])
  line('#25161b',4.8,-4,-19,-9,-10,-6,-4)
  if(carry) {
    line('#1b1318',4.6,4,-19,11,-13,18,-14)
    line(rim,1,5,-21,12,-15,20,-15)
    line('#160e19',2.7,-7,-13,35,-14)
  } else line('#1b1318',4.2,5,-19,10,-12,10,-4)
  oval('#170f15',0,-25,4.3,6)
  oval('#f67f2d',3.5,-26,1.1,3.6)
  oval('#37201e',-.5,-29,4.7,3.4)
  line(rim,1,-3,-32,2,-32,4,-29)
  line('#17111b',2,-5,-28,6,-28)
  line(rim,1.2,5,-27,7,-27)
  c.restore()
}

export function shoreDetails(p) {
  const {r,pick,line,poly,rect,glow,oval,grad}=p
  poly('#26161b',[429,673,586,678,578,688,421,686])
  line('#c95827',3,421,673,585,677)
  poly('#140f17',[751,660,784,659,821,703,770,703])
  line('#1c1316',6,722,698,798,665)
  line('#bb4221',2,722,694,798,663)
  for(let i=0;i<24;i++){
    const x=r(788,916),y=r(685,701)
    line('#24141a',r(1.4,4),x,y,x+r(7,34),y+r(-6,3))
  }
  // A low spur of sand under the riggers' feet
  poly('#633823',[1060,691,1102,686,1146,680,1198,682,1273,677,1368,683,1221,697,1134,695])
  line('#bd622f',3,1088,689,1198,694,1287,690)
  // Stacked gas bottles & a tiny open-sided shelter
  for(let i=0;i<4;i++){
    const x=366+i*10,y=706-i*3
    line('#21191d',9,x,y,x-3,y-31)
    line('#16131a',3.2,x-3,y-31,x-4,y-39)
    line('#aa4f22',1.2,x+3,y-24,x+5,y-1)
  }
  // Stockless anchor abandoned at the end of the chain
  oval('#160f15cc',409,704,66,7)
  poly('#171219',[454,707,430,678,395,656,380,672,414,680,451,714])
  line('#874025',4,451,707,428,679,395,657)
  line('#a94921',1.75,447,702,419,673)
  poly('#15121b',[354,694,366,666,378,661,396,640,415,628,425,633,406,651,388,685,379,699,365,704])
  poly('#442523',[359,680,368,662,383,661,406,633,418,627,425,635,400,647,382,680])
  poly('#241619',[379,691,393,667,423,638,435,637,422,654,405,697])
  line('#874227',2.4,377,660,396,638,416,628,425,632)
  line('#77351b',5,412,664,422,647,434,638)
  line('#c0582b',1.9,419,655,434,638)
  oval('#542e24',391,669,11,11)
  oval('#140f17',389,670,8,9)
  line('#9e512d',1.7,393,658,401,665,401,672)
  line('#412322',4,351,692,360,681,376,681)
  oval('#23171b',451,709,11,11)
  oval('#10131a',453,709,6,6)
  line('#d66a32',1.8,450,698,459,700,461,709)
}

export function terns(p,rig) {
  const {poly,c}=p
  const {t,wind,motion}=rig
  const pi=Math.PI
  const phase=t*pi/30
  c.save()
  c.translate(motion*250*Math.sin(phase),motion*(42*Math.cos(phase*2)-52))
  for (const [x,y,s] of [[1163,245,.92],[1197,219,.63],[1154,211,.67],[1247,253,.49],[1222,270,.43],[1309,285,.35],[1318,277,.48]]) {
    const flap=motion*Math.sin(t*4.2+x*.3)
    c.save()
    c.translate(x,y)
    c.rotate(.18*flap+.21*Math.cos(phase)*motion)
    c.scale(1,.75+.57*flap)
    c.translate(-x,-y)
    poly('#3f3035',`M${x-s*13} ${y-s*4} q${s*7} ${-s*2} ${s*13} ${s*4} q${s*6} ${-s*9} ${s*15} ${-s*7} q${-s*10} 2 ${-s*15} ${s*11} Z`)
    c.restore()
  }
  c.restore()
}

function sparks(p,t,x=656,y=643) {
  const {c,r,glow,grad,line,oval,pick}=p
  c.save()
  c.globalCompositeOperation='lighter'
  glow(x,y,46,42,'#ffffee','#ff90072f','#ff710000')
  glow(x,y,17,10,'#ffffff','#ffb73388','#ff930000')
  for(let i=0;i<230;i++) {
    const vx=r(-77,139),vy=r(-118,28), age=(r()+t*r(.63,1.61))%1
    const u=r(.006,.066),w=r(.55,1.75)
    const col=pick(['#fff495dc','#ff8006b9','#ff3700bb','#ffc222d9'])
    const a=x+vx*age,b=y+(vy+158*age)*age
    if(b>698 || a<638 || b>y+15 && a<635)continue
    line(col,w,a,b,a+u*vx,b+(vy+316*age)*u)
  }
  for(let i=0;i<82;i++) {
    const a=r(630,772),b=r(685,703)-7*Math.abs(Math.sin(t*4+i))
    oval(pick(['#ffcf17a8','#ec5b08cc']),a,b,r(.6,3),r(.2,1.4))
  }
  c.restore()
}


// A steady hand, and the man behind him keeping the hose clear of hot slag.
function cutters(p,reach,step) {
  const {c,line,oval,poly,glow}=p
  const soot='#14101b', hot='#ffc351'
  // Flame cutter, bent left leg, heavier weight on the rear boot.
  poly('#1d1118',[588+step,697,601,671,598,656,599,647,609,641,614,646,612,662,623-step*.3,676,619-step,694,611-step,694,611,679,605,673,595+step,696])
  poly('#432021',[600,651,605,644,610,644,606,650,611,657,600,660])
  line('#170f17',5,586+step,697,596+step,697)
  line('#1a1018',5,614-step,695,623-step,695)
  line('#622d22',3,599,667,604,676,602,683)
  line('#f77a21',1.9,611,659,615,668,623-step*.3,675,620-step,690)
  line('#b54517',2,611,680,608,675,604,676)
  c.save()
  c.translate(609,646)
  c.rotate(reach*.49)
  c.translate(-609,-646)
  poly('#1a1116',[603,644,606,630,615,630,619,637,614,645,610,644])
  line('#18111c',3,600,633,618,636)
  oval('#241620',610,632,7,5,.33)
  line(hot,1.1,608,627,614,629,618,633)
  line('#45201a',3,619,635,616,644)
  line(hot,1.4,620,635,618,644)
  c.restore()
  // Long torch and gloved hands
  c.save()
  c.translate(605,652)
  c.rotate(reach)
  c.translate(-605,-652)
  line('#180f16',3,611,649,628,655,650,643,657,643)
  line('#d46522',1,627,653,649,641,655,641)
  line(soot,6,605,649,615,658,636,650)
  line('#af4520',1.7,607,646,616,655,634,647)
  poly('#51221b',[631,650,638,646,639,652,630,655])
  line('#241923',4,605,660,624,663,630,653)
  line(hot,1.8,634,648,640,646,640,650)
  c.restore()
  line('#1a111b',2,'M625 656 C587 661 649 705 603 704 Q535 705 555 668')
  // The hose tender
  line(soot,6,547-step*.75,695,552,680,543,674,562,679,568+step*.75,693)
  line(soot,5,568+step*.75,693,574+step*.75,693)
  poly('#1a141d',[539,677,536,663,540,655,551,651,557,655,553,673,550,680])
  poly('#683020',[538,671,540,656,553,652,558,655,544,660])
  oval(soot,553,649,6,7,.51)
  line('#20151c',3,547,645,562,649)
  line(hot,1.4,555,642,559,645,562,647)
  line('#241320',6,546,662,560,671,574,667)
  line('#b0481e',1.6,547,658,561,668,574,665)
  line('#160f18',2,'M574 666 Q597 657 615 654 M574 667 Q571 694 598 695')
  line('#ea7227',1.3,553,675,563,678,567+step*.5,687)
  if(reach<.12)glow(647,643+reach*50,38,14,'#ffab3c7f','#ef5c1100')
}

function vapour(p,t) {
  const {glow,r,pick,oval,c}=p
  // Light is trapped in the belly of the ship. The wind shears smoke
  // over the weathered side, so the rust shows through in places.
  glow(653,607,96,144,'#ffa320c6','#ff741253','#da390000')
  glow(685,568,64,180,'#ed541771','#f8610300')
  for (let i=0;i<88;i++) {
    const h=(r()+t*.176)%1,w=8+h*47
    const x=656+42*Math.sin(h*4.35)+(r()-.5)*w*1.85
    const y=632-h*252
    c.globalAlpha=(1-h)*r(.14,.45)*Math.min(1,h*24)
    glow(x,y,w,w*.84,pick(h<.38?['#ffce4b','#f65f11','#ef660f']:['#f27229','#933a1c','#c3723a','#b7562d']),'#f76c1e00')
  }
  c.globalAlpha=1
  for (let i=0;i<105;i++) {
    const height=(r()+t*.28)%1,x=659+Math.sin(height*4.38)*58+r(-16,16)*(1+height*2)
    c.globalAlpha=(1-height)*.96
    oval(pick(['#ffdb77','#ff8817','#efa72e','#ff590d']),x,617-height*173,r(.28,1.36),r(.64,2.21),.3)
  }
}

export function gang(p,rig) {
  const {c,r,glow,poly,oval,line}=p
  const {crewX,flame,fire,type,t,u,presence,drift}=rig
  if(presence<=0)return
  const retreat=(1-presence)*144
  c.save()
  c.globalAlpha=presence
  const walk=type==='return'?Math.sin(u*Math.PI)*Math.sin(6*Math.PI*u)*1.9:0
  c.translate(crewX-656-retreat,walk)
  if(fire>0) {
    c.save()
    c.globalAlpha=Math.min(1,flame)
    glow(656,630,158,142,'#fff8a6','#ff8d1da8','#ff520000')
    glow(663,677,117,68,'#ffd446ee','#ff620048','#fe440000')
    glow(702,684,188,27,'#ffaa35ac','#ff4b0000')
    // An orange seam running up into the hold; the bottom ties go last.
    if(rig.scoring){
      const top=455+(661-crewX)*.23
      const lineY=top+(643-top)*u
      line('#642519',3,606,top+13,660,top,657,643)
      line('#ff9d31',2,606,top+13,660,top,657,lineY)
      line('#ffd15f',1.2,657,642,658,649)
      for(let i=0;i<6;i++)oval('#ffe980',652+Math.sin(i*22+t)*3,lineY+i,1,.8)
    }
    vapour(p,t)
    c.restore()
  }
  line('#22171b',2.2,'M636 662 Q623 710 564 694 T425 707 T162 708')
  line('#211317',1.8,'M621 664 Q600 697 521 703 T288 698')
  const reach=.46*(1-fire)+.105*Math.sin(1.51*t)*fire
  cutters(p,reach,walk*5)
  if(fire>0) {
    c.save()
    c.globalAlpha=Math.min(1,flame*1.28)
    sparks(p,t,605+51*Math.cos(reach)+9*Math.sin(reach),652+51*Math.sin(reach)-9*Math.cos(reach))
    c.restore()
  }
  c.restore()
  c.save()
  c.globalAlpha=presence
  figure(p,Math.min(458,crewX-149)-retreat,694,53,-.12+drift*.04,false,'#372425')
  c.save()
  c.translate(-retreat*.7+9*drift,0)
  figure(p,827,704,42,.2+drift*.04,false,'#7b341e')
  figure(p,867,704,38,-.4+drift*.05)
  line('#1b131c',3,827,686,875,683)
  poly('#25171a',[837,682,858,682,855,693,839,694])
  oval('#24141a',844,696,7,7)
  oval('#e57332',844,696,3.8,3.8)
  line('#301f1b',1.8,841,695,847,697)
  c.restore()
  if(rig.lifting && u>.24 && u<.89) {
    c.save()
    c.globalAlpha=Math.max(0,Math.min((u-.24)*10,(.89-u)*8,1))
    const x=rig.x-39*Math.cos(rig.angle)-86*Math.sin(rig.angle)
    const y=rig.y+14-39*Math.sin(rig.angle)+86*Math.cos(rig.angle)
    line('#43232a',1.35,`M${x} ${y} Q${(x+1162)*.5+21} 687 1162 669`)
    c.restore()
  }
  for(const x of [1096,1116,1162,1209,1227]) {
    figure(p,x+retreat,688,22+(x%9),Math.sin(x*11)*.34+drift*.052)
    line('#483127',2,x+retreat,687,x+retreat-4,690)
  }
  c.restore()
}

export function pennant(p,ship,rig) {
  const {poly,line,c}=p
  const high=['#f49a43','#75978e','#f7d091','#e3541b'][ship.paint%4]
  const low=['#b7511e','#31616c','#b97a4b','#8c2016'][ship.paint%4]
  const {t,wind,motion}=rig
  if(rig.fog>=.95)return
  c.save()
  c.globalAlpha=1-rig.fog
  const wave=(j)=>Math.sin(j*.68-t*3.86)*j*.37+Math.sin(j*.43-t*2.9)*j*.32
  const drop=j=>(1-wind)*j*.63+wave(j)*motion
  const outline=[],seam=[]
  for(let i=0;i<=16;i++){
    const x=847-i*(3.1+wind*1.25),y=74+drop(i)
    outline.push(x,y)
    seam.push(x,y+2.6)
  }
  for(let i=16;i>=0;i--)outline.push(847-i*(3.1+wind*1.25),94+drop(i)-i*.53)
  poly(low,outline)
  line(high,4.2,seam)
  const dim=1-rig.light
  c.save()
  c.globalAlpha=dim*.94*(1-rig.fog)
  p.glow(847,67,19,19,'#ffdda7','#eb4e1644','#ee451100')
  p.oval('#fff1cc',847,67,2.5,2.3)
  c.restore()
  c.restore()
}


// Oil lamps at the hoist, the capstan and the winch house pick up the dark shift.
export function lamps(p,rig) {
  const {c,rect,glow,line,oval}=p
  const {t,light,fog,head}=rig
  const strength=Math.min(1,1.3-light*1.96)
  if(strength<=0)return
  c.save()
  function lantern(x,y,r,n=1) {
    c.globalAlpha=strength*n*(.91+.07*Math.sin(t*3.1+x*.5))
    glow(x,y,r,r,'#ffcf79d9','#ff792752','#f7621500')
    oval('#fff4c5',x,y,r*.087,r*.095)
  }
  c.globalAlpha=strength
  rect('#e38a32',1254,504,8,18)
  lantern(1258,514,41)
  lantern(1251,551,20,.91)
  lantern(1344,403,13,.65)
  lantern(head.x,head.y,16,.84)
  lantern(1397,673,15,.71)
  for(let j=0;j<5;j++)lantern(1444+j*41,634+5*Math.sin(j*57),8,.69)
  for(let j=0;j<4;j++)lantern(1180+j*21,648-Math.cos(j*12)*5,6,.65)
  // Low kerosene light, partly obscured in mist
  const w=1-fog
  c.globalAlpha=w*strength
  line('#21151c',3,884,702,890,671)
  line('#180f19',2,885,676,894,676,894,681,885,681)
  lantern(889,679,29,w)
  lantern(370,669,15,w*.84)
  for(const x of [84,94,124,164]) {
    c.globalAlpha=w*strength*.43
    rect('#ffa953',x,284-(x-74)*.11,6,6)
    lantern(x+3,287-(x-74)*.11,12,w*.58)
  }
  c.restore()
}

