import { stream, min, max, abs, sqrt } from './paint.js'

// Work on a cached plate only. Every scale shares the same pattern of wear.
export function tooth(seed) {
  const paper=new Float32Array(256*256)
  const rng=stream(seed+11788)
  for(let i=0;i<paper.length;i++) paper[i]=rng()*2-1
  return function grain(x,y) {
    const X=Math.floor(x),Y=Math.floor(y)
    const f=x-X,g=y-Y
    const a=X&255, b=(X+1)&255
    const u=(Y&255)*256,v=((Y+1)&255)*256
    return (1-g)*((1-f)*paper[u+a]+f*paper[u+b])+g*((1-f)*paper[v+a]+f*paper[v+b])
  }
}

const limit=x=>max(0,min(1,x))
export function finish(c,seed,frame) {
  const { width:w,height:h }=c.canvas
  const {scale,x:ox,y:oy}=frame
  const canvas=c.getImageData(0,0,w,h)
  const source=canvas.data
  const dest=c.createImageData(w,h)
  const data=dest.data
  const noise=tooth(seed)
  const rng=stream(seed+70230)
  const unit=1/scale
  for(let j=0;j<h;j++) {
    const y=oy+j*unit
    const wall=limit((365-y)/164)
    const brush=.79+wall*.26
    for(let i=0;i<w;i++) {
      const x=ox+i*unit
      const index=(j*w+i)*4
      if(!source[index+3]) continue
      // A drag of the brush, interrupted by finer horizontal grain.
      const coarse=noise(x*.024,y*.028)
      const dry=noise(x*.063+y*.011,y*.064)
      const dab=noise(x*.35-y*.063,y*.119)
      const detail=noise(x*.673,y*.664)
      const grain=rng()-.5
      const u=x*.34+y*.07,v=y*.11-x*.027
      const scumble=noise(u,v)
      const edge=noise(u+38,v+101)
      const dx=(.55*dry+.45*coarse+.82*dab+.46*scumble+.69*detail+.84*grain)*brush
      const dy=(.46*dry+.5*edge+.69*noise(x*.15,y*.32)+.76*(rng()-.5)+.35*detail)*brush
      const q=max(0,min(w-1,Math.round(i+dx*scale)))
      const r=max(0,min(h-1,Math.round(j+dy*scale)))
      const idx=(r*w+q)*4
      const u2=max(0,min(w-1,Math.round(q+(1.7*edge+1.2*grain)*brush*scale)))
      const v2=max(0,min(h-1,Math.round(r+(3.6*scumble+1.3*dry)*brush*scale)))
      const off=(v2*w+u2)*4
      const light=source[idx+1]/255
      const corner=frame.local?0:limit(((x-629)**2/700000+(y-367)**2/279000-.48)*.8)
      const strength=.48+1.52*sqrt(min(light,1.08-light))
      const spots=grain>.488 ? (grain-.488)*1700 : grain<-.485 ? (grain+.485)*1100 : 0
      const tooth=strength*(9*grain+detail*4+scumble*2.2+spots*.62)
      const age=coarse*6.4+dry*4.6+dab*3+edge*2.3
      const m=limit(.25+grain*.26+detail*.1)
      const lightness=strength*age+tooth
      const shade=(1-.52*corner**1.4)
      for(let b=0;b<3;b++) {
        const tone=.29*source[index+b]+(.71-m)*source[idx+b]+m*source[off+b]
        const value=(tone-108)*1.055+108
        const rust=b===0 ? dry*3+coarse*1.5 : b===1 ? -dry : 4-4*coarse
        data[index+b]=max(7,(value+lightness+rust)*shade+3)
      }
      data[index+3]=source[index+3]
    }
  }
  c.putImageData(dest,0,0)
}
