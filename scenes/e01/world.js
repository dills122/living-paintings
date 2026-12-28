import { DAY, MINUTE, SECOND } from '../../engine/living-timeline.js'

const turn = Math.PI * 2
const run = 20 * MINUTE
const tear = 30 * MINUTE
const repair = 40 * MINUTE

export function step(a,b,t) {
  const u = Math.max(0,Math.min(1,(t-a)/(b-a)))
  return u*u*(3-2*u)
}

// Integral of a linear acceleration from zero to operating speed. The
// braking distance is part of the angle, so a seek never loses a turn.
function spinUp(t, seconds) {
  if (t <= 0) return 0
  return t < seconds ? t*t/(2*seconds) : t - seconds/2
}

function winding(sec, elapsed) {
  // Brake before the sack reaches the hatch. Unload at 390 s, then resume.
  // Exactly 80 seconds of travel lost per run, leaving 14 whole turns.
  let travel = sec - spinUp(sec-340,30) + spinUp(sec-410,50)
  if (elapsed >= tear && elapsed < repair) {
    // The squall catches the opposite wing at the bottom of the stroke.
    // Coast another 75 seconds' worth of travel, then lock the shaft.
    travel = 595 - spinUp(750-sec,150)
  } else if (elapsed >= repair && elapsed < repair+run) {
    // Bring the repaired whip back up to speed from its parked bearing.
    travel += 35 + spinUp(sec,70) - sec
  }
  const radians = travel * turn/80
  const breeze = Math.sin(radians)*0.095 + Math.sin(radians*.5)*.09
  let strength = 1
  if (elapsed >= tear && elapsed < repair) strength = 1-step(600,750,sec)
  if (elapsed >= repair && elapsed < repair+run) strength = step(0,70,sec)
  return radians + breeze * strength
}

export default {
  initial: ({random}) => ({
    paintSeed: Math.floor(random('veyr/paint') * 0x40000000),
    sail:'linen', toreAt:null, mendedAt:null, delivered:0, carts:1
  }),

  // Five spare sacks per cart and one already slung. Record a tally at
  // each successful transfer. Empty wagons are exchanged down the ramp.
  plan({after}) {
    for(let offset=0;offset<DAY;offset+=run) after('tip',offset+390*SECOND)
  },
  rules: {
    tip: {
      start({state,after}) {
        state.delivered++
        if (state.delivered % 5 === 0) after('freshCart',570*SECOND)
      }
    },
    freshCart: {
      start({state}) { state.carts++ }
    },
    squall: {
      at:tear,
      duration:repair-tear,
      when:({day}) => day===0,
      start({state,time}) {
        state.sail='torn'
        state.toreAt=time
      },
      end({state,time}) {
        state.sail='patched'
        state.mendedAt=time
      }
    }
  },
  signals({day,dayProgress,state,time,drift,environment}) {
    const elapsed = day*DAY + Math.round(dayProgress*DAY)
    const sec = (elapsed%run)/SECOND
    const gust = drift('veyr/gust', 42*SECOND)
    const cloud = drift('veyr/scud', 123*SECOND)
    const storm = step(tear-90*SECOND,tear+30*SECOND,elapsed) *
      (1-step(tear+310*SECOND,repair,elapsed))
    const shower = step(.54,.93,drift('veyr/showers',12*MINUTE))
    const rain = Math.max(storm, shower*.63, environment.rain*.43)
    const number = state.delivered % 5
    const pickingUp = sec>=390 && sec<668
    const cart = !number && state.delivered>0 && sec>=390 && sec<960
    // At pickup the next sack moves from the cart to the porter's shoulder.
    const stock = 5-(cart ? 5 : number)+Number(pickingUp)
    return {
      elapsed, sec, minuteOfDay: (time%DAY)/MINUTE, storm, gust, cloud, rain, stock,
      angle: winding(sec,elapsed),
      swing: .9*gust + .1*storm,
      lift: step(26,318,sec) - step(525,596,sec),
      slew: step(318,372,sec) - step(416,525,sec),
      loaded: sec<390 || sec>=799,
      shutter: step(240,317,sec)-step(430,501,sec),
      repair: state.sail==='torn' ? step(735,835,sec)-step(1100,1198,sec) : 0
    }
  }
}
