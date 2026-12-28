// All distances are measured in the 1280 × 800 study. A separate stream for
// each plate keeps its marks in register as other parts of the city change.
export function stream(key) {
  let v = key | 0
  return (a = 0, b = 1) => {
    let z = v = v + 0x6d2b79f5 | 0
    z = Math.imul(z ^ (z >>> 15), z | 1)
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61)
    return a + (b - a) * (((z ^ (z >>> 14)) >>> 0) / 4294967296)
  }
}

const hex = Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, '0'))
export const clamp = t => t <= 0 ? 0 : t >= 1 ? 1 : t
export const mix = (a,b,t) => a + (b-a)*t
export const ramp = (a,b,t) => clamp((t-a)/(b-a))
export function blend(a,b,t) {
  if(t<=0) return a
  if(t>=1) return b
  const p = parseInt(a.slice(1),16), q = parseInt(b.slice(1),16)
  return '#' + hex[Math.round(mix(p>>16,q>>16,t))] +
    hex[Math.round(mix(p>>8 & 255,q>>8 & 255,t))] + hex[Math.round(mix(p&255,q&255,t))]
}
export function bezier(a,b,c,d,t) {
  const u = 1-t
  return u*u*u*a + 3*t*u*u*b + 3*t*t*u*c + t*t*t*d
}

export function paints(g,key) {
  const r = stream(key)
  const pick = a => a[Math.floor(r(0,a.length))]
  const n = () => (r()+r()+r()-1.5)*1.85
  const fill = (c,a=1) => {
    g.fillStyle = c
    g.globalAlpha = clamp(a)
    g.fill()
  }
  function path(points) {
    g.beginPath()
    g.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2) g.lineTo(points[i],points[i+1])
  }
  function poly(points,c,a) {
    path(points)
    g.closePath()
    fill(c,a)
  }
  function line(points,w,c,a=1) {
    path(points)
    g.strokeStyle = c
    g.lineWidth = w
    g.globalAlpha = clamp(a)
    g.stroke()
  }
  function box(x,y,w,h,c,a=1) {
    g.fillStyle = c
    g.globalAlpha = clamp(a)
    g.fillRect(x,y,w,h)
  }
  function oval(x,y,rx,ry,c,a=1,theta=0) {
    g.beginPath()
    g.ellipse(x,y,rx,ry,theta,0,Math.PI*2)
    fill(c,a)
  }
  function grad(x,y,ex,ey,stops) {
    const l = g.createLinearGradient(x,y,ex,ey)
    stops.forEach(([t,c])=>l.addColorStop(t,c))
    return l
  }
  function glow(x,y,rx,ry,col,a) {
    g.save()
    g.translate(x,y)
    g.scale(rx,ry)
    const l = g.createRadialGradient(0,0,0,0,0,1)
    l.addColorStop(0,col)
    l.addColorStop(1,col+'00')
    box(-1,-1,2,2,l,a)
    g.restore()
  }
  // Loaded flat brush. Keep a chipped end, varying pressure and a little
  // bright paint along one edge of a stroke, especially on broad swaths.
  function mark(x,y,u,v,w,c,a=1,bristles=false) {
    const l = Math.sqrt(u*u+v*v) || 1
    const j = w/l, k = v*j, m = -u*j
    const t = r(-.14,.19), f = r(.76,1.1), b = r(.33,.64), e = r(.3,.59)
    g.beginPath()
    g.moveTo(x + u*t - k*b, y + v*t - m*b)
    g.lineTo(x - k*.12, y - m*.12)
    g.lineTo(x + k*.37 - u*t*.6, y + m*.37 - v*t*.6)
    g.lineTo(x + u*.52+k*b, y + v*.52+m*b)
    g.lineTo(x + u*f+k*e, y + v*f+m*e)
    g.lineTo(x + u, y + v)
    g.lineTo(x + u*(2-f)-k*e, y + v*(2-f)-m*e)
    g.lineTo(x + u*.43-k*.49, y + v*.43-m*.49)
    g.closePath()
    fill(c,a)
    if(!bristles) return
    const h = r(-.56,.56), s = r(-.19,.22), d = r(.55,1.2)
    const xx=x+k*h, yy=y+m*h
    line([xx+u*s,yy+v*s,xx+u*d,yy+v*d],r(.42,1.4),r()<.6?'#fff6db':'#574548',a*r(.09,.34))
  }
  function dot(x,y,w,h,c,a=1,slant=0) {
    mark(x-slant*.5,y+h*.5,slant,-h,w,c,a)
  }
  return { g,r,pick,n,path,poly,line,box,oval,grad,glow,mark,dot }
}

function field(r, w, h, size) {
  const m = 2 + Math.ceil(w/size), k = 2 + Math.ceil(h/size)
  const v = Float32Array.from({length:m*k},()=>r(-1,1))
  return (x,y) => {
    const i = x/size, j = y/size, s = i|0, t = j|0
    const idx = t*m+s
    return mix(mix(v[idx],v[idx+1],i-s),mix(v[idx+m],v[idx+m+1],i-s),j-t)
  }
}

