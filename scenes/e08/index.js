import {twilight} from './light.js'
import {reflections,floating,wash} from './surface.js'
import {waveTrain,spray} from './surge.js'
import {studio} from './paint.js'
import {framing,makePlates,free} from './plates.js'
import {conditions,rise} from './tides.js'
import {deposits} from './icefall.js'
import {birds} from './flock.js'
import {openWater} from './strand.js'

function scene(p,plates,m) {
  const {ctx}=p
  const {box}=plates
  const {left,top}=box
  ctx.globalAlpha=1
  ctx.drawImage(m.front ? plates.whole : plates.broken,left,top)
  if(m.front && m.primary) {
    ctx.save()
    // Give the reflection time to break as the slab turns.
    ctx.globalAlpha=rise(m.age,0,4)
    ctx.drawImage(plates.broken,left,top)
    if(!m.reduced){
      ctx.beginPath()
      ctx.rect(425,12,302,440)
      ctx.clip()
      ctx.globalAlpha=1
      ctx.drawImage(plates.broken,left,top)
    }
    ctx.restore()
  }
  openWater(p,box,()=>{
    reflections(p,m,plates)
    waveTrain(p,m)
    floating(p,m,plates)
    deposits(p,m,plates)
    spray(p,m)
  })
  openWater(p,box,()=>wash(p,m,box),55)
  twilight(p,box,m)
  birds(p,m)
}

export function mount(canvas,signal) {
  const ctx=canvas.getContext('2d',{alpha:false})
  let plates,box,reduced=false,disposed=false
  function dispose(){
    if(disposed) return
    disposed=true
    signal?.removeEventListener('abort',dispose)
    free(plates)
    plates=null
  }
  signal?.addEventListener('abort',dispose,{once:true})
  return {
    resize({widthCss,heightCss,dpr=1},{renderScale=1,motion='full'}={}){
      if(disposed) return
      reduced=motion==='reduced'
      const w=Math.max(1,Math.round(widthCss*dpr*renderScale))
      const h=Math.max(1,Math.round(heightCss*dpr*renderScale))
      if(canvas.width!==w || canvas.height!==h){
        canvas.width=w
        canvas.height=h
      }
      const next=framing(w,h)
      if(box && (box.width!==next.width || box.height!==next.height)){
        free(plates)
        plates=null
      }
      box=next
    },
    draw(frame){
      if(disposed || signal?.aborted) return
      box??=framing(canvas.width,canvas.height)
      const seed=frame.state.pigment
      const m=conditions(frame,reduced)
      if(!plates || plates.seed!==seed || (m.front && !plates.whole)){
        free(plates)
        plates=makePlates(box,seed,m.front)
      }
      ctx.save()
      ctx.scale(canvas.width/box.width,canvas.height/box.height)
      ctx.translate(-box.left,-box.top)
      scene(studio(ctx,seed),plates,m)
      ctx.restore()
    },
    dispose
  }
}
