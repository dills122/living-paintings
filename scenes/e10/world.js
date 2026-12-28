import { stream } from './sequence.js'
import { DAY, SECOND } from '../../engine/living-timeline.js'

// One groove is made on the outward traverse. The return follows the same
// channel. The cam turns the bearing at the near stop, every eight seconds.
export const PERIOD = 8 * SECOND
export const CYCLE = 12 * PERIOD
export const OPEN_SLOTS = 32
export const SECTORS = 72
export const bearingDegrees = lane => 78.5 - lane * 2.55

const smooth = x => {
  const v = Math.max(0,Math.min(1,x))
  return v*v*(3-2*v)
}

function setting(slot,lane,random) {
  const missed = slot % 12 === 11
  return { slot, lane, width: missed ? 0 : .90 + .2*random('nib') }
}

// The little salt banks beyond the two turning points outlast the incision.
// Each pair of opposite sectors shares a ledge. A later visit packs another
// layer down, and recent additions dry more slowly than the old ones.
function deposit(state,stroke,random) {
  const n = Math.round(bearingDegrees(stroke.lane) * SECTORS / 180)
  const sector = (n % SECTORS + SECTORS) % SECTORS
  const last = state.ledges[sector]
  // A cold seek midway through the return also needs the ledge at first contact.
  state.previousLedge = {sector,last}
  const residue = last ? last.load * Math.exp((last.slot-stroke.slot)/147) : 0
  const salt = stroke.width * (.66 + .54*random('salt'))
  state.ledges[sector] = {slot: stroke.slot, load: Math.min(3,residue+salt)}
}

// Exactly one durable decision per swing, including the untouched lane.
// Nothing here consults the canvas, frame rate or machine clock.
function record({state,random}) {
  const mark = state.next
  if (mark.width) deposit(state,mark,random)
  else state.previousLedge = null
  state.history.push(mark)
  if (state.history.length > OPEN_SLOTS+1) state.history.shift()
  const advance = .89 + .22*random('bearing')
  state.next = setting(mark.slot+1,mark.lane+advance,random)
}

// The opening day keeps the original per-stroke event keys. After that day,
// book one cycle at each lift, including the choices for its eleven cuts.
// Use the same operation to commit a cycle and to read its partial progress.
function engraveThrough(state,limit) {
  while(state.next.slot<limit) {
    const tooth=state.teeth[state.next.slot%12]
    record({state,random: key=>tooth[key]})
  }
}

function plateAt(state,slot,swing) {
  const limit=slot+(swing>=.5 ? 1 : 0)
  if(state.next.slot>=limit) return state
  // All marks and deposits are replaced, never edited in place. Only the
  // two short lists need copying for this projection between event times.
  const plate={...state,history:state.history.slice(),ledges:state.ledges.slice()}
  engraveThrough(plate,limit)
  return plate
}

export default {
  initial({random}) {
    return {
      pigment: Math.floor(random('pigment') * 0x7fffffff),
      next: setting(0,0,random),
      history: [], previousLedge: null,
      ledges: Array(SECTORS).fill(null)
    }
  },
  plan({day,time,state,after}) {
    if (day !== 0) return
    state.origin = time
    after('furrow', PERIOD/2)
  },
  rules: {
    furrow: {
      start(ctx) {
        record(ctx)
        if (ctx.state.next.width) ctx.after('furrow',PERIOD)
        else ctx.after('lift',PERIOD/2)
      }
    },
    lift: {
      duration: PERIOD,
      start(ctx) {
        const {state,random,time}=ctx
        if(state.teeth) engraveThrough(state,(time-state.origin)/PERIOD)
        record(ctx)
        if(state.next.slot < DAY/PERIOD) {
          ctx.after('furrow',PERIOD + PERIOD/2)
        } else {
          const next=stream(Math.floor(random('cam/winding')*0x100000000))
          state.teeth=Array.from({length:11},()=>({
            salt:next(), bearing:next(), nib:next()
          }))
          ctx.after('lift',CYCLE)
        }
      }
    }
  },
  signals({time,phase,drift,state,active}) {
    const swing = phase(PERIOD)
    const slot = Math.floor((time-state.origin)/PERIOD)
    const plate = plateAt(state,slot,swing)
    const current = plate.next.slot === slot ? plate.next : plate.history.at(-1)
    const turning = smooth((swing-.933)/.067)
    const lane = current.lane + (plate.next.lane-current.lane)*turning
    const cam = active.find(e=>e.type==='lift')
    const lift = cam ? smooth(cam.progress*16)*smooth((1-cam.progress)*16) : 0
    return {
      swing, slot, current, lane, lift,
      plate:plate===state ? null : plate,
      position: Math.cos(2*Math.PI*swing),
      dust: phase(140*SECOND), draft: drift('draft',43*SECOND),
      glint: phase(31*SECOND)
    }
  }
}
