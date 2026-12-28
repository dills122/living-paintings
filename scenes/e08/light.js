// The glacier changes long before the sun clears the enclosing ridge.
// The warm slot in the west closes. Airborne ice still catches the light.
export function twilight(p,box,m){
  const {left,top,width,height}=box
  const {rect,grad,glow,oval,line}=p
  const t=m.turn
  const blue=1-m.dusk
  const breath=.5+.5*Math.cos(t*.19)
  const veil=m.haze*(.21+breath*.21)
  rect(left,top,width,height,grad(90,-10,66,812,'#061244','#18266c','#031a55','#0c2b60','#0d1542'),.29*blue)
  rect(left,top,width,height,glow(331,365,466,'#f7b98b','#ff97a423','#ffe9a700'),.1*m.dusk*breath)
  rect(left,top,width,height,grad(550,267,516,555,'#7bb7df00','#bdcad9','#669acf00'),veil*.29)
  oval(490,126,23,23,glow(490,126,23,'#fff5c4','#fff2cf00'),blue*.58+.16*breath)
  line('M490.5 115 L490.5 138','#fff5ce',1,.18+.5*blue)
  const r=p.rand('glacier wind')
  const u=m.state.openedAt===null?610:674
  const v=m.state.openedAt===null?78:103
  const airspeed=m.wind
  const wind=(.51+.46*Math.cos(.52*t+1.4))*airspeed
  for(let i=0;i<175;i++){
    const f=(r()+t*.18)%1
    const x=u+45*r()+f*165
    const y=v+r()*9-f*58*r()+16*f*f+Math.sin(t*.83+f*6)*4
    oval(x,y,.7+8*r(),.28+1.7*r()**3,'#d5f4ed',wind*.48*Math.sin(f*Math.PI)**2,-.17)
  }
  // Blown ice traces the gust, lifting in separate veils from the lips.
  for(let k=0;k<2;k++){
    const cx=k?1197:746
    const cy=k?202:187
    for(let i=0;i<82;i++){
      const f=(r()+t*.22)%1
      const x=cx+f*104+22*r()
      const y=cy+8*r()-f*(8+36*r())+3*Math.sin(f*5+t)
      oval(x,y,1+r()*5,.4+r()*.9,'#c6f0f4',wind*.27*Math.sin(f*Math.PI),-.26)
    }
  }
}

