import { patinas } from './crane.js'
import { berthX, stackTop, smooth } from './rig.js'

function lighter(p,stack,x,y,angle,fade) {
  const {c,poly,rect,line,oval}=p
  c.save()
  c.globalAlpha=fade
  c.translate(x,y)
  c.rotate(angle)
  c.translate(-berthX,-stackTop(0))
  poly('#201923',[1376,661,1655,661,1633,691,1400,691])
  poly('#5e3328',[1375,663,1656,662,1652,671,1384,671])
  line('#dc8d47',2,1376,662,1655,661)
  for(let x=1400;x<1650;x+=34){
    line('#110f19',3,x-3,661,x+1,686)
    oval('#141320',x,675,8.3,10)
    oval('#6e4434',x,675,4,5)
  }
  line('#cf733c',1,1393,685,1634,685)
  for(let i=0;i<stack.length;i++) {
    const {patina,scar,skew}=stack[i]
    const x=berthX-96+skew*27,y=stackTop(i)-3
    poly('#20151c',[x,y-12,x+190,y-14,x+193,y-1,x+124,y+2,x,y])
    poly(patinas[patina],[x,y-12,x+146,y-10,x+193,y-16,x+186,y-20,x+12,y-17])
    line('#e88438',2,x,y-12,x+30+110*scar,y-10)
    line('#89432b',2.3,x+148,y-10,x+193,y-15)
    for(let j=0;j<7;j++)rect('#914326',x+scar*44+j*19,y-10,.7+(j%3),3+(j%6))
  }
  for(const n of [1398,1634]){
    rect('#291821',n,638,5,27)
    line('#d26d32',1,n,638,n,654)
  }
  c.restore()
}

function tug(p,course,rig) {
  const {poly,line,rect,oval,glow,c,grad}=p
  const {x,y,direction,scale}=course
  const {t,wind,drift}=rig
  c.save()
  c.translate(x,y)
  c.scale(scale*direction,scale)
  c.rotate(.017*drift)
  for(let j=0;j<20;j++){
    const k=(j*.05+t*.26)%1
    const u=k*231-32,v=-99-k*100-6*Math.sin(k*13+t)
    const r=12+k*35
    c.save()
    c.globalAlpha=.43*(1-k)
    glow(u,v,r*1.8,r,'#40323c','#3d3038bd','#523a3b00')
    c.restore()
    const distance=(j*29+t*34)%145
    line('#ffdf9780',1.1+(j%3)*.45,73+distance,-6+j*.81,101+distance,j*.56)
  }
  // Deep stem, tyre fenders, wooden wheelhouse and one shaded riding light.
  poly(grad(0,-43,0,9,'#63251b','#1b121b','#171621'),
    [-114,-48,-37,-32,96,-28,89,-9,81,-3,-84,2,-106,-21])
  line('#ff9750',2.4,-113,-46,-33,-31,92,-26)
  line('#a44429',4,-91,-7,-68,-5,82,-8)
  poly('#261922',[-71,-41,-54,-70,15,-65,34,-45,51,-29,-74,-32])
  poly('#613027',[-69,-45,-53,-68,-25,-66,-26,-39])
  rect('#1f1620',-63,-87,64,29)
  line('#291821',6,-70,-87,7,-86)
  line('#b96036',2,-69,-91,6,-89)
  for(let i=0;i<5;i++)rect(i===3?'#ad4822':'#ffc96f',-60+i*12,-81,8,10)
  poly('#1e1723',[24,-37,30,-101,51,-101,44,-35])
  line('#a53a22',9,32,-87,48,-87)
  line('#211721',6,26,-100,56,-100)
  line('#231722',2.4,-18,-84,-23,-141,-20,-127,-48,-101)
  line('#231722',1.6,-22,-130,38,-97,84,-35)
  line('#231722',2,-32,-121,-10,-121)
  line('#301820',2,-106,-46,-108,-62,-62,-53)
  for(let i=0;i<5;i++) {
    const a=-78+i*36,b=Math.min(-22,-30+i*4)
    oval('#130f1b',a,b,10,12)
    oval('#573324',a,b,4,6)
    line('#c77b4b',1.5,a-7,b-6,a-3,b-11,a+4,b-11)
  }
  glow(-64,-73,40,39,'#ffab46a3','#ff702900')
  glow(-23,-141,14,14,'#ffd97d','#ff431400')
  oval('#fff0ac',-23,-141,2,3)
  for(let i=0;i<44;i++) {
    const v=(i*.43+t*.72)%1
    const d=59*v-102
    const z=-16+17*v-3*Math.sin(v*17+i)
    line(i%3?'#ffc369c4':'#f8e5a6d9',1+i%2,d,z,d+4+i%5,z+2)
  }
  c.restore()
}

export function harbour(p,frame,rig) {
  const {type,u,light,t,drift,wade}=rig
  const {stack}=frame.state
  const {hour}=frame.signals
  const tow=type==='tow'
  const boatFloat=drift*wade*1.43
  const departure=tow?smooth(.19,1,u):0
  const path=departure*2020
  const sx=berthX-path
  const sy=666+boatFloat+wade*3+Math.sin(departure*Math.PI)*23
  const moored=hour<1?smooth(0,.65,hour):1-smooth(23.28,23.4,hour)
  if(sx>-370 && moored>0)lighter(p,stack,sx,sy,.004*drift,moored)
  if(tow || type==='pilot'){
    const x=tow ? (u<.19 ? 2010-840*smooth(0,.19,u) : sx-348) : -380+2450*u
    const y=tow ? sy+31 : 703+18*Math.sin(Math.PI*u)+boatFloat
    if(tow && u>.14 && u<.91) {
      p.c.save()
      p.c.globalAlpha=smooth(.14,.19,u)
      p.line('#241925',2.1,`M${x+64} ${y-20} q60 19 ${sx-201-x} -14`)
      p.c.restore()
    }
    if(x>-410 && x<2020)tug(p,{x,y,direction:tow?1:-1,scale:tow?.89:.67},rig)
  }
}

