import { lerp, PI, clamp } from './block.js'

// Short-lived streaks lift from dune crests in phase with the stems.
const crests=[
  [125,574,358,548,23],[310,540,598,495,8],[470,473,612,453,12],
  [683,450,738,441,4],[1014,403,1186,385,17],[922,524,1172,465,27],
  [555,682,733,626,12],[632,739,816,697,8],[1057,603,1239,541,19]
]

export function spindrift({c,r,cut,pick},t,force) {
  c.save()
  c.globalAlpha=clamp(.4+force)
  for(const [x,y,xx,yy,loft] of crests){
    for(let j=0;j<22;j++){
      const u=(r()+t*r(.25,.7))%1, life=Math.sin(PI*u)
      const a=lerp(x,xx,u),b=lerp(y,yy,u)-loft*life*r(0,1.9)*(.6+force)
      const l=r(1,34)*life*(.56+force)
      cut(a,b,a+l,b-l*r(-.03,.18),r(.52,1.62)*life,pick(['#fff6ddad','#fff7da80','#fff9e24a']),r(-.5,1.5))
    }
  }
  c.restore()
}

export function snow({c,r,cut,oval,pick,top,bottom,left,width},t,force,flurry) {
  const fieldW=width+36,fieldH=bottom-top+30
  const count=(fieldW*fieldH)/1170*(.47+1.2*flurry)
  const drift=32*Math.sin(t*.79)+force*14
  c.save()
  c.globalAlpha=.56+.42*flurry
  for(let j=0;j<count;j++){
    const depth=r()**3
    const size=.63+depth*1.64
    const speed=r(37,78)*(1+depth)
    const x=left-18+(r(80,fieldW)+t*speed+drift*(1+depth))%fieldW
    const y=top-16+(r(0,fieldH)+t*speed*r(.44,.84)+Math.sin(j+t*1.27)*3+5)%fieldH
    const length=r(.86,3.1)*size
    const color=pick(['#fdf3dcb1','#f8f4e9ba','#fffadf93','#fffcf3d2'])
    cut(x,y,x+length*(1+force),y+length,size*.88,color,.22)
    if(depth>.49)oval(x,y,size*.83,size*.66,'#fdf6dfd6',.52)
  }
  c.restore()
}
