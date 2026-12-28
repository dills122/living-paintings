import { brush, scumble, plane, oval, grad, rect, stroke } from './paint.js'

function sky(c, { w, horizon: h }, key, midday) {
  const r = brush(key, 41)
  const noise = scumble(key, 42)
  if(midday) rect(c,grad(c,0,0,0,h,[0,'#235884'],[.34,'#5694b3'],
    [.6,'#89bdce'],[.84,'#c5d5ce'],[1,'#f8e4c0']),0,0,w,h+1)
  else rect(c, grad(c, 0, 0, 0, h,
    [0, '#19375a'], [.33, '#3f708a'], [.58, '#87a8b2'],
    [.83, '#edcb97'], [1, '#ff9b63']), 0, 0, w, h + 1)
  const west = c.createRadialGradient(.135*w, h, .01*w, .12*w, h, .57*w)
  west.addColorStop(0, '#ffe6a4e1')
  west.addColorStop(.38, '#f5dc9e27')
  west.addColorStop(1, '#c1ddcb00')
  if (!midday) rect(c, west, 0, 0, w, h + 1)

  // Scumbled blue air, broken in long horizontal pulls.
  for (let i = 0; i < 19000; ++i) {
    const x = r()*w, y = r()*h, d = noise(x*.005, y*.047) + .58*noise(x*.016, y*.122)
    const col = d > 0 ? '#fff2c8' : '#173752'
    c.globalAlpha = .005 + .017*Math.abs(d)
    oval(c, col, x, y, (2 + 50*r()**2), .4 + 3*r(), -.011)
  }
  c.globalAlpha = 1

  // Thin shelves of cloud. The lower edge picks up the wheat-colored light.
  function shelf(x0, y0, span, depth, alpha) {
    const n = r()*120, upper = [], lower = []
    for (let i = 0; i <= span; i += 2) {
      const t = i / span
      const a = Math.sin(Math.PI*t)**.62, x = x0 + i
      const y = y0 - depth * .24 * t
      const body = noise(x*.016, n) * .44 + noise(x*.057, n)*.14 + noise(x*.19, n)*.045
      upper.push([x, y - depth*a*(.79 + body)])
      lower.push([x, y + depth*a*(.21 + noise(x*.012, n+1)*.16) + .28*r()])
    }
    c.globalAlpha = alpha
    if(midday) plane(c,grad(c,0,y0-depth*1.2,0,y0+depth*.25,[0,'#fcf0dc'],[.65,'#d0dee0'],[1,'#63859c']),...upper,...lower.reverse())
    else plane(c, grad(c,0,y0-depth*1.2,0,y0+depth*.25,[0,'#53738b'],[.56,'#948d96'],[.84,'#cc9f89'],[1,'#ffe3ad']), ...upper, ...lower.reverse())
    for(let j = 0; j < span * .75; ++j) {
      const [x, y] = lower[Math.floor(r()*lower.length)]
      c.globalAlpha = alpha*(.02 + .16*r())
      stroke(c, '#fff1c4', .5+.8*r(), [x, y+r()*3], [x + 3 + 26*r(), y+r()*2])
    }
    c.globalAlpha = 1
  }
  shelf(-.11*w, .46*h, .32*w, 12, .51)
  shelf(-.05*w, .50*h, .18*w, 4, .43)
  shelf(.48*w, .36*h, .65*w, 23, .52)
  shelf(.75*w, .42*h, .15*w, 4, .52)
  shelf(.39*w, .58*h, .46*w, 10, .40)
  shelf(.34*w, .61*h, .2*w, 3, .35)
  shelf(.20*w, .79*h, .25*w, 6, .49)
  shelf(.11*w, .825*h, .20*w, 3, .55)
  shelf(.79*w, .70*h, .38*w, 12, .64)
  shelf(-.1*w, .85*h, .16*w, 6, .4)
  for(let i=0;i<55;i++) {
    const x=r()*w, y=h*(.84+r()*.16)
    const size=r()*56
    oval(c,i%4?'#d0866a44':'#ffedc889',x,y,size,.2+r()**2*1.3)
  }
}

