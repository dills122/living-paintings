import {noise, clamp, mix, stream} from './paint.js'

const moonX = 541, moonY = 235

// Pigment values are mixed in display space. A broken low deck of stratus
// crosses the disc, with more strongly modelled cumulus behind it.
export function heavens(c, seed, view) {
  const {left, top, width, height} = view
  const n = noise(seed), random = stream(seed ^ 417)
  const sky = c.createImageData(width, Math.min(height, 765-top))
  const d = sky.data
  for(let j=0, p=0; j<sky.height; j++) {
    const y = j+top
    const down = clamp((y+80)/695)
    const sunset = down**4
    const hi = clamp((y+280)/510)
    for(let i=0; i<width; i++, p+=4) {
      const x = i + left
      const dx = x-moonX, dy = y-moonY
      const dist = Math.sqrt(dx*dx + dy*dy)
      const broad = 1 / (1 + (dx*dx*.73+dy*dy)/109000)
      const aura = 1 / (1 + dist*dist/11700)
      const dust = random(-1,1)
      const a = n(x*.0034, y*.0068)
      const b = n(9+x*.008 + a*.54, y*.017 + x*.0026)
      const m = n(x*.025+41, y*.052+.45*b)
      const f = n(x*.069, y*.14+b)
      const fleck = n(x*.204,y*.33)
      const wisp = b*.208+m*.122+f*.075+fleck*.039+dust*.013
      const z = y - dx*.087 + 60*a + 44*wisp
      const bank = n(x*.0021+4.1,z*.0061+6)*.62 + n(x*.0052+2.1,z*.012)*.34 + wisp
      const opening = aura*.53 + broad*.1
      const cloud = clamp((bank+.20-opening)*3)
      const rim = clamp((.125-Math.abs(bank+.13-opening))*8)
      const depth = clamp(.58 + bank*.76)
      const veil = n(x*.0055+17.3, (y+x*.069)*.044+1.32*a) + wisp*1.19
      const haze = clamp((veil-.33)*1.45) * .46
      const hair = n(x*.002,(y+12*wisp+x*.04)*.17)
      const mist = clamp(.43 + .62*down + wisp*.35)
      const shine = hi*(broad*.59+aura*.87)
      const scatter = (rim*(.49+f*.07) + .26) * shine
      const dark = cloud*depth*(1-sunset*.91)
      const mot = wisp*(8+23*cloud) + 3*fleck + dust*2
      const corona = 25/(1+Math.max(0,dist-27)**2*.0055)
      let R = 6+down*39+sunset*100 + hi*11 + shine*87
      let G = 25+down*58+sunset*57 + hi*28 + shine*100
      let B = 34+down*50+sunset*24 + hi*26 + shine*71
      R = mix(R, 18+mist*31+sunset*90+shine*12, dark)
      G = mix(G, 29+mist*38+sunset*67+shine*15, dark)
      B = mix(B, 38+mist*35+sunset*42+shine*11, dark)
      R += scatter*43 + corona + mot + sunset*17*a
      G += scatter*39 + corona*.91 + mot + sunset*13*a
      B += scatter*34 + corona*.66 + mot + sunset*11*a
      const disc = clamp((26.8-dist)*1.6 + .48*fleck)
      const crater = m*3 + f*4 + fleck*2
      R = mix(R, 255+crater, disc)
      G = mix(G, 255+crater, disc)
      B = mix(B, 222+crater, disc)
      const gauze = haze*.88 + clamp((hair+wisp*1.3-.39)*1.15) * .23
      d[p]   = mix(R, 40+68*shine+95*sunset, gauze)
      d[p+1] = mix(G, 56+75*shine+75*sunset, gauze)
      d[p+2] = mix(B, 61+66*shine+44*sunset, gauze)
      d[p+3] = 255
    }
  }
  c.putImageData(sky,0,0)
}
