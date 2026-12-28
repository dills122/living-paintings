import {brush, tint, path, line, dab, veil, ease, clamp, blend} from './paint.js'

// The bird banks away from the blade. The long crest and the rounded
// ends of the primaries distinguish the lapwing from a passing swallow.
function lapwing(g, x, y, flight) {
  g.save()
  g.translate(x,y)
  const {scale,bank,heading,beat} = flight
  const lift = Math.sin(beat) * flight.power
  const wing = 1 - flight.power*(1 - Math.cos(beat))
  g.scale(scale*heading*flight.span,scale)
  g.rotate(bank)
  // The two wings overlap differently as the bird banks. A small chord
  // remains visible even at the midpoint of each downstroke.
  const p = (d,c,a,w) => path(g, d, c, a, w)
  // Far wing sweeps back, with a flash of the light underwing.
  g.save()
  g.transform(1, lift*0.12, -0.24*lift, 0.22+0.83*wing, 0, -0.6)
  g.rotate(0.27)
  p(`M-9 1 L-22 -12 Q-36 -20 -34 -28 Q-33 -32 -30 -31
    Q-28 -34 -24 -30 Q-22 -32 -18 -28 L-11 -21 L-6 -10 L4 1Z`,0x393b37)
  p('M-8 -1 L-20 -12 L-24 -19 L-18 -16 L-13 -19 L-7 -9 L-3 -2Z',0xb5a17f)
  p('M-7 -1 L-12 -10 L-16 -14 L-11 -16 L-6 -7Z',0x675f53)
  g.restore()
  // Broad tail and russet undertail.
  p('M4 -1 L28 2 L26 13 L8 6Z',0x323733)
  p('M8 0 L21 1 L19 11 L8 6Z',0xdacead)
  p('M4 4 L17 8 L11 8Z',0x935438)
  p('M-27 -4 Q-27 -11 -19 -11 L-10 -6 C-4 -4 9 -5 18 3 L12 8 C1 9 -9 7 -13 2 L-21 -1Z',0x2e332f)
  p('M-10 0 Q-2 -3 13 4 L8 8 Q-4 9 -10 0',0xfff4d9)
  p('M-26 -6 Q-19 -4 -15 -8 L-11 -6 L-13 -4 L-18 -2 L-21 -4Z',0xe0cca7)
  p('M-25 -7 L-36 -5 L-25 -4Z',0x272b28)
  p('M-23 -10 C-18 -12 -13 -11 -7 -19',0x282b25,0.97,1.3)
  // Rounded outer primaries on the near wing.
  g.save()
  g.transform(1-0.07*lift, 0.09*lift, 0.13*lift, 0.34+0.66*wing, 0, -1)
  p(`M-9 -3 Q-3 -10 2 -16 C10 -23 27 -36 36 -33 Q42 -32 41 -29
    Q46 -27 42 -24 Q44 -21 39 -19 Q41 -17 36 -15 L33 -13 Q27 -11 19 -10
    Q13 -9 10 -4 Q6 2 0 2Z`,0x263336)
  p('M-8 -4 L4 -16 L19 -23 L12 -16 L22 -17 L14 -12 L6 -4 L-1 -1Z',0x526159)
  p('M-3 -11 L7 -20 L18 -24 L10 -18Z',0xc1986c,0.63)
  p('M21 -25 L39 -31 L27 -24Z',0x897963,0.57)
  p('M21 -21 L39 -26 L26 -22Z',0xa18d68,0.45)
  g.restore()
  dab(g,-23,-6.5,1.15,1,0,0x171b19)
  p('M-26 -8 L-22 -10 L-19 -10',0xe8bb75,0.68,1)
  g.restore()
}

