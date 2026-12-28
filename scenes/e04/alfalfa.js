import { scumble, brush, sat, mix, ease, stroke, TAU, plate } from './paint.js'

import { banks, tracks } from './irrigation.js'

const nearShade = (x,y) => ease((y-x*.14-.79)*5)

function track(r, center, size) {
  const d = (r-center)/size
  return d < -1 || d > 1 ? 0 : 1-d*d
}

// Furrows and circular tracks on the same ground plane as the wheels.
// Work back from the drawing to the field for each brush mark.
export function alfalfa(c, cam, key) {
  const {width, height, cx, scale, horizon, rise, eye, lens} = cam
  const yStart = Math.floor(scale*(horizon + rise / (eye+1.09)))
  const h = height - yStart
  const noise = scumble(key, 74)
  const seed = brush(key, 7)
  const img = c.getImageData(0,yStart,width,h)
  // Cache the three possible straw strips alongside one permanent green field.
  // The timeline supplies a different opacity at every azimuth.
  const stripH = Math.min(h,Math.ceil(scale*(horizon + rise/(eye-.91)))-yStart)
  const layers = banks.map(()=>plate(width,stripH))
  const layersCtx = layers.map(layer=>layer.getContext('2d'))
  const dry = layersCtx.map(g=>g.createImageData(width,stripH))
  const buf = img.data
  const eFar = new Float32Array(width)
  for(let j=0; j < h; ++j) {
    const depth = ((j + yStart + .5) / scale - horizon) / rise
    const y = eye - 1/depth
    const front = sat((y + 1.06) / 2.12)
    const widthAtDepth = 1/(lens*depth)
    const faint = sat(.0025 / (widthAtDepth / scale))
    const edge = 1.048
    const haze = .36 * (1 - ease((y + 1.04)*.9))
    for(let i=0, p=4*j*width; i<width; ++i, p+=4) {
      const x = ((i+.5)/scale-cx) * widthAtDepth
      const radius = Math.sqrt(x*x + y*y)
      if (radius>1.07 && y < .04) continue
      const row = x*1.08 + y*.225
      const furrow = noise(row*395, 4+y*4)
      const parallel = noise(row*66, y*5)
      const cloud = noise(x*5.1, y*4)
      const press = noise(x*94, y*137)
      const flick = seed()-.5
      const feather = .0016*press + .0029*noise(32*x,39*y) + .004*noise(15*x,15*y) + .002*flick
      const r = radius + feather
      const escape = ease((r-edge)*390)
      const farBorder = 1-ease((r-1.061)*225)
      if (y < .04 && farBorder <= 0) continue
      const shadow = .35*x + y - .878 + .004*cloud + press*.002
      const shade = .52*ease(shadow*53) + .48*ease((shadow+.048)*6.8)
      const light = .92 - .64*x - front*.56 + .05*cloud - .21*nearShade(x,y)
      const sun = sat(light - .14*ease((y-.30+.51*x)*29))
      const near = ease((y-.3)*1.3)
      let pressure = (6.5*parallel + (17*furrow + 5.5*press)*faint + 22*flick) * (.36 + front*.58) + cloud*4.5
      // Narrow, worn paths with a raised edge catching the west light.
      for(const t of tracks) {
        const center = radius + feather*.14 - t
        pressure += -32*track(center,0,.0036) + 17*track(center,.0045,.0020) -
          11*track(center,-.005,.0018) - 4*track(center,0,.010)
      }
      pressure += 3*noise(r*48, .4+y*.9) + 5*noise(row*20, y*1.3)
      const strip = Math.sin(row*31 + .12*cloud)
      pressure += (strip>0 ? 3 : -2.4) + 2*strip
      const red = 19 + 110*sun**1.6 - near*5
      const green = 52 + 94*sun - near*11
      const blue = 63 - 27*sun - near*12
      const terra = escape * .97
      let R = mix(red,189+53*sun,terra)
      let G = mix(green,118+47*sun,terra)
      let B = mix(blue,44+19*sun,terra)
      if (r>.53 && r<.89) {
        for (let b=0;b<banks.length;b++) {
          const [lo,hi]=banks[b]
          if(r<=lo || r>=hi+.008) continue
          const straw=ease((r-lo)*145)-ease((r-hi)*145)
          const rim=track(r,lo+.011,.017)+track(r,hi-.005,.017)
          const color=sat(straw*(.93+.099*cloud+.14*press-.28*rim))
          const target=dry[b].data
          const v=pressure*1.4
          target[p]   = mix(mix(205+62*sun,13,shade*.69)+v*(1.04-shade*.36),184,haze)
          target[p+1] = mix(mix(124+80*sun,20,shade*.60)+v*(.85-shade*.28),156,haze)
          target[p+2] = mix(mix(47+35*sun,38,shade*.58)+v*(.45-shade*.1),112,haze)
          target[p+3] = color*255
        }
      }
      pressure *= 1 + .4*terra
      const value = pressure + track(radius,1.043,.0035)*28
      R = mix(R,13,shade*.69) + value*(1.04-shade*.36)
      G = mix(G,20,shade*.60) + value*(.85-shade*.28)
      B = mix(B,38,shade*.58) + value*(.45-shade*.1)
      const a = y<.04 ? farBorder : 1
      buf[p] = mix(buf[p],mix(R,184,haze),a)
      buf[p+1] = mix(buf[p+1],mix(G,156,haze),a)
      buf[p+2] = mix(buf[p+2],mix(B,112,haze),a)
      if (y > .8 && escape > 0 && !eFar[i]) eFar[i] = (j + yStart)/scale
    }
  }
  c.putImageData(img,0,yStart)
  for (let i=0;i<layers.length;i++) {
    layersCtx[i].putImageData(dry[i],0,0)
    layersCtx[i].setTransform(scale,0,0,scale,0,-yStart)
  }
  // Sporadic bristle strokes, larger near the viewer.
  for (let i=0; i<49000; ++i) {
    const px=seed()*cam.w, py=horizon+(cam.h-horizon)*(.15+.85*seed())
    const m=rise/(py-horizon), x=(px-cx)*m/lens, y=eye-m
    const r=x*x+y*y
    if (r>1.096 && y < 0) continue
    const amber = r>1.096
    const value=seed()
    const shade = value<.5?'#0c233128':amber?'#ffe88c5c':y+.35*x>.885?'#76a37c26':'#d4c35540'
    const size=.94/m
    const a=seed()-.49
    const tip = [px+(a*1.7+.28)*size,py-size*(.4+seed()**2*2.2)]
    stroke(c,shade,.35+size*.22,[px,py],tip)
    if(r>.26 && r<.78) for(let b=0;b<banks.length;b++) {
      if(r>banks[b][0]**2 && r<banks[b][1]**2)
        stroke(layersCtx[b],value<.5?'#0c233128':'#ffe88c5c',.35+size*.22,[px,py],tip)
    }
  }
  // Straw fringes catch light along just the near side of the failed strip.
  for (let k=0;k<banks.length;k++) for (let i=0;i<4300;i++) {
    const bank=banks[k]
    const a=(seed()-.5)*Math.PI
    const rad=bank[i%2]+.003 + (seed()-.5)*.045
    const x=Math.sin(a)*rad, y=Math.cos(a)*rad
    const [px,py]=cam.at(x,y)
    const sz=seed()**1.3*5.1
    stroke(layersCtx[k],i%3?'#f6ca5757':'#77572b48',.6+seed()*.5,[px,py],[px+.5*sz,py-sz])
  }
  for(let i=0;i<3600;i++) {
    const x=seed()*cam.w, y=eFar[Math.floor(x*scale)]
    if (!y) continue
    const a=seed()**3 * 18+1
    const f = y+seed()*(cam.h-y+8)
    stroke(c,i%2?'#fdda6c6b':'#583a256b',.5+seed(),[x,f],[x+seed()*6-2,f-a])
  }
  return {layers,yStart, mask:plate(width,stripH)}
}

