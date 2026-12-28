import { noise } from './paint.js'

// Break the edges of the underpainting on two scales. In the water the
// displacement runs mostly across the panel instead of up the panel.
function layIn(src, w, h, left, top, n) {
  const dst = new Uint8ClampedArray(src.length)
  for(let j=0;j<h;j++){
    const y=top+j
    for(let i=0;i<w;i++){
      const x=left+i
      const inWater=y>416 && y<760-(x-760)**2*.00032
      const lx=x*.042, ly=y*.046
      const a=n(lx,ly), b=n(ly,lx+81), c=n(lx*3.3,ly*2.9)
      const d=n(ly*10,lx*8)
      const ux=5.5*a+2.1*c+.94*d+3.5*n(lx*.32,ly*.32)
      const uy=4.2*b+2.18*n(ly*2.8,lx*3.3)+.88*n(lx*9,ly*8)+5*n(ly*.33,lx*.29)
      const vx= inWater ? ux*.42 : ux*.715
      const vy= inWater ? .29*b+.49*c+.87*n(lx*.32,ly*.2) : uy*.708
      const px=Math.max(0,Math.min(w-1.01,i+vx)), py=Math.max(0,Math.min(h-1.01,j+vy))
      const ii=px|0, jj=py|0, u=px-ii, v=py-jj
      const k=4*(ii+jj*w), index=4*(i+j*w)
      for(let channel=0;channel<3;channel++){
        const q=k+channel, l=q+w*4
        dst[index+channel]=(src[q]*(1-u)+src[q+4]*u)*(1-v)+(src[l]*(1-u)+src[l+4]*u)*v
      }
      dst[index+3]=255
    }
  }
  return dst
}

// Orient each dragged brush with the direction in which its subject grows.
function direction(x,y,n){
  const k=n(x/99,y/82)+.23*n(y/25,x/25)
  if (y>416) {
    if((x<375 && y>520) || y>750-.0003*(x-750)**2) return -.47+k
    return k*.076
  }
  if(x>449 && y>Math.min(192,54+Math.abs(x-605)*.85)) {
    return 1.56+.25*k-Math.min(.45,(x-640)*.0021)
  }
  if(x<388 && y>Math.min(418,183+x*.66)) return .42+.38*k
  return (y<200?.35:.13)*k-.14
}

// Scumble with broad broken ribbons, then draw the fine hairs back through.
// Each bristle picks up a little of the colour at the head of the stroke.
function strokes(src, dst, box, n, r, count, size, alpha) {
  const {width:w,height:h,top,left} = box
  for(let s=0;s<count;s++){
    const x0=r()*w, y0=r()*h, x=x0+left,y=y0+top
    const a=direction(x,y,n)+.48*(r()-.5)
    const vx=Math.cos(a),vy=Math.sin(a)
    const len=(.32+r()**1.7*1.63)*size
    const wide=1+Math.floor((.035+r()*.24)*size)
    const i0=4*(Math.floor(y0)*w+Math.floor(x0))
    const scuff=(r()-.5)*19, hue=(r()-.5)*15
    const cr=src[i0]+scuff+hue, cg=src[i0+1]+scuff, cb=src[i0+2]+scuff-hue*.5
    const opacity=alpha*(.2+.8*r())
    const curve=(r()-.5)*.14
    for(let k=0;k<wide;k++){
      const b=k-wide/2
      const op=opacity*(.23+.77*r())
      const start=-len*(.25+r()*.35), end=len*(.28+r()*.48)
      const rough=(r()-.5)*10
      for(let t=start;t<end;t+=1){
        const off=b+t*t*curve/len
        const i=Math.floor(x0+vx*t-vy*off), j=Math.floor(y0+vy*t+vx*off)
        if(i<0 || i>=w || j<0 || j>=h) continue
        const ix=4*(j*w+i)
        // Carry a little wet colour across creases, but let the highest
        // contrast edges hold their shape under the next layer.
        const jump=Math.abs(src[ix]-cr)+Math.abs(src[ix+1]-cg)+Math.abs(src[ix+2]-cb)
        const weight=op*(.56+.47*r())/(1+jump*jump*.000056)
        dst[ix]+=(cr+rough-dst[ix])*weight
        dst[ix+1]+=(cg+rough-dst[ix+1])*weight
        dst[ix+2]+=(cb+rough-dst[ix+2])*weight
      }
    }
  }
}

function ground(a,src,box,n,r) {
  const {width:w,height:h,top,left}=box
  const long = Float32Array.from({length:w},()=>r()-.5)
  for(let j=0;j<h;j++){
    const y=j+top
    const strand=r()-.5
    for(let i=0;i<w;i++){
      const x=i+left, k=4*(i+j*w)
      const b=n(x*.049,y*.05)
      const layer=n(x*.014,y*.015)
      const hair=n((x+b)*.37,(y+layer)*.42)
      const grain=(r()+r()+r()-1.5)*8
      const value=(a[k]+a[k+1]+a[k+2])/765
      const depth=Math.min(1,.46+value*2.4)
      const tooth=1.8*(long[i]+strand)+grain+hair*4.9
      const d=(tooth+layer*7+b*5)*depth
      const tint=n(y*.069,x*.082)*7
      // Dry highlights and dark cuts come through the scumbled field.
      const keep=(y>411 ? .5 : .31)+.22*b+.13*layer+.115*hair
      for(let c=0;c<3;c++) a[k+c]+=(src[k+c]-a[k+c])*keep
      a[k]=a[k]*.97+d+tint*.8
      a[k+1]=a[k+1]*.991+d
      a[k+2]=a[k+2]*.997+d-tint*.6
    }
  }
}

export function finish(p,box){
  const {ctx,rand}=p, {width:w,height:h}=box
  const n=noise(rand('knife'))
  const start=ctx.getImageData(0,0,w,h)
  const src=layIn(start.data,w,h,box.left,box.top,n)
  const dst=start.data
  dst.set(src)
  strokes(src,dst,box,n,rand('hog'),w*h*.036,24,.43)
  strokes(src,dst,box,n,rand('sable'),w*h*.169,9,.56)
  ground(dst,src,n,rand('tooth'))
  ctx.putImageData(start,0,0)
}