export function mower(g, x, y, action, reduced, depth) {
  const r = brush(671)
  g.save()
  g.translate(x, y)
  const p = (d,c,a,w) => path(g, d, c, a, w)
  const l = (x1,y1,x2,y2,c,w=1,a=1) => line(g,c,w,x1,y1,x2,y2,a)
  const dark = 0x302d28, pants = 0x364044
  const moving = 1 - action.stop
  const amp = reduced ? 0.15 : 1
  const phase = action.swing * Math.PI * 2
  const sweep = amp * moving * Math.sin(phase)
  const stride = amp * moving * Math.sin(2*Math.PI*action.step)
  const lift = amp * moving * Math.cos(2*Math.PI*action.step)
  const perspective = 0.765 + 0.43*ease((depth-454)/179)
  const facing = action.travel<0.415 ? -1 : 1
  const pivot = ease(Math.abs(action.travel-0.415)/0.046)
  g.scale(perspective,perspective)
  veil(g,26,1,68,9,0x493826,0.78)
  for (let i=0;i<99;i++) {
    const xx = r(-22,87)
    l(xx, r(0,4), xx+r(2,19), r(-3,4), 0x4d3b28, r(0.6,2.3),r(0.12,0.42))
  }
  g.scale(facing*(0.48+0.52*pivot),1)
  g.save()
  const leg = (rear) => {
    g.save()
    // Weight transfers to the planted boot before the following heel rises.
    const amount = rear ? 1 : -1
    const reach = 0.225*stride*amount - amount*0.251*moving
    g.translate(0,-45)
    g.transform(1,0,reach,1-Math.max(0,amount*lift)*0.115,0,0)
    g.translate(0,45)
  }
  leg(true)
  // Rear leg bearing the weight, other knee flexed toward the clutch.
  p('M-5 -49 Q8 -51 14 -45 L18 -28 L17 -24 L22 -5 L19 -1 L12 -2 L7 -21 L-2 -34Z', dark)
  p('M4 -44 L12 -42 L15 -30 L14 -27 L18 -10 L14 -14 L9 -25Z',pants)
  p('M13 -6 L22 -6 L23 1 L6 2 L7 -1 L13 -3Z',dark)
  g.restore()
  leg(false)
  p('M-7 -50 L11 -47 L7 -38 L-7 -22 L-11 -15 L-14 -3 L-22 -3 L-18 -20 L-18 -26Z',0x283333)
  p('M-8 -49 L3 -45 L-3 -33 L-13 -22 L-17 -9 L-19 -13 L-15 -26Z',0x4e5653)
  p('M-8 -48 L-5 -45 L-13 -29 L-17 -25 L-15 -32Z',0x9b8961)
  p('M-20 -9 L-12 -8 L-13 -2 L-10 1 L-31 1 L-29 -2 L-21 -4Z',dark)
  l(-20,-10,-16,-11,0xa59370,1.7)
  g.restore()
  g.translate(-2.2*sweep,-47-1.6*Math.abs(lift))
  g.rotate(-0.067*sweep)
  g.translate(0,47)
  // The distant arm, sun on a rolled sleeve.
  p('M-17 -75 Q-24 -75 -24 -67 L-30 -59 L-28 -51 L-22 -51 L-15 -67Z',0xada085)
  p('M-30 -58 L-24 -55 L-37 -43 L-39 -39 L-44 -40 L-42 -47Z',0x965c3a)
  l(-26,-66,-30,-59,0xffdf9a,2)
  l(-31,-56,-41,-46,0xe89e5f,1.6)
  // Linen, brace and folded collar.
  p('M-22 -72 Q-18 -80 -8 -81 L3 -76 Q10 -69 12 -60 L15 -52 L12 -50 L15 -46 L6 -45 L-7 -48 L-11 -54 L-14 -62Z',0x8b806b)
  p('M-20 -71 Q-19 -80 -7 -81 L0 -77 L5 -69 L7 -62 L2 -58 L6 -53 L-6 -55Z',0xd6bb87)
  p('M-17 -77 L-11 -81 L-3 -79 L-8 -77 L-1 -74 L-9 -74 L-13 -68Z',0xffe9ad)
  p('M-8 -79 Q6 -72 8 -63 L6 -47 L2 -46 Q9 -68 -12 -77Z',0x55402a)
  p('M-8 -48 Q7 -48 14 -52 L15 -47 L9 -45 L-5 -45Z',0x4c3020)
  g.save()
  g.translate(-17,-77)
  g.rotate(-0.09*moving+0.13*action.stop)
  g.translate(17,77)
  // Short neck, dark hair, cheek and hat in profile.
  p('M-30 -86 L-17 -89 L-13 -78 L-18 -72 L-23 -77 L-28 -78 L-29 -81 L-32 -82Z',0x72432a)
  p('M-29 -86 L-31 -82 L-29 -81 L-27 -78 L-25 -81 L-26 -85Z',0xce8650)
  p('M-25 -86 L-14 -88 L-15 -78 L-23 -80Z',dark)
  p('M-24 -77 L-15 -81 L-11 -78 L-19 -72 L-22 -63 L-24 -66 L-22 -72Z',0x993f23)
  l(-22,-77,-17,-79,0xf8a453,1.8)
  p('M-34 -86 L-32 -94 Q-28 -97 -21 -96 L-17 -89 L-7 -87 L-10 -85 L-26 -84 L-42 -80 L-41 -83Z',0x704723)
  p('M-33 -87 L-32 -93 Q-30 -96 -22 -95 L-20 -90 L-29 -89 L-28 -87 L-12 -88 L-38 -83Z',0xc28c45)
  l(-33,-93,-24,-96,0xffe7a4,2.4)
  l(-41,-83,-26,-88,0xffde8d,1.4)
  g.restore()
  g.save()
  g.translate(-22,-52)
  g.transform(1,0,sweep*0.39,1+0.057*sweep-0.08*(1-pivot),0,0)
  g.translate(22,52)
  // Ash snath and the silver return of the blade.
  p('M-72 -2 Q-55 -23 -39 -43 Q-22 -63 10 -66',0x493621,1,3.4)
  p('M-73 -3 Q-55 -24 -39 -44 Q-22 -64 10 -67',0xb47b3c,0.95,1.35)
  l(-15,-58,-11,-49,0x412b1f,3)
  p('M-72 -5 Q-84 0 -113 -7 Q-102 1 -71 1Z',0x454543)
  p('M-112 -7 Q-98 0 -74 0',0xffedb2,0.95,1.4)
  g.restore()
  // Near arm, grip and warm accents.
  p('M-13 -76 Q-8 -77 -4 -70 L0 -59 L-9 -57 L-15 -66Z',0x9e9481)
  p('M-14 -74 Q-8 -77 -6 -70 L-4 -61 L-10 -61 L-14 -68Z',0xe1c696)
  p('M-11 -63 L0 -64 L1 -59 L-9 -57Z',0xfce4ab)
  p('M-8 -58 L-1 -59 L-4 -53 L-11 -47 L-15 -45 L-18 -51 L-13 -52Z',0x9e6037)
  l(-8,-57,-13,-52,0xe9a763,1.9)
  dab(g,-41,-43,3.2,2.6,0.5,0x73452d)
  g.restore()
  for(let i=0;i<69;i++){
    const xx = r(-32,35), yy = r(1.4,6.1)
    l(xx,yy,xx+r(-2,4),yy-r(3,xx>21?16:6),tint(0x9f803d,r(-0.22,0.37)),r(0.47,1.7),0.78)
  }
  g.restore()
}

