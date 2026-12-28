import { brush, field, W, plate, finish, ease, wash, path } from './paint.js'
import { straw, island } from './meadow.js'

// Far side of the field, then the turn beside the nest, then home.
// Each station pairs a point on the cutting edge with one on the inner
// edge. Last two columns are the extra reach of the next morning.
const route = [
  [-158,474, -158,509,  0,-3],
  [ -14,469,  -14,510,  0,-4],
  [ 148,464,  157,513, 14,-6],
  [ 340,462,  266,521, 19,-6],
  [ 519,473,  315,535, 40,-8],
  [ 677,493,  321,542, 77,-10],
  [ 742,551,  317,552,109, 0],
  [ 663,593,  301,569,104,17],
  [ 489,621,  276,589, 69,18],
  [ 307,649,  194,609, 38,19],
  [ 134,674,   69,627,  0,21],
  [ -25,683,  -42,635,  0,22],
  [-199,695, -199,640,  0,22]
]

function sample(t) {
  const q = Math.min(12, Math.max(0, t*12))
  const i = Math.floor(q), u = q-i
  const a = route[Math.max(i-1,0)], b = route[i]
  const c = route[Math.min(i+1,12)], d = route[Math.min(i+2,12)]
  return b.map((v,j) => v + 0.5 * u * (c[j]-a[j] + u *
    (2*a[j] - 5*v + 4*c[j] - d[j] + u*(3*(v-c[j]) + d[j]-a[j]))))
}

export function workerPosition({pass, travel}) {
  const [x,y,,,dx,dy] = sample(travel)
  return { x: x+dx*pass, y: y+dy*pass }
}

const steps = 678
function routeEdges(pass, seed) {
  const r = brush(seed+pass), n = field(seed)
  const stations = []
  for (let i=0; i<=steps; i++) {
    const [x,y,xi,yi,dx,dy] = sample(i/steps)
    const waviness = n(i/13,pass)*2.4 + n(i/43,pass)*1.74
    stations.push([x+pass*dx+waviness+r(-3.3,3.3), y+pass*dy+waviness+r(-2.6,2.6),
      xi-pass*42 + r(-4,4)+waviness,yi+pass*(6-11*ease((yi-531)/34))+r(-2.3,2.3)-waviness])
  }
  return stations
}

function contour(stations, t, blade = 0) {
  const path = new Path2D()
  const total = Math.floor(t*steps)
  path.moveTo(...stations[0].slice(0,2))
  for(let i=1; i<=total; i++) path.lineTo(stations[i][0],stations[i][1])
  const [x,y,a,b] = stations[total]
  // Ragged ends of the freshly laid stems.
  const camber = 10 + 2.6*blade
  const angle = 2 * t * Math.PI
  for(let k=1; k<83; k++) {
    const u=k/83, f=Math.sin(u*Math.PI)
    const s=f*camber
    path.lineTo(x+(a-x)*u + 3.9*Math.sin(16*k) + 1.76*s*Math.cos(angle/2),
      y+(b-y)*u + 2.6*Math.sin(k*13) + s*Math.sin(angle/2))
  }
  for(let i=total; i>=0; i--) path.lineTo(stations[i][2],stations[i][3])
  path.closePath()
  return path
}

function stubble(g, stations, seed) {
  const r = brush(seed)
  for (let i=0; i<stations.length; i++){
    const [x,y] = stations[i]
    const h = Math.max(2,(y-396)/21)
    for (let j=0; j<8; j++){
      const yy=y+r(-3,4), xx=x+r(-5,5)
      g.globalAlpha = r(0.31,0.74)
      g.strokeStyle = r() < 0.48 ? '#ffd681' : '#826235'
      g.lineWidth = r(0.51,1.77)
      g.beginPath()
      g.moveTo(xx, yy)
      g.lineTo(xx+r(-0.2,0.48)*h, yy-h*r(0.2,1.19))
      g.stroke()
    }
  }
}

export function fieldPlates(marks) {
  const edges = [0,1,2].map(i=>routeEdges(i,marks.hay))
  const strips = edges.map(points => contour(points,1))
  const dry = plate(W,285)
  dry.translate(0,-420)
  straw(dry, marks.hay)
  edges.forEach((s,j)=>stubble(dry,s,marks.hay+j))
  finish(dry, marks.ground, 420, true)
  dry.globalCompositeOperation = 'destination-in'
  dry.globalAlpha = 1
  dry.fillStyle = wash(dry,600,669,[[0,'#ffffff'],[0.6,'#ffffffbc'],[1,'#ffffff00']])
  dry.fillRect(0,420,W,285)
  const refuge = plate(W,142)
  refuge.translate(0,-461)
  island(refuge, marks.hay)
  finish(refuge,marks.ground+1,461,true)
  const banks=edges.map((points,i)=>fringe(points,marks.hay+i))
  return {edges, strips, banks, hay:dry.canvas, island:refuge.canvas}
}

// Taper the seam with bent stalks on both banks. Reveal the tufts in
// groups only once the scythe has reached them.
function fringe(points,seed) {
  const r=brush(seed+3)
  const banks=[]
  for(let i=0; i<points.length; i++) {
    if(i%23===0) banks.push([new Path2D(),new Path2D(),new Path2D(),new Path2D()])
    const group=banks.at(-1)
    for(const offset of [0,2]){
      const x=points[i][offset], y=points[i][offset+1]
      if(y>649 || r()<0.23) continue
      for(let k=0; k<5; k++){
        const xx=x+r(-7,7), yy=y+r(-2,6)
        const h=r(0.42,1.38)*(y-396)/12
        const dx=h*r(-0.44,0.68)
        const p=group[Math.floor(r(0,3))]
        p.moveTo(xx,yy)
        p.quadraticCurveTo(xx+dx*0.18,yy-h*0.6,xx+dx,yy-h)
        if(r()<0.54){
          const q=group[3]
          q.moveTo(xx+dx,yy-h)
          q.lineTo(xx+1.22*dx,yy-h*1.21)
        }
      }
    }
  }
  return banks
}

function edge(g, banks, progress, opacity) {
  const end=Math.floor(steps*progress/23)
  for(let i=0; i<=end; i++) {
    for(const [j,c] of [0x52502d,0x898044,0xa88c48,0xfbc46f].entries()) {
      path(g,banks[i][j],c,(j===3?0.26:0.39)*opacity*(i===end?0.48:1),j===3?1.42:1.23)
    }
  }
}

export function mowing(g, art, state, signals) {
  const {harvest, recovery} = signals
  const completed = state.cuts.at(-1)
  const reveal = (mask, intensity) => {
    g.save()
    g.clip(mask)
    g.globalAlpha = intensity
    g.drawImage(art.hay, 0, 420)
    g.restore()
  }
  if (completed) {
    reveal(art.strips[completed.pass], 1-recovery)
    edge(g,art.banks[completed.pass],1,1-recovery)
  }
  if (harvest) {
    const reach = Math.sin(2*Math.PI*harvest.swing)*(1-harvest.stop)
    const region = contour(art.edges[harvest.pass],harvest.travel,reach)
    reveal(region,1)
    path(g,region,0xb9a163,0.18,4)
    edge(g,art.banks[harvest.pass],harvest.travel,1)
  }

  // Always present before the decision. Once cut, the patch survives
  // only if the turn took place. regrowth closes the gap under it.
  const clutch = state.spared ?? state.nest
  g.globalAlpha = signals.patch
  g.drawImage(art.island,292,0,397,142,292+clutch.x-491,461+clutch.y-551,397,142)
  g.globalAlpha = 1
}
