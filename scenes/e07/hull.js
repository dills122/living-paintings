// The near sheer and the two lower strakes flatten as they meet the shore.
const edge = 'M-240 472 Q148 420 422 342 L417 318 Q687 246 888 145 C851 275 780 404 768 526 Q762 576 781 598 C830 651 778 716 706 725 Q360 719 -240 694 Z'
const black = '#15191e'
const iron = '#242327'
const side = '#483638'

function deck(p) {
  const { c, r, pick, line, rect, oval, poly, grad } = p
  // Wheelhouse, charred funnel and the distant cranes
  function stays(x,y,u,v,d,w=1,color=black) {
    line(color,w,`M${x} ${y} Q${(x+u)*.5} ${(y+v)*.5+d} ${u} ${v}`)
  }
  for(let i=0;i<2;i++){
    const x=92+i*137, y=406-i*32
    line(iron,8,x,y,x-20,y-107)
    line(black,3,x+6,y,x-14,y-107)
    line(iron,5,x-12,y-84,x-105,y-148)
    stays(x-103,y-148,x-22,y-110,4,1.2)
    stays(x-105,y-148,x-111,y,9,.9)
    stays(x-22,y-107,x+124,y-46,15,1)
  }
  poly(black,[-70,464, -94,268, -3,258, 5,291, 70,285, 91,390, 167,381, 175,444])
  poly(iron,[7,348,-10,218,40,212,66,333])
  poly(side,[33,222,41,216,62,333,55,344])
  line(black,7,-10,218,41,213)
  line(black,2,10,218,7,180)
  for(let i=0;i<4;i++) {
    const x=69+i*5, y=282+i*36
    poly(i===2?'#382c2a':iron,[x,y,x+101,y-12,x+108,y+33,x+5,y+47])
    poly(black,[x+101,y-12,x+128,y-4,x+136,y+25,x+108,y+33])
    line(black,5,x-11,y,x+108,y-14,x+136,y-7)
    for(let j=0;j<10;j++) rect(pick(['#563b2a','#161820','#11151b','#18191e']),x+4+j*10,y+4-j*1.1,6,9)
    line(black,1.5,x-9,y-9,x+109,y-24,x+139,y-15)
    for(let j=0;j<12;j++) line(black,1,x-7+j*10,y-j*1.15,x-8+j*10,y-j*1.15-9)
  }
  line(black,4,153,281,139,210)
  line(black,2,140,218,134,178)
  line(iron,3,125,220,157,216)
  oval(iron,144,248,12,10)
  stays(16,256,135,185,22,.9)
  // Raked kingpost with a broken cargo boom
  const pole=(x,y,h,k,w) => {
    poly(black,[x-w,y,x-k-w*.47,y-h,x-k+w*.47,y-h,x+w,y])
    line('#694030',w*.26,x+w*.75,y,x-k+w*.42,y-h)
    for (let i=0;i<4;i++) line(black,2,x-h*k/h*(i/4)-w,y-h*i/4,x-k*(i/4)+w,y-h*i/4-2)
  }
  pole(389,371,258,48,8)
  pole(341,118,50,10,2.4)
  poly(black,[316,119,358,110,354,116,328,124])
  line(black,3.4,295,165,396,145)
  line(black,2.3,310,101,364,91)
  line(black,1.7,329,72,297,165,346,129,394,145,329,72)
  line(black,1.1,341,115,356,111,354,101,319,107,321,118)
  for(let i=0;i<8;i++) line(black,1.2,310+12*i,164-i*2.5,309+12*i,173-i*2.5)
  oval(iron,332,66,3,3)
  stays(136,181,333,76,49,1.35)
  stays(125,218,340,115,42,1.25)
  stays(178,274,346,117,23,1.1)
  stays(341,117,230,394,16,1.4)
  stays(348,119,427,338,7,1.4)
  stays(339,96,688,272,85,1.1)
  stays(333,89,344,110,21,2)
  stays(348,119,518,316,46,1.5)
  stays(387,144,420,313,16,.95)
  line(black,5,386,349,254,218)
  line(black,3,387,335,253,213,248,220,382,355)
  stays(255,215,341,113,9,1.3)
  stays(254,214,349,159,4,1)
  line(black,2,254,219,252,293)
  oval(black,253,282,3,6)
  poly(black,[252,291,255,296,251,299,249,297])
  line(black,6,395,342,589,180)
  line(iron,3,393,336,580,177,592,180)
  stays(338,110,589,178,34,1.65)
  stays(348,121,589,178,20,1.2)
  stays(394,151,584,181,56,.9)
  line(black,1.8,582,182,583,309)
  oval(black,589,179,6,5)
  for(let i=0;i<28;i++){
    const x = r(190,436), y = 446-.22*x
    rect(iron,x,y-r(4,21),r(5,19),25)
  }
  // Foredeck, vents, capstans, bitt heads, rails
  poly(iron,[425,337,418,301,467,285,488,291,505,329])
  poly(black,[449,321,437,283,500,268,518,282,528,309])
  line(black,4,433,285,503,267,519,277)
  for (let i=0;i<5;i++) rect('#49322c',445+11*i,287-i*2.85,7,6)
  line(black,4,465,282,453,224)
  line(iron,1.6,454,225,473,222)
  for(const [x,y,s] of [[550,286,1],[565,286,.95],[705,228,1.5],[746,211,1.25],[796,187,1.75]]) {
    line(black,12*s,x,y,x-3*s,y-19*s)
    line(black,5*s,x-12*s,y-18*s,x+4*s,y-21*s)
  }
  line(black,4,857,164,847,67)
  line(black,1.4,847,68,789,189)
  line(iron,1.6,849,74,862,157)
  oval(black,847,67,3.1,3.4)
  line(iron,3,'M-203 466 Q155 413 421 338 M418 315 Q687 243 887 142')
  line(iron,1.6,'M-203 452 Q155 399 421 325 M415 298 Q687 225 883 120')
  line(iron,1,'M416 306 Q687 232 885 130')
  for(let i=0;i<=30;i++) {
    const t=i/30, x=417+540*t-69*t*t,y=316-144*t-27*t*t
    line(black,r(1.3,2.8),x,y+4,x-4,y-18-t*6)
  }
  for(let i=0;i<47;i++) {
    const t=i/46, x=-200+710*t-90*t*t,y=467-105*t-24*t*t
    line(black,1.6,x,y+6,x-3,y-14)
  }
  for (let i=0;i<4;i++) {
    const x=616+i*15, y=247-5*i
    line(iron,3,x,y+30,x-2,y-6)
    line(iron,1.1,x-2,y-6,x+17,y-12)
  }
}

