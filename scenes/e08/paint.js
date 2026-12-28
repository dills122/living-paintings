// Each layer has its own sequence of brush marks derived from the world's seed.
// Repainting a layer never consumes randomness from another layer.
export function brush(seed, name) {
  for (const c of name) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619)
  return () => {
    let i = seed = (seed + 0x6d2b79f5) | 0
    i = Math.imul(i ^ (i >>> 15), i | 1)
    i ^= i + Math.imul(i ^ (i >>> 7), i | 61)
    return ((i ^ (i >>> 14)) >>> 0) / 4294967296
  }
}

export function studio(ctx, seed) {
  function path(d) { return typeof d === 'string' ? new Path2D(d) : d }
  function fill(d, color, a = 1) {
    ctx.fillStyle = color
    ctx.globalAlpha = a
    ctx.fill(path(d))
  }
  function line(d, color, width = 1, a = 1) {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.globalAlpha = a
    ctx.stroke(path(d))
  }
  function oval(x, y, rx, ry, color, a = 1, angle = 0) {
    const p = new Path2D()
    p.ellipse(x, y, rx, ry, angle, 0, 2 * Math.PI)
    fill(p, color, a)
  }
  function rect(x, y, w, h, color, a = 1) {
    ctx.globalAlpha = a
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  function clip(d, draw) {
    ctx.save()
    ctx.clip(path(d))
    draw()
    ctx.restore()
  }
  function stops(g, colors) {
    colors.forEach((c, i) => {
      if (Array.isArray(c)) g.addColorStop(...c)
      else g.addColorStop(i / (colors.length-1), c)
    })
    return g
  }
  function grad(x, y, u, v, ...colors) {
    return stops(ctx.createLinearGradient(x, y, u, v), colors)
  }
  function glow(x, y, radius, ...colors) {
    return stops(ctx.createRadialGradient(x, y, 0, x, y, radius), colors)
  }
  function move(x, y, sx, sy, draw) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(sx, sy)
    draw()
    ctx.restore()
  }
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  return { ctx, fill, line, oval, rect, clip, grad, glow, move, rand: name => brush(seed, name) }
}

// A tile of signed paint values, sampled over several lengths of bristle.
export function noise(rand) {
  const n = Float32Array.from({length:65536}, () => rand()*2-1)
  return (x, y) => {
    const i=Math.floor(x), j=Math.floor(y)
    const a=i&255, b=(i+1)&255, u=(j&255)<<8, v=((j+1)&255)<<8
    x-=i; y-=j
    return (n[u+a]*(1-x)+n[u+b]*x)*(1-y) + (n[v+a]*(1-x)+n[v+b]*x)*y
  }
}
