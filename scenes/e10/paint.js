// Pigment, brush and drafting tools. Measurements refer to a 1280 x 800 study.
export const PI = Math.PI
export const TAU = PI * 2
export const deg = PI/180
export const { cos, sin, min, max, sqrt, abs, pow } = Math

export { stream } from './sequence.js'

export function surface(w,h) {
  const el = document.createElement('canvas')
  el.width = Math.ceil(w)
  el.height = Math.ceil(h)
  return el.getContext('2d')
}

export function stops(g,colors) {
  colors.forEach((col,i) => typeof col === 'string'
    ? g.addColorStop(i/(colors.length-1),col)
    : g.addColorStop(col[0],col[1]))
  return g
}
export const lineGrad = (c,x,y,u,v,...colors)=>stops(c.createLinearGradient(x,y,u,v),colors)
export const glow = (c,x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors)

export function path(c,p,fill,ink,width=1) {
  if (!p.length) return
  c.beginPath()
  c.moveTo(p[0][0],p[0][1])
  for(let i=1;i<p.length;i++) c.lineTo(p[i][0],p[i][1])
  if(fill) {
    c.fillStyle = fill
    c.closePath()
    c.fill()
  }
  if(ink) {
    c.strokeStyle = ink
    c.lineWidth = width
    c.stroke()
  }
}
export const stroke = (c,p,ink,width) => path(c,p,null,ink,width)
export const box = (c,x,y,w,h,fill) => {
  c.fillStyle=fill
  c.fillRect(x,y,w,h)
}
export function oval(c,x,y,a,b,fill,ink,w=1,angle=0) {
  c.beginPath()
  c.ellipse(x,y,a,b,angle,0,TAU)
  if(fill) { c.fillStyle=fill; c.fill() }
  if(ink) { c.strokeStyle=ink; c.lineWidth=w; c.stroke() }
}
export function haze(c,x,y,rx,ry,col,angle=0) {
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.scale(rx,ry)
  const g=glow(c,0,0,1,col,col.substring(0,7)+'00')
  box(c,-1,-1,2,2,g)
  c.restore()
}

// x runs along the balcony, y up, z into the hall. The bearing is over the origin.
export const F = 1840, DOWN = .425, BACK = sqrt(1 - DOWN*DOWN)
export function project(x,y=0,z=0) {
  const k = F/(F + z*BACK - y*DOWN)
  return [647 + x*k,463-(z*DOWN + y*BACK)*k,k]
}
export const polar=(r,t,h=0)=>project(sin(t)*r,h,cos(t)*r)
export function arc(r,h=0,a=0,b=TAU,n=Math.ceil(32*abs(b-a))) {
  const p=[]
  for(let i=0;i<=n;i++) p.push(polar(r,a+(b-a)*i/n,h))
  return p
}
export const ring=(c,r,h,fill,ink,w=1)=>path(c,arc(r,h),fill,ink,w)
export function band(c,r,s,y,h,fill,a=-1.8,b=1.8) {
  path(c,[...arc(r,y,a,b),...arc(s,h,b,a)],fill)
}
export function spoke(c,r,s,a,h,col,w) {
  stroke(c,[polar(r,a,h),polar(s,a,h)],col,w)
}
export function star(c,x,y,r,col,n=4,ratio=.23,ry=r,turn=0) {
  const p=[]
  for(let i=0;i<n*2;i++) {
    let t = turn + i*PI/n, d=i%2?ratio:1
    p.push([x+r*d*cos(t),y+ry*d*sin(t)])
  }
  path(c,p,col)
}

