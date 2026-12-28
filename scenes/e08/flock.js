import {rise,lerp,position} from './tides.js'

// Each bird is only a few strokes of ivory and slate. Near wings catch
// the light on the leading edge, far wings turn blue towards the tips.
const flock = [
  [840,360,.31,.12,1], [798,365,.48,-.32,2], [779,379,.43,.13,0],
  [731,392,.74,-.16,0], [692,371,.34,.22,2], [676,378,.54,.39,1],
  [631,344,.55,-.07,0], [615,351,.4,-.45,2], [583,332,.3,.25,0],
  [570,313,.59,-.52,1], [555,289,.34,-.18,2]
]

// Three resting places on the seam itself, in coordinates of the original
// blade. The same transform used by the painter gives the feet a contact.
const rests={1:[626,366],4:[653,220],7:[658,145]}
function perch(i,m) {
  const ice=m.state.tooth
  if(!ice || !rests[i] || m.reduced) return null
  const {x,y,angle,t}=position(ice,m)
  const phase=(t-24)%180
  const landing=rise(phase,2+i*.7,9+i*.7)*(1-rise(phase,101+i,108+i))
  if(!landing) return null
  const [u,v]=rests[i]
  return {
    x:x+Math.cos(angle)*(u-546)-Math.sin(angle)*(v-270),
    y:y+Math.sin(angle)*(u-546)+Math.cos(angle)*(v-270),
    landing
  }
}

function roost(p,x,y,i,t,a){
  const {line,oval,move}=p
  move(x,y,i===1?1:-1,1,()=>{
    oval(2,.2,8,1.23,'#174476',a*.62)
    const nod=.65*Math.cos(t*1.6+i)
    line('M.2 -3 L0 0 L-1 0 M2 -4 L2 0','#5e423d',.9,a)
    oval(1.2,-4.25,5.7,2.8,'#fff1cf',a,.22)
    oval(2.7,-4.9,4.8,1.86,'#82a5c7',a,.19)
    oval(-3.7,-6.7+nod,2.42,2.5,'#fff9dc',a)
    oval(-6.94,-6.7+nod,1.97,.71,'#eca44c',a)
    oval(-4.44,-7.1+nod,.53,.56,'#132440',a)
  })
}

// Broad banking orbits, interrupted by a pulse out from the impact.
// Wing joints fold during the upstroke and straighten in the glide.
export function birds(p,m) {
  const {ctx,move,oval} = p
  const t=m.turn-60
  for(let i=0;i<flock.length;i++){
    const [x,y,span,angle,pose]=flock[i]
    const cycle=t*.207+i*.185
    const bank=t*.117+i*.71
    const fear=m.shake*(1.04+.23*Math.sin(i*7.22))
    const dx=m.reduced?0:124*Math.sin(cycle-.91)+41*Math.sin(bank)+18*Math.cos(2*cycle)
    const dy=m.reduced?0:32*Math.cos(cycle*1.36+pose*.48)+16*Math.sin(t*.33+i)
    let u=x+dx+fear*((i<6?142:-112)+75*Math.cos(i*4.2))
    let v=y+dy-fear*(89+46*Math.sin(i*1.91))
    let size=span*(1+.14*Math.cos(cycle)+.27*fear)
    const rest=perch(i,m)
    if(rest){
      const a=rest.landing
      u=lerp(u,rest.x,a)-92*Math.sin(a*Math.PI)
      v=lerp(v,rest.y-5,a)-45*Math.sin(a*Math.PI)
      size=lerp(size,.98,a)*(1-rise(a,.973,1))
      roost(p,rest.x,rest.y,i,t,rise(a,.985,1))
      if(a>=1)continue
    }
    const flap=Math.sin(t*10+i*2.4+fear*4)
    const power=m.reduced?0:Math.min(1,Math.max(0,.18+.96*Math.sin(1.55*bank))+.6*fear)
    const tip=-5-1.8*pose+flap*power*8.4
    const lean=m.reduced?angle:angle*.57+.32*Math.sin(bank*1.25)+.17*Math.cos(cycle*1.65)+fear*.4*Math.sin(6*i)
    move(u,v,size,size,()=>{
      ctx.rotate(lean)
      ctx.fillStyle='#fff8dc'
      ctx.globalAlpha=1
      for(const side of [-1,1]){
        const out=side*(16-2*pose-1.5*flap*power)
        const elbow=-6+power*flap*3.9
        ctx.beginPath()
        ctx.moveTo(0,-1)
        ctx.quadraticCurveTo(out*.5,elbow-2,out,tip)
        ctx.quadraticCurveTo(out*.63,elbow,side,1.35)
        ctx.fill()
      }
      oval(-.4,.1,1.96,2.37,'#ffefce',1,-.22)
      oval(-.07,1.4,1.8,.84,'#91bde3')
    })
    if(v>310 && v<432) oval(u,905-v,4*size,.75,'#9ad1dc',.15)
  }
}
