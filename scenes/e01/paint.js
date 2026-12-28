// The drawing is laid out in belfry coordinates, 1600 by 1000.
export const clamp = a => Math.min(1, Math.max(0, a))
export const mix = (a, b, t) => a + t * (b - a)
export const tau = 2 * Math.PI
export function stream(s) {
  return function random(a = 0, b = 1) {
    s = (s + 0x6d2b79f5) | 0
    let z = Math.imul(s ^ s >>> 15, s | 1)
    z ^= z + Math.imul(z ^ z >>> 7, z | 61)
    return a + ((z ^ z >>> 14) >>> 0) * ((b - a) / 4294967296)
  }
}

export function noise(seed) {
  const r = stream(seed), map = Float32Array.from({ length: 65536 }, () => r(-1,1))
  return function sample(x,y) {
    const i = Math.floor(x), j = Math.floor(y)
    const u = x - i, v = y - j, a = u*u*(3-2*u), b = v*v*(3-2*v)
    const p = ((j<<8) + i) & 65535
    const top = mix(map[p], map[(p+1)&65535], a)
    const bottom = mix(map[(p+256)&65535], map[(p+257)&65535], a)
    return mix(top, bottom, b)
  }
}

export function tint(rgb, amount = 0, alpha = 1) {
  return 'rgba('+(rgb[0]+amount | 0)+','+(rgb[1]+amount | 0)+','+(rgb[2]+amount | 0)+','+alpha+')'
}

export function brush(c, seed) {
  const r = stream(seed)
  function path(points) {
    c.beginPath()
    c.moveTo(points[0], points[1])
    for(let i=2; i<points.length; i+=2) c.lineTo(points[i], points[i+1])
  }
  function fill(ink) { c.fillStyle=ink; c.fill() }
  function poly(ink,...points) { path(points); c.closePath(); fill(ink) }
  function stroke(ink,w) { c.strokeStyle=ink; c.lineWidth=w; c.stroke() }
  function line(ink,w,...points) { path(points); stroke(ink,w) }
  function box(ink,x,y,w,h) { c.fillStyle=ink; c.fillRect(x,y,w,h) }
  function oval(ink,x,y,w,h=w,angle=0) {
    c.beginPath(); c.ellipse(x,y,w,h,angle,0,tau); fill(ink)
  }
  function ramp(g,stops) {
    stops.forEach((v,i) => g.addColorStop(i/(stops.length-1),v))
    return g
  }
  function grad(x,y,X,Y,...stops) { return ramp(c.createLinearGradient(x,y,X,Y),stops) }
  function glow(x,y,w,h,col,a) {
    c.save()
    c.translate(x,y); c.scale(w,h)
    const g = c.createRadialGradient(0,0,0,0,0,1)
    for(const t of [0,0.12,0.34,0.65,1]) g.addColorStop(t, tint(col,0,a*(1-t)**2.6))
    box(g,-1,-1,2,2)
    c.restore()
  }
  function clip(points,paint) {
    c.save(); path(points); c.closePath(); c.clip(); paint(); c.restore()
  }
  function lamp(x,y,size,heat=1) {
    glow(x,y,size*15,size*14,[255,119,29],0.26*heat)
    glow(x,y,size*4,size*5,[255,151,54],0.74*heat)
    oval('#ffa53f',x,y,size*0.85,size*1.32)
    oval('#ffefaa',x,y,size*0.62,size*0.87)
  }
  // Dry, split strokes of the side of a brush.
  function drag(ink,x,y,length,width,slope = 0) {
    const endY = y + length*slope
    poly(ink,x,y,x+length*.28,y+length*.28*slope-width*.45,
      x+length,endY-width*.13,x+length*.84,endY-length*.16*slope+width*.4,
      x+length*.12,y+length*.12*slope+width*.36)
  }
  return {c,r,fill,stroke,path,poly,box,oval,line,grad,glow,clip,lamp,drag}
}
