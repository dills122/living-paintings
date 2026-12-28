const rock='M-334 466 L-228 460 L-184 506 L-116 508 L-38 555 L-22 559 L13 568 L66 553 L116 551 L139 535 L158 535 L181 520 L201 516 L232 494 L255 488 L283 491 L299 500 L289 510 L270 510 L259 515 L256 524 L235 545 L222 567 L229 582 L257 596 L272 625 L296 638 L326 648 L347 643 L365 649 L382 675 L414 681 L434 707 L474 741 L305 1300 L-356 1300Z'

// A small recurved basalt head repeats the break in the far wall.
function hook(p) {
  const {fill, line, grad, clip, oval, rand} = p
  fill(rock,grad(151,506,106,660,'#25284a','#11142d','#050d21','#090d1b'))
  clip(rock,()=>{
    fill('M-130 453 L349 423 L301 500 L262 500 L244 507 L227 506 L185 537 L158 539 L118 562 L35 571 L11 575 L-32 566Z','#464259')
    fill('M-202 512 L-117 535 L-60 564 L25 591 L69 579 L40 608 L-19 617 L-52 606 L-110 606Z','#20273d')
    fill('M249 506 L207 532 L182 537 L143 574 L125 577 L102 603 L155 572 L197 548 L219 533 L247 527Z','#34314a')
    fill('M292 507 L263 509 L217 546 L209 549 L184 592 L136 622 L109 648 L149 627 L193 604 L204 586 L216 602 L204 568 L225 560 L226 577Z','#080f26')
    fill('M289 502 L244 527 L226 558 L193 590 L213 561 L226 543 L246 519 L260 513Z','#787087',.8)
    fill('M219 566 L222 576 L220 579 L222 597 L251 608 L269 630 L259 606Z','#38425e')
    fill('M179 585 L159 615 L81 646 L133 634 L155 631 L172 612Z','#22253c')
    fill('M280 630 L232 617 L254 632 L251 650 L239 661 L266 655 L275 644 L311 661 L301 646Z','#273148')
    fill('M229 649 L214 629 L167 664 L207 647 L212 658 L188 678 L228 664Z','#191f32')
    fill('M314 646 L342 646 L350 637 L371 649 L382 669 L364 656 L353 661 L357 674 L344 694 L349 663 L326 658Z','#2e354a')
    for(const d of ['M28 584 L59 574 L85 576 L123 561 L137 562 L152 546','M198 565 L166 592 L159 607 L112 631','M232 527 L192 553 L170 579','M210 613 L155 653 L135 655 L113 671','M278 640 L291 658 L327 670 L320 678 L322 694']){
      line(d,'#384157',1.3,.8)
    }
    // Ochre crust close to the upper edge.
    const r=rand('lichen')
    for(const [cx,cy,w,h] of [[176,537,27,5],[237,504,29,6],[87,560,38,5],[214,552,12,3],[38,574,20,6],[246,611,16,7]]){
      for(let i=0;i<190;i++){
        const f=r()*2-1
        const x=cx+w*f*r()
        const y=cy-(x-cx)*.42+(r()-.47)*h*(r()+1.4)
        oval(x,y,.5+r()**2*4,.25+r()*1.3,r()>.44?'#a66737':'#efb15d',r()*.67,-.32)
      }
    }
  })
  line('M55 557 L116 551 L139 535 L158 535 L181 520 L201 516 L232 494 L255 488 L283 491 L299 500 L289 510 L270 510 L259 515 L256 524 L235 545 L222 567 L229 582 L257 596 L272 625 L296 638 L326 648 L347 643 L365 649 L382 675',
    grad(235,487,255,641,'#cc9673','#737084','#3a5475'),2,.95)
  fill('M-355 645 L-168 617 L-24 654 L24 637 L50 645 L98 669 L136 662 L167 678 L184 692 L231 682 L269 677 L292 708 L317 703 L359 720 L422 738 L489 747 L542 946 L669 1370 L-365 1370Z','#060a19')
  fill('M-114 740 L-53 726 L17 704 L58 706 L118 678 L179 691 L208 704 L285 692 L294 715 L326 710 L360 724 L379 746 L432 746 L471 760 L390 751 L346 759 L290 746 L277 759 L245 739 L217 744 L157 721 L92 732 L53 758 L-3 747Z','#12172a')
  fill('M-123 783 L2 730 L59 719 L87 719 L108 695 L122 688 L94 724 L65 730 L-12 762Z','#232638')
  fill('M193 780 L221 762 L243 752 L257 757 L264 741 L280 762 L321 746 L365 746 L304 763 L264 762 L251 786 L235 770Z','#151b2b')
  fill('M302 818 L375 795 L391 779 L416 778 L455 755 L468 759 L409 798 L392 798 L333 818Z','#161b2e')
  line('M84 714 L118 678 L179 691 L208 704 L254 695 L273 686 L286 692 L294 715 L326 710 L360 724 L379 746 L438 747','#30334b',2,.57)
}

