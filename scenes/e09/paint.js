// The painting is laid out in 1280 x 800 coordinates. Extra sky and
// foreground beyond the easel let a tall view keep the principal figures.
export const W = 1280
export const clamp = v => Math.max(0, Math.min(1, v))
export const ease = v => (v = clamp(v), v * v * (3 - 2 * v))
export const blend = (a, b, f) => a + f * (b - a)

export function brush(seed) {
  // Local stream of bristle positions, independent of world events.
  let i = seed | 0
  return (a = 0, b = 1) => {
    i = (i + 0x6d2b79f5) | 0
    let t = Math.imul(i ^ (i >>> 15), i | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296)
  }
}

export function field(seed) {
  const r = brush(seed), tab = new Float32Array(65536)
  for (let i = 0; i < tab.length; i++) tab[i] = r(-1, 1)
  return (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y)
    const k = ix & 255, l = (ix + 1) & 255, u = (iy & 255) << 8, v = ((iy + 1) & 255) << 8
    x -= ix
    y -= iy
    x *= x * (3 - 2 * x)
    y *= y * (3 - 2 * y)
    const a = tab[k + u], b = tab[k + v]
    return blend(a + (tab[l + u] - a) * x, b + (tab[l + v] - b) * x, y)
  }
}

export function mix(a, b, amount) {
  const t = clamp(amount)
  return (Math.round(blend(a >> 16, b >> 16, t)) << 16)
    | (Math.round(blend((a >> 8) & 255, (b >> 8) & 255, t)) << 8)
    | Math.round(blend(a & 255, b & 255, t))
}
export const tint = (a, t) => t < 0 ? mix(a, 0x201b25, -t) : mix(a, 0xffedc0, t)
export const ink = c => typeof c === 'number' ? '#' + (c | 0x1000000).toString(16).slice(1) : c

export function wash(g, start, end, colors, x = 0, x2 = x) {
  const grad = g.createLinearGradient(x, start, x2, end)
  for (const [stop, rgb] of colors) grad.addColorStop(stop, ink(rgb))
  return grad
}

export function dab(g, x, y, rx, ry, angle, color, opacity = 1) {
  g.globalAlpha = opacity
  g.fillStyle = ink(color)
  g.beginPath()
  g.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
  g.fill()
}

export function line(g, color, width, x, y, xx, yy, alpha = 1) {
  g.globalAlpha = alpha
  g.strokeStyle = ink(color)
  g.lineWidth = width
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(xx, yy)
  g.stroke()
}

export function path(g, d, color, alpha = 1, stroke = 0) {
  g.globalAlpha = alpha
  const p = typeof d === 'string' ? new Path2D(d) : d
  if (stroke) {
    g.strokeStyle = ink(color)
    g.lineWidth = stroke
    g.stroke(p)
  } else {
    g.fillStyle = ink(color)
    g.fill(p)
  }
}

export function veil(g, x, y, rx, ry, c, opacity) {
  g.save()
  g.translate(x, y)
  g.scale(rx, ry)
  const v = g.createRadialGradient(0, 0, 0, 0, 0, 1)
  v.addColorStop(0, ink(c))
  v.addColorStop(1, ink(c) + '00')
  g.globalAlpha = opacity
  g.fillStyle = v
  g.fillRect(-1, -1, 2, 2)
  g.restore()
}

export function plate(width, height) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const g = canvas.getContext('2d', { willReadFrequently: true })
  g.lineCap = 'round'
  g.lineJoin = 'round'
  return g
}

// Drag a little of the local paint into adjacent colours. Repeated dry
// filaments pick up a common hue, short strokes turn with the ground.
function scumble(g, pix, top, height, r, n, start, endY) {
  for (let i = 0; i < (endY-start) * 55; i++) {
    const x = r(0, W), fy = r(start, endY), y = fy - top
    const j = ((x | 0) + W * (y | 0)) * 4
    if (pix[j+3] < 72) continue
    const c = (pix[j] << 16) | (pix[j + 1] << 8) | pix[j + 2]
    const turn = n(x / 83, fy / 48) * 0.73 + n(x / 23, fy / 18) * 0.63
    const a = turn + r(-0.42, 0.34) - 0.11
    const long = r()<0.24
    const span = (long ? r(7, 21):r(1.5,9)) * (fy < 350 ? 1.12 : 0.81)
    const shade = tint(c, r(-0.127, 0.132))
    const tx = Math.cos(a) * span, ty = Math.sin(a) * span
    const width = long ? r(2.3,5.4) : r(0.55,2.8)
    const end = ((Math.min(W-1, x + tx) | 0) + W * (Math.max(0,Math.min(height-1,y+ty)) | 0)) * 4
    const jump = Math.abs(pix[j+1] - pix[end+1])
    const strength = pix[j+3]/255 * r(0.08,0.41) * (long ? 0.73 : 1) * (1 - 0.89 * ease((jump - 40)/72))
    line(g, shade, width, x, fy, x + tx, fy + ty, strength)
    if (!long) continue
    const trace = r(0.055,0.13)
    for(let m = -1; m<=1; m++) {
      const dx = -Math.sin(a)*width*0.56*m, dy = Math.cos(a)*width*0.56*m
      const q = r(0.51,1.26)
      const pigment = tint(c, trace * (m===0 ? -1 : 1))
      line(g,pigment,r(0.44,1.1),x+dx,fy+dy,x+dx+tx*q,fy+dy+ty*q,strength*1.41)
    }
  }
}

