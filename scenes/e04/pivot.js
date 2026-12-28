import { brush, grad, mix, oval, plane, rect, stroke, TAU } from './paint.js'
import { tracks, drops, closed } from './irrigation.js'
import { pool, beacon } from './light.js'

// Positions on the travelling arm are [distance from well, height, lateral offset].
// Rotate all steelwork, drops, and cast shadows about the same well head.
const axle = .016, wheelbase = .045, pipe = .076
const trackAt = [0, ...tracks, 1.031]
const sector = r => r < tracks[0] ? 0 : r < tracks[1] ? 1 : 2
const tube = r => {
  const k = sector(r)
  const t = (r - trackAt[k])/(trackAt[k+1]-trackAt[k])
  return pipe + (k === 2 ? .003*t : .0132*4*t*(1-t))
}

function assembly(cam, signals, shadow=false) {
  const {bearing,shadow:[sx,sy]}=signals
  const sin = Math.sin(bearing), cos = Math.cos(bearing)
  function point(r,z=0,d=0) {
    // Give the truss more vertical room on a narrow panel, above the wheels.
    z += Math.max(0, z - .027) * 1.17 * cam.tall
    return cam.at(sin*r + cos*d + (shadow ? z*sx : 0),
      cos*r - sin*d + (shadow ? z*sy : 0), shadow ? 0 : z)
  }
  const size = (r,d=0) => cam.lens/(cam.eye-r*cos+d*sin)
  const join = (c, col, breadth, ...points) => {
    const width = size(points[0][0])*breadth
    stroke(c,shadow?'#071826':col,Math.max(.44,width),...points.map(p => point(...p)))
  }
  const surface = (c, col, ...points) => {
    plane(c,shadow?'#071826':col,...points.map(p => point(...p)))
  }
  function visible(r,pad=.08) {
    const x=point(r)[0], margin=size(r)*pad
    return shadow || (x > -margin && x < cam.w+margin)
  }
  return {point, size, join, surface, cos, sin, shadow, bearing, visible, eye:cam.eye}
}

// Two faces and a tread belt, so the wheels narrow as the tower turns away.
function wheel(c, rig, r, offset) {
  const {point, size, cos, shadow} = rig
  const facing = cos-r/rig.eye
  const face = Math.sign(facing) || 1
  const turn = -rig.bearing*Math.round(r/axle)
  const wide = .0048 * face, near = r + wide, far = r - wide
  const s = size(r,offset)
  function rim(radius, depth, a) {
    return point(depth,axle + radius*Math.sin(a),offset + radius*Math.cos(a))
  }
  function disc(radius, depth, color) {
    const pts=[]
    for(let i=0;i<44;i++) pts.push(rim(radius,depth,TAU*i/44))
    plane(c,color,...pts)
  }
  const center = point(r,axle,offset)
  const dark = '#131c24'
  if (!shadow) {
    const [tx,ty] = point(near,0,offset)
    oval(c,'#060b17a8',tx,ty-axle*.08*s,axle*s*.83,axle*s*.24,.065)
  }
  disc(axle,far,dark)
  for(let i=0;i<32;i++) {
    const a=i*TAU/32+turn, b=a+TAU/32
    const light = Math.sin(a)*.32-Math.cos(a)*.65
    const value = light>.4?'#9d784f':light>.2?'#635442':light>-.18?'#3b3a36':'#18222a'
    plane(c, shadow ? dark : value, rim(axle,far,a),rim(axle,near,a),
      rim(axle,near,b),rim(axle,far,b))
    if(!shadow && s>1150 && i%2===0) {
      stroke(c,dark,s*.0013,rim(axle*1.02,far,a),rim(axle*1.025,r,b),
        rim(axle*1.02,near,a))
    }
  }
  disc(axle,near,dark)
  if (shadow || Math.abs(facing)<.02) return
  const [x,y]=center
  disc(axle*.94,near,grad(c,x-axle*s,y-axle*s,x+axle*s*.6,y+axle*s,
    [0,'#605041'],[.4,'#313338'],[.8,'#141c24']))
  if(s>950) {
    for (let i=0; i<22; i++) {
      const a=TAU*i/22+turn
      stroke(c,Math.cos(a)<-.32?'#c9995e77':'#080d15b8',s*.00054,
        rim(axle*.99,near,a),rim(axle*.84,near,a-.053))
    }
    const gleam=[]
    for(let j=0;j<=18;j++) gleam.push(rim(axle*.99,near,1.55+j*.071))
    stroke(c,'#d89e5f91',s*.00052,...gleam)
  }
  disc(axle*.75,near,dark)
  disc(axle*.59,near,'#b57442')
  disc(axle*.55,near,grad(c,x-axle*.58*s,y-axle*.41*s,x+axle*.4*s,y+axle*.46*s,
    [0,'#fcf0ca'],[.38,'#f9cb7e'],[.42,'#c78044'],[1,'#8e5030']))
  disc(axle*.47,near,'#462d2b')
  disc(axle*.41,near-.0008*face,'#ad4327')
  disc(axle*.20,near,'#571e19')
  disc(axle*.16,near+.0007*face,'#ca6129')
  disc(axle*.12,near+.0012*face,'#efbb69')
  if(s>1200) for(let k=0;k<6;k++) {
    const p=rim(axle*.29, near, k*TAU/6+turn)
    oval(c,'#722819',p[0]+s*.00048,p[1]+s*.00048,s*.00069)
    oval(c,'#f8cd86',...p,s*.00052)
  }
}

