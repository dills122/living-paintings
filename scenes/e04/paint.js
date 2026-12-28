export const TAU = Math.PI * 2
export const mix = (a, b, t) => a + (b - a) * t
export const sat = t => Math.min(1, Math.max(0, t))
export const ease = t => (t = sat(t), t * t * (3 - 2 * t))

// Local streams only place brush marks. The timeline supplies the pigment key.
export function brush(key, offset = 0) {
  let s = key ^ Math.imul(offset, 0x05491333)
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return (s >>> 0) / 4294967296
  }
}

export function scumble(key, offset) {
  const random = brush(key, offset)
  const tile = Float32Array.from({ length: 256 * 256 }, () => random() * 2 - 1)
  return (x, y) => {
    const i = Math.floor(x), j = Math.floor(y)
    const a = i & 255, b = (i + 1) & 255
    const c = (j & 255) * 256, d = ((j + 1) & 255) * 256
    const f = ease(x - i), g = ease(y - j)
    return mix(mix(tile[c + a], tile[c + b], f), mix(tile[d + a], tile[d + b], f), g)
  }
}

export function path(c, pts) {
  c.beginPath()
  c.moveTo(...pts[0])
  for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i])
}

export function plane(c, fill, ...pts) {
  path(c, pts)
  c.closePath()
  c.fillStyle = fill
  c.fill()
}

export function stroke(c, color, weight, ...pts) {
  path(c, pts)
  c.strokeStyle = color
  c.lineWidth = weight
  c.stroke()
}

export function rect(c, color, x, y, w, h) {
  c.fillStyle = color
  c.fillRect(x, y, w, h)
}

export function oval(c, color, x, y, rx, ry = rx, rot = 0) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, rot, 0, TAU)
  c.fillStyle = color
  c.fill()
}

export function grad(c, x1, y1, x2, y2, ...stops) {
  const fill = c.createLinearGradient(x1, y1, x2, y2)
  for (const [t, color] of stops) fill.addColorStop(t, color)
  return fill
}

export function plate(width, height) {
  const layer = document.createElement('canvas')
  layer.width = width
  layer.height = height
  return layer
}

// Vertical perspective is kept upright, as with a shift lens. All heights and
// horizontal distances are in units of one irrigated radius, including the spray.
export function camera(width, height) {
  const ratio = width / height
  const tall = sat((1.5 - ratio) / 1.04)
  const w = mix(1280, 801, tall)
  const h = w / ratio
  const horizon = h * mix(.27, .33, tall)
  const cx = w * mix(.57, .686, tall)
  const eye = 1.312
  const lens = w * mix(.649, .785, tall)
  const rise = (h - horizon) * .310
  const alt = rise / lens
  const at = (x, y, z = 0) => {
    const size = lens / (eye - y)
    return [cx + x * size, horizon + (alt - z) * size]
  }
  return { width, height, scale: width / w, w, h, horizon, cx, eye, lens, rise, at, tall }
}

// A fixed layer of warm and cool fibres. Avoid swimming grain on moving steel.
export function linen(cam, key) {
  const { width, height, scale } = cam
  const paper = plate(width, height)
  const c = paper.getContext('2d')
  const img = c.createImageData(width, height)
  const buf = img.data
  const r = brush(key, 15), noise = scumble(key, 17)
  const pitch = Math.max(.95, scale)
  const col = new Float32Array(width)
  for(let x = 0; x < width; x++) col[x] = Math.sin(2.85 * x / pitch + noise(x / 11, 5) * .5)
  for(let y = 0, n = 0; y < height; y++) {
    const b = Math.cos(y * 2.9 / pitch + noise(45, y / 17) * .65)
    for(let x = 0; x < width; x++) {
      const u = x / pitch, v = y / pitch
      const tint = noise(u * .12, v * .21)
      const mark = noise(u * .074, v * .58) * .27 + noise(u * .043, v * .034) * .23
      const k = 126 + 111 * (mark + (col[x] * .18 + b * .11) + (r() - .5) * .93)
      buf[n++] = k + tint * 45 + 8
      buf[n++] = k + tint * 14
      buf[n++] = k - tint * 50 - 10
      buf[n++] = 255
    }
  }
  c.putImageData(img, 0, 0)
  return paper
}

