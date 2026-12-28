import { camera, linen, plate } from './paint.js'
import { prairie } from './prairie.js'
import { alfalfa, wetPass, showCrop } from './alfalfa.js'
import { banks } from './irrigation.js'
import { daylight } from './light.js'
import { pivot } from './pivot.js'
import { HOUR, DAY } from '../../engine/living-timeline.js'

export function mount(canvas, signal) {
  const c = canvas.getContext('2d', {alpha:false})
  let cam, shade, ground, grain, crop, noon, last, pigment, reduced

  function release() {
    for (const layer of [ground,grain,shade,noon,crop?.mask,...(crop?.layers ?? [])]) {
      if (layer) layer.width=0
    }
    cam = shade = ground = grain = crop = noon = null
    pigment = last = undefined
  }

  function prepare(key) {
    const {width,height,scale}=cam
    ground=plate(width,height)
    const g=ground.getContext('2d',{willReadFrequently:true})
    g.setTransform(scale,0,0,scale,0,0)
    prairie(g,cam,key)
    crop=alfalfa(g,cam,key)
    noon=plate(width,Math.ceil(scale*(cam.horizon+15)))
    const air=noon.getContext('2d',{willReadFrequently:true})
    air.setTransform(scale,0,0,scale,0,0)
    prairie(air,cam,key,true)
    grain=linen(cam,key)
    shade=plate(width,height)
    pigment=key
  }

  signal?.addEventListener('abort',release,{once:true})
  return {
    resize({widthCss,heightCss,dpr}, {renderScale=1,motion='full'}={}) {
      if(signal?.aborted) return
      const density=Math.min(dpr*renderScale,2400/Math.max(widthCss,heightCss,1),
        Math.sqrt(2150000/Math.max(widthCss*heightCss,1)))
      const w=Math.max(1,Math.round(widthCss*density))
      const h=Math.max(1,Math.round(heightCss*density))
      reduced=motion==='reduced'
      last=undefined
      if(cam && cam.width===w && cam.height===h) return
      release()
      canvas.width=w
      canvas.height=h
      cam=camera(w,h)
    },

    draw(frame) {
      if (signal?.aborted || !cam) return
      const {time,state,signals}=frame
      // Reduced motion presents a sequence of stills. A refresh, rewind or
      // resume paints the requested moment immediately, including time away.
      if (last===time || (reduced && time>=last && time-last<2*HOUR)) return
      const key=state.pigment
      if (key!==pigment) prepare(key)
      const index=state.fault?.bank ?? 0
      const age=state.fault ? (time-state.fault.began)/DAY : 0
      c.drawImage(ground,0,0)
      if(signals.high>0) {
        c.globalAlpha=signals.high
        c.drawImage(noon,0,0)
        c.globalAlpha=1
      }
      showCrop(c,cam,crop,index,signals.straw)
      c.save()
      c.scale(cam.scale,cam.scale)
      wetPass(c,cam,signals,state.fault,age,key)
      daylight(c,cam,key,signals)
      pivot(c,cam,key,signals,banks[index],shade)
      c.restore()
      c.save()
      c.globalCompositeOperation='overlay'
      c.globalAlpha=.155
      c.drawImage(grain,0,0)
      c.restore()
      last=time
    },

    dispose() {
      signal?.removeEventListener('abort',release)
      release()
    }
  }
}
