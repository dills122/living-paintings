import {clamp, stream, noise, mix} from './paint.js'

// Dry-brush ridges, a little scumbling and uneven ground keep the fine
// geometry from having the same edge everywhere. Work in painting space.
export function ground(c, seed, view) {
  const {width:w,height:h,left,top}=view
  const frame = c.getImageData(0,0,w,h)
  const out = frame.data
  const src = out.slice()
  const n = noise(seed^3193)
  const rand = stream(seed^921999)
  const stride=w*4
  for (let j=0,p=0; j<h; j++) {
    const y = top+j
    const inAir = clamp((506-y)/120)
    const distance = clamp(1-Math.abs(y-541)/221)
    const lower = clamp((y-876)/271)
    const vy = (y-451)/628
    for (let i=0;i<w;i++,p+=4) {
      const x=left+i
      const vx = (x-833)/948
      const outer = (vx*vx+vy*vy)
      const shade = Math.min(.53,.245*outer*outer)+.09*lower
      const a = n(x*.042,y*.068)
      const b = n(x*.09+40, y*.165+.7*a)
      const ridge = n(x*.184+y*.082, y*.37+a*.65+.18*b)
      const grit = rand(-1,1)
      const key = clamp(1-((x-1054)**2 + (y-381)**2)/235000)
      const loose = .97 + .48*inAir + .43*distance - .58*key
      const warp = (a*.76+b*.54+ridge*.47+grit*.41)*loose
      const warpY = (n(x*.078,y*.092+135)*.71 + b*.35 + ridge*.46 + rand(-.38,.38))*loose
      const X = Math.max(2,Math.min(w-4,i+warp))
      const Y = Math.max(2,Math.min(h-4,j+warpY))
      const u = X | 0, v = Y | 0
      const q = (v*w + u)*4
      const fu = X-u, fv = Y-v
      const h1=(1-fu)*(1-fv), h2=fu*(1-fv), h3=fv*(1-fu), h4=fu*fv
      const pastel = clamp(.2 + .23*distance - .13*key + grit*.14)
      const streak = a*1.55 + b*2.55 + ridge*4.25 + grit*5.3 + rand(-4,4)
      const texture=streak*(.6+.39*clamp(src[q+1]*.013))
      for (let channel=0;channel<3;channel++) {
        const t=q+channel
        const dye = src[t]*h1 + src[t+4]*h2 + src[t+stride]*h3 + src[t+stride+4]*h4
        const dry=(src[t+8]+src[t-8]+src[t+2*stride]+src[t-2*stride])*.25
        const paint=mix(dye,dry,pastel)
        const col=paint*(1-shade) + (channel===2 ? 12 : 6)*shade
        const grade = channel===0 ? -inAir*3.4 : channel===1 ? inAir*4 : inAir*1.2
        out[p+channel]= col + grade + texture + (channel===0?b*2:channel===1?ridge*1.3:-b*2)
      }
    }
  }
  c.putImageData(frame,0,0)
}
