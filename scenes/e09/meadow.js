import {W, brush, field, mix, tint, ease, clamp, wash, veil, line, dab, path} from './paint.js'

const boundary = x => 455 - 0.013 * x + 2.4 * Math.sin(x * 0.014)
function standing(x, y, n) {
  const delta = Math.abs((x - 416) / 532)
  const light = 0.26 * n(x / 186, y / 42) + 0.09 * n(x / 51, y / 22) + 0.13 * n(x / 65, y / 5)
  const shadow = ease((x - 821 - (y - 435) * 2.02) / 177) * 0.43
  const tone = clamp(0.93 - delta * 0.34 - (y - 436) * 0.00142 + light - shadow)
  return mix(mix(0x343d39, 0x6e733f, tone * 1.4), 0xdfb266, ease((tone - 0.52) / 0.61))
}

function tussock(g, r, x, y, s, col, lean, foxtail) {
  const xx = x + lean * s, yy = y - s
  const p = new Path2D()
  p.moveTo(x, y)
  p.quadraticCurveTo(x + s * 0.024, y - s * 0.58, xx, yy)
  path(g, p, col, r(0.48, 0.89), Math.min(1.8, 0.54 + 0.018 * s))
  if (foxtail) {
    const size = r(0.106, 0.19) * s
    dab(g, xx, yy, size, 0.26 + size * r(0.12, 0.22), -1.57 + 1.38 * lean, tint(col, r(-0.08,0.27)), 0.82)
  }
}

function hay(g, n, r) {
  const d = new Path2D()
  d.moveTo(-5, 455)
  for (let x = -4; x <= W + 5; x += 4) d.lineTo(x, boundary(x) + r(-1.6,1.6))
  d.lineTo(W + 4, 890)
  d.lineTo(-4, 890)
  path(g, d, wash(g, 430, 804, [[0,0x9d904e],[0.28,0xb8a35c],[0.66,0x7c793f],[1,0x4c4f36]]))
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < 16500; i++) {
      const x = r(-6, W + 6), y = r(boundary(x), 771)
      const h = 1.5 + 0.012 * (y - 437)
      const a = n(x * 0.014, y * 0.04) * 0.15
      const t = standing(x, y, n)
      const c = tint(t, r(-0.23, 0.21))
      if (!pass) dab(g, x, y, r(3, 10)*h, r(0.63, 1.68)*h, a, c, 0.71)
      else line(g, r() < 0.14 ? 0x817472 : c, r(0.61, 2.7), x, y,
        x + r(-2.6, 2.9) * h, y - h * r(0.5, 3.1), r(0.3, 0.74))
    }
  }
  for (let i = 0; i < 15900; ++i) {
    const y = 442 + (i / 15900) * 292 + r(-4,4), x = r(-5, W + 5)
    if (y < boundary(x)) continue
    const s = r(2.2, 5.7) * (1 + (y - 437) / 43)
    const c = tint(standing(x,y,n), r(-0.37, 0.3))
    const lean = 0.17 + 0.26 * n(x / 82, y / 47) + r(-0.27,0.28)
    tussock(g, r, x, y, s, c, lean, r() < 0.46)
  }
  veil(g,440,466,535,58,0xf4bf73,0.45)
  veil(g,976,557,235,54,0xffcf7a,0.19)
  // The darker wedge of shade trails down the slope from the pear.
  veil(g,1196,471,285,58,0x3e4251,0.34)
  veil(g,917,472,206,25,0xf6bd6f,0.21)
  const sweep = brush(4513)
  for(let i=0;i<1150;i++){
    const x=sweep(718,1279), y=sweep(boundary(x)+13,639)
    const gold=(n(x/144,y/41)+n(x/61,y/25))*0.5
    const s=sweep(0.17,1.09)*(y-409)/142
    if(gold < -0.23) continue
    const col=tint(mix(0xddae5f,0xffe1a1,gold),sweep(-0.27,0.09))
    const dx=sweep(1.9,7.8)*s
    const dy=sweep(3.2,13)*s
    line(g,0x4b452d,sweep(0.34,1.4),x,y,x+dx,y-dy,sweep(0.27,0.64))
    dab(g,x+dx,y-dy,sweep(1.15,4)*s,sweep(0.58,1.46)*s,-0.94+sweep(-0.52,0.52),col,sweep(0.41,0.9))
  }
}

