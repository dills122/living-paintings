import {HOUR, MINUTE, DAY} from '../../engine/living-timeline.js'

// The attic uses UTC. The engine's day starts at 01:30 rather than at midnight.
const evening = 16 * HOUR + 10 * MINUTE       // 17:40 UTC
const sitting = 4 * HOUR + 30 * MINUTE        // 22:10 UTC
const bolts = ['madder','willow','indigo','apricot','mulberry','cornflower']
const trim = ['butter','brick','juniper','linen']
const smooth = (a,b,x) => {
  const t=Math.max(0, Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}

export default {
  initial: ({random})=>({
    paintSeed: Math.floor(random('paint')*4294967296),
    sleeve: 'dress', pearl: 'cuff', blueScraps: 2,
    stars: 0, hem: [], project: null, mendedAt: null,
    thread: 'madder', bobbin: null
  }),
  rules: {
    sewing: {
      at: evening, duration: sitting,
      start({state,day,pick,time,after}) {
        // The two remnants suffice for two nights. The next blue point
        // needs the one remaining sleeve. Its button is kept on the cloth.
        const lastSleeve=state.sleeve==='dress' && state.blueScraps===0
        const available=bolts.filter(name=>name!==state.hem[0]?.print && name!==state.thread)
        const print=lastSleeve?'cornflower':pick('bolt/'+day,available)
        state.bobbin=state.stars ? state.thread : null
        state.thread=print
        state.project={
          kind:lastSleeve?'sleeve':'border', started:time,
          print, trim:pick('binding/'+day,trim), usesCheck:state.blueScraps>0
        }
        if(lastSleeve){
          after('unpick',48*MINUTE)
          after('setPoint',3*HOUR+5*MINUTE)
        }
      },
      end({state,time}) {
        const work=state.project
        if(work.kind==='border'){
          const {print,trim,usesCheck}=work
          state.hem.unshift({print,trim,usesCheck,stitched:time})
          // Older blocks disappear around the table edge. Only the exposed
          // end of the strip and the special star have to stay in memory.
          if(state.hem.length>4)state.hem.pop()
          if(usesCheck)state.blueScraps--
        }
        state.stars++
        state.project=null
      }
    },
    unpick: {
      start({state}) { state.sleeve='underFoot' }
    },
    setPoint: {
      start({state,time}) {
        state.sleeve='quilt'
        state.pearl='star'
        state.mendedAt=time
      }
    }
  },
  signals({time,phase,drift,state,environment}) {
    const hour=((time%DAY)+DAY)%DAY/HOUR
    const progress=state.project ? (time-state.project.started)/sitting : 0
    const lamp=smooth(17.48,17.79,hour)*(1-smooth(22.21,22.68,hour))
    const daylight=smooth(4.75,8.05,hour)*(1-smooth(17.55,20.7,hour))
    const morning=smooth(4.35,7.2,hour)*(1-smooth(9.25,14,hour))
    const breeze=drift('through the sash',65*MINUTE)
    const shade=drift('pear leaves',95*MINUTE)
    return {
      hour, progress, daylight, lamp, morning, breeze, shade,
      air: phase(88*MINUTE), waft:phase(51*MINUTE),
      cloud: .32*environment.fog+.42*environment.rain+.26*shade,
      sun: .7*daylight+.3*environment.light
    }
  }
}
