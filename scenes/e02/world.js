import { DAY, HOUR, MINUTE } from '../../engine/living-timeline.js'

// The immutable epoch is 10:20 JST. Both morning trips fit inside one
// engine day. All facts are recorded by the engine even during absence.
const EPOCH_LOCAL = 10 * HOUR + 20 * MINUTE
const local = (h,m=0) => (h * HOUR + m * MINUTE + DAY - EPOCH_LOCAL) % DAY
const DAYS_WORK = [local(6,38), local(8,31)]
export const BAY_COUNT = 9
export const TRIP = 104 * MINUTE
export const FINISH = 76 * MINUTE
export const SNOW_TIME = 100 * MINUTE
const clamp = x=>Math.max(0,Math.min(1,x))

export default {
  initial({ random }) {
    const plates = {}
    for (const name of ['sky','hills','sea','dunes','reedbed','fence','cutter','pine','plumes','snow','paper']) {
      plates[name] = Math.floor(random(name) * 0x100000000)
    }
    return {
      plates,
      // A negative date indicates old work predating this winter's watch.
      // null = wind-scoured ground. Each new tie remembers its own completion.
      bays: Array.from({ length:BAY_COUNT }, (_,i)=>i<3 ? -1 : null),
      loose: Array(BAY_COUNT).fill(false),
      cut: 0, task: null, trail: null, squall: null, damaged: null
    }
  },

  plan({ state, day, after, random }) {
    const count = state.bays.filter(t=>t!==null).length
    // A long, unbroken windbreak takes the force of the next gale.
    // The two oldest anchors remain. Reweave salvaged reeds at new gaps.
    const gale = count===BAY_COUNT || (count>=7 && random('gale/'+day)<.58)
    if(gale) {
      const loss = 3 + Math.floor(random('loss/'+day)*2)
      const exposed = state.bays.map((t,i)=>i).filter(i=>i>=2 && state.bays[i]!==null)
      exposed.sort((a,b)=>random('bay/'+day+'/'+a)-random('bay/'+day+'/'+b))
      after('gale',local(1,20),{torn:exposed.slice(0,loss)},3*HOUR)
    }
    for (let i=0;i<2;i++) {
      const snowedOut = i===1 && (day===1 || (day>1 && random('snow/'+day)<.34))
      after('trip',DAYS_WORK[i],{snowedOut},TRIP)
    }
  },

  rules: {
    gale: {
      start({state,time,event,after}) {
        state.squall = time
        state.trail = null
        after('breach',70*MINUTE,event.data)
      }
    },
    breach: {
      start({ state,time,event }) {
        for(const i of event.data.torn){
          state.bays[i]=null
          state.loose[i]=true
        }
        state.damaged=time
      }
    },
    trip: {
      when: ({state})=>state.bays.includes(null),
      start({state,after,event,time}) {
        const i=state.bays.indexOf(null)
        const reclaim=state.loose[i]
        state.task = { i, reclaim, start:time, snowedOut:event.data.snowedOut }
        // The standing crescent is cut only for fresh material.
        if(!reclaim)state.cut++
        if(event.data.snowedOut)after('whiteout',53*MINUTE)
        else if(reclaim)after('salvage',58*MINUTE,{i})
        after('lash', FINISH, {i, snowedOut:event.data.snowedOut})
      },
      end({state,time}) {
        state.trail={ i:state.task.i, left:time }
        state.task=null
      }
    },
    salvage: {
      start({state,event}){ state.loose[event.data.i]=false }
    },
    whiteout: {
      start({state,time}){ state.squall=time }
    },
    lash: {
      start({state,time,event}) {
        const {i,snowedOut}=event.data
        state.loose[i]=snowedOut
        if(!snowedOut) state.bays[i]=time
      }
    }
  },

  signals({ state, dayProgress, time, drift, environment }) {
    const hour=(dayProgress*24+EPOCH_LOCAL/HOUR)%24
    const age=state.squall===null ? Infinity : (time-state.squall)/HOUR
    const storm=clamp(Math.min(age*3.8,(3.2-age)*.85))
    const wind=drift('wind over the dune',14*MINUTE)
    const flurry=clamp(.13+.25*environment.rain+.28*wind+.72*storm)
    const lee=state.bays.map(t=>t===null?0:clamp((time-t)/SNOW_TIME))
    const trail=state.trail===null ? 0 : clamp(1-(time-state.trail.left)/(state.squall>state.trail.left-TRIP ? 2*HOUR:9*HOUR))
    return { hour, wind, storm, flurry, lee, trail }
  }
}
