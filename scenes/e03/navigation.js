import { route } from './ice.js'
import { clamp } from './oil.js'
import { passage } from './world.js'

// Invert the length along each lane. Perspective shortens the far half,
// and the steamer slows into both landings. Keep its keel clear of the piles.
function survey(stairs) {
  const start=.09, stop=stairs?.912:.899
  const span=stop-start
  const scale=512
  const lengths=[0]
  let prev=route(start,stairs)
  for(let i=1;i<=scale;i++) {
    const p=route(start+span*i/scale,stairs)
    const step=Math.hypot(p.x-prev.x,(p.y-prev.y)/.435)
    lengths.push(lengths[i-1]+step/Math.sqrt(p.radius/55))
    prev=p
  }
  return dist => {
    const d = clamp(dist)*lengths[scale]
    let low=0,high=scale
    while(high-low>1) {
      const mid=(low+high)>>1
      if(lengths[mid]<d) low=mid
      else high=mid
    }
    const fraction=(d-lengths[low])/(lengths[high]-lengths[low])
    return start+span*(low+fraction)/scale
  }
}
const charts = [survey(false),survey(true)]
export function position(distance,stairs) {
  const progress=charts[+stairs](distance)
  const out=route(progress,stairs)
  out.progress=progress
  return out
}

export function keel(signals) {
  const {distance,stairs,returning,fraction}=signals
  const p = position(distance,stairs)
  // Average along the waterline so that the boat steers into the elbow.
  const bow=position(distance+.048,stairs)
  const aft=position(distance-.048,stairs)
  const yaw=Math.atan2((bow.y-aft.y)/.435,bow.x-aft.x)
  const scale=p.radius>55 ? 1+(p.radius-55)*.0104 : p.radius/55
  const previous=t=>{
    const d=passage(fraction-t/30)
    return position(returning?1-d:d,stairs)
  }
  const a=Math.cos(yaw), b=Math.sin(yaw)
  const P=(f,d,h=0)=>[p.x+scale*(a*f-b*d), p.y+scale*(.435*(b*f+a*d)-h)]
  return {...p,scale,a,b,previous,P}
}
