export const PI = Math.PI
export const lerp = (a,b,t) => a + (b-a)*t
export const clamp = x => Math.min(1, Math.max(0, x))
export const ink = '#172739'
export const paper = '#fff5de'

// A separate short stream per engraved plate. Changes to a branch cannot
// move any other part of the view on the next impression.
export function stream(seed) {
  let s = seed | 0
  return (a=0, b=1) => {
    let v = s = (s + 0x6d2b79f5) | 0
    v = Math.imul(v ^ (v >>> 15), v | 1)
    v ^= v + Math.imul(v ^ (v >>> 7), v | 61)
    return lerp(a, b, ((v ^ (v >>> 14)) >>> 0) / 4294967296)
  }
}

export function block(c, view, seed) {
  const r = stream(seed)
  const pick = a => a[Math.floor(r(0,a.length))]
  const grad = (y, end, ...cols) => {
    const g = c.createLinearGradient(0,y,0,end)
    cols.forEach((color, i) => {
      if (Array.isArray(color)) g.addColorStop(...color)
      else g.addColorStop(i/(cols.length-1), color)
    })
    return g
  }
  function finish(p, fill, stroke, w) {
    if (fill) { c.fillStyle=fill; c.fill(p) }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=w; c.stroke(p) }
    return p
  }
  function path(d, fill, stroke, w=1) {
    return finish(typeof d==='string' ? new Path2D(d) : d, fill, stroke, w)
  }
  function poly(points, fill, stroke, w=1, close=true) {
    const p=new Path2D()
    p.moveTo(points[0],points[1])
    for (let j=2;j<points.length;j+=2) p.lineTo(points[j],points[j+1])
    if (close) p.closePath()
    return finish(p,fill,stroke,w)
  }
  function oval(x,y,rx,ry,fill,angle=0,stroke=null,w=1) {
    const p = new Path2D()
    p.ellipse(x,y,rx,ry,angle,0,PI*2)
    return finish(p,fill,stroke,w)
  }
  function line(x,y,x2,y2,color,w=1) {
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(x2,y2)
    c.strokeStyle=color
    c.lineWidth=w
    c.stroke()
  }
  // Tapered knife-cut. Bend is perpendicular to the mark, in scene units.
  function cut(x,y,x2,y2,w,col,bend=0) {
    const dx = x2-x, dy = y2-y
    const den = Math.hypot(dx,dy) || 1
    const nx = -dy/den, ny = dx/den
    const cx = (x+x2)/2+nx*bend, cy = (y+y2)/2+ny*bend
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(cx+nx*w,cy+ny*w,x2,y2)
    c.quadraticCurveTo(cx-nx*w,cy-ny*w,x,y)
    c.fillStyle=col
    c.fill()
  }
  function rect(x,y,w,h,fill) {
    c.fillStyle=fill
    c.fillRect(x,y,w,h)
  }
  function clip(p,fn) {
    c.save()
    c.clip(p)
    fn()
    c.restore()
  }
  function at(x,y,k,fn,theta=0) {
    c.save()
    c.translate(x,y)
    c.rotate(theta)
    c.scale(k,k)
    fn()
    c.restore()
  }
  return { ...view, c, seed, r,pick,grad,path,poly,oval,line,cut,rect,clip,at }
}