// Angle iron has a deep return, a painted face, and a knife of light on one edge.
function iron(c, f, r, p, q, w, side) {
  const {join,shadow} = f
  const [a,x] = p, [b,y] = q
  join(c, '#232330',w*1.28,[r,a,x],[r,b,y])
  if(shadow) return
  join(c, side?'#a33420':'#d4441e',w,[r+.0008,a,x],[r+.0008,b,y])
  join(c, side?'#f36029':'#ffad4c',w*.33,[r+.001,a,x-w*.29],[r+.001,b,y-w*.29])
  join(c,'#611f1b',w*.17,[r+.001,a,x+w*.4],[r+.001,b,y+w*.4])
}

function tower(c, rig, r) {
  if(!rig.visible(r)) return
  const {point, join, size, cos, shadow, surface} = rig
  const s = size(r)
  const front = Math.sign(cos-r/rig.eye) || 1
  const back = r - .004*front, face = r + .004*front
  const steel = '#1b2531'
  join(c,steel,.003,[back,axle,-wheelbase],[back,pipe,0],[back,axle,wheelbase])
  join(c,'#a4552f',.00084,[back,pipe,.0009],[back,axle,wheelbase+.00085])
  join(c,steel,.002,[r,.042,-.020],[r,.042,.020])
  join(c,steel,.00125,[r,.017,-.027],[r,.042,.015])
  join(c,steel,.00125,[r,.017,.027],[r,.042,-.015])
  join(c,'#e69f50',.00054,[r,.017,-.027],[r,.042,.015])
  join(c,'#edb973',.00052,[r,.017,.027],[r,.042,-.015])
  join(c,'#182632',.006,[r,axle,-wheelbase],[r,axle,wheelbase])
  join(c,'#aa3720',.003,[r,axle+.001,-wheelbase],[r,axle+.001,wheelbase])
  join(c,'#ffbf58',.00087,[r,axle+.0021,-wheelbase],[r,axle+.0021,wheelbase])
  for (const sign of (rig.sin>0 ? [1,-1] : [-1,1])) {
    iron(c,rig,face,[axle,sign*.033],[pipe,0],.0046,sign===1)
    iron(c,rig,face,[axle+.0015,sign*.023],[.031,sign*.021],.0021,sign===1)
    wheel(c,rig,r,wheelbase*sign)
  }
  iron(c,rig,face,[.042,-.017],[.042,.017],.0028,false)
  surface(c,'#76231d',[face,.053,-.009],[face,.067,-.003],[face,.067,.003],[face,.053,.009])
  surface(c,'#df4821',[face,.053,-.009],[face,.067,-.003],[face,.067,.001],[face,.053,.002])
  surface(c,'#98301e',[face,.059,-.0054],[face,.072,-.002],[face,.072,.003],[face,.064,.005])
  surface(c,'#f15323',[face,.059,-.0054],[face,.072,-.002],[face,.072,-.0001],[face,.061,.0002])
  if (!shadow) {
    for (const vx of [-1,1]) {
      for(const [h,d] of [[.043,.013],[.055,.004],[.018,.029]]) {
        oval(c, '#441f1f', ...point(face,h,vx*d), s*.00092)
        oval(c, '#eba359', ...point(face,h+.00032,vx*d-.00012), s*.0005)
      }
    }
    // Armature, cable loop, and the little galvanized junction box.
    const [x,y] = point(face,.036,-.007)
    const w = s*.0068
    stroke(c,'#151c29',s*.00083,point(face,.061,-.001), point(face,.048,-.007),[x,y])
    stroke(c,'#182329',s*.00137,point(face,.042,-.003),[x+w*.6,y+w*1.76],point(face,axle,-.003))
    stroke(c,'#d67d3f',s*.00049,point(face,.042,-.0036),[x+w*.53,y+w*1.76],point(face,axle,-.0036))
    rect(c,'#1e2d35',x,y,w*1.35,w*1.55)
    rect(c,'#baad8a',x,y,w,w*1.41)
    rect(c,'#f5d99b',x,y,w*1.24,w*.18)
    plane(c,'#5f5354aa',[x,y+w*.18],[x+w,y+w*.18],[x+w,y+w*.95],[x,y+w*.31])
    rect(c,'#855438',x+w*.14,y+w*.26,w*.44,w*.16)
    rect(c,'#786648',x+w*.7,y+w*.5,w*.15,w*.58)
    join(c,'#14212a',.0011,[face,.017,-.024],[face,.009,-.018],[face,.009,-.01],[face,.014,0])
  }
}

