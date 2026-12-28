import {rise} from './tides.js'

// The centre is behind the visible arc. Its advancing edge passes the
// shallow shelf first, the outer shingle last. Distances agree with swell().
export function waveTrain(p,m) {
  if(!m.heave || m.reduced) return
  const [cx,cy]=m.state.travelling.origin
  for(let k=0;k<4;k++){
    const travel=m.age-m.impact-k*.89
    if(travel<=0 || travel>14)continue
    const spread=120*travel
    const advance=29*travel
    const foam=m.heave*rise(travel,0,.9)*(1-rise(travel,3.2,13.5))/(1+.38*k)
    const width=4+travel*.5
    const n=Math.max(24,Math.ceil(spread*.19))
    const hue=['#061e4b','#2876a1','#87d8dd','#f4e8cd','#6eadbd']
    for(let j=0;j<5;j++){
      const arc=new Path2D()
      const y0=Math.max(cy,450)
      const color=p.grad(0,y0,0,y0+Math.max(39,advance*.55),hue[j]+'00',hue[j]+'a0',hue[j])
      for(let i=0;i<=n;i++){
        const a=i*Math.PI/n
        const x=cx+spread*Math.cos(a)
        const kink=3.7*Math.sin(a*11+.53*travel)+1.64*Math.cos(x*.06+k*2.4)+Math.sin(x*.27+j*.33)
        const y=cy+advance*Math.sin(a)+kink
        const chop=.45*Math.cos(x*.043+k)+.38*Math.sin(a*4.62+k*.52)+.27*Math.sin(x*.015+k*6.72)
        const offset=width*(j-1.2)*(.58+.19*chop)
        if((j===3 && chop<-.07) || (j===2 && chop<-.45) || (j===4 && chop<.22)) {
          arc.moveTo(x,y+offset)
        }else arc.lineTo(x,y+offset)
        if(j===2 && chop>.16 && y>y0+16){
          const glint=chop+.28*Math.sin(i*47.5+1.71*travel)
          p.oval(x,y+offset,2+6*chop,.51+chop,'#dfede1',foam*glint*.64)
        }
      }
      const breadth=[2.2,1.53,.59,.29,.48]
      p.line(arc,color,breadth[j]*width,foam*(j===3?.81:.45))
    }
  }
}

// Two outward fans of spindrift. Selected trajectories are joined as
// ragged sheets of foam, finer droplets follow their own ballistic arcs.
export function spray(p,m) {
  if(!m.heave || m.reduced) return
  const ice=m.state.travelling
  const age=m.age-m.impact+.87
  if(age<0 || age>7.6)return
  const r=p.rand('spindrift'+ice.id)
  const [x,y]=ice.origin
  const s=m.primary?1:.72*ice.size
  const level=y+(m.primary?23:13)
  const centre=x+(m.primary?43:0)
  const pulse=rise(age,0,1.2)*(1-rise(age,1.8,6.5))
  const {oval,fill,grad}=p
  oval(centre,level+4,(70+age*94)*s,(11+age*9)*s,'#6daed0',.32*pulse)
  for(const side of [-1,1]){
    const root=centre+side*71*s
    for(let i=0;i<48;i++){
      const u=r(), lag=r()*1.86, w=(9+r()*44)*s
      const t=age-lag
      const h=(48+147*u)*s, dx=s*(63+r()*141)
      if(t<=0||t>3.25)continue
      const a=rise(t,0,.68)*(1-rise(t,.7,3.25))
      const l=Math.sin(Math.PI*t/3.25)
      const X=root+side*(t*dx*.52+u*29*s)
      const Y=level-(h*.83*l)
      const d=`M${root-side*17*s} ${level+3}
        Q${X-side*w} ${Y+6} ${X} ${Y}
        Q${X-side*w*.5} ${Y+14} ${X+side*w} ${level+4}Z`
      fill(d,grad(X,Y,root,level,'#d6f9ee','#9adcea','#2c71ae'),a*.16)
    }
    for(let i=0;i<865;i++){
      const t=age-(r()**2*2.4)
      const speed=34+r()**2*128
      const riseSpeed=52+196*r()
      const offset=(r()-.5)*74
      const fall=174+52*r()
      const size=.29+1.94*r()**4
      const shade=r()>.28?'#fffae4':'#91e7f4'
      if(t<=0)continue
      const up=riseSpeed*t-fall*t*t*.5
      if(up<0)continue
      const X=root+side*(offset+speed*t)*s
      const Y=level-up*s
      oval(X,Y,size*s,size*(1+.008*up)*s,shade,.81*rise(t,0,.17)*rise(up,0,25),side*.58)
    }
  }
  for(let i=0;i<914;i++){
    const dx=r()*2-1, z=1-dx*dx
    const X=centre+dx*s*(142+age*78)
    const Y=level+2+(r()-.4)*z*36*s+6*Math.sin(dx*15+age)
    const w=(.65+r()**3*14)*s
    oval(X,Y,w,.43+w*.18,r()>.37?'#cdf5ef':'#78b8d2',pulse*z*.58,r()*.32-.16)
  }
}
