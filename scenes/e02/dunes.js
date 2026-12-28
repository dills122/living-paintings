import { paper, ink, PI, lerp, clamp } from './block.js'

export function dunes(b) {
  const {r,pick,grad,rect,path,line,clip,cut,poly,oval,bottom} = b
  // Shore and a set of wind-planed dunes. Leave a paper edge on the crests.
  path('M-900 267 L-130 267 Q60 314 234 349 C347 372 437 359 590 395 S835 432 1041 390 Q1172 361 1405 369 L2100 372V560H-900Z',grad(307,442,'#637f95','#426180'))
  path('M-900 250 L-200 274 Q90 326 254 353 T486 372 Q582 380 703 421 Q383 449 66 398 L-900 482Z','#d9dcd4')
  path('M-900 262 L-165 286 Q102 316 281 370 L187 349 Q249 368 386 381 L-900 506Z','#7a91a7')
  path('M933 420 Q1044 386 1081 386 C1171 384 1195 355 1344 365 L2100 335 V463Z','#9ab0b9')
  path('M991 407 Q1065 387 1136 384 Q1264 357 1320 365 L2100 333 V392 Q1373 356 1233 385 Q1050 397 994 411Z','#f6e6cd')
  const far = path('M-900 270 Q80 350 420 377 C581 385 588 420 804 409 C949 402 993 411 1097 401 Q1258 377 1372 392 L2100 359 V745 H-900Z',grad(372,484,'#efdec4','#a8bac1','#698baa'))
  clip(far,()=>{
    path('M580 411 C720 425 839 405 963 409 L902 419 Q796 424 738 453Z','#88a0af')
    path('M916 422 Q1199 379 1601 375 L1547 417 Q1354 391 1279 404 C1103 403 981 433 916 422Z','#aec0c7')
    path('M842 422 Q950 411 1000 412 C1137 409 1221 394 1355 389 Q1155 388 949 402Z','#ffebc9')
  })
  // Dry sand around the unfinished end.
  const sand = path('M-900 414 Q123 388 453 435 C596 455 681 410 805 412 Q900 414 937 422 Q1003 433 1118 415 Q1184 410 1350 430 L2100 449 V985H-900Z',grad(406,595,'#b59673','#937768','#5a5563'))
  clip(sand,()=>{
    for(let i=0;i<2500;i++){
      const x=r(342,1392),y=r(405,554)
      const len=r(.25,11)
      cut(x,y,x+len,y-r(-.6,1.5),r(.3,1.35),pick(['#fbde9e66','#3a36465c','#ddaf7870','#473b4760']))
    }
    for(let i=0;i<88;i++){
      const x=r(433,1280),y=r(412,527)
      cut(x,y,x+r(5,85),y-r(-3,5),r(.5,3.6),'#e7d8b78f',r(-3,4))
    }
  })
  path('M-900 373 Q79 334 273 416 Q454 457 596 432 C691 414 737 433 813 416 Q873 405 952 419 Q855 416 771 432 Q671 434 620 454 L504 481 Q190 529 -900 548Z',grad(377,500,'#f4e3c5','#b2c0c6','#7495af'))
  path('M568 524 Q663 461 730 460 C804 441 845 455 941 433 L920 437 Q1076 414 1169 409 Q1418 413 1545 358 L2100 366 V738 L654 694Z',grad(421,545,'#fff0cf','#d4d6d0','#93aec5'))
  path('M874 466 Q1017 412 1205 423 C1110 428 1076 436 1051 441 Q1123 435 1173 437 Q1117 440 1003 485Z','#88a6be')
  path('M878 462 Q1002 432 1050 433 C1015 441 1029 448 1080 449 Q987 450 873 466Z','#abc1ce')
  path('M536 487 Q649 452 739 445 Q665 457 645 465 L714 459 Q656 468 612 491Z','#cfdbdb')
  path('M804 555 Q888 490 1003 480 C1118 470 1234 421 1397 446 L2100 411V752Z',grad(446,545,'#ffedc8','#cad6d6','#a6bdd2'))
  path('M892 533 Q985 485 1118 469 Q1055 490 1112 484 Q1194 457 1282 464 C1206 469 1098 533 975 529Z','#7e9eba')

  // The near dune runs unbroken to the bottom edge in the portrait crop.
  path('M-900 473 Q105 518 391 511 C476 513 559 490 627 500 C680 524 731 540 828 517 Q968 509 1030 496 Q1212 457 1450 472 L2100 465 V3000 H-900Z',
    grad(504,Math.max(800,bottom),'#e3e3d8',[.22,'#f8ebcf'],[.6,'#fff1d5'],'#d4d7cd'))
  path('M-900 472 C223 495 401 511 574 492 Q646 484 683 469 Q725 452 785 454 Q708 467 674 488 Q687 490 728 488 Q595 520 585 569 Q212 711 -900 850Z','#94adc5')
  path('M712 542 Q796 522 859 516 Q933 507 1018 499 Q942 518 867 523 Q802 527 776 558Z','#92acc4')
  path('M820 607 Q920 551 1070 538 C1213 524 1279 460 1402 469 C1271 502 1246 545 1114 555 Q1012 558 940 583 Q1035 566 1082 566 Q981 567 820 607Z',
    grad(493,596,'#6084a7','#b7cbda'))
  path('M937 555 Q1054 507 1191 519 C1143 515 956 544 937 555Z','#eedbb9')
  path('M969 616 Q1200 533 1395 535 Q1246 545 1147 579 Q1239 566 1310 571 Q1170 564 969 616Z','#fff6db')
  path('M-900 871 Q-35 645 404 639 C530 632 617 564 723 535 Q791 527 852 529 C783 562 746 603 660 648 Q579 687 574 727 Q560 769 -900 1138Z',
    grad(561,880,'#9ab5ce','#7299bb','#55769c'))
  path('M-900 733 Q69 715 354 644 Q487 647 661 552 Q581 660 361 696 Q84 757 42 838 L-900 1225Z','#6b91b2')
  path('M-640 1155 Q31 815 289 760 C443 724 469 714 533 702 Q641 685 771 638 Q719 670 666 686 Q618 697 595 712 C532 742 519 765 754 745 Q492 779 427 823 L-640 1530Z',
    grad(667,878,'#9bb5cb','#b8cddd','#7195b9'))
  path('M-332 993 Q395 796 468 786 Q199 881 482 837 Q700 814 781 779 Q601 889 358 928Z','#f9edd5')
  path('M510 756 Q613 718 743 719 Q617 722 510 756Z','#e7dac2')
  path('M2100 432 Q1366 559 1126 637 C1053 660 1108 661 972 682 Q1092 673 1201 646 Q1254 637 1445 606 Q1398 659 1207 726 L2100 946Z',
    grad(588,780,'#98b3ca','#dadfda','#6b8ba8'))
  path('M2100 692 C1353 731 1264 651 974 702 C1240 641 1197 651 1360 619 Q1703 492 2100 518Z','#fff2d8')
  path('M-900 922 Q-125 1006 395 932 C545 913 682 847 869 813 Q1316 769 1532 657 L2100 707 V3000 H-900Z',grad(796,Math.max(1050,bottom),'#89aac2','#597ca0','#264969'))
  path('M-900 978 Q165 1014 577 948 T1156 854 Q872 913 1020 936 Q482 977 149 1154 L-900 1345Z','#bbd0d6')
  path('M-710 1407 Q-40 1022 508 991 Q627 990 735 948 T1076 876 Q876 914 878 945 Q875 958 950 945 Q845 987 640 1032 Q405 1062 106 1227Z',grad(925,1225,'#fcf0d3','#bacfdc','#6a8caf'))
  path('M2080 768 Q1395 945 1021 980 C735 1009 715 1067 522 1117 Q797 1062 776 1090 Q767 1113 632 1133 Q1232 1081 1512 1158Z',grad(1000,1130,'#e5e8dc','#99b6cb'))
  path('M-780 1693 Q370 1170 702 1168 Q934 1143 941 1094 Q892 1143 1364 1060 L2080 870 V3100 H-780Z',grad(1070,1420,'#f9e8cc','#c3d4d7','#7e9cb7'))
  // Thinner ribbons of snow peeled from the broad shadow plates.
  path('M966 503 Q1107 473 1197 468 Q1096 480 1065 490 Q1035 496 966 503Z','#d9dfd6')
  path('M842 502 Q936 474 1032 465 Q983 476 962 487 L989 483 Q910 502 842 502Z','#f6e8cb')
  path('M897 503 Q981 483 1071 486 Q1008 487 897 503Z','#fff2d5')
  path('M1047 552 Q1198 539 1299 491 Q1220 544 1047 552Z','#7b9bb8')
  path('M1027 559 Q1110 548 1163 546 Q1063 570 1027 559Z','#fef3d6')
  path('M630 628 Q736 580 760 578 C725 606 617 617 604 666 Q571 688 489 695 Q586 669 630 628Z','#6f93b4')
  path('M684 638 Q804 565 907 552 Q804 577 751 614 Q762 604 684 638Z','#f7edd3')
  path('M278 781 Q516 737 682 677 Q588 722 513 736 Q530 742 595 728 Q550 745 457 754 Q352 782 278 781Z','#7c9fbe')
  cut(303,789,485,728,5,'#7599ba',8)
  cut(393,779,541,739,3.1,'#e2e3d6',9)
  cut(610,721,744,670,3.9,'#93aec4',14)
  cut(942,548,1131,530,2.8,'#ffefd2',-9)
  for(let i=0;i<90;i++){
    const x=r(50,1400),y=r(500,940)
    cut(x,y,x+r(4,78),y-r(.3,8),r(.3,1.5),pick(['#fff5dc90','#839aa735','#a99b8d2a']),r(-1,2))
  }
}

