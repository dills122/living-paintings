import { lerp, stream, clamp } from './block.js'

// Uneven contact with the paper. A damp fibre shifts the outline of a
// colour a little, even when the block has been cut with a straight knife.
function field(seed) {
  const r=stream(seed)
  const values=new Float32Array(512*512)
  for(let i=0;i<values.length;i++)values[i]=r(-1,1)
  return function grain(x,y){
    const a = x|0, b=y|0
    const x1=a&511,x2=(a+1)&511,y1=(b&511)<<9,y2=((b+1)&511)<<9
    return lerp(lerp(values[y1+x1],values[y1+x2],x-a),
                lerp(values[y2+x1],values[y2+x2],x-a),y-b)
  }
}

export function impress(ctx,plate,k,seed) {
  const w=ctx.canvas.width,h=ctx.canvas.height
  const W=plate.canvas.width,H=plate.canvas.height
  const src=plate.getImageData(0,0,W,H).data
  const page=ctx.createImageData(w,h)
  const dst=page.data
  const rand=stream(seed+47)
  const f=field(seed)
  const scale=Math.max(.68,k)
  const margin=Math.max(2,Math.round(Math.min(w,h)*.0165))
  for(let y=0;y<h;y++){
    const Y=y/scale+190
    for(let x=0;x<w;x++) {
      const j=(y*w+x)*4
      const X=x/scale+30
      const salt=rand(-1,1)
      const fine=f(X*.74,Y*.87)
      const pulp=f(X*.263,Y*.339)
      const bloom=f(X*.062,Y*.06)
      const air=f(X*.018,Y*.022)
      const streak=f(X*.037,Y*.81+bloom*.41)
      const rib=f(X*.82,Y*.104)
      const fleck=rand(-1,1)
      const silk = 9*salt+fine*6+pulp*4+rib*2.6+streak*3+fleck*4
      const wave = .64*fine+.7*pulp+bloom*.87+.49*air
      const edge = Math.min(x+.83*wave,w-1-x-wave,y+.93*wave,h-1-y-.87*wave) - margin
      if(edge<0) {
        const flake = silk*.59+air*3+2*bloom
        dst[j]=241+flake
        dst[j+1]=227+flake
        dst[j+2]=198+flake
        dst[j+3]=255
        continue
      }
      const sx=(x+.5+(.25*wave+.26*salt+.12*streak)*scale)*W/w-.5
      const sy=(y+.5+(.2*fleck+.29*f(X*.28+12,Y*.35)+.13*air+.17*streak)*scale)*H/h-.5
      const x0=Math.max(0,Math.min(W-2,sx|0))
      const y0=Math.max(0,Math.min(H-2,sy|0))
      const a=(y0*W+x0)*4
      const b=a+W*4
      const dx=sx-x0,dy=sy-y0
      const dark=1-src[a+1]/255
      const pressure = silk*(.66+dark*.55)+bloom*3.3+air*2.7
      const missed = Math.max(0,salt+fine*.65+fleck*.53+pulp*.36-1.52)**2*110
      const tone = pressure+dark*(8+missed)-(edge<2?9:0)
      for(let i=0;i<3;i++) {
        const m=a+i,n=b+i
        const under=lerp(lerp(src[m],src[m+4],dx),lerp(src[n],src[n+4],dx),dy)
        const pigment=lerp(under,src[m+(i===2?4:0)],.12)
        dst[j+i]=pigment+tone+(i===0?dark*4:i===1?-1:-3)
      }
      dst[j+3]=255
    }
  }
  ctx.putImageData(page,0,0)
}