const tau = 2*Math.PI

// The approach, turn and dive are interpolated in three dimensions.
// The last coordinate is apparent size, smallest over the far hedge.
const circuit = [
  [0,0,0,0.33], [0.047,73,128,0.56], [0.088,124,196,0.87],
  [8/58,98,237,1], [0.26,-68,293,0.66], [0.435,-274,242,0.3],
  [0.54,-231,186,0.24], [0.72,61,282,0.43], [0.86,179,221,0.55],
  [0.94,92,109,0.45], [1,0,0,0.33]
]
function aloft(t) {
  const i = circuit.findIndex(p=>p[0]>t)
  if(i<0) return circuit.at(-1)
  if(!i) return circuit[0]
  const a=circuit[Math.max(0,i-2)], b=circuit[i-1], c=circuit[i], d=circuit[Math.min(i+1,circuit.length-1)]
  const step=c[0]-b[0], u=(t-b[0])/step
  return b.map((v,k)=>{
    const v0=(c[k]-a[k])*step/(c[0]-a[0])
    const v1=(d[k]-b[k])*step/(d[0]-b[0])
    return blend(v,c[k],ease(u)) + u*(1-u)*((1-u)*v0-u*v1)
  })
}

function arc(bird, nest, sway, wing, reduced) {
  const { t, type } = bird
  const first = type === 'rise'
  const side = first ? 1 : bird.heading
  const lift = first ? 1 : bird.height / 295
  const [,dx,dy,scale] = aloft(t)
  const a=aloft(t-0.002), b=aloft(t+0.002)
  const vx=(b[1]-a[1])*side, vy=(b[2]-a[2])*lift
  const bank=Math.atan2(vy,Math.abs(vx)+0.3)*0.29
  const beat=(wing-31/37)*tau
  const glide=1-ease((t-0.22)/0.11)*ease((0.75-t)/0.14)
  const power=reduced ? 0.14 : 1
  return { x:nest.x-41+dx*side, y:nest.y-3-dy*lift+power*(1.42*Math.sin(beat)-Math.sin(sway*tau)),
    heading:vx>0?-1:1, scale:first?scale:0.16+0.58*scale, span:0.48+0.52*ease(Math.abs(vx)/3.21),
    bank, beat, power:power*(glide*0.89+0.11) }
}