// One reed with a fine brush of seeds at the tip.
export function stem(b, x, y, height, lean, w, hue, light, plume, detail=false) {
  const {c, r, cut, line, poly, path, pick} = b
  const ex = x + lean, ey = y - height
  const cx = x + lean*r(.05,.46) - height*.07
  const cy = y - height*r(.45,.85)
  const p=new Path2D()
  p.moveTo(x-w*.71,y)
  p.quadraticCurveTo(cx-w*.19,cy,ex,ey)
  p.lineTo(ex+w*.61,ey)
  p.quadraticCurveTo(cx+w*.52,cy,x+w*.75,y)
  path(p,hue)
  if(detail){
    const hl=new Path2D()
    hl.moveTo(x+w*.54,y)
    hl.quadraticCurveTo(cx+w*.48,cy,ex+w*.42,ey)
    path(hl,null,light,w*.22)
  }
  const n=detail ? 5 : 2
  for(let j=0;j<n;j++){
    const t=r(.08,.81),u=1-t
    const ax=x*u*u+2*u*t*cx+ex*t*t, ay=y*u*u+2*u*t*cy+ey*t*t
    const dx=r(.14,.44)*height*(r()>.2?1:-.57)
    const dy=-height*r(-.055,.26)
    const bend=r(.06,.25)*height*(dx>0?-1:1)
    cut(ax,ay,ax+dx,ay+dy,w*r(.9,2.3),hue,bend)
    if(detail) cut(ax,ay+1,ax+dx,ay+dy,w*.4,light,bend)
  }
  if(!plume)return
  const L=height*r(.26,.42)
  const px=ex+L*r(.59,.97),py=ey+L*r(-.62,-.02)
  cut(ex,ey+.5,px,py,w*1.63,plume,-L*.23)
  const count=detail?32:7
  for(let j=0;j<count;j++){
    const t=j/count,u=1-t
    const bx=lerp(ex,px,t),by=lerp(ey,py,t)-t*u*L*.43
    const l=L*u*r(.25,.69)
    const dy=L*u*r(-.38,.26)
    cut(bx,by,bx+l,by+dy,w*r(.18,.83),r()>.33?plume:light,-l*r(.06,.36))
  }
}