function well(c, f) {
  const {join,surface} = f
  surface(c,'#233340',[-.025,.001,-.023],[-.025,.001,.023],[.025,.001,.023],[.025,.001,-.023])
  for(const x of [-1,1]) {
    for(const y of [-1,1]) {
      join(c,'#172630',.0036,[.022*x,0,.021*y],[0,pipe,0])
      join(c,'#ffe5a4',.0012,[.022*x,.001,.021*y-.0009],[0,pipe,-.0009])
    }
    join(c,'#322a2a',.002,[.016*x,.023,-.015],[.016*x,.023,.015])
  }
  join(c,'#28303b',.009,[0,.006,0],[0,pipe,0])
  join(c,'#cf5c2b',.0045,[0,.006,-.002],[0,pipe,-.002])
  join(c,'#ffb961',.0018,[0,.006,-.003],[0,pipe,-.003])
  join(c,'#172331',.004,[0,pipe,0],[0,pipe+.013,0])
  join(c,'#f3b060',.0017,[0,pipe,-.001],[0,pipe+.013,-.001])
}

// Paired undertrusses. The bowed pipe bears down on a more shallowly
// suspended chord. Each bay gets four inverted pairs of struts.
function span(c,f,k) {
  const {join,point,size,shadow}=f
  const a=trackAt[k], b=trackAt[k+1]
  const breadth = b-a
  if(k<2) {
    for (const side of [1,-1]) {
      let last=[a,pipe,0]
      for(let j=1;j<=5;j++) {
        const u=j/5, curve=4*u*(1-u)
        const r=a+breadth*u
        const low=[r,pipe-.0145*curve, .009*side*curve]
        join(c,'#192c35',.00145,last,low)
        if(!shadow) join(c,'#e8b970',.00054,[last[0],last[1]+.00054,last[2]],[r,low[1]+.00054,low[2]])
        if(j<5) {
          for(const half of [-1,1]) {
            const t=r+half*breadth*.065
            join(c,'#162432',.00117,low,[t,tube(t),0])
            if(!shadow) join(c,side===1?'#a99e77':'#fce1a3',.00053,
              [r,low[1],low[2]-.0005],[t,tube(t),-.0005])
          }
          if(side===1) join(c,'#1e2a30',.00084,low,[r,low[1],-low[2]])
        }
        last=low
      }
    }
  }
  const profiles = shadow ? [[.0016,-.0016,'#0c1a24']] : [
    [.0028,-.0034,'#111f2b'], [.0026,-.0021,'#44515a'], [.0026,-.0002,'#c1834e'],
    [.0024,.00031,'#ffedc8'], [.0023,.00165,'#fff7d6'], [.0024,.00193,'#645d4b']
  ]
  for(const [top,bot,col] of profiles) {
    const up=[],low=[]
    for(let j=0;j<=30;++j) {
      const r=a+j*breadth/30
      up.push(point(r,tube(r)+top))
      low.push(point(r,tube(r)+bot))
    }
    plane(c,col,...up,...low.reverse())
  }
  if(shadow) return
  const n=k===2?2:9
  for (let j=0;j<n;j++) {
    const r=a+j*breadth/n
    const z=tube(r)
    join(c,'#24313b',.0017,[r,z-.003,0],[r,z+.0028,0])
    join(c,'#d4c284',.00064,[r,z+.0001,0],[r,z+.0026,0])
    const wire=[]
    for(let i=0;i<=10;i++) {
      const dr=r+(i/10)*breadth/n
      wire.push(point(dr,tube(dr)+.002-4*(1-i/10)*(i/10)*.005,-.002))
    }
    stroke(c,'#171f29',Math.max(.42,size(r)*.00048),...wire)
  }
}

