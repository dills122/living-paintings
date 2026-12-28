import {brush,tau,tint} from './paint.js'

export const axle = [1046,398]
export const restAngle = -0.925

function cloth(b, blade, sail) {
  const {r,poly,grad,line,oval,clip,drag,box} = b
  const worn = blade === 0 && sail !== 'linen'
  const rip = [223,6,235,13,262,19,261,24,277,25,288,31,294,29,327,48,340,48,362,60,375,63,389,75]
  const hem = [396,65,375,64,356,67,338,66,316,65,301,67,277,66,
    256,65,237,66,209,61,186,63,163,59,147,59,125,55,111,54]
  const edge = [108,5,397,3,...(worn ? [...rip].reduce((z,v,i) => {
    if(i%2===0) z.unshift(v,rip[i+1]); return z
  },[]) : []),...(worn ? [223,63,...hem.slice(16)] : hem)]
  const linen = blade===3 ? [62,55,45] : blade===2 ? [57,48,41] : [46,42,38]
  function weave(points,base,red=false) {
    poly(grad(113,0,106,66,tint(base,-20),tint(base,7),tint(base,15),tint(base,-4),tint(base,9)),...points)
    clip(points,()=>{
      for(let j=0;j<13;j++){
        const x=111+j*23
        box(grad(x,0,x+23,-1,'#0d101458','#251e1611','#ffdda719','#130e150d'),x,2,23,69)
        line('#110f105c',1.5,x,4,x+r(-3,3),44,x+1,70)
      }
      for(let j=0;j<2300;j++){
        const x=r(104,399), y=r(3,70)
        drag(r()<.49?'#0e101631':red?'#ffb07228':'#ecd59e1e',x,y,r(.5,12),r(.3,1.42),r(-.09,.09))
      }
      for(let y=21;y<66;y+=22){
        line('#0d1114b8',1,108,y,247,y+2,399,y-.5)
        line('#ebc38845',.85,108,y+1,247,y+3,399,y+.5)
      }
      for(let j=0;j<37;j++) {
        const x=r(110,395)
        poly('#dec59d28',x,5,x+3,5,x+r(-23,18),r(22,65))
      }
    })
  }
  weave(edge,linen)
  line('#15151a',1.6,...edge)
  if(worn && sail==='torn'){
    for(let i=0;i<rip.length-2;i+=2){
      const x=rip[i], y=rip[i+1]
      line('#41372e',r(.65,2.5),x,y-1,x+r(-16,1),y+7,x-r(6,28),y+r(11,29))
    }
  }
  if(worn && sail==='patched'){
    const patch=[209,6,225,4,275,17,313,23,367,44,398,57,396,67,355,68,315,67,283,68,240,66,214,63]
    weave(patch,[173,48,24],true)
    line('#491e16',2.4,...patch,209,6)
    line('#d47641',1,210,8,240,10,282,22,323,29,393,57)
    for(let j=0;j<42;j++) {
      const x=215+j*4.3, y=x<310?6+(x-215)*.187:24+(x-310)*.369
      line('#371a18',1.6,x-1,y-3,x+2,y+5)
      line('#ffe0a5',1.5,x,y-3,x+2,y+3)
      if(j%2===0)line('#ebbb77',1.2,x+3,y-1,x-2,y+3)
      if (j<13) line('#edbb82',1.3,210+j*.31,9+4*j,218+j*.31,10+4*j)
    }
  }
  if(!worn || sail==='patched') {
    line('#d9c59494',1.2,...hem)
    for(let i=0;i<hem.length;i+=2) {
      const x=hem[i], y=hem[i+1]
      oval('#120f11',x,y-2,1.4)
      line('#b29973',.8,x,y-2,x+1,y+4,x+6,y+5)
    }
  }
}

function wing(b,k,sail) {
  const {poly,box,line,grad,oval,r,drag} = b
  const dark='#100f12', board='#201e1a'
  // The sailcloth is laced over a skeleton of ash whips and thin transverse bars.
  for(let j=0;j<18;j++) {
    const x=99+j*18.9, y=Math.min(70,58+j*1.18)
    poly(board,x-2,-22,x+1,-21,x+4,y,x+1,y)
    line('#a698713f',.9,x+1,-22,x+4,y)
  }
  line(dark,3.2,98,56,256,68,423,70)
  line(dark,2.7,99,34,419,35)
  line(board,2.7,96,-21,424,-18)
  line('#dbcda780',.9,97,-22,424,-19)
  poly('#16181a',94,-18,301,-16,302,-4,94,-3)
  line('#786853',1,104,-17,303,-15)
  line('#191a1b',1,6,6,103,56,218,68)
  line('#131619',1.15,57,-6,102,-24,233,-23)
  line('#1a1817',1.25,354,69,420,3,392,-23)
  cloth(b,k,sail)
  poly(grad(0,-7,0,10,'#3d3830','#100e0e','#161518'),-8,-12,87,-9,288,-5,428,-4,429,4,124,8,4,13)
  poly('#121213',4,-11,167,-8,168,8,4,13)
  line(k===3 || k===0?'#b39464':'#5e5547',1.6,16,-11,87,-9,247,-6,428,-4)
  line('#69523e',1.3,13,8,136,7,293,3)
  for (let j=0;j<136;j++){
    const x=r(10,400)
    drag('#d7b07728',x,r(-5,5),r(1,24),r(.5,1.8))
  }
  for (const x of [32,38,59,92,126,156,204,277,349,413]){
    const y=13-x*.021
    box('#0f1012',x,-y,4,y*2)
    line('#ae916755',1,x,-y,x+4,-y)
    oval('#766247',x+1.7,0,1.35)
  }
  for(let j=0;j<4;j++) line('#c8ad75',.8,98+j*2,-11,99+j*2,10)
}

export function sails(c,seed,sail) {
  const b=brush(c,seed^98720)
  const {line,oval,grad,poly}=b
  c.save()
  c.translate(450,450)
  for(let k=0;k<4;k++){
    wing(b,k,sail)
    c.rotate(tau/4)
  }
  oval('#101115',0,0,26,25)
  for(let k=0;k<8;k++) {
    c.rotate(tau/8)
    poly('#282524',19,-7,25,-6,27,7,19,7)
    line('#564a3c',1.1,23,-7,24,8)
    oval('#0e1011',21,0,2)
  }
  oval(grad(-19,0,16,9,'#836d4b','#242121','#101012'),-4,-.5,16)
  oval('#1c1b1c',-9,-.5,11)
  oval('#61503d',-10,-1,5)
  oval('#0d0e11',-11,-1,3.9)
  c.restore()
}
