// Brushes for the generated texture plates. Coordinates are in the picture plane.
export function randomStream(seed) {
  let s = seed >>> 0
  return (a = 0, b = 1) => {
    s = (s + 0x6D2B79F5) >>> 0
    let t = Math.imul(s ^ s >>> 15, 1 | s)
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t)
    return a + (b - a) * ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

export function plate(seed, left, top, width, height, scale = 1) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(width * scale)
  canvas.height = Math.round(height * scale)
  // The WebGL renderer samples these repeatedly. A CPU drawing surface also
  // keeps Chromium from switching raster backends between a seek and playback.
  const c = canvas.getContext('2d',{willReadFrequently:true})
  c.scale(scale, scale)
  c.translate(-left, -top)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  let r = randomStream(seed)
  const pick = a => a[Math.floor(r(0, a.length))]
  const stops = (gradient, colors) => {
    colors.forEach((color,i) => Array.isArray(color)
      ? gradient.addColorStop(...color)
      : gradient.addColorStop(i / (colors.length - 1), color))
    return gradient
  }
  const grad = (x,y,xx,yy,...colors) => stops(c.createLinearGradient(x,y,xx,yy),colors)
  const path = points => {
    if (typeof points === 'string') return new Path2D(points)
    if (points instanceof Path2D) return points
    const p = new Path2D()
    p.moveTo(points[0],points[1])
    for (let i = 2; i < points.length; i += 2) p.lineTo(points[i],points[i+1])
    return p
  }
  const rect = (col, x,y,w,h) => { c.fillStyle = col; c.fillRect(x,y,w,h) }
  const poly = (col,points) => { c.fillStyle = col; c.fill(path(points)) }
  const line = (col,w,...points) => {
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke(path(points.length === 1 ? points[0] : points))
  }
  const oval = (col,x,y,w,h,a = 0) => {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x,y,w,h,a,0,2 * Math.PI)
    c.fill()
  }
  function glow(x,y,w,h,...colors) {
    c.save()
    c.translate(x,y)
    c.scale(w,h)
    rect(stops(c.createRadialGradient(0,0,0,0,0,1),colors),-1,-1,2,2)
    c.restore()
  }
  function clip(points, paint) {
    c.save()
    c.clip(path(points))
    paint()
    c.restore()
  }
  return { canvas, c, get r(){return r}, set r(stream){r=stream}, pick, rect, poly, path, line, oval, glow, grad, clip }
}

// Periodic, four-channel pigment field. Keep the grain still when the air moves.
export function grain(seed) {
  const r = randomStream(seed)
  const n = 512, data = new Uint8Array(n * n * 4)
  const field = new Float32Array(n*n)
  const octave = size => {
    const tile = Float32Array.from({length:size*size}, () => r(-1,1))
    const mask = size-1, step = size/n
    for (let y=0, k=0; y<n; y++) {
      const v = y*step, j = v|0, t = v-j, left = j*size, right = ((j+1)&mask)*size
      const w = t*t*(3-2*t)
      for (let x=0; x<n; x++, k++) {
        const u = x*step, i = u|0, f = u-i, b = (i+1)&mask
        const a = tile[left+i]*(1-w)+tile[right+i]*w
        const d = tile[left+b]*(1-w)+tile[right+b]*w
        field[k] = a+(d-a)*f*f*(3-2*f)
      }
    }
  }
  for (let ch=0; ch<3; ch++) {
    const sum = new Float32Array(n*n)
    let gain = .54
    for (let size=ch===2 ? 64 : 8; size<=512; size*=2) {
      octave(size)
      for (let i=0; i<n*n; i++) sum[i] += field[i]*gain
      gain *= ch===2 ? .73 : .63
    }
    for (let i=0; i<n*n; i++) data[4*i+ch]=Math.min(255,Math.max(0,128+sum[i]*135))
  }
  for (let i=3; i<data.length; i+=4) data[i]=r(0,256)
  return data
}

// Broken bristle impressions. Red modulates pigment, green carries the
// displacement of the stroke, blue catches the raised outer edge.
export function bristles(seed) {
  const n=640
  const p=plate(seed,0,0,n,n)
  const {c,r,line,rect,poly}=p
  rect('#808080',0,0,n,n)
  for(let i=0;i<7900;i++) {
    const cx=r(0,n),cy=r(0,n)
    const spin=Math.PI*2/n
    const a=Math.sin((cx+2*cy)*spin)*.8 + Math.sin((cy-2*cx)*spin)*.47 + r(-.41,.41)
    const size=i<6700?r(3,18):r(1,7)
    const w=size*r(.12,.51)
    const value=Math.floor(r(16,240)), move=Math.floor(r(16,240))
    const bits=Array.from({length:Math.ceil(w*1.38)},()=>[
      r(-w,w), r(-1.22,-.39)*size, size*r(.38,1.16),r(-.24,.24)*w,r(.21,.86),r(.19,.61)
    ])
    for(const x of [cx,cx<n/2?cx+n:cx-n]) for(const y of [cy,cy<n/2?cy+n:cy-n]){
      if(x<-29 || x>n+29 || y<-29 || y>n+29)continue
      c.save()
      c.translate(x,y)
      c.rotate(a)
      c.globalAlpha=.78
      poly(`rgb(${value} ${move} 128)`,[-size,-w*.1,-size*.8,-w*.62,size*.24,-w*.9,size,-w*.43,size*.75,w*.51,-size*.42,w*.71,-size,w])
      for(const [v,l,u,t,b,opacity] of bits) {
        c.globalAlpha=opacity
        line(v<0?'#b880ff':'#568002',b,l,v,u,v+t)
      }
      c.restore()
    }
  }
  return p
}

