import {brush, clamp, mix, tau} from './paint.js'
import {sack} from './mill.js'
import {sails,restAngle,axle} from './sails.js'
import {step} from './world.js'

export function sheet(w,h) {
  const el = document.createElement('canvas')
  el.width=w
  el.height=h
  return el
}

// The whole lattice is drawn only when the condition of its linen changes.
// A broken fringe of pigment is painted into the transparent layer itself.
export function makeWheel(seed,condition) {
  const wheel=sheet(900,900), c=wheel.getContext('2d',{willReadFrequently:true})
  sails(c,seed,condition)
  const pixels=c.getImageData(0,0,900,900), dst=pixels.data
  const src=new Uint32Array(dst.buffer.slice(0)), out=new Uint32Array(dst.buffer)
  const {r}=brush(c,seed^94578)
  for(let i=901;i<src.length-901;i++) {
    if(!(src[i] | src[i-1] | src[i+1])) continue
    if(r()<.15) out[i]=src[i+(r()>.5?900:-900)+(r()<.5?1:-1)]
    const d=r(-9,8), k=i*4
    dst[k]+=d; dst[k+1]+=d; dst[k+2]+=d
  }
  c.putImageData(pixels,0,0)
  const shade=sheet(300,300)
  const s=shade.getContext('2d')
  s.drawImage(wheel,0,0,300,300)
  s.globalCompositeOperation='source-in'
  s.fillStyle='#030711'
  s.fillRect(0,0,300,300)
  return {wheel,shade,condition}
}

export function bearing(s,reduced) {
  const parked = 35*tau/80
  return restAngle + (reduced ? parked*s.repair : s.angle)
}

export function shadows(b,rotor,s,reduced) {
  const {c,path}=b
  const angle=bearing(s,reduced)
  c.save()
  // The mill stands between the moon and the attic windows to its east.
  path([985,831,970,729,991,550,1038,352,1195,348,
    1241,573,1268,738,1426,757,1426,854,1179,868])
  c.clip()
  c.globalAlpha=.41
  c.translate(1102,454)
  c.transform(.949,.032,.17,1,0,0)
  c.rotate(angle)
  c.drawImage(rotor.shade,-451,-451,902,902)
  c.restore()
  c.save()
  path([1367,881,1438,756,1522,701,1573,596,1600,602,1600,939,1367,947])
  c.clip()
  c.globalAlpha=.59
  c.translate(1329,558)
  c.transform(1.06,.06,.21,.77,0,0)
  c.rotate(angle)
  c.drawImage(rotor.shade,-450,-450,900,900)
  c.restore()
}

export function wheel(b,rotor,s,reduced) {
  const {c,poly,line}=b
  c.save()
  c.translate(...axle)
  c.transform(.925,.032,-.02,.948,0,0)
  c.rotate(bearing(s,reduced))
  c.drawImage(rotor.wheel,-450,-450)
  if(rotor.condition==='torn') {
    // A loose herringbone seam pulling away from the broken edge.
    for(let i=0;i<5;i++){
      const x=231+29*i, y=11+i*11, t=s.elapsed*.005+i*1.22
      const p=reduced?0:Math.sin(t)*12
      const q=reduced?0:Math.sin(t+.93)*9
      poly('#554438',x,y-2,x-3,y+11,x-23+p,y+24,x-26+q,y+43,x-10+q,y+19,x+6,y)
      line('#ab8860',1.15,x,y-2,x-3,y+11,x-23+p,y+24,x-26+q,y+43)
    }
    // Start the real patch at the top edge and work down towards the tip.
    if(s.sec>930) {
      const end=mix(213,399,step(930,1154,s.sec))
      const y=6+Math.pow((end-213)/186,1.2)*48
      poly('#ac351d',210,6,end,y,end,66,214,64)
      for(let x=213;x<end;x+=6) {
        const h=6+Math.pow((x-213)/186,1.2)*48
        line('#f3c788',1.5,x,h-3,x+2,h+4)
        line('#5c201866',1,x,h+4,x+3,64)
      }
    }
  }
  c.restore()
}

export function hoisting(b,s,reduced) {
  const {c,oval,box,glow,grad,line,poly}=b
  const {lift,slew,shutter,sec,loaded}=s
  const phase=s.elapsed/1000
  const moving=reduced?0:1
  const pulley = 1310-108*slew
  const length = 322-294*lift
  const sway = moving*(.45+s.swing)*Math.sin(phase*.33+.36*Math.sin(phase*.12))
  const delta=sway*Math.min(13,length*.17)*(.14+.86*lift)
  const x=pulley+delta,y=425+length
  // The loft opens before the rope reaches the top.
  if(shutter>0) {
    glow(1204,491,115,123,[244,116,28],.38*shutter)
    c.save()
    c.globalAlpha=clamp(4*shutter)
    box('#0b1013',1170,446,51,76)
    box(grad(0,453,0,514,'#a55019','#fda839','#facc78','#994620'),1175,451,41*shutter,66)
    box('#2b1c14',1175,461,43,4)
    line('#1f1714',5,1164,523,1224,519)
    line('#bc8145',1.6,1168,521,1221,518)
    c.restore()
    if(shutter>.55) {
      const lean=step(350,383,sec)-step(395,415,sec)
      oval('#462714',1186+7*lean,478,5,6)
      poly('#3a2114',1173,514,1177,487,1184+7*lean,482,1191+7*lean,484,1196,514)
      line('#371e14',5,1188+6*lean,486,1198+9*lean,495,1205+9*lean,491)
    }
  }
  glow(1247,456,44,64,[255,145,31],.42+.09*moving*Math.sin(phase))
  oval('#17191a',pulley,424,6,8)
  oval('#766243',pulley-1,424,3)
  line('#111419',1.9,pulley-3,424,x-2,y)
  line('#2d2822',1.4,pulley+3,424,x+2,y)
  line('#d8bb845e',.9,pulley-4,425,x-3,y)
  oval('#100f11',x,y,3.5,6)
  line('#161411',2.7,x,y,x-1,y+11,x+4,y+13,x+6,y+7)
  // The sack slides off the hook into the miller's outstretched arms.
  if(loaded) {
    const tip=sec<390 ? step(372,390,sec) : 0
    const size=.83+.17*lift-.47*tip
    c.save()
    c.translate(x-tip*4,y+tip*31)
    c.rotate(sway*.056+.94*tip)
    c.scale(size,size)
    c.translate(-1309,-491)
    sack(b)
    c.restore()
    oval('#13131577',1312+(1-lift)*delta,799,22-7*lift,4-1.5*lift)
    glow(x-6,y+23,32,56,[255,163,69],.18*lift)
  }
}

