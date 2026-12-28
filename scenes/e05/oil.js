import {stream} from './paint.js'

const {cos,sin,abs,min,max,floor,PI}=Math
// Pigments are mixed optically. In the darker passages particularly, the
// individual flecks of violet, lake, viridian and ochre remain separate.
const pigment = [
  [-19, 36, 17], [14,-7,50], [36,23,-12], [54,17,-18], [-20,19,35],
  [10,31,-20], [37,-9,9], [-13,-16,13], [28,13,27], [-12,7,-18]
]
export function oil(ctx,w,h,seed,transparent=false) {
  const rand=stream(seed^0xb69701)
  const n=w*h
  const im=ctx.getImageData(0,0,w,h)
  const src=im.data
  const a=new Uint8ClampedArray(4*n)
  // Soften the drawing by a hair and interrupt the edges with dry ground.
  for(let i=0;i<n;i++){
    const x=i%w, y=(i/w)|0
    const j=i*4
    const dx=floor(.52+sin(y*.39+x*.12)*.55+sin(x*.10-y*.08)*.36+(rand()-.5)*1.2)
    const dy=floor(.5+cos(x*.276+y*.155)*.44+cos(x*.09-y*.21)*.38+(rand()-.5)*1.1)
    const k=x<4||x>=w-4||y<4||y>=h-4? j : (i+dx+dy*w)*4
    const b=k>4*w&&k<4*(n-w-1)?4*w:0
    for(let c=0;c<3;c++){
      const l=k+c
      a[j+c]=b===0?src[j+c]:.43*src[l]+.32*src[j+c]+.0625*(src[l+4]+src[l-4]+src[l-b]+src[l+b])
    }
    a[j+3]=255
  }
  const raw=new Uint8ClampedArray(a)
  const ton=new Int16Array(n)
  for(let i=0;i<n;i++) ton[i]=(a[4*i]+2*a[4*i+1]+a[4*i+2])>>2
  const scratch=new Float32Array(64)
  // Use a broken flat brush with six to sixteen bristles. Its angle follows
  // changes in local value at the scale of the brush, and turns in the flats.
  function strokes(radius,count,pressure,chroma) {
    const d=Math.max(1,radius*.46|0)
    const stride=w*d
    for(let mark=0;mark<n*count;mark++){
      const x=d+floor(rand()*(w-2*d)),y=d+floor(rand()*(h-2*d))
      const i=x+y*w,k=i*4
      const dx=ton[i+d]-ton[i-d],dy=ton[i+stride]-ton[i-stride]
      const edge=abs(dx)+abs(dy)
      const size=radius*(.47+rand()*.87)
      const width=size*(.16+.39*rand())
      const v=y/h,u=x/w
      const slant=sin(.32*x+.08*y)+cos(.37*y-.11*x)*.84
      let angle=(v<.5? 1.36 : .36)+.37*sin(u*9)+slant*.31+1.14*(rand()-.5)
      if(edge>23)angle=Math.atan2(dx,-dy)+(rand()-.5)*.7
      else if(rand()<.43)angle=PI*rand()
      const ux=cos(angle),uy=sin(angle)
      const intensity=pressure*(.46+.61*rand())*(edge>40?.73:1)
      const color=pigment[floor(rand()*pigment.length)]
      const tint=chroma*(.38+.94*rand())
      const val=(rand()+rand()-1.2)*35*chroma
      const r=raw[k]+(color[0]-6)*tint+val,g=raw[k+1]+(color[1]-6)*tint+val,b=raw[k+2]+(color[2]-5)*tint+val
      const rx=Math.ceil(abs(ux)*size+abs(uy)*width),ry=Math.ceil(abs(uy)*size+abs(ux)*width)
      const curve=(rand()-.5)*.36
      const j0=max(-ry,-y),j1=min(ry,h-1-y),i0=max(-rx,-x),i1=min(rx,w-1-x)
      for(let z=0;z<width*2+3;z++)scratch[z]=rand()*.54+.55
      for(let j=j0;j<=j1;j++){
        let m=(i+j*w+i0)*4
        for(let q=i0;q<=i1;q++,m+=4){
          const l=(ux*q+uy*j)/size
          if(abs(l)>1)continue
          const side=(ux*j-uy*q)/width+curve*l*l
          if(abs(side)>1)continue
          const tuft=scratch[((1+side)*width)|0]
          const shape=min(1,3.1-2.15*l*l-2.42*side*side)
          if(shape<=0)continue
          const f=intensity*shape*tuft
          const dry=(tuft-.8)*17+side*5
          a[m]+=(r+dry-a[m])*f
          a[m+1]+=(g+dry-a[m+1])*f
          a[m+2]+=(b+dry-a[m+2])*f
        }
      }
    }
  }
  strokes(12.2,.007,.67,.78)
  strokes(6.1,.028,.66,.83)
  for(let i=0;i<4*n;i+=4){
    a[i]=a[i]*.53+raw[i]*.47
    a[i+1]=a[i+1]*.53+raw[i+1]*.47
    a[i+2]=a[i+2]*.53+raw[i+2]*.47
  }
  strokes(4.65,.062,.72,.91)
  strokes(2.12,.072,.67,1.11)
  // The tooth of the ground catches on the high side of a broken stroke.
  for(let i=0;i<n;i++){
    const k=i*4,x=i%w,y=(i/w)|0
    if(transparent&&src[k+3]===0)continue
    const weave=sin(x*2.3+.7*sin(y*1.63))+cos(y*2.27+.8*sin(x*.39))
    const tooth=(rand()+rand()-1)*8+weave*1.75
    const impasto=i>w?min(8,max(-9,.14*(a[k+1]-a[k-4*w+1]))):0
    const value=tooth+impasto
    // Where a sharp highlight meets a shadow, pull the light back through.
    const restore=min(.39,abs(ton[i]-((a[k]+2*a[k+1]+a[k+2])>>2))*.0065)
    const red=a[k]+(raw[k]-a[k])*restore
    const green=a[k+1]+(raw[k+1]-a[k+1])*restore
    const blue=a[k+2]+(raw[k+2]-a[k+2])*restore
    src[k]=red*.99+value+3
    src[k+1]=green*.987+value+4
    src[k+2]=blue*.962+value+8
  }
  ctx.putImageData(im,0,0)
}
