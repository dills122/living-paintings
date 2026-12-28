import { DAY, HOUR, MINUTE } from '../../engine/living-timeline.js'

// The clock belongs to the gallery. Every interval below is in world time.
// One ship occupies the ways for two ebbs. An exposed starter bay makes room
// for the crew. The six adjoining plates leave one at a time.
const jobs = [1, 3, 5, 13, 15, 17]
const tide = 12 * HOUR
const tau = 2 * Math.PI
const landing = 101 * MINUTE

// Empty hook travel changes no history. Interpolate it on the same integer
// clock as the transfer, saving two scheduled steps per plate. At most 30
// steps remain per simulated day, including the day boundary.
function emptyHook(ms, short) {
  for (const h of jobs) {
    if (short && h===17) break
    const elapsed=ms-h*HOUR
    if (elapsed>=landing && elapsed<2*HOUR) {
      return {type:'return',progress:(elapsed-landing)/(2*HOUR-landing)}
    }
  }
  return null
}

function season(day, random) {
  return {
    serial: day+1,
    paint: Math.floor(random('freighter')*65536),
    swell: random('swell')
  }
}

export default {
  initial({random}) {
    return {
      pigment: Math.floor(random('paint/ground') * 0xffffffff),
      ship: season(0,random), removed: 0, stack: [], inSlings: null,
      shipped: 0, totalCut: 0
    }
  },

  plan({after, state, random}) {
    // A rough second flood calls the last gang home early. The steel that
    // remains on board is still there when the ship leaves the berth.
    const short = state.ship.swell > .71
    for (const h of jobs) {
      if (short && h===17) break
      const minute = Math.round(random('hard seam '+h)*9)+43
      const load = {
        patina: Math.floor(random('patina '+h)*6),
        scar: random('scar '+h),
        skew: random('skew '+h)-.5
      }
      after('score',h*HOUR,load,minute*MINUTE)
      after('carry',h*HOUR+minute*MINUTE,load,landing-minute*MINUTE)
    }
    after('pilot',7*HOUR,null,5*HOUR)
    after('tow',19*HOUR,null,4*HOUR+20*MINUTE)
    after('berth',23*HOUR+30*MINUTE)
  },

  rules: {
    score: {},
    carry: {
      start({state,event}) {
        state.removed++
        state.inSlings = { ...event.data, number: ++state.totalCut }
      },
      end({state}) {
        state.stack.push(state.inSlings)
        state.inSlings=null
      }
    },
    pilot: {},
    tow: {
      end({state}) {
        state.shipped+=state.stack.length
        state.stack=[]
      }
    },
    berth: {
      start({state,day,random}) {
        state.ship=season(day+1,random)
        state.removed=0
      }
    }
  },

  signals({phase, drift, state, environment}) {
    const hour = phase(DAY)*24
    const hook=emptyHook(Math.round(phase(DAY)*DAY),state.ship.swell>.71)
    // Low water is four hours into each tide. The evening flood is less
    // predictable. The tide is at its highest while the pilot is passing.
    const mean = .5-.5*Math.cos(tau*(phase(tide)-1/3))
    const flood = mean * (.89+.11*drift('spring',18*HOUR))
    const change = Math.min(Math.abs(hour-23.5),hour+.5)
    const veil = Math.max(0,1-change/1.08)
    const light = .5+.5*Math.cos(tau*(phase(DAY)-.41))
    return {
      environment: {...environment,light},
      tide: phase(tide), hour, flood, hook,
      fog: veil*veil*(3-2*veil),
      wind: drift('crosswind',3*HOUR),
      gust: drift('gust',12*MINUTE),
      // In seconds of exhibition time, wrapped only at a calendar boundary.
      clock: phase(DAY)*360,
      heat: drift('oxygen',MINUTE)
    }
  }
}