export function beachY(x) {
  const t=Math.abs(x-770)
  const u=t<680?t:680+120*Math.tanh((t-680)/120)
  return 771-.000325*u*u+6*Math.sin(x/57)+3*Math.cos(x/29)
}

export function beach(p,box){
  const {move,fill,line,rect,oval,rand,grad} = p
  const r=rand('undertow')
  let edge = ''
  for(let x=-660;x<=2170;x+=8) edge+=` ${x} ${beachY(x)+r()*4}`
  const d='M'+edge+' L2170 1600 L-660 1600Z'
  move(0,-11,1,1,()=>fill(d,'#7794a7',.34))
  move(0,-4,1,1,()=>fill(d,'#112941'))
  fill(d,grad(643,703,683,894,'#182940','#0d182a','#050c1a'))
  for(let i=0;i<550;i++){
    const x=r()*1860-260
    const y=beachY(x)-7-r()**2*9
    const l=r()**2*39
    line(`M${x} ${y} L${x+l} ${beachY(x+l)+y-beachY(x)}`,'#9cbccd',r()*1.7+.4,r()*.55)
  }
  const stones = []
  for(let i=0;i<2850;i++){
    const x=r()*2040-380
    const h=r()**2*296-8
    const y=beachY(x)+h
    if(y>box.top+box.height+45) continue
    const s=(.35+r()**4*6)*(1+(h+9)*.018)
    stones.push({x,y,s})
  }
  stones.sort((a,b)=>a.y-b.y)
  for(const {x,y,s} of stones){
    const a=r()*1.1-.55, c=r()
    oval(x,y+s*.67,s*1.76,s*.57,'#03091a')
    oval(x,y,s*1.24,s*.81,c<.6?'#0c1121':c<.97?'#1f2735':'#4a3733',1,a)
    oval(x+s*.3,y-s*.5,s*.6,.11*s+.18,c<.97?'#66718a':'#e1a16c',r()*.74,a)
  }
  // Wet, sloping plates of shale at the opposite edge of the beach.
  const drift=Math.min(0,box.left+box.width-1280)*.6
  move(drift,-drift*.21,1,1,()=>{
    fill('M1052 797 L1098 781 L1121 757 L1154 752 L1188 728 L1215 723 L1249 706 L1271 706 L1296 693 L1328 685 L1379 653 L1394 653 L1438 635 L1467 613 L1515 621 L1576 611 L1670 608 L1745 563 L1916 540 L2115 532 L2115 1300 L1140 1171Z',
      grad(1224,717,1260,812,'#1e2739','#0c1022','#040b19'))
    fill('M1104 782 L1121 757 L1154 752 L1188 728 L1215 723 L1249 706 L1271 706 L1296 693 L1328 685 L1364 664 L1303 699 L1298 709 L1265 712 L1250 721 L1221 723 L1185 743 L1169 744 L1153 762Z','#364057')
    fill('M1090 824 L1130 785 L1168 775 L1217 750 L1256 742 L1291 716 L1336 722 L1326 695 L1362 685 L1432 649 L1461 661 L1542 638 L1573 632 L1698 617 L1480 699 L1405 723 L1360 779 L1219 791 L1150 846Z','#070e1e')
    fill('M1240 753 L1295 724 L1345 719 L1334 749 L1308 739 L1269 740Z','#2f3341')
    fill('M1129 790 L1171 779 L1238 743 L1185 777 L1175 791 L1143 791 L1134 815Z','#171d31')
    line('M1120 760 L1156 753 L1185 730 L1207 723 L1248 707 L1272 706 L1296 694 L1326 688 L1390 656 L1446 639 L1469 618','#758298',1.45,.62)
  })
  const shift=Math.max(0,box.left*.86)
  move(shift,Math.min(60,shift*.24),1,1,()=>hook(p))
}

// Keep the overpaint on the surface of the lagoon as the composition narrows.
export function openWater(p,box,paint,allowWash=0) {
  const shift=Math.max(0,box.left*.86)
  const water=new Path2D()
  water.rect(-660,-500,3000,1300)
  const foreground=new Path2D(rock)
  water.addPath(foreground,new DOMMatrix().translate(shift,Math.min(60,shift*.24)))
  p.ctx.save()
  p.ctx.clip(water,'evenodd')
  const beach=new Path2D()
  beach.moveTo(-660,-500)
  for(let x=-660;x<=2170;x+=8) beach.lineTo(x,beachY(x)-11+allowWash)
  beach.lineTo(2170,-500)
  p.clip(beach,paint)
  p.ctx.restore()
}
