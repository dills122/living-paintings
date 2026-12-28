import { edgeX, span } from './hull.js'

export const smooth=(low,high,x)=>{
  const u=Math.max(0,Math.min(1,(x-low)/(high-low)))
  return u*u*(3-2*u)
}
const mix=(a,b,t)=>a+(b-a)*t
const headRest=1049
export const berthX=1518
export const stackTop=n=>666-13*n

// Every pose is a function of this snapshot, including in the middle of a
// transfer. The crane never advances the timeline and owns no physics clock.
export function blocking({state,active,signals},reduced) {
  const {clock,heat,hour,wind,flood,fog}=signals
  const {type='',progress=0}=active[0]||signals.hook||{}
  const scoring=type==='score', lifting=type==='carry', returning=type==='return'
  // The reduced setting uses a single calm pose per operation. The clock,
  // slab inventory and slowly changing tide are the same in both modes.
  const u=reduced ? (scoring?.78:lifting?.4:returning?1:progress) : progress
  const lip=edgeX(state.removed)
  const stop=state.ship.swell>.71 ? 17 : 19
  const tideHour=hour%12
  const exit=hour<12 ? 7 : stop-12
  const presence=smooth(.43,1.06,tideHour)*(1-smooth(exit-.32,exit+.58,tideHour))
  const motion=reduced?0:1
  const t=reduced ? 0 : clock
  const drift=motion*(Math.sin(t*1.68)+.33*Math.sin(t*2.83))
  const next = tideHour < exit-1
  const crewX=lip+(scoring ? span : lifting ? 0 : returning ? span*smooth(.26,1,u)*(next?1:0) :
    tideHour<=1?span:0)-5
  const climb=smooth(.055,.23,u)
  const free=smooth(.01,.4,u)
  const slew=lifting?smooth(.42,.84,u):returning?1-smooth(.1,.97,u):0
  const roll=lifting?smooth(.79,.985,u):0
  const lower=smooth(.76,1,u)
  const rise=Math.sin(Math.PI*slew)
  const head={x:mix(headRest,berthX,slew), y:318-66*rise}
  const hookY=motion*Math.sin(t*1.27)*3+469
  const settle=stackTop(state.stack.length)-78
  let x=head.x+drift*9, y=hookY, angle=0
  if(scoring){
    x=mix(x,lip-54,smooth(.04,.62,u))
    y=mix(y,547,smooth(.1,.91,u))
  }else if(lifting) {
    x=mix(lip-span-54,head.x+(drift*10-25*rise)*(1-lower),free)
    y=mix(mix(547,457,climb)+29*free-31*rise,settle,lower)
    angle=mix(-1.39,-.17+drift*.042,free)*(1-roll)
  }else if(returning) {
    x=head.x+(drift*9+19*rise)*smooth(0,.23,u)
    y=mix(settle+13,hookY,smooth(0,.45,u))-38*rise
  }
  const fire=scoring?smooth(0,.062,u):lifting?1-smooth(.4,.67,u):0
  const flame=fire*(reduced?.92:.74+heat*.33+.03*Math.sin(t*14.81))
  const wade=smooth(.42,.94,flood)
  const light=signals.environment.light
  return {head,x,y,angle,roll,load:state.inSlings,full:free,crewX,fire,flame,
    t,drift,wind,wade,fog,light,presence,type,u,lip,motion,scoring,lifting}
}

