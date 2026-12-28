import { DAY, MINUTE } from '../../engine/living-timeline.js'

export const LEG = 12 * MINUTE
const soft = t => t <= 0 ? 0 : t >= 1 ? 1 : t*t*(3-2*t)

// One leg includes casting off, acceleration, a steady crossing, braking,
// then boarding. The twin-ended steamer backs out of the northern stop.
export function passage(fraction) {
  const ramp = .10, run = .89
  const t = fraction - .025
  if(t<=0) return 0
  if(t>=run) return 1
  const q = Math.min(t, run-t)
  const s = (q<ramp ? q*q/(2*ramp) : q-ramp*.5)/(run-ramp)
  return t>run*.5 ? 1-s : s
}

export default {
  initial: ({random}) => ({
    pigment: Math.floor(random('paint/ground') * 0x100000000),
    landing: 'main',
    divertedAt: null, restoredAt: null, clearedAt: null,
    pack: null, diversions: 0, crossingsCut: 0,
    lastCut: { main: null, stairs: null },
    shoals: []
  }),
  // The clock supplies 120 crossings a day. Only changes to the river need
  // events. A pack comes in after the boat has left the affected landing.
  plan({day, random, pick, after}) {
    const slots = day===0 ? [40,56,72,88,104] : [6,22,38,54,70,86,102]
    for(const slot of slots) {
      const key = 'reach/'+day+'/'+slot
      const variation = day===0 && slot===40 ? 0 : pick(key+'/advance',[-2,0,2])
      const data = {
        legs: pick(key+'/diversion',[4,6,8]),
        pressure: random(key+'/pressure'),
        drift: random(key+'/drift')
      }
      after('pack', (slot+variation-.5)*LEG, data, 2*LEG)
    }
  },
  rules: {
    pack: {
      start({state,event,after,time}) {
        state.pack = { at: time, pressure: event.data.pressure }
        after('detour', LEG/2, event.data, event.data.legs*LEG)
      },
      end({state,time}) {
        state.pack = null
        state.clearedAt = time
      }
    },
    detour: {
      start({state,time,event,after}) {
        state.diversions++
        state.divertedAt = time
        state.landing = 'stairs'
        after('cut', 11*MINUTE, { lane: 'stairs', drift: event.data.drift })
      },
      end({state,time,event,after}) {
        state.restoredAt = time
        state.landing = 'main'
        after('cut', 11*MINUTE, { lane: 'main', drift: event.data.pressure })
      }
    },
    cut: {
      start({state,event,time}) {
        const {lane,drift} = event.data
        state.lastCut[lane] = time
        state.crossingsCut++
        // Floating rubble freezes on the shoulder. Only the recent ridges
        // survive the next few crossings before they are ground down.
        state.shoals.push({at: time, lane, drift})
        if(state.shoals.length>4) state.shoals.shift()
      }
    }
  },
  signals({state,time,day,phase,active,environment,drift}) {
    const stairs = state.landing==='stairs'
    const fraction = phase(LEG)
    const returning = phase(2*LEG)>=.5
    const distance = passage(fraction)
    const pack = active.find(e=>e.type==='pack')
    const since = at => at===null ? null : (time-at)/LEG
    const away = since(state.divertedAt), back = since(state.restoredAt)
    const packHeight = pack ? soft(pack.progress*4)*soft((1-pack.progress)*4) : 0
    const hour = ((time%DAY)+DAY)%DAY/(DAY/24)
    const light = soft((hour-5.85)/2.55)*soft((18.9-hour)/3.2)
    const twilight = 4*light*(1-light)
    const waiting = returning ? soft((fraction-.02)/.70) : 0
    const returningQueue = back!==null && back<.92
    const transfer = state.pack ? { east:true, progress:since(state.pack.at)/1.26 } :
      returningQueue ? { east:false, progress:back/.92 } : null
    return {
      stairs, returning, fraction, distance: returning ? 1-distance : distance,
      throttle: soft((fraction-.025)/.1)*soft((.915-fraction)/.1),
      packHeight, waiting, transfer, hour, light, twilight,
      // The first detour is cut through virgin ice. Later ones can follow
      // the ghost of the most recent passage, even after service changes.
      fresh: (stairs ? away : back)!==null && (stairs ? away : back)<1,
      mainFrost: away===null ? 0 : soft(away/3.2),
      stairsFrost: back===null ? 0 : soft(back/3),
      stairsVisible: state.lastCut.stairs!==null,
      stairsAge: back===null ? 0 : Math.min(1,back/14),
      transport: 3600*(day+phase(DAY)),
      flurries: soft((environment.rain-.1)/.76),
      wind: drift('wind/river',6*MINUTE),
      fog: environment.fog
    }
  }
}
