import {cityHaze,nearHaze} from './air.js'
import {ground} from './varnish.js'
import {rooftops} from './eaves.js'
import {court,yardLife} from './rampart.js'
import {veyr} from './city.js'
import {windmill} from './mill.js'
import {makeWheel,shadows,hoisting,wheel} from './works.js'
import {carriers,mending} from './workers.js'
import {atmosphere,skyLight,showers} from './weather.js'
import {heavens} from './heavens.js'
import {brush} from './paint.js'

function compose(seed, view) {
  const panel = document.createElement('canvas')
  panel.width = view.width
  panel.height = view.height
  const c = panel.getContext('2d', {alpha:false, willReadFrequently:true})
  heavens(c, seed, view)
  c.translate(-view.left, -view.top)
  veyr(c,seed)
  cityHaze(c,seed)
  court(c,seed)
  windmill(c,seed)
  yardLife(c,seed)
  rooftops(c,seed)
  nearHaze(c,seed)
  ground(c,seed,view)
  return panel
}

// A very wide view includes the dark inside faces of the belfry.
function jambs(c,seed,margin,h) {
  const {r,line,box,grad,poly}=brush(c,seed^0x7026)
  for (const side of [-1,1]){
    c.save()
    c.translate(side<0?0:1600,0)
    c.scale(side,1)
    box(grad(0,0,220,0,'#171e21','#111417','#090e12','#0b1115'),0,0,margin+1,h)
    for(let j=0;j<16;j++) {
      const y=j*72+r(-5,5)
      line('#090f15',r(2,5),-3,y,margin+5,y+(y-550)*.27)
      line('#43403944',1,-3,y+3,margin+5,y+(y-550)*.27+3)
    }
    for(let j=0;j<4500;j++){
      const x=r(0,230), y=r(-8,h)
      line(r()<.4?'#8a856514':'#0a0d141b',r(.4,2.2),x,y,x+r(1,26),y+r(-2,4))
    }
    poly('#0b1115',-3,0,-22,0,-13,61,-4,63,-4,h+1,14,h+1,14,0)
    for(let j=0;j<7;j++){
      const y=74+j*4
      line('#0a1014',4,-15,y,margin+2,y-68)
      line('#383a3450',.8,-15,y-2,margin+2,y-70)
    }
    c.restore()
  }
}

const normal = {left:0, top:-74, width:1600, height:1074}
const tall = {left:288, top:-750, width:1296, height:2500}

function crop(aspect) {
  const width = Math.round(Math.min(1600,Math.max(1080,1000*aspect)))
  const height = Math.round(Math.min(2500,Math.max(966,width/aspect)))
  const left = Math.round((1600-width)*.775)
  const top = Math.round(Math.min(-33,(1000-height)/2))
  return {left,top,width,height}
}

function quiet(s,torn) {
  // Reduced motion holds a still pose for each activity.
  const filling=s.sec<390
  const sec=torn?900:filling?240:s.sec<799?695:1080
  return {...s,sec,lift:filling ? .8 : 0,slew:0,shutter:0,repair:torn?1:0}
}

export function mount(canvas,signal) {
  const c = canvas.getContext('2d', {alpha:false})
  let plate, view, area, lastSeed, quietKey, rotor, air, framed
  let reduced=false, disposed=false

  function clearPanel() {
    if (plate) plate.width = plate.height = 0
    plate=null
  }
  function clearRotor() {
    if(rotor) {
      rotor.wheel.width=rotor.wheel.height=0
      rotor.shade.width=rotor.shade.height=0
    }
    rotor=null
  }
  function dispose() {
    if(disposed) return
    disposed=true
    clearPanel()
    clearRotor()
    if(air) air.scud.width=air.scud.height=0
    air=null
    signal?.removeEventListener('abort',dispose)
  }
  signal?.addEventListener('abort',dispose,{once:true})

  return {
    resize({widthCss,heightCss,dpr}, {renderScale=1,motion}={}) {
      if(disposed || signal?.aborted) return
      canvas.width = Math.max(1, Math.round(widthCss*dpr*renderScale))
      canvas.height = Math.max(1, Math.round(heightCss*dpr*renderScale))
      area = crop(canvas.width / canvas.height)
      const next = area.top < normal.top || area.top+area.height > 1000 ? tall : normal
      if(view !== next) clearPanel()
      view = next
      quietKey=null
      framed=false
      reduced=motion==='reduced'
    },
    draw(frame) {
      if (disposed || signal?.aborted || !area) return
      const {state,signals}=frame
      const seed = state.paintSeed
      const key = [seed,state.sail,signals.stock,signals.loaded].join('/')
      if(reduced && key===quietKey) return
      quietKey=key
      if(lastSeed!==seed) {
        clearPanel()
        clearRotor()
        air=atmosphere(seed)
        lastSeed=seed
      }
      if(!plate) plate=compose(seed,view)
      if(rotor?.condition!==state.sail) {
        clearRotor()
        rotor=makeWheel(seed,state.sail)
      }
      const s=reduced?quiet(signals,state.sail==='torn'):signals
      const {left,top,width,height}=area
      const scale=Math.min(canvas.width/width,canvas.height/height)
      const edge=(canvas.width/scale-width)/2
      c.save()
      if(!framed) {
        c.fillStyle='#0b1115'
        c.fillRect(0,0,canvas.width,canvas.height)
      }
      c.translate((canvas.width-width*scale)/2,(canvas.height-height*scale)/2)
      c.scale(scale,scale)
      if(edge>1 && !framed) jambs(c,lastSeed,edge,height)
      framed=true
      c.beginPath()
      c.rect(0,0,width,height)
      c.clip()
      c.translate(-left,-top)
      c.imageSmoothingQuality='medium'
      c.drawImage(plate,left-view.left,top-view.top,width,height,left,top,width,height)
      const b=brush(c,seed^173)
      skyLight(c,seed,air,s,reduced)
      shadows(b,rotor,s,reduced)
      hoisting(b,s,reduced)
      carriers(c,seed,s,reduced)
      mending(c,seed,s,reduced,false)
      wheel(b,rotor,s,reduced)
      mending(c,seed,s,reduced,true)
      showers(c,air,s,reduced)
      c.restore()
    },
    dispose
  }
}