// Pull small amounts of the underpainting along the dominant edges, as if
// working the paint before it dries. Coarser bristles in the sky and ice.
function wetBrush(ctx,seed) {
  const {a,d,e,f}=ctx.getTransform()
  const {width:w,height:h}=ctx.canvas
  const pixels = ctx.getImageData(0,0,w,h).data
  const p = paints(ctx,seed+909)
  const {r,mark,n,pick} = p
  const index=(x,y)=>(Math.min(h-1,Math.max(0,Math.round(y*d+f)))*w+
                     Math.min(w-1,Math.max(0,Math.round(x*a+e))))*4
  const rake=['#ffbc74','#b4c1cf','#b07855','#4c6992','#fff7db','#e4a878','#fffdf0','#77678c']
  for(let k=0;k<43000;k++) {
    const x=r(0,1280), y=r(-340,1250)
    if(x*a+e<0 || y*d+f<0 || y*d+f>=h || x*a+e>=w) continue
    const j = index(x,y)
    if(pixels[j+3]<180) continue
    const vx = pixels[index(x+3,y)+1]-pixels[index(x-3,y)+1]
    const vy = pixels[index(x,y+3)+1]-pixels[index(x,y-3)+1]
    const diff = Math.abs(vx)+Math.abs(vy)
    const sky=y<130, ice = y>320 && y<620
    const size=sky?1.13:ice?.99:.75
    const bristle = size*mix(1.15,.56,ramp(10,157,diff))
    const len=bristle*r(3,17)
    const angle = ((diff>44 && diff<220) ? Math.atan2(-vx,vy) : sky?-.68:ice?-.16:1.55)+n()*.43
    const u = Math.cos(angle)*len, v = Math.sin(angle)*len
    const col = '#'+hex[pixels[j]]+hex[pixels[j+1]]+hex[pixels[j+2]]
    const tip = r(.15,.71)
    const tint = blend(col,pick(rake),r(0,.21))
    const width = r(1.25,6.2)*bristle
    const strength = (sky?.78:ice?.73:.9) * (diff>110?.88:1)
    if(y>340 && y<440 && x>564 && x<766 && k%2) continue
    mark(x-u*tip,y-v*tip,u,v,width,tint,r(.24,.79)*strength,true)
    if(diff<63 && r()<.51) mark(x,y,u*1.33,v*1.33,width*.43,col,r(.43,.85)*strength)
  }
}

// Uneven tooth of the linen. The same shallow relief cuts across every dab.
// Sample only the painting just laid down by this module.
export function linen(ctx,seed,scale) {
  const {width:w,height:h}=ctx.canvas
  wetBrush(ctx,seed)
  const data = ctx.getImageData(0,0,w,h)
  const src = new Uint8ClampedArray(data.data)
  const out = data.data
  const r = stream(seed)
  const coarse = field(r,w,h,14*scale), medium = field(r,w,h,4.6*scale)
  const fine = field(r,w,h,1.73*scale), fleck = field(r,w,h,2.7*scale)
  for(let y=0;y<h;y++) {
    let prev = 0
    for(let x=0;x<w;x++) {
      const f = fine(x,y), s = fleck(x,y), p = coarse(x,y), q = medium(x,y)
      const u = x+scale*(.84*q + .39*f + 1.01*p + r(-.25,.25))
      const v = y+scale*(.87*s + .35*f - .97*p + r(-.24,.24))
      const i = (Math.max(0,Math.min(w-1,Math.round(u)))+Math.max(0,Math.min(h-1,Math.round(v)))*w)*4
      const o = (x+w*y)*4
      const tooth = r(-1,1)
      const grain = 5.2*tooth + 3.1*prev + 3.8*f + 2.6*s + ((y%3===1)!==(x%3===2)?1.8:-1.6)
      prev = tooth
      out[o+3] = src[i+3]
    out[o] = src[i]+(src[i]-src[i+1])*.092+grain+p*2.5
      out[o+1] = src[i+1]+grain
      out[o+2] = src[i+2]+(src[i+2]-src[i+1])*.088+grain-q*3.5-p*3.5
    }
  }
  ctx.putImageData(data,0,0)
}

// A small travelling tile of dry paint. The texture follows its subject
// continuously instead of re-seeding between frames. Only moving subjects
// pay the readback cost, in a compact CPU-backed buffer.
export function movingPaint(seed,w,h,ox,oy) {
  const canvas=document.createElement('canvas')
  canvas.width=w
  canvas.height=h
  const c=canvas.getContext('2d',{willReadFrequently:true})
  const r=stream(seed)
  const dx=field(r,w,h,4.8),dy=field(r,w,h,2.9)
  const warp=new Uint32Array(w*h)
  const grain=new Int8Array(w*h)
  const scratch=c.createImageData(w,h)
  for(let y=0;y<h;y++) {
    for(let x=0;x<w;x++) {
      const i=y*w+x
      const a=Math.round(dx(x,y)*1.18+r(-.65,.65))
      const b=Math.round(dy(x,y)*1.42+r(-.67,.67))
      warp[i]=4*Math.max(0,Math.min(w*h-1,i+a+w*b))
      grain[i]=r(-8,9)+r(-5,6)
    }
  }
  return {
    render(g,x,y,draw) {
      const left=Math.round(x)-ox, top=Math.round(y)-oy
      c.setTransform(1,0,0,1,0,0)
      c.clearRect(0,0,w,h)
      c.translate(-left,-top)
      draw(c)
      const src=c.getImageData(0,0,w,h).data
      const out=scratch.data
      for(let i=0;i<warp.length;i++) {
        const j=4*i,k=warp[i]
        if(!src[k+3] && !src[j+3]) {
          out[j+3]=0
          continue
        }
        const d=grain[i]
        out[j+3]=.78*src[k+3]+.22*src[j+3]
        out[j]=.78*src[k]+.22*src[j]+d
        out[j+1]=.78*src[k+1]+.22*src[j+1]+d
        out[j+2]=.78*src[k+2]+.22*src[j+2]+d
      }
      c.putImageData(scratch,0,0)
      g.globalAlpha=1
      g.drawImage(canvas,left,top)
    },
    dispose(){ canvas.width=0; canvas.height=0 }
  }
}
