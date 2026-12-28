import { HOUR, MINUTE } from '../../engine/living-timeline.js'

// Two floods in each 24-hour world day. A first, large break changes the
// profile for good. Later pressure frees thinner plates from the new front.
// Times here are entirely in world milliseconds.
export const FLOOD = 12 * HOUR
export const FIRST_SLIP = 6 * HOUR - 12 * MINUTE
export const FALL = 24 * MINUTE
export const GROUND = 96 * MINUTE
const shoals = [[518,657],[1036,652],[658,709],[918,701]]
const lips = [[573,435],[831,450],[734,451],[935,451]]
const tau = 2*Math.PI

function makeFall(id, random) {
  const pick = key=>random('west-face/'+id+'/'+key)
  const [x,y]=shoals[(id+3)%shoals.length]
  const [u,v]=lips[Math.floor(pick('lip')*lips.length)]
  return {
    id,
    origin: id ? [u,v] : [546,448],
    site: id ? [Math.round(x+52*pick('x')-26),Math.round(y+18*pick('y')-9)] : [789,669],
    lean: id ? (pick('lean')-.5)*1.36 : -.204,
    size: id ? .54+.37*pick('height') : 1,
    variant: id ? (id+Math.floor(pick('type')*2))%4 : 0,
    // Where the plates carried by this particular surge come to rest.
    chips: Array.from({length:id?4:9},(_,i)=>{
      const side=i%2 ? -1:1
      return {
        dx:Math.round(side*((id?24:72)+pick('reach'+i)*(id?59:151))),
        dy:Math.round(6+pick('run'+i)*(id?19:49)),
        width:Math.round(6+pick('chip'+i)**2*(id?15:29))
      }
    })
  }
}

export default {
  initial({ random }) {
    return {
      pigment: Math.floor(random('hestgap/ground') * 2 ** 32),
      openedAt:null, tooth:null, travelling:null,
      shoals:[null,null,null,null], totalFalls:0
    }
  },
  plan({ day, random, after }) {
    for(let half=0;half<2;half++){
      const id=day*2+half
      const delay=half*FLOOD+FIRST_SLIP
      after('fracture',delay-32*MINUTE,makeFall(id,random),32*MINUTE)
    }
  },
  rules: {
    fracture:{
      start({event,after}) { after('calving',32*MINUTE,event.data,FALL) }
    },
    calving:{
      start({event,state,after}) {
        const deposit={...event.data, start:event.start, landed:event.start+GROUND}
        state.totalFalls++
        if(!deposit.id) state.openedAt=event.start
        state.travelling=deposit
        after('strand',GROUND)
      }
    },
    strand:{
      start({state}) {
        const ice=state.travelling
        if(ice.id===0) state.tooth=ice
        else state.shoals[(ice.id-1)%shoals.length]=ice
        state.travelling=null
      }
    }
  },
  signals({ dayProgress, day, drift, environment }){
    const angle=tau*dayProgress
    return {
      clock: (day+dayProgress)*24*HOUR,
      tide: .5-.5*Math.cos(angle*2),
      current: Math.sin(angle*2),
      dusk: .5+.5*Math.cos(angle-.75),
      wind: .32+.68*drift('katabatic wind',HOUR*2),
      haze: environment.fog
    }
  }
}