function end(c, f) {
  const {join,point,surface,size,shadow} = f
  const a=tracks[1], last=trackAt[3]
  if(!f.visible(a,.18)) return
  // Cantilever stays, service mast, and pressure valve.
  const top=pipe+.036
  join(c,'#192332',.0024,[a,pipe],[a,top])
  join(c,'#f0bf74',.00095,[a,pipe,-.00065],[a,top,-.00065])
  for(const side of [-1,1]) {
    const anchor=[a,top-.004,side*.006]
    join(c,'#172831',.00069,[a-.107,tube(a-.107)],anchor,[last-.003,tube(last)])
    join(c,'#f4dfac',.00032,[a-.107,tube(a-.107)+.00078],[a,top-.0033,side*.006],[last-.003,tube(last)+.0008])
    join(c,'#2a3136',.001,[a,pipe+.011],anchor,[a,top])
  }
  surface(c,'#2b2d36',[a,pipe-.003,-.005],[a,pipe+.006,-.005],[a,pipe+.006,.005],[a,pipe-.003,.005])
  surface(c,'#d64922',[a,pipe+.001,-.005],[a,pipe+.006,-.005],[a,pipe+.006,.003],[a,pipe+.001,.003])
  join(c,'#242933',.002,[last,pipe+.011],[last-.014,tube(last-.014)])
  join(c,'#f1c082',.00068,[last,pipe+.0115],[last-.014,tube(last-.014)+.0007])
  join(c,'#1d2833',.0048,[last,pipe+.003],[last,pipe+.014])
  join(c,'#78554b',.0029,[last,pipe+.004,-.0008],[last,pipe+.014,-.0008])
  join(c,'#fdb864',.00079,[last,pipe+.004,-.00196],[last,pipe+.014,-.00196])
  join(c,'#3c2a2a',.006,[last,pipe+.008],[last,pipe+.009])
  join(c,'#d5bc7f',.0059,[last,pipe+.009],[last,pipe+.0098])
  join(c,'#cf4d1f',.004,[last,pipe+.014],[last,pipe+.017,-.009])
  join(c,'#ffc76e',.0014,[last,pipe+.015],[last,pipe+.018,-.009])
  join(c,'#793620',.0047,[last,pipe+.0166,-.0072],[last,pipe+.017,-.0085])
  join(c,'#ffe498',.00116,[last,pipe+.0177,-.0072],[last,pipe+.018,-.0085])
  if(!shadow) {
    const s=size(a)
    const [ux,uy]=point(a,pipe+.004,-.005)
    plane(c,'#ffe39b',[ux,uy-s*.0009],[ux+s*.009,uy],[ux+s*.009,uy+s*.0007],[ux,uy+s*.0001])
    oval(c,'#5d2115',ux+.003*s,uy+.001*s,.00074*s)
    oval(c,'#ffc670',ux+.0029*s,uy+.00076*s,.00042*s)
    const [x,y]=point(a,top)
    rect(c,'#1c2834',x-.0024*s,y-.001*s,.0048*s,.0021*s)
    rect(c,'#ea601d',x-.0017*s,y-.0042*s,.0034*s,.0032*s)
    rect(c,'#ffcd66',x-.0014*s,y-.0041*s,.0015*s,.0028*s)
    rect(c,'#ffe8ab',x-.0016*s,y-.0045*s,.0032*s,.0007*s)
  }
}