// A conic mask in screen space. Angular spacing is nonuniform in the painting.
// Projecting rays through the well keeps the emerging yellow arc aligned with
// the missing spray, even near the foreshortened back of the circle.
export function showCrop(c,cam,crop,index,straw) {
  if (!straw) return
  const src=crop.layers[index]
  const {mask,yStart}=crop
  const min=Math.min(...straw), max=Math.max(...straw)
  if (max<=.001) return
  if (max-min<.002) {
    c.globalAlpha=max
    c.drawImage(src,0,yStart)
    c.globalAlpha=1
    return
  }
  const g=mask.getContext('2d')
  const [cx,cy]=cam.at(0,0)
  const gradient=g.createConicGradient(Math.PI/2,cx*cam.scale,cy*cam.scale-yStart)
  for (let i=0;i<=straw.length;i++) {
    const t=TAU*i/straw.length
    // Positive canvas angle runs from the bottom to the left, so reverse u.
    const angle=Math.atan2(cam.lens*cam.eye*Math.sin(t),cam.rise*Math.cos(t))
    const pos=i===straw.length ? 1 : (angle<0 ? 1+angle/TAU : angle/TAU)
    gradient.addColorStop(pos,'rgba(0,0,0,'+straw[(straw.length-i)%straw.length]+')')
  }
  g.globalCompositeOperation='copy'
  g.drawImage(src,0,0)
  g.globalCompositeOperation='destination-in'
  g.fillStyle=gradient
  g.fillRect(0,0,mask.width,mask.height)
  c.drawImage(mask,0,yStart)
}

