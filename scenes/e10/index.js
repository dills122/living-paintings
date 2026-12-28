import { finish } from './patina.js'
import { balcony } from './balcony.js'
import { glassPlate, spray } from './glass.js'
import { pendulum, weight } from './brass.js'
import { hall } from './hall.js'
import { box, surface, stream, sin, cos, TAU, oval, haze } from './paint.js'

function frameFor(w,h) {
  const aspect=w/h
  const width=Math.max(Math.min(1280,1020+162*aspect),725*aspect)
  const height=width/aspect
  return {x:640-width/2, y:height>805? (800-height)*.62 : (800-height)*.41, scale:w/width}
}


function motes(c,seed,{dust,draft}) {
  const rand=stream(seed+9182)
  for(let i=0;i<190;i++) {
    const t=TAU*(dust*(i%5+1)+rand())
    const x=rand()*961 + 42*sin(t)+draft*53
    const y=((rand()+dust*(1+i%3))%1)*596 -194
    const light=Math.max(0,1-Math.abs((x-1.32*y-187)/376))
    const r=rand()**2*1.23+.3
    if(y< -156 || y>369 || light<.12) continue
    c.globalAlpha=light*(.46+.41*cos(t*6))*Math.min(1,(369-y)/97,(y+156)/73)
    if(r>1.32) haze(c,x,y,r*4,r*4,'#fff0ac6e')
    oval(c,x,y,r*.8,r,'#fff6d7')
  }
  c.globalAlpha=1
}

function prepare(w,h,seed) {
  const base=surface(w,h)
  const frame=frameFor(w,h)
  const {x,y,scale}=frame
  base.setTransform(scale,0,0,scale,-x*scale,-y*scale)
  box(base,x,y,w/scale,h/scale,'#191921')
  hall(base,seed)
  balcony(base,seed)
  finish(base,seed,frame)
  const floor=glassPlate(seed,Math.min(1.6,Math.max(.7,scale)))
  const orb=weight(seed)
  return {frame,base:base.canvas,floor,orb,seed}
}

// Only the studio supplies time, animation frames and visibility notifications.
export function mount(canvas,signal) {
  const c=canvas.getContext('2d',{alpha:false})
  let layers=null, reduced=false, lastTime, lastSlot, disposed=false
  function release() {
    if(layers) {
      layers.floor.dispose()
      layers.base.width=0
      layers.orb.width=0
      layers=null
    }
    lastTime=lastSlot=undefined
  }
  function dispose() {
    if(disposed) return
    disposed=true
    release()
    signal.removeEventListener('abort',dispose)
  }
  signal.addEventListener('abort',dispose,{once:true})

  return {
    resize({widthCss,heightCss,dpr},{renderScale=1,motion='full'}={}) {
      if(disposed || signal.aborted) return
      const scale=Math.min(dpr*renderScale,Math.sqrt(3000000/Math.max(1,widthCss*heightCss)))
      const w=Math.max(1,Math.round(widthCss*scale))
      const h=Math.max(1,Math.round(heightCss*scale))
      if(canvas.width!==w || canvas.height!==h) {
        release()
        canvas.width=w
        canvas.height=h
      }
      reduced=motion==='reduced'
      lastTime=lastSlot=undefined
    },
    draw(frame) {
      if(disposed || signal.aborted) return
      const {state,signals,time}=frame
      if(layers && layers.seed!==state.pigment) release()
      // Reduced motion gives one still per swing with the same underlying history.
      if(time===lastTime || (reduced && lastSlot===signals.slot)) return
      if(!layers) layers=prepare(canvas.width,canvas.height,state.pigment)
      const {x,y,scale}=layers.frame
      c.resetTransform()
      c.drawImage(layers.base,0,0)
      c.setTransform(scale,0,0,scale,-x*scale,-y*scale)
      layers.floor.paint(c,frame)
      if(!reduced) motes(c,state.pigment,signals)
      pendulum(c,layers.orb,signals)
      if(!reduced) spray(c,state.pigment,signals)
      lastSlot=signals.slot
      lastTime=time
    },
    dispose
  }
}
