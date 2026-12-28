import { HOUR, MINUTE } from '../../engine/living-timeline.js'

// A course is one willow crib ballasted with stone. Fill inwards from
// both ends of the gap. Later surges can lift the newest work first.
export const courseOrder = [6, 5, 0, 1, 4, 2, 3]
const capacity = courseOrder.length
const tideLength = 12 * HOUR
const TAU = 2 * Math.PI
const clamp = v => Math.max(0, Math.min(1, v))
const ease = v => clamp(v) ** 2 * (3 - 2 * clamp(v))
const crest = courses => 1 - .82 * Math.pow(courses / capacity, .75)

export default {
  initial: ({ random }) => ({
    pigmentSeed: Math.floor(random('panel') * 0x100000000),
    courses: [], wicker: 0, load: 0, deliveries: 0, scoured: 0,
    cycle: 0, nextStorm: 3, lost: 0, storm: false,
    flood: 1, highMark: 0, previousHigh: 0
  }),
  plan({ after, day }) {
    for (const half of [0,1]) {
      const cycle = day * 2 + half
      const offset = half * tideLength
      after('crest',offset,{cycle})
      after('convoy',offset+1.6*HOUR,{cycle},4.2*HOUR)
      after('weave',offset+3.1*HOUR,{cycle},2.7*HOUR)
      after('ballast',offset+5.8*HOUR,{cycle},1.7*HOUR)
      after('retreat',offset+7.5*HOUR,{cycle},3.4*HOUR)
      after('surf',offset+528*MINUTE,{cycle},1.6*HOUR)
    }
  },
  rules: {
    crest: {
      start({state:s, event}) {
        s.cycle = event.data.cycle
        s.previousHigh = s.flood
        s.flood = crest(s.courses.length)
        s.highMark = Math.max(s.highMark, s.flood)
        s.storm = false
        s.lost = 0
      }
    },
    convoy: {
      start({state:s,random}) {
        const space = capacity - s.courses.length
        s.load = Math.min(space, s.cycle === 0 ? 3 : 1 + Math.floor(2*random('cartloads')))
        // A closed dike still needs a fresh cap to take the next spring tide.
        if (!space) s.load = 1
      }
    },
    weave: {
      end({state:s}) { s.wicker = s.load }
    },
    ballast: {
      end({state:s}) {
        // An unloaded cart can only leave permanent stone on woven willow.
        if (!s.wicker || !s.load) return
        if (s.courses.length === capacity) s.courses.pop()
        for (let i=0; i<s.wicker; i++) s.courses.push(s.cycle)
        s.deliveries++
        s.load = s.wicker = 0
      }
    },
    retreat: {},
    surf: {
      start({state:s,random}) {
        if (s.cycle < s.nextStorm) return
        s.storm = true
        s.lost = Math.min(s.courses.length-1, 3 + Math.floor(random('scour')*4))
        s.nextStorm = s.cycle + 3 + Math.floor(random('spring')*3)
      },
      end({state:s}) {
        if (!s.storm) return
        s.courses.length -= s.lost
        s.scoured += s.lost
      }
    }
  },
  signals({time, dayProgress, state:s, active, environment, drift}) {
    const hours = (dayProgress * 24) % 12
    const progress = type => active.find(e => e.type === type)?.progress ?? 0
    const tide = .5 + .5 * Math.cos(TAU*hours/12)
    const scour = s.storm ? progress('surf') : 0
    const packed = Math.min(capacity, s.courses.length + s.wicker * ease(progress('ballast')))
    const sheltered = crest(packed - s.lost * ease(scour))
    // Both halves meet on an empty mudflat, independent of the height of the crest.
    const basin = tide * (hours<6 ? s.flood : sheltered)
    const wind = .5 + .5*drift('wind over the tiles',2*HOUR)
    return {
      hours, tide, basin, wind,
      weave: progress('weave'), ballast: progress('ballast'), scour,
      presence: ease((hours-1.6)/1.5) * (1-ease((hours-7.5)/2.6)),
      seconds: time / 360000,
      squall: s.storm ? ease((hours-8.8)/1.4)*(1-ease((hours-10.6)/1.4)) : 0,
      daylight: .25 + .56*environment.light + .19*(1-environment.fog)
    }
  }
}

