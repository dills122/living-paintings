import { clamp, lerp, PI, paper, ink } from './block.js'

export function dawn({c, grad, r, sun, horizon:h, top, rect, oval, cut, pick, poly}) {
  const [x,y,a] = sun
  rect(-1000,top-5,3300,h-top+12,grad(top,h,
    '#193f62',[.13,'#376991'],[.38,'#80aec4'],[.60,'#bfd4d2'],[.78,'#f5debc'],[.92,'#efaf92'],'#e28a73'))
  const haze=c.createRadialGradient(x,y,2,x,y,a*5)
  haze.addColorStop(0,'#ffe9b4d9')
  haze.addColorStop(.4,'#ffddad66')
  haze.addColorStop(1,'#ffdda900')
  rect(x-6*a,y-6*a,12*a,12*a,haze)
  // High cloud banks lose their hard edge in the sun.
  function cloud(cx,cy,len,thick,col) {
    const points=[]
    const n=40
    let f=.2
    for(let j=0;j<=n;j++){
      const u=j/n
      f=.76*f+.24*r(.12,1.28)
      points.push(cx+(u-.5)*len,cy-thick*Math.sin(PI*u)*(f+.1*Math.cos(25*u)))
    }
    for(let j=n;j>=0;j--){
      const u=j/n
      points.push(cx+(u-.5)*len,cy+thick*Math.sin(PI*u)*r(.01,.2))
    }
    poly(points,col)
  }
  for(let i=0;i<68;i++){
    const height=r(.02,.45)
    const cx=r(-450,1730)
    if(Math.abs(cx-x)<125) continue
    const cy=h-height*(h-top)
    const len=r(14,240)
    cloud(cx,cy,len,r(.3,6),pick(['#fff7cc40','#fff6d650','#ffd3b555','#52698711']))
  }
}

export function headlands(b) {
  const {r, c, path, oval, clip, grad, poly, pick, cut, horizon:h} = b
  c.save()
  c.translate(0,h-269)
  const range = [-550,177,-50,180,19,207,117,192,171,211,225,219,268,212,302,221,369,204,394,200,408,202,430,194,447,196,462,202,484,207,520,225,545,228,563,224,603,239,632,237,681,248,696,255,723,254,777,270]
  // Fracture a skyline on the fold lines of the distant snowfields.
  function ridge(nodes,level,col,roughness){
    const q = []
    for(let i=2;i<nodes.length;i+=2){
      const x=nodes[i-2], y=nodes[i-1], x1=nodes[i],y1=nodes[i+1]
      const n=Math.ceil((x1-x)/3)
      let delta=0
      for(let j=0;j<n;j++){
        delta=delta*.6+r(-1,1)*roughness
        q.push(lerp(x,x1,j/n),lerp(y,y1,j/n)+delta*Math.sin(PI*j/n))
      }
    }
    q.push(nodes.at(-2),nodes.at(-1),nodes.at(-2),level,nodes[0],level)
    return poly(q,col)
  }
  const m = ridge(range,270,grad(194,269,'#798da4','#b3adb0'),1.4)
  clip(m,()=>{
    for(let i=4;i<range.length-2;i+=2){
      const x=range[i],y=range[i+1], len=r(32,94)
      if (range[i-1]<y-3) continue
      const q=[x-3,y-4,x+len,y+len*.32]
      for(let j=0;j<13;j++){
        const dx=lerp(len,-10,j/13)
        const dy=dx*.39+r(2,10)+(len-dx)*r(0,.28)
        q.push(x+dx,y+dy,x+dx-r(-2,9),y+dy+r(-4,8))
      }
      poly(q,pick(['#f7debed0','#f6d6b5ad','#f8d5b5b5']))
      for(let j=0;j<9;j++){
        let a=x+r(-25,8),e=y+r(0,18)
        cut(a,e,a-r(2,22),e+r(2,19),r(1,5),'#ded4cb87',r(-5,5))
      }
    }
  })
  ridge([-500,164,12,201,129,226,189,222,251,241,296,231,332,240,372,233,402,236,435,247,464,244,482,247,498,243,526,249,555,248,605,257,662,270],270,grad(222,274,'#537693','#8499a7'),1.2)
  ridge([-550,206,0,210,95,227,122,221,160,231,206,234,240,242,297,239,324,246,358,248,373,254,438,257,465,268,532,270],270,grad(205,274,'#345370','#587e94'),1.1)
  c.restore()
}