function hose(c, f, r, i) {
  const {point, size, shadow}=f
  if(!f.visible(r)) return
  const s=size(r), z=tube(r), d=i%2?-.002:.002
  const p=point(r,z,0), q=point(r,.023,d)
  const [x,y]=q
  c.beginPath()
  c.moveTo(...p)
  c.bezierCurveTo(...point(r,z+.0085,0),...point(r,z+.006,d*2),...point(r,z-.001,d*1.6))
  c.quadraticCurveTo(...point(r,z-.008,d*.6),x,y)
  c.strokeStyle=shadow?'#162135':'#162327'
  c.lineWidth=Math.max(.5,.00079*s)
  c.stroke()
  if(shadow) return
  rect(c,'#282126',x-.001*s,y-.0032*s,.002*s,.0047*s)
  rect(c,'#bb4921',x-.0015*s,y-.0007*s,.003*s,.0018*s)
  rect(c,'#f4d39b',x-.0016*s,y+.001*s,.0032*s,.00048*s)
}

function steel(c,f) {
  const spans=[0,1,2]
  if (f.cos<0) spans.reverse()
  if (f.cos>=0) well(c,f)
  for(const k of spans) {
    if(f.cos<0) k===2 ? end(c,f) : tower(c,f,tracks[k])
    span(c,f,k)
    for(const [i,r] of drops.entries()) {
      if (sector(r)===k) hose(c,f,r,i)
    }
    if(f.cos>=0) k===2 ? end(c,f) : tower(c,f,tracks[k])
  }
  if (f.cos<0) well(c,f)
}

// The pivot and all its illumination are driven only by the supplied snapshot.
export function pivot(c,cam,key,signals,bank,shade) {
  const {dark,high}=signals
  const f=assembly(cam,signals)
  const sh=shade.getContext('2d')
  sh.setTransform(cam.scale,0,0,cam.scale,0,0)
  sh.clearRect(0,0,cam.w,cam.h)
  steel(sh,assembly(cam,signals,true))
  c.save()
  c.globalAlpha=(.53-.14*high)*(1-.83*dark)
  c.drawImage(shade,0,0,cam.w,cam.h)
  c.restore()
  if(dark>.01) {
    for(const r of [0,...tracks]) {
      const [x,y]=f.point(r,.002)
      const s=f.size(r)
      pool(c,x,y,s*.117,s*.032,dark,'#ffc4619a')
      pool(c,x,y,s*.061,s*.016,.51*dark,'#ffdf8c95')
    }
  }
  c.save()
  c.globalAlpha=1-dark*.38
  spray(c,f,key,signals,bank)
  c.restore()
  if(dark<.01) steel(c,f)
  else {
    sh.clearRect(0,0,cam.w,cam.h)
    steel(sh,f)
    sh.save()
    sh.globalCompositeOperation='source-atop'
    sh.globalAlpha=.62*dark
    rect(sh,'#0d1627',0,0,cam.w,cam.h)
    sh.restore()
    c.drawImage(shade,0,0,cam.w,cam.h)
    for(const r of [0,...tracks]) {
      const p=f.point(r,pipe+.003)
      const s=f.size(r)
      beacon(c,...p,s*.0021,dark)
      pool(c,...f.point(r,pipe-.015),s*.019,s*.026,.78*dark)
    }
    beacon(c,...f.point(tracks[1],pipe+.038),f.size(tracks[1])*.0018,dark)
  }
}

