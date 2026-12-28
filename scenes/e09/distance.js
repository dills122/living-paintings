import { W, brush, field, mix, tint, ease, clamp, dab, line, veil, path, wash } from './paint.js'

const sunX = 387, sunY = 285

// Cool upper air. The chalk dust in the valley catches the light first.
// Two different scales of vapour drag across one another above the sun.
function air(g, top, n) {
  const pixels = g.createImageData(W, 455 - top)
  const d = pixels.data
  let k = 0
  for (let y = top; y < 455; y++) {
    const under = mix(0x647e93, 0xa2b8bb, ease((y + 246) / 448))
    const base = mix(under, 0xf3d4ac, ease((y - 66) / 312))
    for (let x = 0; x < W; x++) {
      const t = x - sunX, h = y - sunY
      const radial = Math.sqrt(t * t + h * h)
      const q = n(x / 195, y / 98)
      const f = n(x / 74, y / 47)
      const u = x + 23 * f, v = y + 26 * q + 9 * f + 0.087 * x
      const plumage = 0.51 * n(u / 265, v / 69) + 0.28 * n(u / 88, v / 38)
        + 0.135 * n(u / 37, v / 15) + 0.08 * n(u / 15, v / 8) + 0.056 * n(u / 6, v / 4)
      const flank = ease((plumage + 0.34) * 1.32)
      const face = ease((plumage - 0.11) * 2.4)
      const gap = 0.25 + 0.74 * ease(radial / 268)
      let c = mix(base, 0xe0b29d, gap * flank * 0.66)
      c = mix(c, 0x8b8395, gap * (0.14 * flank + 0.57 * face))
      c = mix(c, 0xb3aea9, ease((y - 295) / 178) * 0.45)
      c = mix(c, 0xffdaa3, 0.65 * Math.exp(-radial * radial / 92000))
      c = mix(c, 0xffedb9, 0.9 * Math.exp(-radial * radial / 14500))
      const streak = n(x / 90 + f * 0.17, y / 7 + q * 1.8)
      c = mix(c, 0xdcb49e, ease((streak - 0.13) * 1.2) * ease((y - 130) / 195) * 0.45)
      const a = f * 3.6 + q * 4.1 + n(x / 14, y / 8) * 2.5
      d[k++] = (c >> 16) + a
      d[k++] = ((c >> 8) & 255) + a
      d[k++] = (c & 255) + a
      d[k++] = 255
    }
  }
  g.putImageData(pixels, 0, 0)
}

// The edges of the downs are successively stronger, never outlined.
function shelf(g, n, r, base, amplitude, scale, color, light, depth, scrub) {
  const offsets = r(-100, 100)
  const profile = x => base + amplitude * (n(x / scale, offsets)
    + n(x / scale * 2.9, offsets) * 0.23 + n(x / 38, offsets) * 0.07)
  const band = new Path2D()
  band.moveTo(-4, 498)
  for (let x = -4; x <= W + 6; x += 3) band.lineTo(x, profile(x) + r(-scrub, scrub) * 0.34)
  band.lineTo(W + 7, 498)
  const c = wash(g, 0, 0, [
    [0, color], [0.28, light], [0.51, mix(color, light, 0.36)], [0.79, color], [1, tint(color, -0.06)]
  ], 0, 1280)
  path(g, band, c, depth)
  for (let i = 0; i < 800; ++i) {
    const x = r(0, W), y = profile(x)
    const sz = (1.2 + n(x / 42, offsets + 12)) * scrub
    dab(g, x, y, r(1.5, 7) * scrub, r(0.4, 2.6) * sz, r(-0.12, 0.12), c, depth * r(0.11, 0.6))
  }
}

function copse(g, n, r, x0, y0, width, height, c) {
  for (let j = 0; j < 94; ++j) {
    const a = r(-1, 1), x = x0 + width * a
    const y = y0 + r(-1, 1)
    const h = (1 - a * a) * (0.8 + n(x * 0.07, x0) * 0.28 + r(-0.14, 0.14)) * height
    const b = tint(c, r(-0.07, 0.13))
    dab(g, x, y - h * 0.28, r(2, 7), 2 + h * 0.51, -0.24, b, 0.6)
    dab(g, x - 0.4, y - h * 0.77, r(1, 5), 1 + h * 0.18, 0, b, 0.46)
  }
}

function farm(g, r, x, y, s) {
  g.save()
  g.translate(x, y)
  g.scale(s, s)
  const wall = r() > 0.5 ? 0xffefbf : 0xe7d3b0
  path(g, 'M-12 0 L-12 -7 L-6 -14 L9 -11 L13 -6 L13 1Z', 0x877669)
  path(g, 'M-13 -6 L-6 -14 L0 -6 L0 0 L-12 0Z', wall)
  path(g, 'M-6 -14 L10 -14 L16 -6 L0 -6Z', 0x8c5a42)
  line(g, 0x8c7161, 1.6, 7, -16, 7, -11)
  line(g, 0x635e5a, 2, -6, -5, -6, 0)
  g.restore()
}