function silo(c, x, floor, w, h) {
  const top = floor-h
  const fill = grad(c,x,0,x+w,0,[0,'#d58a53'],[.12,'#ffe4b0'],[.32,'#f7d792'],
    [.52,'#d79258'],[.55,'#665364'],[.78,'#505062'],[1,'#333f54'])
  rect(c, fill,x,top,w,h)
  for(let y=top+3;y<floor;y+=3) rect(c,'#3c384323',x,y,w,.45)
  plane(c,'#7b4b40',[x-1,top],[x+w*.5,top-w*.255],[x+w+1,top])
  plane(c,'#dd8c53',[x-1,top],[x+w*.5,top-w*.255],[x+w*.21,top])
  rect(c,'#4c3945',x,top,w,.86)
}

function elevator(c, x, y, s) {
  c.save()
  c.translate(x,y)
  c.scale(s,s)
  // Head house, low annex and the ladder cut into the shadow face.
  for (let i = 0; i < 4; ++i) silo(c, -25+14*i, 0, 14, 45)
  rect(c, '#ecbb7e', -22, -53, 46, 6)
  rect(c, '#574d54', 20,-53,7,6)
  rect(c, '#4e3b43', -24,-54,52,1.5)
  rect(c, '#ffe2a2',-24,-54,42,.7)
  for(let i=0;i<7;++i) rect(c,'#634246',-20+i*5.9,-52,1.5,2.2)
  rect(c,'#b15131',-51,-58,21,58)
  rect(c,'#433e52',-30,-58,14,58)
  plane(c,'#ffd593',[-50,-60],[-50,-78],[-28,-78],[-28,-61],[-29,-58],[-52,-58])
  plane(c,'#985137',[-50,-62],[-29,-62],[-29,-57],[-52,-57])
  plane(c,'#78515a',[-28,-78],[-18,-78],[-18,-62],[-16,-57],[-30,-57],[-28,-62])
  plane(c,'#b64d2c',[-52,-78],[-43,-84],[-27,-78])
  plane(c,'#483a49',[-43,-84],[-32,-84],[-16,-78],[-27,-78])
  rect(c,'#ffe7b7',-52,-78,25,1)
  rect(c,'#ee9851',-51,-57,2,55)
  for(let i=0;i<3;i++) rect(c,'#5c4a4b',-46+i*5.5,-73,2.3,3)
  for(let i=0;i<2;i++) rect(c,'#362f43',-26+i*4,-73,1.7,3)
  for(let i=0;i<6;i++) rect(c,'#e698563d',-47+i*3,-56,1,48)
  rect(c,'#3a3342',-34,-44,1.9,4)
  rect(c,'#decab2',-35,-94,.8,10)
  rect(c,'#3a4850',-34.5,-94,.6,10)
  for(let i=0;i<2;i++) rect(c,'#a78e79',-25+i*2.8,-58,.6,52)
  for(let i=0;i<18;i++) rect(c,'#a78e79',-25,-58+i*2.8,3.4,.5)
  for(let i=0;i<3;i++) silo(c,35+15*i,1,15,20-i*2)
  plane(c,'#331c285c',[-17,-44],[-2,-32],[-2,0],[-17,0])
  rect(c,'#ab5940',-78,-16,35,18)
  plane(c,'#524151',[-79,-16],[-74,-24],[-34,-24],[-41,-16])
  plane(c,'#ffca82',[-86,-16],[-78,-24],[-72,-16],[-72,1],[-86,1])
  rect(c,'#3e3947',-82,-11,7,11)
  plane(c,'#652b3077',[-49,-46],[-29,-36],[-29,-23],[-49,-23])
  stroke(c,'#514555',.86,[-19,-55],[55,-21])
  stroke(c,'#514555',.82,[-19,-51],[55,-19])
  for(let i=1;i<13;i++) stroke(c,'#6a584c',.66,[-19+i*5.5,-54+i*2.48],[-19+i*5.5,-50+i*2.47])
  c.restore()
}

function copse(c, r, x, y, size, shade, rim) {
  oval(c, shade, x,y-size*.3,size*.61,size*.31)
  for(let i=0;i<11;i++) {
    const p=r()-.5
    const a=x+p*size, b=y-size*((.56+.3*r())*(1-2*p*p))
    const w=size*(.17+r()*.14)
    oval(c,shade,a,b,w,w*.95)
    if (p < -.12 || i%4===0) oval(c,rim,a-.5*w,b-.54*w,w*.38,w*.27)
    for(let k=0;k<10;k++) oval(c,shade,a+(r()-.5)*w*2,b-w*r(),.33+r()*w*.26)
  }
}