// One continuous straw surface. The worker reveals it in successive
// curved strips defined by the morning's route.
const sweep = (x,y) => 0.00078 * (x - 432) + (y < 539 ? -1 : 1) * (x - 356) * 0.00043
export function straw(g, seed) {
  const r = brush(seed+2), n = field(seed)
  const d = new Path2D()
  d.rect(0,424,1140,274)
  path(g, d, wash(g, 454, 730, [[0,0xe1b060],[0.21,0xe6c079],[0.52,0xd8aa58],[1,0x8b7348]]),0.99)
  for (let i = 0; i < 18330; i++) {
    const x = r(0, 1142), y = r(428, 708)
    const tone = 0.4 + 0.29 * n(x / 85, y / 17) + 0.18 * n(x / 40, y / 6) + (y - 499) * 0.0011
    const color = mix(0xffde8e, 0x997448, tone)
    const a = sweep(x,y) + n(x / 42, y / 24) * 0.21
    const m = r(3, 26)
    dab(g, x, y, m, r(0.21, 2.7), a, tint(color,r(-0.22,0.25)), r(0.32,0.73))
  }
  // The laid stalks take the curve of the stroke.
  for (let band = 0; band < 10; band++) {
    for (let i = 0; i < 950; i++) {
      const a = r(-1.52,1.48)
      const width = 160 + band * 50
      const x = 295 + Math.cos(a) * width
      const y = 537 + Math.sin(a) * (36 + band * (a < 0 ? 8.7 : 17.6))
      const o = n(x / 72, y / 18) * 3 + n(x / 19,y / 6) * 1.3 + r(-2.1,2.1)
      const lean = a + Math.PI / 2
      const s = r(2, 19) * (1 + (y - 537) / 220)
      const c = r() < 0.5 ? 0xffde8d : 0x654b28
      const px = x + r(-5,5), py = y + o + (c === 0x654b28 ? 2 : 0)
      line(g, c, r(0.55,2.4), px,py,px + Math.cos(lean) * s, py + Math.sin(lean) * s * 0.28 + r(-1, 1),r(0.035,0.26))
    }
  }
  for (let i = 0; i < 15552; i++) {
    const x = r(0,1130), y = r(431,706)
    const color = r() < 0.5 ? 0xffdf90 : 0x725835
    const s = (y - 419) / 125
    line(g, color, r(0.4,1.5), x,y,x+r(-1,3)*s,y-r(1.2,4.8)*s,r(0.18,0.63))
  }
  veil(g, 401, 515, 307, 130, 0xffdf94, 0.36)
  veil(g, 306, 656, 377, 90, 0x7e7559, 0.55)
}

// Grass left around the clutch. The low side catches the morning light.
function sanctuary(g, n, r) {
  veil(g, 552, 560, 165, 22, 0x392d20, 0.85)
  for (let i=0;i<500;i++) {
    const x = r(397,648)
    const w = 1 - ((x - 522) / 127) ** 2
    const y = 555 + r(-7,9) * w
    dab(g, x + 30, y + 8, r(1,19)*w, r(0.5,2.1),0.023,0x644a2a,r(0.06,0.38))
  }
  path(g, 'M389 550 Q442 532 472 533 L493 528 L552 525 L591 530 L612 541 L638 550 Q587 572 512 566 Q441 567 389 550Z',0x646335)
  const flowers = []
  for (let i=0;i<4520;i++) {
    const t = r(-1, 1), x = 508 + 124 * t
    const w = Math.sqrt(1 - t*t)
    const v = i / 4520, y = 550 + (v * 34 - 15)*w + r(-2.4,2.4)
    const size = (1.03 - 0.26 * v) * (w * 0.57 + 0.34)
    const s = r(8, 36) * size * (1 + n(x / 31, 33)*0.35)
    const c = mix(0x3e442f, 0xb29d49, 0.38 - 0.5 * v - 0.33 * t + 0.42 * n(x / 29, y / 21) + r(-0.15,0.39))
    const lean = 0.22 + 0.26 * n(x / 37, y / 87) + r(-0.39,0.37)
    tussock(g, r, x, y, s, tint(c,r(-0.24,0.31)),lean,r()<0.6)
    if (r()<0.009) flowers.push([x,y,r(26,46)*size])
  }
  for(let i=0;i<310;i++) {
    const t = r(-1,1), x = 510 + 129*t, w = Math.sqrt(1-t*t)
    const y = 550 + r(-16,20)*w
    const s = (0.3+0.66*w)*r(16,58)
    const c = mix(0x565632,0xffda80,r(0.05,0.79))
    tussock(g,r,x,y,s,c,r(-0.24,0.44),true)
  }
  for (const [x,y,s] of flowers) {
    const color = r() < 0.27 ? 0xc65327 : 0xffdfa2
    line(g, 0x79673f, 0.8, x, y, x+3, y-s)
    dab(g,x+3,y-s,r(0.9,3.3),r(0.9,2.3),r(-0.6,0.5),color,0.88)
  }
}

export function meadow(g, seed) {
  const n = field(seed), r = brush(seed)
  hay(g, n, r)
}

export function island(g, seed) {
  const n = field(seed), r = brush(seed + 756)
  g.save()
  g.translate(-1,2)
  g.scale(0.956,1)
  sanctuary(g, n, r)
  for(let i=0;i<710;i++){
    const t = r(-1,1), x = 510 + 134*t
    const y = 552 + (18 + r(-6,10)) * Math.sqrt(1 - t*t)
    const col = r()<0.37 ? 0xe5b566 : 0x715d34
    const ink = tint(col,r(-0.18,0.23))
    line(g,ink,r(0.58,1.24),x,y,x+r(-3,12),y-r(1,6),r(0.3,0.77))
  }
  g.restore()
}