export function bank(b, cutCount) {
  const {grad,path,clip,r,pick,cut,oval} = b
  // Behind the spit, short tufts catch just the rim of the sun.
  for(let i=0;i<130;i++){
    const x=r(950,1550)
    const y=421+30*Math.sin(.009*x)+r(0,7)
    stem(b,x,y,r(4,23),r(-2,9),.75,'#8e7357','#fff4bb',r()<.36?'#cc9b50':null)
  }
  path('M930 450 Q1212 357 1362 436 L1632 481 Q1484 430 1204 419 Q1142 409 930 450Z','#f8ebce')
  // Each fresh cut opens a wider field of stubble. Clipping the full
  // plate keeps the uncut stems in place even when the front retreats.
  const bankEdge=563-40*cutCount
  const c=b.c
  c.save()
  c.beginPath()
  c.moveTo(-900,0)
  c.lineTo(bankEdge+108,0)
  c.lineTo(bankEdge-65,378)
  c.lineTo(bankEdge-40,468)
  c.lineTo(bankEdge-32,477)
  c.bezierCurveTo(bankEdge-92,509,bankEdge-135,537,bankEdge-191,574)
  c.lineTo(bankEdge-370,718)
  c.lineTo(-900,733)
  c.closePath()
  c.clip()
  // The long, sun-facing crescent on the left bank.
  path('M-900 346 Q211 381 408 448 Q491 477 537 471 Q454 508 310 584 Q185 592 -900 710Z',
    grad(367,615,'#eed38e','#c9934e','#825335','#463b39'))
  for(let row=0;row<8;row++){
    const n=155
    for(let j=0;j<n;j++) {
      const x=r(-281,570-row*28)
      const t=clamp((x+170)/750)
      const y=378+96*t+row*(43-34*t)+Math.sin(x*.024)*7+r(-7,7)
      const h=(1.45-t)*r(36,95)*(1+.15*Math.sin(x*.033))
      const w=(1.36-t)*r(.65,2.15)
      const col=pick(row<2?['#af7947','#db9848','#c89859','#9d653c']:['#644032','#8c512b','#ae672e','#bf8546','#423131'])
      stem(b,x,y,h,h*r(.08,.63),w,col,'#ffde91',r()>.51?pick(['#ffdb8b','#edb960','#eeae5d','#f7c97b']):null)
    }
    if(row===2)path('M-650 377 C-137 388 120 489 344 478 Q507 469 643 447 C545 490 291 507 253 503 Q-45 512 -650 555Z','#f1e2c8')
  }
  path('M-910 399 Q42 561 233 557 C405 552 425 520 558 498 Q429 522 383 546 Q501 514 590 513 Q396 595 25 616 L-910 711Z',grad(506,618,'#f9edcf','#90aabe','#40628a'))
  path('M-930 437 Q72 605 229 573 Q105 615 298 580 Q185 657 -930 692Z','#7393ac')
  c.restore()
  // A fringe of surviving stalks masks the edge of the clearing.
  for(let j=0;j<96;j++){
    const x=r(bankEdge-176,bankEdge-35), y=470+(bankEdge-x-30)*.55+r(-12,4)
    const h=r(36,95)*(.57+cutCount*.076+(bankEdge-x)/510)
    stem(b,x,y,h,h*r(.03,.49),r(.7,1.84),pick(['#9e643a','#935129','#88502e']),'#ffe290',r()<.58?'#e5ae5c':null)
  }
  // A few cut stems protrude from the bare patch by the bend.
  for(let i=0;i<37+cutCount*26;i++) {
    const t=r(), x=567-t*(127+cutCount*40), y=468+41*t+cutCount*14*t+r(-22,10)+7*Math.sin(15*t)
    const k=r(.5,1)
    cut(x-12*k,y+2,x+3,y,2*k,'#795d47')
    for(let j=0;j<5;j++){
      const l=r(-3.5,3.5)*k
      const v=y-r(3,14)*k
      lineStubble(x+l,y,x+l*1.6,v,k)
    }
  }
  function lineStubble(x,y,xx,yy,k) {
    b.line(x,y,xx,yy,pick(['#9e643a','#6e4b30','#55342e']),1.45*k)
    b.line(xx-.33,yy,xx+.46,yy+.1,'#ffdf8b',k)
  }
  for(let i=0;i<80;i++){
    const x=r(-240,361-cutCount*23),y=635-x*.18+r(-6,7)
    const h=r(16,81)
    stem(b,x,y,h,r(-.2,.5)*h,r(1,2.7),pick(['#493337','#784224','#9b5f31']),'#f3ca79',r()<.33?'#d89b4b':null)
  }
}

