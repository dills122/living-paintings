function chain(p) {
  const {c,r,pick,grad,oval,line,poly}=p
  // Two alternating views of the links, growing rapidly towards the lens
  let x=451,y=711,s=.115
  const links=[]
  while(x>-310) {
    const a = -.426-r(-.11,.17)-s*.116
    links.push([x,y,s,a])
    x -= 81*s*Math.cos(a)
    y -= 81*s*Math.sin(a)
    s *= 1.186
  }
  for(const [x,y,s] of links){
    oval('#080e1899',x-14*s,y+18*s,113*s,28*s,-.13)
    line('#141219b8',12*s,x+10*s,y+10*s,x-94*s,y+44*s)
  }
  let i=0
  for(const [x,y,s,a] of links) {
    c.save()
    c.translate(x,y)
    c.rotate(a)
    c.scale(s,s)
    const narrow=i++%2
    const ring=narrow?'M-30 -7 L23 -7 C58 -7 58 8 27 8 L-30 8 Q-62 0 -30 -7Z':
      'M-28 -26 L26 -26 C64 -26 65 26 26 26 H-28 C-68 26 -64 -26 -28 -26 Z'
    line('#110f17',24,ring)
    line(grad(-3,-38,6,27,'#ce7744','#5e3025','#211a20','#0c0d16','#312427'),18,ring)
    if(!narrow){
      line('#9b5940',3.7,'M-48 -25 Q-40 -35 -22 -34 L19 -35 Q40 -36 47 -26')
      line('#472c28',3,'M-8 16 H29 Q39 13 41 9')
      line('#191724',9,0,-19,0,16)
      line('#764334',3,4,-16,4,17)
      line('#121018',7,28,-7,57,-9)
      line('#cb7842',2.5,29,-10,47,-13)
    }else{
      line('#ba6c44',3,'M-33 -14 L19 -16 Q39 -15 44 -6')
      line('#15131b',8,20,-4,60,-3)
    }
    for(let j=0;j<46;j++) {
      const u=r(-30,30),v=(narrow?-9:-26)+r(-9,7)
      oval(pick(['#130e18aa','#c1713b88','#eb9c534f']),u,v,r(.7,4.5),r(.4,2))
    }
    c.restore()
  }
}

export function flats(p) {
  const {c,r,grad,glow,pick,rect,poly,line,oval,clip}=p
  const ash=['#191823','#0a0f1a','#1c1b21','#442625','#331d20','#12111b']
  function mud(coords, strength) {
    const xs=[],ys=[]
    for(let j=0;j<coords.length;j+=2){xs.push(coords[j]);ys.push(coords[j+1])}
    const left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys)
    poly(grad(0,top,0,bottom,'#673927','#302123','#15151f','#0f1620'),coords)
    clip(coords,()=>{
      glow(681,748,431,152,'#fa5d1399','#f6440c00')
      for(let i=0;i<strength;i++){
        const x=r(left,right),y=r(top,bottom),s=(y-611)*.003
        const w=r(2,84)*s,h=r(.35,5.1)*s
        const col=pick([...ash,'#654332','#906346','#763729','#505054','#14202a'])
        c.globalAlpha=r(.15,.91)
        poly(col,[x-w,y,x,y-h,x+w*.6,y-h*.4,x+w,y,x-w*.55,y+h*.32])
        if(r()<.36)line(pick(['#ef9251','#956344','#373138','#16131b']),h*.36,x-w*.69,y-h,x+r(.5,w),y-h*.9)
      }
    })
    for(let i=0;i<coords.length-2;i+=2){
      const x=coords[i],y=coords[i+1],dx=coords[i+2]-x,dy=coords[i+3]-y
      for(let j=0;j<Math.abs(dx)*.42;j++) {
        const t=r(),u=x+t*dx,v=y+dy*t+r(-3,7),w=r(2,29)
        line(pick(['#191621bf','#170e1588','#663725b0','#b2775080','#c7855744']),r(.5,3.2),u,v,u+w,v+r(-.6,.6))
      }
    }
  }
  mud([-225,681,372,693,577,708,730,704,808,699,907,708,762,716,834,719,707,723,561,719,376,735,518,742,475,754,216,766,229,780,53,791,-222,826],1440)
  mud([-240,768,56,757,262,746,354,746,431,738,466,751,378,766,245,775,327,795,199,816,97,826,28,855,-187,888],980)
  mud([-249,863,-30,819,100,824,233,810,351,829,291,845,361,854,261,870,475,886,366,912,226,914,155,946,317,954,328,974,434,999,707,1010,547,1041,647,1051,577,1086,786,1161,405,1450,-232,1498],3400)
  mud([1820,660,1588,679,1360,684,1379,692,1180,698,1046,706,1145,711,1246,710,1339,725,1474,727,1400,748,1506,751,1557,768,1820,780],1250)
  mud([1847,755,1580,744,1422,760,1334,762,1305,777,1222,777,1294,789,1564,797,1410,813,1472,818,1699,831,1836,860],1100)
  mud([1809,786,1552,812,1475,840,1322,851,1198,869,1293,884,1242,906,1089,913,971,935,1136,952,1332,955,1213,991,952,1011,809,1084,971,1110,626,1230,737,1510,1825,1509],4100)
  // Scum on the edges of low pools. Leave the channel open to the sky.
  for(let i=0;i<680;i++) {
    const x=r(-200,1800),y=r(719,1155),s=(y-633)*.004
    const w=r(1,23)*s
    if(x>415 && x<1175 && r()>.08)continue
    const h=w*r(.04,.19)
    poly(pick(ash),[x-w,y,x-w*.3,y-h*.84,x,y-h,x+w*.57,y-h*.36,x+w,y,x+w*.12,y+h*.27])
    line(pick(['#976744','#e3aa72','#423134']),r(.32,1.9)*s,x-w*.91,y-h*.24,x+w*.34,y-h*.68)
  }
  for(let i=0;i<150;i++) {
    const x=r(277,1447),y=r(713,1203),s=(y-635)*.003
    const n=r(8,77)*s
    line(pick(['#3917163b','#ffcc7550','#9c562936','#15203248']),s*r(.55,2.4),x,y,x+n*.35,y-s*.67,x+n,y+s*.78)
  }
  // Split beams stranded along the shore
  for(const [x,y,w,h] of [[79,784,223,12],[1498,850,291,19],[1341,870,237,15],[1249,926,351,20],[285,879,138,13]]) {
    poly('#0f111a',[x,y,x+w,y-h*.82,x+w,y,x+12,y+h])
    poly('#624333',[x,y,x+w,y-h*.82,x+w-24,y-h,x+29,y-h*.45])
    line('#9c6642',2,x,y,x+w*.61,y-h*.51)
    line('#18121b',1.4,x,y,x+13,y+h*1.25)
  }
  chain(p)
}

