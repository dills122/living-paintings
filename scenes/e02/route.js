import { lerp, clamp, PI } from './block.js'
import { MINUTE } from '../../engine/living-timeline.js'
import { stakes } from './fence.js'

function track(t){
  const y=541+(65+155*t)*t
  const x=782+331*t-171*t*t+11*Math.sin(5*t)
  return {x,y}
}

function station(i) {
  const [x,y,h]=stakes[i], [xx,yy]=stakes[i+1]
  return {x:lerp(x,xx,.5)+Math.max(55,h*.4), y:lerp(y,yy,.5)+h*.16, k:Math.max(.87,Math.min(1.44,h/121))}
}
function cross(dest,t) {
  const start=track(0)
  return {
    x:lerp(start.x,dest.x,t)+Math.sin(t*PI)*27,
    y:lerp(start.y,dest.y,t)+Math.sin(t*PI)*29
  }
}

// The colour of the scarf, the impressions underfoot and the shadow all
// follow a single path along the sheltered side of the fence.
export function journey(frame, bottom, reduced) {
  const job=frame.state.task
  if(!job)return null
  const m=(frame.time-job.start)/MINUTE
  const dest=station(job.i)
  const maxT=Math.max(1.9,Math.sqrt(Math.max(0,(bottom-124)/155)))
  const retreat=m>=77
  const walkTime=reduced
    ? (retreat?40:m<49?40:54)
    : (retreat?(104-m)*1.99:m)
  const t=maxT*clamp(1-walkTime/38)
  const u=clamp((walkTime-41)/13)
  const {x,y}=u>0?cross(dest,u):track(t)
  const k=lerp(1,dest.k,u)+t*.48
  const bend=reduced?Number(m>=54&&m<77):clamp(Math.min((m-54)/4,(77-m)/4))
  const walking=clamp(Math.max(Math.min((38-walkTime)*.7,1), Math.min((walkTime-41)*.95,(54-walkTime)*.7)))
  const swing=walkTime*PI/(retreat?2.2:1.55)
  const unroll=job.snowedOut?0:clamp((m-59)/17)
  return {m, t,u,dest,x,y,k,retreat,bend,unroll,
    walking:reduced?0:walking,swing, reclaim:job.reclaim, i:job.i,
    bundle:m<60, swingDown:reduced?0:clamp((m-54)/6),
    hand:reduced?0:Math.sin(m*.89)}
}

export function prints(b,frame,job) {
  const {state,signals}=frame
  const {c,r,oval,path,cut,at,grad}=b
  if(!job&&!signals.trail)return
  function step(x,y,k,rot,foot,opacity) {
    c.globalAlpha=opacity
    at(x-foot*6*k*Math.sin(rot),y+foot*3.45*k*Math.cos(rot),k,()=>{
      oval(-.4,1.35,7.32,3.61,'#f6f3df')
      path('M-7 1 Q-8 -1 -6 -2 C-4 -4.2 0 -3.2 2 -2.5 L5 -2 Q8 -2 7 1 L5 2 Q-5 4 -7 1Z',grad(-3,3,'#486883','#90a7be','#c9d1d3'))
      cut(-6,1,1,1.6,1.45,'#edf0d9',1.3)
      for(let j=0;j<4;j++)oval(r(-10,8),r(-3.2,3.2),r(.32,1.48),r(.34,.87),r()>.3?'#b0bfcc':'#fff8df')
    },rot*.86+r(-.15,.15))
  }
  c.save()
  for(let i=0;i<32;i++){
    const t=(i+1)/12, {x,y}=track(t)
    if(y>b.bottom+38)break
    const rot=Math.atan2(65+310*t,331-342*t+55*Math.cos(5*t))
    const p=job&&(job.retreat||t>job.t)?1:signals.trail
    step(x,y,1+t*.92,rot,i%2?1:-1,p)
  }
  function trail(dest,progress,opacity){
    const n=Math.ceil(Math.hypot(dest.x-782,dest.y-541)/25)
    for(let j=0;j<n;j++){
      const f=(j+.33)/n
      const {x,y}=cross(dest,f)
      step(x,y,lerp(1,dest.k,f),2.67,j%2?1:-1,Math.min(1,opacity)*clamp((progress-f)*n))
    }
  }
  if(state.trail)trail(station(state.trail.i),1,signals.trail*.72)
  if(job)trail(job.dest,job.retreat?1:job.u,.95)
  c.restore()
}