function poles(c, w, h, x0, length, count) {
  const poles = []
  for(let i=0;i<count;i++) {
    const u=i/count, t= u/(.55+u*.45)
    const x=w*(x0+length*t), y=h+(1-t)*13+5, s=1-.59*t
    rect(c,'#443335',x,y-24*s,s*1.4,25*s)
    rect(c,'#55403c',x-4*s,y-21*s,9*s,1.1*s)
    poles.push([x,y-24*s])
  }
  for(let i=1;i<poles.length;i++) {
    const [a,b]=poles[i-1], [x,y]=poles[i]
    c.strokeStyle='#4f4143bd'
    c.lineWidth=.55
    c.beginPath(); c.moveTo(a,b)
    c.quadraticCurveTo((a+x)*.5, (y+b)*.5 + (x-a)*.077,x,y); c.stroke()
  }
}

export function prairie(c, cam, key, midday=false) {
  const {w,h,horizon: y, tall} = cam
  const r=brush(key,33), n=scumble(key,39)
  sky(c,cam,key,midday)
  const distance = cam.rise / (cam.eye + 1)
  rect(c,grad(c,0,y,0,y+distance*2,[0,'#7e5447'],[.36,'#c47942'],[1,'#895234']),0,y,w,h-y)
  for(let k=0;k<3;k++) {
    const points=[[0,y+16]]
    for(let x=0;x<=w+4;x+=3) {
      const v=7*n(x*.006, k*9)+3*n(x*.012,k*11)+.9*n(x*.048,k*17)+.45*r()
      points.push([x,y-7+k*5+v])
    }
    plane(c,['#b27c69','#806470','#594e5d'][k],...points,[w+5,y+16])
  }
  for(let i=0;i<310;i++) {
    const x=r()*w
    copse(c,r,x,y+8,1+r()**3*9,'#3c3647','#bb8555a0')
  }
  const mill=w*.796
  elevator(c,mill,y+9,1+.07*tall)
  if(midday) {
    rect(c,'#ffe7b32b',mill-51,y-50,21,56)
    plane(c,'#56264366',[mill-51,y-50],[mill-30,y-50],[mill-30,y-43])
  }
  for (let i=0;i<88;i++) {
    const x = r()*w
    const radius = 5 + 13*r()**2
    if (Math.abs(x-mill)<45 || (x>w*.25 && x<w*.6)) continue
    copse(c,r,x,y+14,radius,'#212f3b','#a4793e8c')
  }
  poles(c,w,y,-.02,.41,9)
  // Long straight breaks between neighboring fields.
  const field=(color,...pts)=>plane(c,color,...pts.map(([x,dy])=>[x*w,y+dy*distance]))
  field('#ae6435',[0,.23],[.31,.16],[.78,.26],[1,.22],[1,2],[0,2])
  field('#db9e50',[0,.21],[.156,.21],[.49,.42],[0,.48])
  field('#65594a',[.39,.2],[.94,.16],[1,.19],[1,.32],[.48,.32])
  field('#74733b',[.15,.43],[.41,.34],[.85,.38],[.95,.58],[.11,.64])
  field('#a85428',[0,.53],[.55,.46],[.92,.63],[0,.81])
  field('#975732',[.94,.27],[1,.26],[1,.8],[.72,.54])
  field('#f2b455',[0,.57],[.14,.57],[.44,.87],[0,1.8])
  field('#ed9f4a',[.35,.79],[.88,.47],[1,.65],[1,2],[.44,2])
  field('#84422c',[0,1.2],[.38,.75],[.77,.89],[.95,1.4],[0,2])
  field('#deb174',[.06,2],[.13,2],[.643,.23],[.638,.23])
  field('#68452d',[.13,2],[.145,2],[.644,.23],[.643,.23])
  field('#e4b665',[0,1],[1,.69],[1,.79],[0,1.16])
  field('#84512d',[0,1.12],[1,.758],[1,.81],[0,1.18])
  for(let i=0;i<3400;i++) {
    const x=r()*w, v=y+distance*(.21+1.64*r())
    rect(c,i%3?'#6c4b3517':'#ffed941c',x,v,4+r()**3*56,.35+.7*r())
  }
  for(let i=0;i<120;i++) {
    const t=r(), x=w*t
    if(t>.155 && t<.71 || t<.098) continue
    const yy=y+distance*(.80-t*.29)
    const radius=2+10*r()**2
    plane(c,'#513333ac',[x-radius*.48,yy],[x+radius*2.72,yy+radius*.3],[x+radius*2.81,yy+radius*.18],[x+radius*.45,yy-radius*.18])
    copse(c,r,x,yy,radius,'#343c30','#e49e445e')
  }
}