function settled(g,x,y,peck,small) {
  g.save()
  g.translate(x,y)
  g.scale(small?0.52:1,small?0.52:1)
  veil(g,1,-1,16,5,0x48311a,0.59)
  const dark = small ? 0x544433 : 0x31362f
  line(g,dark,1.2,-2,-5,-3,0)
  line(g,dark,1.1,2,-5,3,0)
  dab(g,0,-7,9,4.7,0.16,small?0xd0a95c:0xf4ddac)
  dab(g,2,-9,8.3,3,0.23,dark)
  g.translate(-6,-8)
  g.rotate(-peck)
  dab(g,-1,-3,3.6,5,0.45,dark)
  dab(g,-3,-8,3.9,3.6,0,dark)
  line(g,dark,1.55,-5,-8,-10,-7)
  if (!small) {
    line(g,dark,1.1,-3,-10,1,-16)
    line(g,0xefd5a6,1.8,-5,-7,-2,-5)
  }
  g.restore()
}

export function birds(g, {signals:s,state,time}, reduced, feather) {
  const {nest}=state
  const peck = reduced ? 0.1 : Math.pow(0.5+0.5*Math.sin(s.sway*tau),4)
  if(s.bird) {
    const b=arc(s.bird,nest,s.sway,s.wing,reduced)
    const shadowSize = 15*b.scale
    veil(g,b.x+45,nest.y+17,shadowSize*1.9,shadowSize*0.48,0x3e3521,0.23)
    feather.stamp(g,b.x-66,b.y-60,ctx=>lapwing(ctx,66,60,b))
  } else if(s.daylight>0) {
    const locate = ease((1-s.recovery)*2)
    const x=nest.x-41, y=nest.y+2+3*locate
    feather.stamp(g,x-66,y-60,ctx=>settled(ctx,66,60,peck,false))
    const r=brush(1874)
    for(let i=0;i<28;i++) {
      const a=r(-14,12)
      line(g,tint(0x96914d,r(-0.23,0.21)),r(0.65,1.64),x+a,y+4,x+a+r(-3,3),y-r(2,6),0.7)
    }
  }
  if(state.fledgedAt && s.daylight>0) {
    const distance = ease((time-state.fledgedAt)/7000000)
    for(let i=0;i<3;i++){
      const x=nest.x-10-distance*(46+i*26)+Math.sin(s.breeze*tau+i)*1.4
      const y=nest.y-8+distance*(38+4*Math.sin(i*8))
      settled(g,x,y,peck*0.75,true)
    }
  }
}