// Broad horizontal colour, a few long foam seams and slivers of reflected sky.
export function sea(b) {
  const {r,grad,rect,horizon:h,cut,poly,pick,sun:[xSun],line,oval,path,c} = b
  const d=471-h
  const Y = t=>h+d*t
  rect(-1000,h,3400,d+2,grad(h,Y(1), '#55758a',[.055,'#7a95a5'],[.18,'#527e94'],[.55,'#2e627f'],[.84,'#215574'],'#184866'))
  line(-850,h,2100,h,'#4d6479',1.1)
  for(let j=0;j<310;j++){
    let x=r(-200,1500), t=r()**1.6, y=Y(t), L=r(4,130)*(t+.45), w=r(.2,2.1)*(.55+1.9*t)
    cut(x,y,x+L,y+r(-.6,.6),w,pick(['#c8dfda60','#cedbd353','#093a6455','#0e48685e','#97c7d456']),r(-1,1))
  }
  function comb(x,y,len,k) {
    cut(x,y,x+len,y-.004*len,k,'#b5d1d5a8',-.6*k)
    cut(x-len*.33,y+k,x+len*.98,y+k*2,k*.8,'#133d659c')
    for(let i=0;i<len/6;i++){
      const px=r(0,len),a=Math.sin(PI*px/len)
      const py=y-r(-.3,1)*k*a
      const l=r(2,16)
      cut(x+px,py,x+px+l,py-.2*k,r(.2,k*.73),pick(['#9cbecc','#f8edd3','#b9d5d9']),-r(0,k))
    }
  }
  for(let i=0;i<29;i++) {
    const t=r(.16,1)
    comb(r(-300,1550),Y(t),r(36,220),.25+3.6*t)
  }

  function bluff(x,y,w,k,col) {
    const q=[x,y]
    for(let i=0;i<=w;i+=2){
      let t=i/w
      let top = y-k*clamp(Math.pow((1-t)*2,.72))*(.95+.07*Math.sin(t*21)+.08*Math.sin(t*8))+r(-1,1)
      q.push(x+i,top)
      if(t<.94&&r()<.55) {
        const size=r(1,8)*(1-t*.7)
        oval(x+i-1,top-size*.5,r(1,3),size*.55,col,.25)
      }
    }
    q.push(x+w,y)
    poly(q,col)
    for(let i=0;i<26;i++){
      const dx=r(.12,1)*w
      cut(x+dx,y+r(-.8,.5),x+dx+w*r(0,.13),y+r(.4,1.8),r(.35,1.35),'#cdd5d8b2')
    }
  }
  bluff(-430,Y(.116),865,26,'#3a607b')
  bluff(-440,Y(.229),786,49,'#244a66')
  // Wave-cut ledges flecked with snow.
  function rocks(cx,cy,k) {
    c.save()
    c.translate(cx,cy)
    c.scale(k,k)
    path('M-43 0 L-39 -7 -35 -8 -29 -17 -19 -18 -14 -23 -6 -24 2 -23 4 -20 10 -21 16 -16 22 -10 30 -9 42 0Z','#193850')
    path('M-38 -7 L-31 -14 -28 -18 -21 -18 -17 -23 -10 -24 -5 -26 1 -23 9 -22 16 -17 19 -13 12 -16 10 -13 0 -15 -2 -12 -11 -16 -18 -12 -24 -14 -27 -10Z','#c6d6d9')
    poly([0,-16,8,-15,15,-3,6,-5],'#696978')
    poly([14,-14,29,-9,36,-2,26,-3],'#938287')
    comb(-36,0,106,3)
    c.restore()
  }
  rocks(348,Y(.255),.55)
  rocks(391,Y(.266),.26)
  rocks(460,Y(.261),.18)
  rocks(1195,Y(.527),.92)
  rocks(1240,Y(.511),.55)
  rocks(1136,Y(.53),.28)
  rocks(1084,Y(.565),.17)
}
