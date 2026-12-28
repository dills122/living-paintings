import { sky, city, edge, gulls } from './city.js'
import { river, bend, branch, throat, track, jam, surface } from './ice.js'
import { wharf, boulevard } from './quays.js'
import { foreground } from './front.js'
import { ferry } from './ferry.js'
import { keel } from './navigation.js'
import { linen, movingPaint } from './oil.js'
import { exchange, evening, weather } from './reach.js'

function panorama(g,seed) {
  sky(g,seed)
  river(g,seed)
  g.save()
  g.beginPath()
  g.moveTo(-90,-550)
  for(let x=-90;x<=1370;x+=10) g.lineTo(x,edge(x)-5)
  g.lineTo(1370,-550)
  g.clip()
  city(g,seed)
  g.restore()
  boulevard(g,seed)
  bend(g,seed)
}

// Use world-space plates, with enough headroom and roof for portrait.
// The riverbanks and their brush texture survive changes of DPR and size.
function prepare(seed) {
  function plate(x,y,w,h,paint,texture=true) {
    const image=document.createElement('canvas')
    image.width=w
    image.height=h
    const ctx=image.getContext('2d',{willReadFrequently:true})
    ctx.translate(-x,-y)
    paint(ctx,seed)
    if(texture) linen(ctx,seed,1)
    return {
      draw(g,alpha=1) {
        g.globalAlpha=alpha
        g.drawImage(image,x,y)
      },
      dispose() { image.width=0; image.height=0 }
    }
  }
  const west=frozen=>plate(140,257,489,344,g=>branch(g,seed,false,frozen))
  const east=frozen=>plate(284,189,783,410,g=>branch(g,seed,true,frozen))
  return {
    vessel:movingPaint(seed+221,780,396,440,274),
    rubble:movingPaint(seed+69,887,287,0,0),
    vista:plate(-4,-411,1288,1260,panorama),
    throat:plate(333,376,222,142,g=>throat(g,seed,false)),
    frozenThroat:plate(333,376,222,142,g=>throat(g,seed,true)),
    west:west(false), westCold:west(true), east:east(false), eastCold:east(true),
    docks:plate(128,173,908,242,g=>{
      wharf(g,seed,243,91,36,false)
      wharf(g,seed,901,64,19,true)
    }),
    front:plate(-4,262,1288,1016,foreground)
  }
}

function paint(g,plates,frame) {
  const {state,signals}=frame
  const seed=state.pigment
  const ship=keel(signals)
  plates.vista.draw(g)
  gulls(g,seed,signals)
  track(g,plates,signals,ship)
  surface(g,seed,signals,ship)
  plates.docks.draw(g)
  if(state.pack || state.shoals.length) plates.rubble.render(g,112,243,c=>jam(c,seed,state,signals,ship))
  exchange(g,seed,signals,false)
  plates.vessel.render(g,ship.x,ship.y,c=>ferry(c,seed,signals,ship))
  plates.front.draw(g)
  exchange(g,seed,signals,true)
  evening(g,seed,signals,ship)
  weather(g,seed,signals)
  g.globalAlpha=1
}

export function mount(canvas,signal) {
  const g=canvas.getContext('2d',{alpha:false})
  let plates=null,disposed=false,previous=null,reduced=false
  function dispose() {
    if(disposed) return
    disposed=true
    signal.removeEventListener('abort',dispose)
    if(plates) Object.values(plates).forEach(p=>p.dispose())
    plates=null
  }
  signal.addEventListener('abort',dispose,{once:true})
  return {
    resize({widthCss,heightCss,dpr},{renderScale,motion}) {
      if(disposed) return
      const density=Math.min(dpr*renderScale, 2048/Math.max(widthCss,heightCss,1))
      canvas.width=Math.max(1,Math.round(widthCss*density))
      canvas.height=Math.max(1,Math.round(heightCss*density))
      const w=canvas.width,h=canvas.height,aspect=w/h
      const tall=Math.max(0,Math.min(1,(1.44-aspect)/1.01))
      const sw=Math.max(966,Math.min(1280,800*aspect))
      const sh=Math.min(1630,Math.max(742,sw/aspect*(1-.245*tall)))
      const sx=w/sw, sy=h/sh
      g.setTransform(sx,0,0,sy,w/2-sx*(640+16*tall),h/2-sy*(400+31*tall))
      previous=null
      reduced=motion==='reduced'
    },
    draw(frame) {
      if(disposed || signal.aborted || previous===frame.time) return
      // Hold complete, exact stills in reduced motion. The host remains the
      // sole clock, including on pageshow, resize and return from a hidden tab.
      if(reduced && previous!==null && frame.time>previous && frame.time-previous<48000) return
      if(!plates) plates=prepare(frame.state.pigment)
      paint(g,plates,frame)
      previous=frame.time
    },
    dispose
  }
}