function cladding(p) {
  const { c, r, pick, grad, glow, clip, line, poly, oval, rect } = p
  const color = grad(40,370,788,515,[0,'#33333a'],[.3,'#24262a'],[.6,'#171e26'],[.83,'#1e2124'],[1,'#4d2c23'])
  poly(color,edge)
  clip(edge, () => {
    glow(736,263,274,299,'#354858a8','#2f383f50','#41484900')
    // Pitted red lead at the load line
    poly(grad(485,505,530,737,'#6e3021','#752d19','#3d201c','#130f17'),
      'M-219 578 Q393 541 845 421 L891 814 H-219 Z')
    line('#c5744544',8,'M-205 574 Q393 539 845 415')
    glow(183,611,489,230,'#130f17f4','#12111700')
    glow(598,623,282,152,'#ff7928da','#d0380080','#78120400')
    glow(793,494,84,329,'#f28b3466','#f9731e00')
    // Horizontal plate courses, offset butts and rivets
    const at=(x,t)=> {
      const u=(x+200)/1050
      return 486 + 210*t - (122*u+191*u*u)*Math.pow(1-t,1.18) + t*28*u
    }
    for(let row=0;row<9;row++){
      const t=row/9
      for(let x=-200+r(-72,0);x<892;){
        const w = (100+x*.085)*r(.79,1.39), x1=x+w, y=at(x,t),y1=at(x1,t)
        const a=x-2-11*t, b=x1-3-12*t, d=at(a,t+1/9),e=at(b,t+1/9)
        poly(pick(['#f1c19a08','#5d182609','#1b121b20','#010a1707','#0003111f','#0000000d']),[x,y,x1,y1,b,e,a,d])
        line('#090e1788',r(.6,2),x,y,x1,y1,b,e)
        line('#d1976842',.95,x,y+2,x1,y1+2)
        if (r()<.6) {
          for (let i=0;i<28;i++){
            const s=i/28
            oval('#13111c9d', x+s*w, y+s*(y1-y)+4,1.22,1.05)
            oval('#eaa16d5c', x+s*w, y+s*(y1-y)+5,.88,.58)
          }
        }
        x=x1
      }
    }
    // Oxide blooms, standing drips, flaking glints
    for(let i=0;i<880;i++) {
      const x=r(-100,893), y=at(x,r(0,.96)), l=r(6,91), w=r(1,18)
      const col=pick(['#0c0f19','#1b141b','#913c1b','#893718','#cd6631','#49585d','#161b22'])
      const a=r(-.16,.12)
      poly(grad(x,y,x+l*a,y+l,col+'60',col+'14',col+'00'),[x,y,x+w,y-4,x+l*a+w*.5,y+l,x+l*a,y+l*.89])
      if(r()>.7) line(col+'88',r(.25,1.8),x,y-5,x+a*l,y+l)
      for(let k=0;k<9;k++) {
        const px=x+r(-w,w),py=y+r(-w,w)
        rect(col+'73',px,py,r(.4,3.6),r(.6,2.9))
      }
    }
    // Broken white sheer stripe and black wash below bulwark
    line('#0a1019a6',34,'M-220 482 Q145 427 423 353 L433 334 Q686 266 890 166')
    line('#edc79b6a',4,'M-220 504 Q145 451 423 376 L435 355 Q686 291 892 188')
    line('#352520',5,'M-219 479 Q144 425 420 346 L424 324 Q693 251 888 148')
    for(let i=0;i<9;i++){
      const t=i/9, x=458+437*t, y=326-127*t-40*t*t
      oval('#0e1119',x,y,12,5,-.35)
      line('#ae6c48a0',1.45,x-9,y+8,x+9,y+1)
    }
    for(let i=0;i<14;i++){
      const x=34+i*26
      oval('#11141b',x,447-x*.2-(x*x*.00013),5,4,-.2)
    }
    // Hawse pipe and rust scars
    for(const [x,y,w,h] of [[779,288,29,23],[675,281,14,9]]){
      for(let i=0;i<56;i++) {
        const a=x+r(-w,w),l=r(37,242)
        line(grad(a,y,a-l*.23,y+l,'#74382049','#6d261900'),r(.4,4.7),a,y,a-l*.23,y+l)
      }
      oval('#0c1016',x-3,y+4,w*1.38,h*1.41,-.52)
      oval(grad(x-w*.2,y-h,x+w*.5,y+h,'#9e7360','#682d1d','#242123','#955836'),x,y,w*1.28,h*1.28,-.52)
      oval('#090c12',x,y,w,h,-.52)
      line('#ce8d57',1.4,x-w*.86,y-h*.4,x-w*.4,y-h,x+w*.44,y-h*1.27)
    }
    for (let i=0;i<37;i++) {
      const y=r(356,559),x=783-(y-330)*.23
      if(i<14)line('#ffcf9280',1.8,x,y,x+r(3,8),y-1)
    }
    glow(257,469,595,390,'#050a18b9','#09111c50','#180f1600')
    glow(39,552,372,213,'#63484863','#46313200')
    glow(368,647,481,103,'#14111bb9','#14091400')
    // A line of wear beneath the scuppers
    for (let i=0;i<340;i++) {
      const x=r(94,772), u=(x+200)/1050, y=at(x,.06)+r(-8,23)
      rect(pick(['#e5b27136','#060e1688','#aa543533','#98573152']),x,y,r(-.1,3),r(1,17))
    }
  })
  line('#17181e',3,edge)
  line('#ffc458a8',2,'M887 147 C851 275 780 404 768 526 Q762 576 781 598 C830 651 778 716 706 725')
  line('#ffab4fc4',1.2,'M418 318 Q684 246 888 145')
}