export function plumes(b,wind,phase) {
  const {bottom,r,path,cut,grad,pick,oval,at,left,width} = b
  const reach = clamp((bottom-800)/430)
  const x0=Math.min(1146,left+width-92+reach*34)
  at(x0,bottom,1+reach*.44,()=>{

    path('M-239 65 Q-124 -19 23 -54 Q128 -79 480 -150 L610 270 L-590 310Z',grad(-77,60,'#d8dcda','#94aec3','#577594'))
    for(let i=0;i<26;i++){
      const x=r(-72,273)
      const y=-24-.23*x+r(-13,21)
      const h=r(40,119)+.26*x
      stem(b,x,y,h,(r(.08,.86)+wind*.10+.04*Math.sin(phase+x*.018))*h,r(1.2,2.7),pick(['#865631','#92572f','#5b3830','#53352d']),'#efb766',i%3===0?'#c08339':null,true)
    }
    path('M-301 62 C-149 -37 -29 -45 122 -45 Q248 -75 398 -87 L428 164 -321 240Z',grad(-50,64,'#fff2d6','#c7d4d8','#7997b4'))
    const stalks=[[-111,36,153,15],[-95,41,146,86],[-36,30,201,-7],[-46,25,217,54],[-9,53,168,95],[33,28,157,5],[74,43,248,47],[101,38,304,64],[147,27,226,99]]
    for(const [x,y,h,lean] of stalks){
      const bow=wind*.15+.028*Math.sin(phase+x*.035)
      stem(b,x,y,h*(1-bow*.15),lean+h*bow,3.5,'#432f2b','#e1a859','#91562b',true)
    }
    for(let i=0;i<38;i++){
      const x=r(-65,190),y=r(8,65)
      const h=r(48,136)
      const w=r(1.7,4.9)
      const dx=(r(-.7,1.36)+wind*.11)*h
      cut(x,y,x+dx,y-h,w,'#2c2930',dx*.67)
      cut(x+1,y,x+dx,y-h,w*.4,'#c28347',dx*.67)
    }
  })
}