// Coarsely laid paint pools in the linen. Move the edge of one patch
// with its neighbours. A finer weave remains visible in the half tones.
export function finish(g, seed, top, transparent = false) {
  const r = brush(seed), n = field(seed + 37), {height} = g.canvas
  const result = g.getImageData(0, 0, W, height)
  if (transparent) scumble(g, result.data, top, height, r, n, top, top + height)
  else scumble(g, result.data, top, height, r, n, 0, 800)
  if (top < 0) {
    scumble(g, result.data, top, height, brush(seed+7), n, top, 0)
    scumble(g, result.data, top, height, brush(seed+9), n, 800, height+top)
  }
  const a = g.getImageData(0, 0, W, height).data, d = result.data
  const warp = Float32Array.from({length: W}, (_, i) => r(-1, 1) + Math.sin(i * 2.93))
  let j = 0
  for (let y = 0; y < height; ++y) {
    const fy = y + top, grainStream = brush(seed + 691 * fy)
    const weft = Math.cos(fy * 3.07) + grainStream(-0.9, 0.9)
    const edgeY = (fy - 370) / 565
    for (let x = 0; x < W; ++x, j += 4) {
      const grain = grainStream(-1, 1)
      const edgeX = (x - 645) / 784
      const f = n(x * 0.13, fy * 0.24)
      const swirl = n(x * 0.035, fy * 0.052)
      const dry = n(x * 0.43, fy * 0.39)
      const dx = 1.42 * f + 1.41 * swirl + 0.87 * dry + 0.54 * grain
      const dy = n(fy * 0.14, x * 0.11) * 1.44 + n(fy * 0.07, x * 0.049) + dry * 0.67 + grainStream(-0.59, 0.59)
      const wing = ease((66 - Math.abs(x-548))/27) * ease((58 - Math.abs(fy-300))/20)
      const blade = ease((95 - Math.abs(x-686))/27) * ease((87 - Math.abs(fy-505))/18)
      const fine = 1 - 0.54 * wing - 0.27 * blade
      const u = Math.min(W - 1, Math.max(0, x + Math.round(fine * dx)))
      const v = Math.min(height - 1, Math.max(0, y + Math.round(fine * dy)))
      const k = (v * W + u) * 4
      const density = 0.48 + 0.52 * ease((179 - a[k + 1]) / 95)
      const weave = warp[x] * 1.7 + weft * 1.25
      const tooth = grain * 7.4 + weave + 5.34 * dry + 5.1 * f + 3.6 * swirl
      const glaze = Math.min(1, edgeX * edgeX + edgeY * edgeY)
      const build = n(x / 27, fy / 10) * 0.5 + n(x / 53, fy / 51) * 0.68
      const value = density * (tooth + build * 7) - 19 * glaze * glaze + 0.8 - 10 * ease((fy - 644) / 128)
      const soft = (fy > 430 ? 0.28 : 0.15) * a[j+3]/255
      const red = grainStream(-2.6, 2.6) + 6 * n(x/68,fy/47)
      d[j] = blend(a[k], a[j], soft) * 1.035 - 3 + value + red
      d[j + 1] = blend(a[k + 1], a[j + 1], soft) * 1.003 - 0.5 + value
      d[j + 2] = blend(a[k + 2], a[j + 2], soft) * 0.96 + 8 + value * 0.89 - red * 0.85
      d[j + 3] = transparent ? a[k+3] : 255
    }
  }
  g.putImageData(result, 0, 0)
}


// Work the pigment along the edge of a moving figure in a small local
// area. The marks move with the painted figure instead of shimmering.
export function dryBrush(width,height,seed,scale) {
  const g=plate(width,height)
  const n = field(seed), r = brush(seed+1)
  const count=width*height
  const other=new Int32Array(count), tone=new Int8Array(count)
  const result=g.createImageData(width,height)
  for(let i=0; i<count; i++) {
    const x=i%width, y=(i-x)/width
    const f=n(x*0.22,y*0.16), t=n(x*0.081,y*0.093)
    const dx=Math.round((f*1.64+t*0.56+r(-0.96,0.96))*scale)
    const dy=Math.round((n(y*0.19,x*0.22)*1.18+r(-0.92,0.92))*scale)
    other[i]=Math.max(0,Math.min(count-1,i+dx+dy*width))*4
    tone[i]=Math.round(r(-13,13)+f*9+t*8)
  }
  function stamp(ctx, x,y,fn) {
    g.clearRect(0,0,width,height)
    fn(g)
    const a=g.getImageData(0,0,width,height).data
    const d=result.data
    for(let i=0;i<count;i++) {
      const j=i*4, k=other[i]
      const u=a[j+3]*0.37, v=a[k+3]*0.63
      d[j+3]=u+v
      if(u+v===0) continue
      const w = v/(u+v)
      d[j]=blend(a[j],a[k],w)+tone[i]+3
      d[j+1]=blend(a[j+1],a[k+1],w)+tone[i]
      d[j+2]=blend(a[j+2],a[k+2],w)+tone[i]*0.92+4
    }
    g.putImageData(result,0,0)
    ctx.globalAlpha=1
    ctx.drawImage(g.canvas,x,y)
  }
  return {stamp, canvas:g.canvas}
}
