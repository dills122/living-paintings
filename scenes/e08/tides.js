import { FALL, GROUND, FLOOD } from './world.js'

// Drawing time is measured in seconds at the declared projection speed.
// The engine supplies the instant and all events, even on a cold visit.
const beat=FLOOD/180
export const clamp=x=>Math.max(0,Math.min(1,x))
export function rise(x,a=0,b=1) {
  const u=clamp((x-a)/(b-a))
  return u*u*(3-2*u)
}
export const lerp=(a,b,t)=>a+(b-a)*t
export function conditions(frame,reduced) {
  const {state,signals,time,active}=frame
  const start=state.travelling?.start
  const pulse=active.find(a=>a.type==='calving')
  const fracture=active.find(a=>a.type==='fracture')
  const t=signals.clock/beat
  const age=start==null?Infinity:(time-start)/beat
  const primary=state.travelling?.id===0
  const heave=state.travelling ? (primary?1:.6*state.travelling.size) : 0
  const fall=pulse?.progress ?? (state.openedAt===null?0:1)
  return {
    ...signals,state,time,age,primary,heave,fall,fracture,reduced,
    turn:reduced ? 0:t,
    shake:reduced?0:heave*rise(age,1.2,2.8)*(1-rise(age,6,16)),
    front:state.openedAt===null || (primary && fall<1),
    impact: primary?2.5:2.16
  }
}

export function position(ice,m) {
  const initial=ice.id===0
  const t=(m.time-ice.start)/beat
  const settled=rise(t,FALL/beat-2,GROUND/beat)
  const mile=m.reduced?1:1-(1-settled)**1.58
  const [u,v]=ice.origin
  const [x,y]=ice.site
  const released=m.reduced?1:clamp(t/3.88)
  const drop=released*released
  const spin=rise(t,.25,4.05)
  const bob=m.reduced?0:rise(t,3.5,4.5)*Math.exp(-Math.max(0,t-4.5)*.51)*Math.sin((t-4.25)*3.6)
  const a=initial ? -Math.PI/2-ice.lean : ice.lean
  const end=lerp(v+37,y,mile)
  const lap=(.59-m.tide)*(initial?17:12)*(m.reduced?1:settled)
  const ripple=m.reduced?0:Math.sin(m.turn*1.89+ice.id)*(.3+1.45*(1-settled))
  const surface=end+lap+ripple
  const contact=lerp(v,surface,rise(t,1.6,4.3))
  const depth=initial?19:12
  // When a loose piece is bound for a nearer shoal, the flow carries
  // it around the grounded tooth before bending in towards the shingle.
  const run=lerp(u,x,mile)
  const gap=x<789?529:1049
  const bend=initial?0:rise(mile,.01,.45)*(1-rise(mile,.76,1))
  return {
    x:m.reduced?x:lerp(run,gap,bend)-(initial?49:20)*Math.sin(spin*Math.PI),
    y:lerp(initial?270:v-24,end,drop)+bob*depth,
    angle:m.reduced?a:spin*a+bob*.113,
    line: m.reduced?surface:contact, mile, t,
    strength:initial?1:ice.size
  }
}

// Transfer the wave's travel time to each floating object using the
// perspective of the inlet. A crest reaches the beach after the small floes.
export function swell(m,x,y) {
  if(m.heave===0 || m.reduced) return 0
  const [u,v]=m.state.travelling.origin
  const k=m.age-m.impact-Math.hypot((x-u)/120,(y-v)/29)
  return k>0 ? m.heave*Math.sin(k*4.48)*Math.exp(-k*.47) : 0
}