// Moisture darkens the ground in a gradually evaporating fan. A newly cleared
// bank only wets the sector that it has swept through since the repair.
export function wetPass(c,cam,signals,fault,age,key) {
  const {at}=cam
  const {bearing,sinceFlush}=signals
  const [lo,hi]=banks[fault?.bank ?? 0]
  const edge=1.046
  const water=(low,high,from,to)=>{
    if(to-from<.00001) return
    const count=Math.ceil(52*(to-from)) + 1
    c.beginPath()
    for(let i=0;i<=count;i++) {
      const a=mix(from,to,i/count)
      c.lineTo(...at(high*Math.sin(a),high*Math.cos(a)))
    }
    for(let i=count;i>=0;i--) {
      const a=mix(from,to,i/count)
      c.lineTo(...at(low*Math.sin(a),low*Math.cos(a)))
    }
    c.closePath()
    c.fillStyle='#03183118'
    c.fill()
  }
  for(let i=1;i<=7;i++) {
    const start=bearing-i*TAU*.022
    if(!fault || sinceFlush>=.154) water(.018,edge,start,bearing)
    else {
      water(.018,lo,start,bearing)
      water(hi,edge,start,bearing)
      if(sinceFlush===null) water(lo,hi,start,bearing-age*TAU)
      else water(lo,hi,Math.max(bearing-TAU*sinceFlush,start),bearing)
    }
  }
  // Narrow glancing light on freshly wet leaves, fading behind the turn.
  // Ground-anchored flecks let the water travel without the field swimming.
  c.save()
  const glint = brush(key,47)
  for(let i=0;i<490;i++) {
    const r=.053+.986*glint()
    const theta=TAU*glint()
    const back=((bearing-theta)/TAU+1)%1
    const strength=glint()
    if(back>.095 || (r>lo && r<hi && fault &&
      ((sinceFlush===null && back<age) || (sinceFlush!==null && back>sinceFlush)))) continue
    const s=cam.lens/(cam.eye-r*Math.cos(theta))
    const [x,y]=at(r*Math.sin(theta),r*Math.cos(theta))
    c.globalAlpha=Math.pow(1-back/.095,1.7)*(.22+.55*strength)
    stroke(c,i%3?'#b6e3df':'#ffeaaa',.24+s*.00032,[x,y],[x+s*.0024,y-s*.00044])
  }
  c.restore()
}
