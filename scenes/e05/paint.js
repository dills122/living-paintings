// All contours, colours and marks are made here on the canvas.
export const tau = 2 * Math.PI
export function stream(seed) {
  let x = seed >>> 0
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    return x / 4294967296
  }
}
export function tools(c, seed) {
  c.lineJoin = c.lineCap = 'round'
  const rand = stream(seed)
  const R = (a,b) => a + (b-a)*rand()
  const pick = a => a[Math.floor(rand()*a.length)]
  function path(d) {
    if (d instanceof Path2D) return d
    if (typeof d === 'string') return new Path2D(d)
    const p = new Path2D()
    p.moveTo(d[0],d[1])
    for(let i=2;i<d.length;i+=2) p.lineTo(d[i],d[i+1])
    return p
  }
  function F(d,col,edge,w) {
    const p = path(d)
    c.fillStyle = col
    c.fill(p)
    if(edge) S(p,edge,w)
    return p
  }
  function S(d,col,w=1) {
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke(path(d))
  }
  function E(x,y,rx,ry,col,ang=0,edge,w) {
    const p = new Path2D()
    p.ellipse(x,y,rx,ry,ang,0,tau)
    if(col) F(p,col)
    if(edge) S(p,edge,w)
    return p
  }
  function rect(x,y,w,h,col) {
    c.fillStyle=col
    c.fillRect(x,y,w,h)
  }
  function ramp(g,stops) {
    stops.forEach((s,i)=>typeof s==='string'?g.addColorStop(i/(stops.length-1),s):g.addColorStop(...s))
    return g
  }
  const L=(x,y,u,v,...stops)=>ramp(c.createLinearGradient(x,y,u,v),stops)
  const G=(x,y,r,...stops)=>ramp(c.createRadialGradient(x,y,0,x,y,r),stops)
  function group(fn) {c.save();fn();c.restore()}
  const clip=(d,fn)=>group(()=>{c.clip(path(d));fn()})
  function stain(x,y,w,h,col,rotation=0) {
    group(()=>{
      c.translate(x,y); c.rotate(rotation); c.scale(w,h)
      rect(-1,-1,2,2,G(0,0,1,col,col.slice(0,7)+'00'))
    })
  }
  function dash(d,col,w,pattern) {
    group(()=>{ c.setLineDash(pattern); S(d,col,w) })
  }
  return {c,F,S,E,L,G,rect,clip,group,path,stain,R,pick,dash}
}

