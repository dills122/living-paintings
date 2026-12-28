import { DAY, HOUR, MINUTE } from '../../engine/living-timeline.js'

// Studio days start at 01:30 UTC. The work is measured against the same
// local clock every morning, including when the viewer is away.
const at = (h, m = 0) => h * HOUR + m * MINUTE - 90 * MINUTE
const smooth = u => (u = Math.min(1, Math.max(0, u)), u*u*(3-2*u))
const wake = at(6,10), flush = at(7,28), pause = at(7,44), home = at(9,46)
export const roundDays = 5

export default {
  initial({ random }) {
    const pigment = name => Math.floor(random('merecombe/' + name) * 0x100000000)
    return {
      marks: {
        air: pigment('chalk-downs'),
        tree: pigment('winter-nelis'),
        hay: pigment('meadow'),
        stile: pigment('limestone'),
        ground: pigment('linen')
      },
      crop: -1, nest: null, spared: null, cuts: [], fledgedAt: null
    }
  },
  plan({ day, state, after, random }) {
    const visit = day % roundDays
    if (visit === 0) {
      state.crop++
      state.nest = {
        x: day === 0 ? 491 : 491 + Math.round(58 * random('scrape') - 29),
        y: day === 0 ? 551 : 551 + Math.round(8 * random('tuft') - 4)
      }
      state.spared = null
      state.cuts = []
      state.fledgedAt = null
    }
    if (visit < 3) {
      after('mow', wake, { pass: visit }, home - wake)
    } else if (visit === 3) {
      after('leaveNest', at(6,18))
    }
    // Later visits follow different, seeded circuits over the hayfield.
    for (const hr of visit < 3 ? [11, 14, 17, 19] : [6, 8, 11, 14, 17, 19]) {
      const m = Math.floor(random('leave-' + hr) * 25)
      after('circuit', at(hr, m), {
        heading: random('turn-' + hr) < 0.47 ? -1 : 1,
        height: 146 + 140 * random('height-' + hr)
      }, (43 + Math.floor(32*random('return-' + hr))) * MINUTE)
    }
  },
  rules: {
    mow: {
      start({ after, event }) {
        after('rise', flush - wake, event.data, 58 * MINUTE)
      },
      end({ state, time, event }) {
        // A completed pass is a fact. Even once the scythe and its
        // shadow are gone the wind cannot move the grass it has cut.
        state.cuts.push({ pass: event.data.pass, at: time, spared: !!state.spared })
      }
    },
    rise: {
      start({ state, after, time }) {
        if (!state.spared) after('turnAside', 4 * MINUTE, { rise: time })
      }
    },
    turnAside: {
      start({ state, event, time }) {
        state.spared = { ...state.nest, roseAt: event.data.rise, at: time }
      }
    },
    leaveNest: {
      start({ state, time }) {
        if (state.spared && state.cuts.length === 3) state.fledgedAt = time
      }
    },
    circuit: {}
  },
  signals({ active, state, day, dayProgress, environment, phase, drift }) {
    const age = day % roundDays + dayProgress
    const tod = dayProgress * DAY
    const hour = (tod / HOUR + 1.5) % 24
    const mow = active.find(e => e.type === 'mow')
    const flight = active.find(e => e.type === 'rise' || e.type === 'circuit')
    const pass = mow?.data.pass
    // One day lasts six real minutes. The pause lasts four seconds.
    const travel = !mow ? 0 : tod < flush ? 0.5 * (tod - wake) / (flush - wake)
      : tod < pause ? 0.5 : 0.5 + 0.5 * (tod - pause) / (home - pause)
    const stop = smooth((tod - flush + 4*MINUTE) / (5*MINUTE))
      * smooth((pause + 3*MINUTE - tod) / (5*MINUTE))
    const recovery = smooth((age - 3.16)/1.84)
    const turnPassed = state.cuts.length>0 || (mow && travel>0.5)
    const intact = state.spared || !turnPassed
    const visible = state.spared ? 1 : mow ? smooth((travel-0.25)*5) : 0
    const patch = intact ? (0.58+0.42*visible) * (1-recovery)*smooth(age*11) : 0
    const daylight = smooth((hour-4.12)/2.62) * smooth((21.28-hour)/2.66)
    return {
      hour, daylight, recovery,
      patch,
      harvest: mow ? {pass, travel, stop, swing: phase(506000), step: phase(381000)} : null,
      bird: flight && { type: flight.type, t: flight.progress, ...flight.data },
      wing: phase(111000), breeze: phase(1600000), sway: phase(945000),
      gust: 0.26 + 0.74 * drift('south-west', 23 * MINUTE),
      vapour: phase(3*HOUR), flock: phase(96*MINUTE),
      dew: environment.fog, pulse: phase(1760000), pollen: phase(74*MINUTE)
    }
  }
}

