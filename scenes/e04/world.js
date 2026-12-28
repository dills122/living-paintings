import { DAY, HOUR } from '../../engine/living-timeline.js'
import { banks } from './irrigation.js'

const tau = 2*Math.PI
const wrap = x => x - Math.floor(x)
const smooth = x => {
  const a = Math.min(1,Math.max(0,x))
  return a*a*(3-2*a)
}

// The boom is over the near-left track at 00:22 UTC. One turn is one day.
const reference = 22/1440
const turnsAt = time => wrap(time / DAY - reference - .205 / tau)

// u is an azimuth in turns. Each strip is affected when the boom physically
// crosses it, not at midnight. The first watering AFTER repair also has to
// reach the strip before the crop there can start recovering.
export function cropAt(fault,time,u) {
  if (!fault) return 0
  const first = wrap(u-turnsAt(fault.began))
  const age = (time-fault.began) / DAY - first
  if (age <= 0) return 0
  const misses = fault.flushed === null ? Infinity :
    Math.ceil((fault.flushed-fault.began)/DAY - first)
  if (misses <= 0) return 0
  const stress = .34*smooth(age/.82) + .66*smooth((age-.6)/1.23)
  const recovery = smooth((age-misses-.27)/2.35)
  return stress*(1-recovery)
}

export default {
  initial: ({random}) => ({
    pigment: Math.floor(random('mercy-well/linen')*0x100000000),
    fault:null, repairs:0, nextClogDay:1
  }),

  // A single start and end per service interval. Long after the repair,
  // a new fault can replace the record because all sectors have recovered.
  plan({state,day,pick,after}) {
    if (day !== state.nextClogDay) return
    const first = state.fault === null
    const choices = banks.map((_,i)=>i).filter(i=>i!==state.fault?.bank)
    const bank = first ? 0 : pick('bank/'+day,choices)
    const hour = first ? 2 : pick('hour/'+day,[1,3,7,11,16,19])
    const hours = first ? 77 : pick('clear/'+day,[59,67,73,81,88,93])
    after('blockage',hour*HOUR,{bank},hours*HOUR)
  },
  rules: {
    blockage: {
      start({state,time,event}) {
        state.fault = {bank:event.data.bank,began:time,flushed:null}
        state.nextClogDay = null
      },
      end({state,time,day,pick}) {
        state.fault.flushed = time
        state.repairs++
        state.nextClogDay = day + pick('interval/'+day,[5,5,6,7])
      }
    }
  },

  signals({state,time,phase,drift}) {
    const fault = state.fault
    const liveScar = fault && (fault.flushed===null || time-fault.flushed < DAY*3.62)
    const straw = liveScar ? Array.from({length:96},(_,i)=>cropAt(fault,time,i/96)) : null
    const bearing = turnsAt(time)*tau
    const hour = wrap(time/DAY-.25)*24
    // Fixed late-summer light, Central standard time throughout the painting.
    const dark = 1-smooth((hour-4.3)/1.9) + smooth((hour-18.4)/2.25)
    const high = smooth((hour-6.2)/3.9)*(1-smooth((hour-14.4)/3.96))
    const azimuth = (hour-12)*Math.PI/12
    return {
      bearing, straw, dark, high,
      shadow:[2.37*Math.sin(azimuth)*(1-.65*high), .39-.61*high],
      clogged: fault?.flushed === null,
      sinceFlush: fault?.flushed == null ? null : (time-fault.flushed)/DAY,
      wind: drift('prairie/wind',HOUR*.41)*2-1,
      jets: phase(780*1000),
      spin: phase(6230*1000),
      gust: phase(3620*1000)
    }
  }
}