export function distance(g, seed, top) {
  const r = brush(seed), n = field(seed)
  air(g, top, n)
  shelf(g, n, r, 367, 29, 285, 0x908a91, 0xe3bd9d, 0.54, 0.53)
  shelf(g, n, r, 392, 25, 315, 0x788187, 0xcfb297, 0.69, 0.79)
  veil(g, 260, 399, 640, 44, 0xf0cba4, 0.55)
  shelf(g, n, r, 403, 17, 208, 0x697477, 0xb69880, 0.78, 1.45)
  for (let i = 0; i < 1000; i++) {
    const x = r(0, W), y = r(407, 447)
    dab(g, x, y, r(3, 48), r(0.4, 3), n(x / 106, y / 25) * 0.09,
      r() < 0.63 ? 0x8a8b76 : 0xe9c18c, r(0.03, 0.21))
  }
  for (const [x, y, w, h] of [[-5,420,172,59],[118,424,78,36],[225,427,49,21],
    [303,430,45,14],[507,425,72,16],[620,425,35,12],[763,427,80,30],
    [1022,425,103,58],[1198,416,142,75]]) {
    copse(g, n, r, x, y, w, h, mix(0x535f61, 0xb09077, 1 - Math.abs(431 - x) / 448))
  }
  for (const [x, y, h] of [[147,427,46],[163,426,55],[176,427,43],[255,429,30]]) {
    line(g,0x554d43,1.6,x,y,x-0.03*h,y-h*0.84,0.81)
    for(let i=0;i<145;i++){
      const t=r(0.14,0.99), w=h*0.18*Math.sin(3.14*Math.sqrt(t))
      const xx=x+w*r(-0.88,0.88)-t*1.2
      const c=mix(0x414e47,0xaa875b,r(0,0.52)+(x-xx)*0.047)
      dab(g,xx,y-h*t,r(1,3.2),r(1,4),r(-0.9,0.5),c,r(0.18,0.52))
    }
  }
  for (const [x,y,s] of [[189,430,0.63],[202,427,1.02],[219,425,1.25],[244,427,0.7],[275,427,0.52]]) {
    farm(g, r, x, y, s)
  }
  veil(g, 413, 412, 526, 67, 0xffd69e, 0.62)
  const floor = wash(g, 420, 458, [[0,0x89896e],[0.4,0xa59c6e],[1,0x827955]])
  path(g, 'M-30 421 Q182 426 345 435 T810 425 Q1090 417 1310 391 L1310 515 H-30Z', floor)
  for (let i = 0; i < 1260; ++i) {
    const x = r(0, W), y = r(430, 464) + 8 * Math.cos(0.007 * (x - 384))
    dab(g, x, y, r(1, 16), r(0.5, 1.95), r(-0.12, 0.1), r() < 0.5 ? 0xcba46e : 0x534d44, r(0.07, 0.25))
  }
  veil(g, 397, 428, 398, 47, 0xffcd8f, 0.61)
  for (const [x, y, w, h] of [[-35,443,172,72],[161,444,45,18],[214,448,35,12],
    [663,445,44,13],[1185,428,122,44],[1273,429,86,86]]) {
    copse(g, n, r, x, y, w, h, mix(0x454c4b, 0xad946a, clamp(1 - Math.abs(x - 380) / 540)))
  }
  // A broken hedge with a few leaning posts.
  for (let i = 0; i < 37; ++i) {
    const x = i * 36 + r(-7, 6), y = 452 - 0.013 * x + 1.5 * Math.sin(x * 0.035)
    if (x > 263 && x < 593) continue
    line(g, 0x5e5343, r(1.8, 3), x, y, x + r(-2, 1), y - r(8, 19), 0.72)
    line(g, 0x554e45, 0.9, x, y - 8, x + 38, y - 7, 0.56)
  }
  for (let i = 0; i < 1840; ++i) {
    const x = r(0, W), y = 452 - 0.013 * x
    const m = ease((Math.abs(x - 397) - 87) / 170)
    const h = (1.5 + n(x / 90, 15)) * 7 * m
    const c = mix(0xb2986c, 0x4f5242, m * r(0.4, 1))
    dab(g, x, y - h * r(), r(1, 11), r(0.4, 2.6), -0.12, c, 0.62)
  }
  veil(g, 437, 448, 489, 58, 0xf3bf87, 0.35)
}