// The stalks nearest the cut are left out of the static plate. A gust bends
// their stems first and their heavy tips a fraction later.
export function reedEdge(b,cutCount,wind,phase) {
  const {r,path,cut,pick}=b
  const end=563-40*cutCount
  const x=end-112
  const a=525
  const p=new Path2D()
  p.moveTo(x-117,a+72)
  p.bezierCurveTo(x-73,a+34,x-34,a+18,x+11,a-7)
  p.quadraticCurveTo(x+57,a-27,x+108,a-47)
  p.bezierCurveTo(x+69,a-33,x-26,a+55,x-117,a+72)
  path(p,b.grad(a-42,a+68,'#f9eccf','#cedad8','#91afc4'))
  for(let i=0;i<52;i++) {
    const x=r(end-205,end-52), y=469+(end-x-30)*.53+r(-11,2)
    const h=r(44,104)*(.57+cutCount*.06+(end-x)/469)
    const gust=(wind+.23*Math.sin(phase-.02*x))*.22
    const lean=r(.08,.48)+gust
    stem(b,x,y,h*(1-gust*.25),h*lean,r(.87,1.77),
      pick(['#744322','#a6632c','#85572f','#a5633b']),'#f4bf6e',
      i%2===0?pick(['#e59d4a','#e6b057','#f6c779']):null)
  }
  for(let j=0;j<13;j++){
    const x=r(end-229,end-63),y=482+(end-x-45)*.48+r(0,9)
    cut(x,y,x+r(8,38),y-r(1,16),r(.8,2.2),'#f9edd0',-2)
  }
}
