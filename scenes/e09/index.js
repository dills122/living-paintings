import { W, plate, finish, dryBrush } from './paint.js'
import { distance } from './distance.js'
import { pear } from './pear.js'
import { meadow } from './meadow.js'
import { verge } from './verge.js'
import { mower, birds } from './figures.js'
import { fieldPlates, mowing, workerPosition } from './swath.js'
import { weather, sky, lightOnHay, glaze } from './air.js'
import { ears, breeze, sheltered } from './wind.js'

function compose(marks, margin) {
  const g = plate(W, 800 + 2 * margin)
  g.translate(0,margin)
  distance(g, marks.air, -margin)
  pear(g, marks.tree)
  meadow(g, marks.hay)
  verge(g, marks.stile, 800+margin)
  finish(g, marks.ground, -margin)
  return g.canvas
}

// Preserve the near side of the stile. When the cut reaches the ground
// below our feet the wall must hide the blade and the departing figure.
function stoneScreen(land,margin) {
  const layer=plate(450,248)
  layer.save()
  layer.translate(0,-553)
  layer.clip(new Path2D(`M0 591 L16 590 L22 595 L40 592 L50 595 L51 606 L72 610
    L86 607 L102 612 L133 613 L154 618 L177 617 L181 644 L171 650 L179 658
    L213 660 L233 665 L245 660 L274 664 L278 684 L306 674 L335 691 L425 692
    L453 684 V802 H0 Z`))
  layer.drawImage(land,0,-margin)
  layer.restore()
  layer.globalCompositeOperation='destination-in'
  const edge=layer.createLinearGradient(265,0,444,0)
  edge.addColorStop(0,'#ffffff')
  edge.addColorStop(1,'#ffffff00')
  layer.fillStyle=edge
  layer.fillRect(0,0,450,248)
  return layer.canvas
}

function release(art) {
  if (!art) return
  for (const item of Object.values(art)) {
    const surface = item.canvas ?? item
    if (surface instanceof HTMLCanvasElement) surface.width = surface.height = 0
  }
}

export function mount(canvas, signal) {
  const g = canvas.getContext('2d',{alpha:false})
  let art, viewport, reduced, disposed = false
  function dispose() {
    disposed = true
    release(art)
    art = null
    signal?.removeEventListener('abort', dispose)
  }
  signal?.addEventListener('abort',dispose,{once:true})
  return {
    resize({widthCss, heightCss, dpr = 1}, {renderScale = 1, motion} = {}) {
      if (disposed) return
      reduced = motion === 'reduced'
      const scale = Math.min(2,dpr*renderScale,2048/Math.max(widthCss,heightCss,1))
      const width = Math.max(1,Math.round(widthCss * scale))
      const height = Math.max(1,Math.round(heightCss * scale))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }
      // Open the view vertically on phones. Bias a little toward the pear.
      const ratio = width/height
      const w = Math.max(732, Math.min(W, 480 + ratio * 500))
      const h = Math.max(630, Math.min(1600, w / ratio))
      const margin = h <= 800 ? 0 : h <= 1160 ? 180 : 400
      const x = (W-w)*0.595
      const y = (800-h)/2 - Math.max(0,800-h)*0.14
      viewport={sx:width/w, sy:height/h, margin, x, y}
    },
    draw(frame) {
      if (disposed || !viewport || signal?.aborted) return
      const {state,signals:s} = frame
      const {sx,sy,margin,x,y} = viewport
      if (!art || art.key !== state.marks.ground) {
        release(art)
        art = {key:state.marks.ground,...fieldPlates(state.marks),...weather(state.marks),...ears(state.marks),
          feather: dryBrush(132,124,state.marks.air,0.64),
          linen: dryBrush(370,166,state.marks.hay,0.91)}
      }
      if (!art.land || art.margin !== margin) {
        if (art.land) art.land.width = art.land.height = 0
        art.margin = margin
        art.land = compose(state.marks,margin)
        if(art.stones) art.stones.width = art.stones.height = 0
        art.stones = stoneScreen(art.land, margin)
      }
      g.setTransform(sx,0,0,sy,-x*sx,-y*sy)
      g.lineJoin = g.lineCap = 'round'
      g.imageSmoothingQuality = 'medium'
      g.globalAlpha=1
      g.drawImage(art.land,0,-margin)
      sky(g,art,s,reduced)
      if(!reduced) breeze(g,art,s)
      lightOnHay(g,art,s,reduced)
      mowing(g,art,state,s)
      if(!reduced && s.patch > 0) sheltered(g,art,s,state.spared??state.nest)
      birds(g,frame,reduced,art.feather)
      if(s.harvest) {
        const at = workerPosition(s.harvest)
        art.linen.stamp(g,at.x-185,at.y-145,ctx=>mower(ctx,185,145,s.harvest,reduced,at.y))
      }
      g.globalAlpha=1
      g.drawImage(art.stones,0,553)
      glaze(g,art,s,reduced,margin)
    },
    dispose
  }
}