// Droplets follow a ballistic trajectory as the spray plates turn. Each
// nozzle has an independent stream of brush marks, also across the repair.
function spray(c,f,key,{clogged,wind,jets,spin,gust,sinceFlush},bank) {
  const {size, point}=f
  for (const [i,r] of drops.entries()) {
    if (!f.visible(r) || (clogged && closed(r,bank))) continue
    // A brief surge as clear water displaces the silt. The crop underneath
    // stays gold, even as that portion of the wake becomes wet again.
    const surge=sinceFlush!==null && sinceFlush<.043 && closed(r,bank)
      ? Math.sin(sinceFlush/.043*Math.PI)**2 : 0
    const ray=brush(key, 61+i*7)
    const d = i%2?-.002:.002
    const s = size(r)
    const drift=.003*wind+.0015*Math.sin(TAU*gust-i*.49)
    const spread=s*.031*(1+.65*surge)
    const [x,y]=point(r,.022,d)
    const [gx,gy]=point(r,.003,d-.003+drift)
    const wash = grad(c,x,y,gx,gy,[0,'#fffbdd88'],[.53,'#faffee43'],[1,'#cedfd51a'])
    c.save()
    c.translate(gx,gy)
    c.scale(1,.32)
    const halo = c.createRadialGradient(0,0,0,0,0,spread*1.16)
    halo.addColorStop(0,'#fff8d783')
    halo.addColorStop(.42,'#eff2dc56')
    halo.addColorStop(1,'#ebeeda00')
    oval(c,halo,0,0,spread*1.16)
    c.restore()
    const side = spread*.78
    c.beginPath()
    c.moveTo(x,y)
    c.quadraticCurveTo(x-side*.52,y+spread*.06,gx-side,gy)
    c.lineTo(gx+side,gy)
    c.quadraticCurveTo(x+side*.44,y+spread*.13,x,y)
    c.fillStyle=wash
    c.fill()
    const jetsCount=s>950 ? 17 : 10
    for(let j=0;j<jetsCount;++j) {
      const a=TAU*((j+ray()*.5)/jetsCount+spin)
      const reach=(.020+ray()*.016)*(1+.63*surge)
      const dx=Math.cos(a)*reach, dr=Math.sin(a)*reach*.76
      const up=ray()*.014+.018*surge
      const flow=t=>point(r+t*dr,.0215*(1-t*t)+t*(1-t)*up,d+t*dx+(drift-.003)*t*t)
      const fall=.38+ray()*.38
      c.beginPath()
      c.moveTo(...flow(0))
      c.quadraticCurveTo(...flow(fall*.17),...flow(fall))
      c.strokeStyle=j%4?'#f9f6da66':'#fffbe99e'
      c.lineWidth=Math.max(.39,s*.00032)
      c.stroke()
      c.beginPath()
      for(let k=0;k<6;k++) {
        const t=mix(fall,1,(ray()+jets)%1)
        c.moveTo(...flow(t))
        c.lineTo(...flow(t+.018+ray()*.045))
      }
      c.strokeStyle=j%2?'#ffffebac':'#f0fbf158'
      c.lineWidth=.29+.00026*s*ray()
      c.stroke()
    }
    c.beginPath()
    for(let j=0;j<(s>1000?113:48);j++) {
      const u=ray()-.5, v=ray()+ray()-1
      const [ax,ay]=point(r+v*.021,.002+((ray()+jets)%1)**2*.012,d+u*.072*(1+.47*surge)+drift)
      const sz=.26+ray()*.00029*s
      c.rect(ax,ay,sz*1.6,sz*1.1)
    }
    c.fillStyle='#faf5d991'
    c.fill()
  }

  const head=trackAt[3]
  if(!f.visible(head,.20)) return
  const ray=brush(key,139)
  const breathe=1+.044*Math.cos(TAU*gust)+wind*.062
  const detail=size(head)>1300
  for(let k=0;k<(detail?56:29);++k) {
    const a=ray()-.5
    const range=(.08+ray()*.064)*breathe
    const up=.059+ray()*.072
    const flow=t=>point(head+t*a*.032,pipe+.019+up*t-(up+pipe+.015)*t*t,-.009-range*t)
    const line=[]
    for(let h=0;h<=24;h++) line.push(flow(h/24))
    stroke(c,k%4?'#ffffe520':'#fffcde4f',Math.max(.39,.00047*size(head)),...line)
    c.beginPath()
    for(let j=0;j<(detail?29:16);j++) {
      const t=.12+((ray()+jets)%1)*.89
      const [x,y]=flow(t)
      const m=t*t*size(head)*.027
      const sz=.36+ray()*.92
      c.rect(x+(ray()-.5)*m,y+(ray()-.5)*m,sz,sz*.89)
    }
    c.fillStyle=k%3?'#fffad481':'#ffffffbb'
    c.fill()
  }
}