export function hull(p,ship) {
  deck(p)
  cladding(p)
  // A fresh band of antifouling paint identifies each sister ship.
  const band=['#b02d1672','#a1784e72','#798a7990','#db812b77'][ship.paint%4]
  p.clip(edge,()=>{
    p.line(band,10+(ship.paint%8),'M-218 572 Q390 527 846 411')
    p.line('#ffeac747',1.7,'M-218 566 Q390 521 846 405')
  })
}


export const span=50
export const edgeX = count => 397+(1+count)*span

export function opening(p,n) {
  const { c, r, line, grad, glow, oval, poly, clip } = p
  const lip = edgeX(n-1), floor = 696
  const left = 397
  const top = x=>455+(661-x)*.23
  const cut = [left,top(left)]
  for(let x=left;x<lip;x+=5)cut.push(x,top(x)+r(-2,3))
  cut.push(lip,top(lip),lip-3,540,lip-7,554,lip-4,567,lip-5,579,lip+4,602,lip-4,620,lip-5,643,lip+5,654,lip+15,667,lip+19,floor,left+18,floor-6)
  c.save()
  c.globalCompositeOperation='destination-out'
  poly('#000',cut)
  c.restore()
  clip(cut,()=>{
    // Far side of the gutted hold
    poly(grad(0,450,0,662,'#29151c','#9f3514','#ffb22b'),[left-4,414,775,405,775,464,left,top(left)+48])
    for(let i=0;i<n;i++) {
      const x=left+i*span
      poly(grad(x,460,x,685,'#461821','#a83c16','#db5c1333'),
        `M${x} ${top(x)+7} q-21 97 73 234 h-27 q-53 -90 -60 -205 Z`)
    }
    glow(540,610,326,185,'#ffef9adb','#ffcf4c70','#f54e0800')
    poly('#551f15',[left-25,575,791,478,791,486,left-25,588])
    line('#ff972f',2.4,left-25,588,791,486)
    for(let i=0;i<n;i++) {
      const x=left+i*span
      const base=`M${x} ${top(x)-27} Q${x-23} 594 ${x+49} 708 L${x+21} 705 Q${x-34} 601 ${x-25} ${top(x)-20} Z`
      poly(grad(x-20,576,x+28,564,'#150f16','#37211c','#2a1315','#150f16'),base)
      line('#983512',5,`M${x} ${top(x)} Q${x-23} 593 ${x+49} 708`)
      line('#ffbd44',2.2,`M${x+1} ${top(x)} Q${x-22} 594 ${x+50} 708`)
      poly('#201018',[x-25,top(x)+37,x+25,top(x)-6,x-32,top(x)-15])
    }
    poly('#371719',[left,651,777,675,777,698,left,706])
    poly('#19161c',[left,683,778,686,778,696,left,705])
  })
  line('#24151a',5,cut)
  line('#ff9b36',1.4,cut)
  // The curling lip of a cut, brown on the back and white on its edge.
  c.save()
  c.translate(lip-661,0)
  poly(grad(646,634,703,614,'#d75b09','#6c1f11','#93321c55'),
    [657,644,654,620,666,601,665,581,680,594,699,638,718,665,671,660])
  line('#ffb432',2.5,663,589,667,605,653,619,654,644)
  line('#3f191a',3.1,673,657,699,657,738,681)
  c.restore()
  for(let i=0;i<42;i++){
    const x=r(left,755)
    const w=r(.8,2.7), dx=r(-8,8), dy=r(3,37)
    if(x<lip)line('#1e1316',w,x,top(x),x+dx,top(x)+dy)
  }
}

export function hawsers(p) {
  const {r,poly,line,oval}=p
  // The hawser sags down to a timber in the mud.
  line('#211820',3.25,'M775 289 Q793 609 940 695')
  line('#302024',1.15,'M782 287 Q815 644 939 695')
  line('#ceb1869f',.95,'M779 315 Q798 611 940 693')
  line('#130f19',11,937,709,944,680)
  line('#38201c',6,933,709,940,680)
  line('#28131b',2.5,932,699,944,698,933,694,945,694,934,692)
  poly('#19141d',[914,706,931,702,948,706,955,710,921,711])
  for (let i=0;i<4;i++){
    const x=216+i*28
    line('#11121c',r(1,3),`M${x} ${406-i*6} q43 ${r(132,260)} ${r(28,140)} ${r(218,294)}`)
  }
  line('#15131a',3.4,'M718 222 Q675 364 498 382 Q424 390 374 370')
  line('#15131a',1.5,'M718 221 Q652 555 481 413 T274 400')
  oval('#181218',391,389,7,6)
}

