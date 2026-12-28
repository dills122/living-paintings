import { courseOrder } from './world.js'
import { waterline, homesteads } from './tideline.js'

// All coordinates are in the 1280 × 800 panel. Paint on a double-size ground.
export function paint(seed, extended=false) {
  const board = document.createElement('canvas')
  const top=extended?800:0, bottom=extended?760:0
  const S = extended?1:2, W = board.width = 1280*S, H = board.height = (800+top+bottom)*S
  let c = board.getContext('2d', {alpha:false,willReadFrequently:true})
  c.scale(S,S)
  c.translate(0,top)
  c.lineCap='round'
  c.lineJoin='round'
  const {cos,sin,hypot,floor,abs,min,max,PI,exp,pow,sqrt,atan2} = Math
  const TAU=PI*2
  let k=seed
  function roll() {
    k=(Math.imul(k,1664525)+1013904223)>>>0
    return k/4294967296
  }
  const r=(a,b)=>a+(b-a)*roll()
  const j=(v=1)=>r(-v,v)
  const choose=a=>a[floor(roll()*a.length)]
  const mix=(a,b,t)=>a+(b-a)*t
  const sat=t=>min(1,max(0,t))
  const ease=t=>t*t*(3-2*t)
  const ink='#281e19', sepia='#462c1d', straw='#e3ba72', flake='#f5e5be'
  const palette=new Map()
  function unpack(hex) {
    if(!palette.has(hex)) {
      let n=parseInt(hex.slice(1),16)
      palette.set(hex,[n>>16, n>>8 & 255, n & 255])
    }
    return palette.get(hex)
  }
  function blend(a,b,t) {
    const A=unpack(a), B=unpack(b)
    return '#'+(16777216+floor(mix(A[0],B[0],t))*65536+floor(mix(A[1],B[1],t))*256+floor(mix(A[2],B[2],t))).toString(16).slice(1)
  }
  function wash(y1,y2,...colors) {
    let g=c.createLinearGradient(0,y1,0,y2)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    return g
  }
  function rect(col,x,y,w,h) { c.fillStyle=col;c.fillRect(x,y,w,h) }
  function oval(col,x,y,a,b=a,angle=0) {
    c.beginPath(); c.ellipse(x,y,a,b,angle,0,TAU); c.fillStyle=col; c.fill()
  }
  function path(pts,close) {
    c.beginPath();c.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    if(close)c.closePath()
  }
  function poly(col,...p) {path(p,true);c.fillStyle=col;c.fill()}
  function line(col,width,...p) {path(p,false);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  function stroke(col,width,p) {c.strokeStyle=col;c.lineWidth=width;c.stroke(new Path2D(p))}
  function shape(col,p) {c.fillStyle=col;c.fill(new Path2D(p))}
  function local(x,y,s,fn,flip=1,rot=0) {
    c.save();c.translate(x,y);c.rotate(rot);c.scale(s*flip,s);fn();c.restore()
  }
  function clip(coords,fn) { c.save();path(coords,true);c.clip();fn();c.restore() }
  function alpha(v,fn) {c.save();c.globalAlpha*=v;fn();c.restore()}
  function rough(points,grain=1.5,step=5) {
    const a=[]
    for(let i=0;i<points.length;i+=2) {
      let x=points[i],y=points[i+1],xx=points[(i+2)%points.length],yy=points[(i+3)%points.length]
      let m=max(1,floor(hypot(xx-x,yy-y)/step))
      a.push(x,y)
      for(let t=1;t<m;t++)a.push(mix(x,xx,t/m)+j(grain),mix(y,yy,t/m)+j(grain))
    }
    return a
  }
  const samples=Float32Array.from({length:65536},roll)
  function noise(x,y) {
    const a=floor(x), b=floor(y), u=ease(x-a), v=ease(y-b), l=(b<<8)+a
    return mix(mix(samples[l&65535],samples[(l+1)&65535],u),
               mix(samples[(l+256)&65535],samples[(l+257)&65535],u),v)
  }
  function fbm(x,y,n=6) {
    let a=0,g=0.53
    for(let i=0;i<n;i++){
      a+=g*noise(x,y)
      const u=2*x+0.42*y; y=2*y-0.42*x+11;x=u;g*=0.49
    }
    return a
  }
  // Light under an approaching squall, reflected down the North Sea.
  function weather() {
    const ground=c.createImageData(W,H), d=ground.data
    for(let yi=0,o=0;yi<H;yi++) {
      const y=yi/S-top
      for(let xi=0;xi<W;xi++,o+=4) {
        let x=xi/S, a,b,h
        const horizon=151, sun=exp(-((x-795)**2)/113000)
        if(y<horizon) {
          let v=y/horizon
          const yy=y<0?y/(1-y*.0012):y
          let n=fbm(x/223+31,yy/65+6), m=fbm(x/152+88,yy/24+n*2.3,6)
          let bank=(1-v)**1.45+0.65*n+0.64*m-0.49-0.45*sun
          let t=sat((n-0.28)*2+v*.35+sun*.28)
          let light=pow(sat(v*.54+sun*.59),2)
          a=120+63*t+62*light;b=139+45*t+39*light;h=146+32*t-19*light
          const under=sat(bank*3.8)
          let storm=sat(n*1.7+m-.75)
          a=mix(a,171-109*storm,under);b=mix(b,159-88*storm,under);h=mix(h,135-61*storm,under)
          if(y<0) {
            let f=sat(-y/670),v=fbm(x/570+8,y/450+n*.4)
            let l=sat((.69-v)*4)*.6*sat(-y/290)
            a=mix(a,167+24*n,l)*(1-.38*f)
            b=mix(b,177+13*n,l)*(1-.31*f)
            h=mix(h,176+6*n,l)*(1-.24*f)
          }
          let blush=sat((fbm(x/120,y/13,4)-.48)*4)*sat(1-abs(y-125)/37)
          a+=blush*13;b-=blush*16;h-=blush*28
        } else {
          let dist=y-horizon, z=sqrt(dist+2)
          let n=fbm(x/115,y/26,4), m=noise(x/(z*1.4),y/(z*.185)+x*.002)
          let gleam=exp(-((x-800+dist*.26)**2)/(30000+dist*90))
          let light=sat(.63+gleam*.43+n*.73+m*.15-.65-dist/410)
          a=50+163*light;b=73+133*light;h=73+103*light
        }
        d[o]=a;d[o+1]=b;d[o+2]=h;d[o+3]=255
      }
    }
    c.putImageData(ground,0,0)
    for(let i=0;i<14500;i++) {
      const x=r(0,1280),v=r(0,1),y=151+v*v*649,z=.19+v*1.3
      let col=choose(['#fff4ce30','#fff4ce24','#fff3d31e','#19262230','#2c383420'])
      line(col,z*r(.22,1.5),x,y,x+r(2,23)*z,y+j(z))
    }
    for(let i=0;i<1500;i++) {
      let x=795+j(220)*roll()+j(95),y=r(150,260)
      line('#ffedb963',r(.4,1.1),x,y,x+r(1,12),y+j(.45))
    }
  }
  function shores() {
    for(let i=0;i<4;i++){
      let q=[],col=['#aaa795','#939587','#788577','#606b5e'][i]
      for(let x=-5;x<=1290;x+=2){
        let y=148+i*6+(noise(x/315,i*9)-.37)*49+(noise(x/42,i+8)-.5)*8+j(1.4)
        y+=55*exp(-((x-820)**2)/70000)+i*x*.006
        q.push(x,min(y,151+i*6))
      }
      poly(col,...q,1290,151+i*6,-5,151+i*6)
      for(let t=0;t<q.length;t+=2) {
        let x=q[t],y=q[t+1]
        if(y>149+i*6)continue
        let height=r(.5,5)
        rect(col,x,y-height,2,height+1.5)
        if(roll()<.045){
          rect(col,x-1,y-height-4,3,6)
          poly(col,x-1,y-height-4,x+.5,y-height-r(5,14),x+2,y-height-4)
        }
        if(roll()<.22)line('#eee6c534',.6,x,150+i*6,x+8,150+i*6)
      }
    }
    // Long spit and roadstead far behind the ring
    poly('#6b6e57',...rough([0,168,210,159,360,177,526,182,632,198,452,195,330,208,0,224],2,7))
    poly('#b09765',...rough([0,183,169,177,292,183,355,195,147,196,0,217],2,8))
    for(let i=0;i<420;i++) {
      let x=r(0,540),y=172+x*x/15000+j(2)
      if(roll()<.82)oval(choose(['#4b5547','#475246','#676e56']),x,y-r(2,4),r(2,6),r(2,8))
      else{
        rect('#c6ad86',x,y-5,7,6);poly('#765340',x-1,y-4,x+2,y-10,x+7,y-10,x+9,y-4)
      }
    }
    rect(wash(108,202,'#ede1bf00','#e3d2ae49','#d1bb9400'),0,108,1280,94)
  }
  function coaster(x,y,s,cloth,dir=1) {
    local(x,y,s,()=>{
      for(let i=0;i<60;i++){
        let a=j(17),v=r(2,32)
        line(roll()<.5?'#3d352834':'#ecd29840',r(.3,1.8),a,v,a+r(2,12),v+j(.5))
      }
      poly('#372b23',-25,-7,-17,-1,14,0,21,-5,25,-12,14,-8,-13,-6)
      line('#b79763',1,-20,-5,15,-5,23,-10)
      line('#392e23',1.3,2,-5,0,-60)
      line('#503421',1.2,-11,-5,-33,-13)
      line('#30281e',.6,-29,-12,0,-54,18,-9)
      line('#422f20',1,1,-48,21,-40)
      shape(cloth,'M-1 -51 Q-11 -29 -26 -14 L0 -10 Q-3 -23 -1 -51')
      shape(blend(cloth,ink,.18),'M3 -46 L20 -39 Q14 -28 15 -13 L4 -10 Q0 -22 3 -46')
      line('#ffe3ab88',1,-1,-49,-11,-27,-24,-14)
      poly('#943821',0,-59,14,-56,1,-55)
    },dir)
  }

  // The survey follows the crest clockwise from the nearer broken end.
  const near=-.105,far=5.38
  function levee(t,b=0,d=0) {
    const s=sin(t),u=cos(t), f=1+.46*s
    return [666+454*u-30*s+9*sin(6*t)+5*cos(9*t)+f*u*b,
            411+198*s+7*sin(4*t+.3)+3*sin(9*t)+f*(s*b*.52+d)]
  }
  function band(t0,t1,b,d,step=.016,wobble=0) {
    let coords=[], n=Math.ceil(abs(t1-t0)/step)
    for(let i=0;i<=n;i++)coords.push(...levee(mix(t0,t1,i/n),b+j(wobble),d+j(wobble*.5)))
    return coords
  }
  function grass(x,y,s,dark=false) {
    let tilt=j(1.7)*s
    for(let i=0;i<6;i++){
      let a=x+j(2)*s,h=s*r(1,5), dx=tilt+j(2)*s
      let col=choose(dark?['#3f361f','#2c2719','#493a1d','#89723c']:['#aa8947','#5e5223','#4b3d1e','#d7ac64'])
      line(col,.6*s,a,y,a+.28*dx,y-.63*h,a+dx,y-h)
    }
  }
  function field(col,coords,furrows=0) {
    const [a,b,d,e,f,g,h,i]=coords
    let edge=rough(coords,2.3,6)
    poly(col,...edge)
    if(furrows) {
      clip(edge,()=>{
        for(let v=.01;v<1;v+=r(.017,.04)) {
          let x=mix(a,d,v),y=mix(b,e,v)
          line(choose(['#ffe88333','#dac77b39','#36180142','#33302039']),r(.7,3),x,y,mix(x,mix(h,f,v),.5)+5,mix(y,mix(i,g,v),.5)+2,mix(h,f,v),mix(i,g,v))
        }
      })
    }
    line('#4838206f',1.8,...edge)
  }
  function polder() {
    let outline=band(near,far,0,4)
    c.save();path(outline,true)
    c.clip()
    rect('#767237',130,175,1040,465)
    field('#a88943',[350,210,615,195,433,335,229,321],1)
    field('#697039',[610,198,713,170,610,288,467,295],1)
    field('#bc8734',[680,194,864,189,788,303,603,287],1)
    field('#999747',[846,221,1070,224,932,317,790,311],1)
    field('#736026',[398,316,772,275,822,330,531,373])
    field('#b3a04c',[731,280,956,288,867,331,780,324],1)
    field('#b88137',[201,343,394,345,269,420,189,423],1)
    field('#656432',[373,385,481,409,332,463,209,452],1)
    field('#ab7b37',[266,458,488,436,305,528,184,506],1)
    field('#8c944e',[566,448,873,404,933,522,628,552])
    field('#b6863e',[733,466,985,421,1049,483,813,548],1)
    field('#757333',[831,368,1080,365,1160,439,994,467],1)
    field('#8f652f',[356,530,665,479,718,616,290,627],1)
    field('#9e913e',[635,537,975,489,962,579,699,605],1)
    field('#ba8d35',[510,527,600,504,669,610,539,593],1)
    for(let i=0;i<37000;i++) {
      let x=r(180,1150),y=r(199,606)
      const n=noise(x/24,y/16)
      const col=n<.38?'#19180537':n>.65?'#ffdd8330':choose(['#ffda771c','#1a2f1c1e'])
      line(col,r(.4,3),x,y,x+r(.1,9),y+j(1.7))
    }
    for(const route of [
      [209,482,488,449,520,461,718,445,909,430,1071,394],
      [311,330,515,314,626,273,838,272,960,287],
      [695,219,628,274,570,302,503,336],
      [358,378,650,474,850,585],
      [461,387,359,381,275,407,218,417],
      [496,360,580,384,606,420,624,482,765,584]
    ]) {
      line('#514b24',6,...route)
      line('#b98e52',4.8,...route)
      line('#fee8a54c',1.5,...route)
      for(let i=2;i<route.length;i+=2)for(let m=0;m<230;m++){
        let t=roll(),x=mix(route[i-2],route[i],t),y=mix(route[i-1],route[i+1],t)
        line(choose(['#54371f66','#73573294','#e9ae6166','#4b4d2166']),r(.45,1.6),x+j(4),y+j(4),x+2+j(4),y+j(3))
      }
    }
    // Ochre alluvium exposed between tides. The embankment and old wrack
    // line stay registered to the land, even after the water recedes.
    const wet=waterline(.96), marsh=waterline(.62),bed=waterline(.27)
    poly('#604a2f45',...wet)
    poly('#62422661',...marsh)
    poly('#726044',...bed)
    clip(wet,()=>{
      for(let i=0;i<15600;i++) {
        const x=r(327,1098),y=r(256,565),n=noise(x/22,y/7)
        line(n<.38?'#28190c50':n<.56?'#d294442b':'#eaca873b',r(.55,2.4),x,y,x+r(1,13),y+j(1.3))
      }
    })
    for(let [boundary, tone] of [[wet,'#36271390'],[marsh,'#b5a56b98'],[bed,'#755331ab']]){
      line(tone,2,...boundary)
      for(let i=0;i<boundary.length;i+=2) {
        let x=boundary[i], y=boundary[i+1]
        if(x<971 && roll()<.31)grass(x,y,.68,true)
      }
    }
    c.restore()
  }
  function dike() {
    // A black reflected lip, followed by a grass bank and two rutted tracks.
    const strip=(color,a,b,d,e,jit=.5)=>poly(color,...band(near,far,a,b,.012,jit), ...band(far,near,d,e,.012,jit))
    strip('#1f211a98',-46,28,49,30,4)
    strip('#392c1a',-42,24,45,24,3)
    strip('#6f652f',-39,20,42,17,3)
    strip('#524224',-21,2,19,2,1)
    for(let side of [-1,1]) {
      for(let i=0;i<5100;i++){
        let t=r(near,far), f=1+.46*sin(t)
        let b=r(12,48),[x,y]=levee(t,b*side,(b-12)*.65)
        let n=noise(x/26,y/16),h=noise(x/100,5)
        let shade = (cos(t)*side<0?-.13:.03) + (sin(t)*side>0?-.24:.12)
        let col=choose(n+shade<.22?['#44331e','#574323','#3e3622','#645233']:
                       n+shade<.48?['#7d6433','#766033','#514e26','#917138']:
                       h<.45?['#a7823f','#b68638','#786530','#a37b28']:['#908334','#817932','#756730','#ac954b'])
        let u=max(.01,(47-b)/30)
        line(col,r(.5,4)*f,x,y,x+r(1,7)*f,y+j(2)*f)
        if(roll()<.05*u)grass(x,y,f*.8,shade<0)
      }
    }
    strip('#57411e',-19,0,19,0,1.5)
    strip('#be8b45',-16,-1,16,-1,2)
    strip('#daac64',-13,-1,10,-1,1)
    for(let b of [-8,7]) {
      line('#856335',1.65,...band(near,far,b,-1,.02,.72))
      line('#ffda8c',.8,...band(near,far,b-2,-1,.02,.45))
    }
    for(let i=0;i<7800;i++) {
      let t=r(near,far), f=1+.46*sin(t)
      let b=j(22),[x,y]=levee(t,b,-1)
      const col=abs(b)>14?choose(['#35261894','#5b582d83','#947038c5','#a77730b6']):choose(['#58412660','#ffe49975','#ca863a80','#5c401945'])
      line(col,r(.2,1.75)*f,x,y,x+r(1,5)*f,y+j(.8)*f)
    }
    for(let t=near;t<2.69;t+=r(.006,.011)){
      let [x,y]=levee(t,45+j(2),23),f=1+.46*sin(t),h=r(6,12)*f
      if(roll()<.12)continue
      line('#2d241b',r(1.6,3)*f,x,y+2,x+j(2),y-h)
      line('#ad8151',.9*f,x+.8,y+1,x+1,y-h)
      line('#f4d29f',1,x-1,y-h,x+.7,y-h)
      line('#30291f67',2,x,y+3,x+j(3),y+h*1.5)
      if(roll()<.6)line('#e9daab9d',r(.5,1.4),x-1,y+4,x+r(3,14),y+3)
    }
  }

  // The pollarded trees and orchard hedges have separate masses of shade and foliage.
  const woods=['#5f682d','#554724','#655321','#783c18','#43451e','#7d571a','#3e4324']
  function leaves(x,y,a,b,col,s=.85) {
    const dark=blend(ink,col,.4), mid=blend(ink,col,.77), lit=blend(col,'#fac957',.34)
    oval(dark,x,y,a*.85,b*.84)
    for(let i=0;i<Math.min(a*b/(s*s)*.46,100);i++){
      let t=r(0,TAU),rad=sqrt(roll()), dx=rad*cos(t),dy=rad*sin(t)
      let xx=x+dx*a, yy=y+dy*b
      let p=dx-dy+j(.68)
      let color=p<-.3?dark:p<.44?mid:col
      oval(color,xx,yy,r(.09,.28)*a,r(.11,.27)*b,j(1))
      for(let h=0;h<5;h++){
        let u=xx+j(.22*a),v=yy+j(.22*b)
        line(p+j(.82)>.83?lit:color,r(.5,1.55)*s,u,v,u+j(s*1.7),v+j(s*1.5))
      }
    }
  }
  function tree(x,y,h,leaf=.8,color=choose(woods),lean=j(.14)) {
    const f=h/50
    oval('#1c160f77',x-h*.18,y,h*.31,h*.044,-.16)
    local(x,y,f,()=>{
      function limb(x,y,a,l,w,n) {
        let dx=sin(a)*l,dy=-cos(a)*l
        let X=x+dx,Y=y+dy,b=x+.6*dx+j(w),d=y+.61*dy
        poly('#302214',x-w,y,b-w*.72,d,X-w*.4,Y,X+w*.4,Y,b+w*.8,d,x+w,y)
        line('#896542a6',w*.35,x+w*.76,y,b+w*.56,d,X+w*.3,Y)
        if(n>0) {
          limb(X,Y,a+j(.48),l*r(.48,.86),w*.58,n-1)
          limb(b,d,a+choose([-1,1])*r(.4,.91),l*r(.53,.88),w*.47,n-1)
        }
        if(n===1&&roll()<leaf)leaves(X,Y,r(4,11),r(5,11),color,1)
      }
      limb(0,0,lean,19,1.64,4)
      if(leaf>.4)leaves(lean*22,-31,10,12,color)
    })
  }
  function hedge(x,y,xx,yy,n,h=6) {
    line('#4c4922',h*.67,x,y,xx,yy)
    for(let i=0;i<n;i++){
      let t=i/n, a=mix(x,xx,t)+j(2),b=mix(y,yy,t)+j(1)
      let s=r(.5,1.23)*h
      leaves(a,b-s*.4,s*r(.6,1.9),s*.7,choose(woods),.68)
      if(roll()<.12)tree(a,b,h*r(2,4),.28)
    }
  }
  function wicket(x,y,w,h,bright=false) {
    rect('#e4c5948a',x-.6,y-.5,w+1.5,h+1)
    rect('#241e17',x,y,w,h)
    if(bright)rect('#eda646',x+.4,y+.5,w-.7,h-.9)
    line('#a28b6e',.48,x+w/2,y,x+w/2,y+h)
    line('#967658',.4,x,y+h*.48,x+w,y+h*.48)
    line('#433325',.6,x-.8,y+h,x+w+.8,y+h)
  }
  function tile(coords,col,span,drop) {
    poly(col,...coords)
    let [a,b,d,e,f,g,h,i]=coords
    clip(coords,()=>{
      for(let v=0;v<drop;v+=2.6){
        let p=v/drop
        let x=mix(a,h,p),y=mix(b,i,p)
        let xx=mix(d,f,p),yy=mix(e,g,p)
        line('#281b0e70',.73,x,y,xx,yy)
        for(let u=0;u<span;u+=r(1.2,4)){
          let m=u/span
          let dx=mix(x,xx,m),dy=mix(y,yy,m)
          line(choose(['#301c1399','#ebcb876f','#ffc7774f','#30150545']),r(.3,1.3),dx,dy,dx+1.4,dy-1.8)
        }
      }
    })
    line('#241a14',1.3,...coords,coords[0],coords[1])
    line('#ebb872',.8,...coords.slice(0,4))
  }
  function cottage(x,y,s,dir=1,wall='#ddb77b',roof='#9a4224',lit=false) {
    local(x,y,s,()=>{
      oval('#2c221697',-6,0,30,4,-.1)
      poly(blend(wall,ink,dir===1?.46:.21),-22,-25,10,-19,10,1,-22,-4)
      poly(blend(wall,ink,dir===1?.08:.42),9,-19,18,-39,28,-24,28,-4,9,1)
      poly('#2b1e16',-23,-23,10,-17,11,-15,-24,-20)
      for(let i=0;i<80;i++) {
        let X=r(-20,26),Y=r(-18,-4)
        line(choose(['#ffe8a657','#4a201c46']),.75,X,Y,X+r(.8,3),Y)
      }
      line('#31251a',1.2,-22,-4,10,1,28,-4,28,-22)
      line('#211a14',1.1,10,0,10,-19)
      rect('#281e14',-6,-14,6,13)
      line('#988266',.75,-4,-11,-4,-2)
      wicket(-17,-15,4,6,lit);wicket(3,-12,3,5)
      wicket(17,-24,3.7,6);wicket(20,-14,4,6,lit)
      tile([-13,-44,19,-40,9,-17,-26,-23],roof,32,24)
      line('#3e2717',2,9,-16,19,-40,30,-23)
      line(straw,1,10,-17,19,-39,30,-24)
      if(roll()<.75) {
        rect('#573323',-8,-48,5,14)
        rect('#ac7047',-5,-48,2,13)
        rect(ink,-9,-49,7,2)
        rect(straw,-8,-49,6,.6)
      }
      if(roll()<.4) {
        poly('#352215',-18,-21,-12,-33,-8,-36,-6,-32,-8,-23)
        poly('#9d6939',-18,-21,-12,-31,-8,-22)
        wicket(-13,-27,2.5,4,true)
      }
    },dir)
  }
  function church(x,y,s) {
    local(x,y,s,()=>{
      oval('#201709a6',-6,3,83,8)
      // Choir, side aisle and buttresses
      poly('#aa8560',5,-50,78,-48,78,-10,5,0)
      poly('#dec290',77,-10,77,-46,88,-65,99,-50,99,-15)
      tile([14,-74,88,-66,75,-39,4,-45],'#53534a',69,29)
      wicket(84,-46,5,14);wicket(91,-46,4,14)
      for(let n=0;n<5;n++){
        let a=18+12*n
        rect('#513321',a,-38,2.6,32-n)
        rect('#dbb77d',a+2,-38,2,34-n)
        rect('#201e1b',a+6,-32,4,16)
        oval('#211d17',a+8,-32,2,4)
        line('#a78558',.65,a+8,-33,a+8,-16)
      }
      tile([9,-32,73,-31,64,-21,-1,-21],'#4c423c',64,11)
      for(let n=0;n<5;n++)wicket(8+12*n,-17,4,7)
      // Square tower and a slender lead spire against the sky
      poly('#805239',-25,0,-25,-98,1,-94,1,2)
      poly('#c08450',1,2,1,-94,19,-99,19,-4)
      for(let i=0;i<550;i++) {
        let X=r(-25,17),Y=r(-94,0)
        line(choose(['#facc8185','#341c1669']),r(.4,1.2),X,Y,X+2,Y)
      }
      for(let X of [-25,-3,14]){
        let edge=X===-25
        poly('#50301f',X,-92,X+3,-93,X+3,0,X-3,2)
        poly(edge?'#a3704a':'#e0b981',X+3,-90,X+5,-91,X+6,-1,X+3,1)
      }
      for(let Y of [-29,-65,-92]) {
        line('#432c1c',2,-27,Y-3,0,Y,20,Y-4)
        line('#e2ba7f',1.8,-26,Y-5,0,Y-2,19,Y-6)
      }
      for(let X of [-19,-11,5,11]) {
        rect('#35231a',X,-83,4,13)
        oval('#312016',X+2,-83,2,4)
        line('#d8b78a',.7,X,-86,X,-70)
      }
      oval('#463221',-11,-48,7,7.6)
      oval('#d3ab63',-11,-48,5.5,6)
      line('#432716',1,-15,-52,-11,-48,-10,-53)
      poly('#211d19',-29,-98,-14,-112,-5,-169,4,-112,24,-99,0,-92)
      poly('#50524b',0,-93,-5,-169,3,-115,24,-99)
      line('#ffdda3',.85,-5,-168,4,-113,23,-99)
      for(let X of [-26,0,19]) {
        poly('#2e2921',X-3,-98,X,-115,X+3,-98)
        oval(straw,X,-115,.85)
      }
      line(ink,.85,-5,-182,-5,-161)
      oval('#825723',-5,-168,2)
      line('#3a251a',.82,-10,-177,1,-177)
      poly('#47311e',-4,-181,5,-179,3,-182,9,-180,8,-177,-4,-178)
    })
  }
  function mill(x,y,s) {
    local(x,y,s,()=>{
      oval('#44362278',-11,0,27,4,-.1)
      for(let a of [-1,1]) line('#302317',4,17*a,0,-10*a,-28)
      line('#503921',5,0,0,0,-32)
      poly('#392e21',-17,-19,-16,-53,3,-63,17,-58,18,-23,1,-15)
      poly('#775339',1,-15,0,-51,17,-58,18,-23)
      for(let i=0;i<9;i++)line('#c59a60',.65,2,-19-4*i,17,-25-4*i)
      poly('#473522',-20,-52,-8,-68,9,-72,21,-57,0,-50)
      line('#daaf6c',1,8,-72,21,-57,0,-50)
      wicket(-12,-33,6,9)
      line('#302217',2,17,-39,45,-1)
    })
  }
  function sails(rotation) {
    local(755,277,.86,()=>{
      for(let q=0;q<4;q++){
        local(-6,-51,1,()=>{
          poly('#a48a5b',1,-45,11,-45,10,-19,2,-10)
          poly('#debd82',1,-44,10,-44,10,-23,1,-23)
          for(let i=0;i<9;i++)line('#62482e',.8,0,-45+3*i,11,-45+3*i)
          line(ink,1.95,0,0,0,-48)
          line('#422b1c',1,11,-46,10,-19)
        },1,q*PI/2+.58+rotation)
      }
      oval('#241912',-6,-51,3.7);oval('#bd9256',-5,-52,1.7)
    })
  }
  function hamlet() {
    hedge(602,277,776,283,25,4)
    hedge(878,315,788,310,14,4)
    hedge(484,304,663,282,24,5)
    for(let i=0;i<4;i++)cottage(603+i*31,277+j(3),r(.48,.69),-1,'#b69a65',i%2?'#663723':'#3c3523')
    mill(755,277,.86)
    tree(800,277,36,.53)
    hedge(509,306,533,322,8,5)
    for(let i=0;i<11;i++)tree(r(333,546),r(292,348),r(37,86),r(.3,1))
    cottage(500,327,.9,1,'#c48953','#4c3927')
    church(423,351,1.12)
    tree(367,365,77,.34)
    for(let i=0;i<9;i++){
      let x=r(289,484),y=r(361,396)
      tree(x,y,r(21,56),.93)
    }
    cottage(556,352,.85,-1,'#dbb787','#61301d')
    cottage(518,370,1.12,1,'#e3c594','#953719',true)
    cottage(451,375,.86,-1,'#bc774e','#594227')
    cottage(403,369,1,-1,'#dfc79b','#955034')
    cottage(334,393,.95,1,'#c7996b','#73422a')
    tree(462,393,53,.12)
    cottage(388,404,.9,1,'#c9935c','#513c26')
    // The easternmost cottage is painted against the current water line.
    tree(531,412,44,.27)
    hedge(262,416,318,390,12,5)
    hedge(327,454,414,440,11,5)
    tree(290,418,55,.95)
    tree(314,416,48,.26)
    cottage(351,435,.83,-1,'#b68658','#402d1b')
    tree(344,451,39,.9)
    tree(381,458,31,.38)
    hedge(649,532,852,505,24,6)
    hedge(982,459,1029,458,8,5)
    tree(986,469,47,.12)
    tree(955,474,42,.52)
    cottage(790,481,1.14,1,'#d2ac77','#65301d')
    cottage(854,489,.86,-1,'#cca069','#3d3223')
    tree(830,496,55,.6)
    hedge(817,495,886,481,9,6)
    tree(722,533,47,.22)
  }

  function fence(x,y,xx,yy,n,f=1) {
    let last
    for(let i=0;i<=n;i++){
      const t=i/n,u=mix(x,xx,t),v=mix(y,yy,t)+j(f*.6),l=j(2)*f,h=r(6,11)*f
      if(last) {
        line('#392516',1.24*f,last[0],last[1],u+l,v-h*.68)
        line('#98663b',.67*f,last[0],last[1]+3*f,u+l,v-h*.68+3*f)
      }
      line('#312316',1.98*f,u,v,u+l,v-h)
      line('#c3985a',.6*f,u+f,v,u+l+f,v-h)
      last=[u+l,v-h*.68]
    }
  }
  function rubble(x,y,s,dark=false) {
    let w=r(.8,1.8)*s,a=j(.68)*s
    let col=choose(dark?['#4c3830','#63503a','#352f23','#664c36']:['#a78054','#90755b','#685649','#9e876c','#a28f76','#736557'])
    oval('#160f09a8',x-s*.47,y,w*1.35,s*.39,-.08)
    poly(blend(col,ink,.42),x-w,y-s*.35,x-w*.54,y-s*1.17,x+a,y-s*1.4,x+w,y-s*.75,x+w*.8,y-s*.12,x,y+s*.13)
    poly(col,x+a,y-s*1.4,x+w,y-s*.75,x+w*.8,y-s*.12,x+s*.2,y-.03*s)
    poly(blend(col,flake,.35),x-w*.54,y-s*1.17,x+a,y-s*1.4,x+w,y-s*.75,x+.19*s,y-s*.9)
  }
  function shadow(x,y,rx,ry,pigment,angle=0) {
    local(x,y,1,()=>{
      c.scale(rx,ry)
      let g=c.createRadialGradient(0,0,0,0,0,1)
      g.addColorStop(0,pigment)
      g.addColorStop(1,pigment.slice(0,7)+'00')
      rect(g,-1,-1,2,2)
    },1,angle)
  }
  function apron() {
    const bank=rough([-40,385,30,414,67,452,123,457,179,486,243,538,291,531,373,568,465,583,485,596,562,604,603,641,657,676,719,682,777,725,839,733,923,777,1070,787,1110,825,-40,846],6,11)
    poly('#322316',...bank)
    clip(bank,()=>{
      rect(wash(399,818,'#4e4326','#81501e','#8f5328','#392218'),-10,380,1140,459)
      for(let i=0;i<57000;i++) {
        let x=r(0,1040),y=r(380,810),v=noise(x/76,y/36)+noise(x/22,y/14)*.5
        let color=v<.41?'#261a13bd':v<.59?'#39250e96':v<.8?'#58341899':v<1?'#b26b2888':'#cc8e3888'
        line(color,r(.6,3),x,y,x+r(2,12),y+j(4))
      }
      for(let i=0;i<4000;i++){
        let x=r(0,980),y=r(456,825),s=r(.3,2.1)
        if(roll()<.18)grass(x,y,s,roll()>.15)
        else line(choose(['#ad682588','#300e0555','#ffae4355','#58331188']),r(.8,2.5),x,y,x+s*2,y-s*r(1,7))
      }
    })
    for(let i=0;i<bank.length-2;i+=2){
      let x=bank[i],y=bank[i+1]
      if(x>602 || x<279){
        if(roll()>.49)rubble(x,y,r(4,12),true)
        for(let h=0;h<6;h++)grass(x+j(6),y+j(6),r(1,4),true)
      }
    }
    // The sloping road climbing to the watchtower.
    const road='M190 850 Q356 748 415 686 C465 626 540 637 614 598 L728 594 C697 627 681 645 635 663 C537 702 600 746 514 830 Z'
    shape(wash(598,835,'#c7924e','#ae6d31','#6a3f24','#a2602a'),road)
    c.save();c.clip(new Path2D(road))
    for(let i=0;i<27900;i++) {
      let x=r(175,730),y=r(585,831)
      let v=noise(x/31,y/18)
      let color=v<.33?'#381f0c39':v<.55?choose(['#6c330839','#a95c2138','#9d552544','#f9d68933']):'#ffce7728'
      line(color,r(.25,2.8),x,y,x+r(1,9),y+j(3))
    }
    for(let a of [318,331,450,461]) {
      let u=(a-320)/150
      stroke('#3c210b7d',r(1.7,5),'M'+a+' 827 C'+(a+157)+' 723 '+(386+u*155)+' 703 '+(495+u*92)+' 660 Q'+(577+u*66)+' 631 '+(655+u*53)+' 603')
    }
    c.restore()
    for(let i=0;i<240;i++){
      let x=r(280,762),y=r(626,820)
      rubble(x,y,r(.6,2.7),roll()<.6)
    }
    shadow(114,676,510,202,'#160c0abc',.25)
    for(let t=0;t<95;t++) {
      let a=r(0,1),x=635+a*442,y=673+a*140
      grass(x,y,r(1.1,4.6),roll()<.63)
    }
    for(let i=0;i<150;i++) {
      let x=r(625,908), y=689+(x-620)*.43+j(24)
      line(choose(['#35251d','#553b22','#ae732e']),r(.5,2.1),x,y,x+j(10)-7,y-r(5,52))
    }
    fence(760,771,609,684,5,3.5)
    fence(604,680,705,656,6,2)
    for(let i=0;i<19;i++){
      let x=r(656,870),y=690+(x-621)*.45+j(22)
      if(roll()<.84)leaves(x,y,20,19,choose(['#443519','#643317','#713b18']),1.85)
    }
  }
  // Bare willow with black twigs catching the light on their seaward sides.
  function oldWood(x,y,angle,l,w,n) {
    let dx=l*sin(angle),dy=-l*cos(angle)
    let xx=x+dx,yy=y+dy
    let mx=x+dx*.52+cos(angle)*j(l*.12),my=y+dy*.52+sin(angle)*j(l*.12)
    let A=cos(angle)*w*.5,B=sin(angle)*w*.5
    let a=n>4?'#211910':n>2?'#2c2318':'#342717'
    poly(a,x-A,y-B,mx-A*.78,my-B*.78,xx-A*.61,yy-B*.61,xx+A*.6,yy+B*.6,mx+A*.89,my+B*.89,x+A,y+B)
    if(w<1.6)line(a,max(.45,w*.55),x,y,mx,my,xx,yy)
    if(w>3){
      line('#694325',w*.042,x+A,y+B,mx+A*.89,my+B*.89,xx+A*.54,yy+B*.54)
      for(let u=0;u<w*.5;u++){
        let b=r(-.8,.85)
        line(choose(['#a15b2533','#83522c28','#100e0a55']),r(.5,1.7),x+A*b,y+B*b,mx+A*b*.9+j(1),my+B*b*.9,xx+A*b*.55,yy+B*b*.55)
      }
    }
    if(n>0 && yy>-95 && xx<648 && xx>-78) {
      let side=choose([-1,1])
      oldWood(xx,yy,angle+j(.37)-.08,l*r(.69,.88),w*.68,n-1)
      oldWood(mx,my,angle+side*r(.35,1.18),l*r(.38,.81),w*.45,n-1)
      if(n>2 || roll()<.5)oldWood(xx,yy,angle-side*r(.24,.84),l*r(.37,.7),w*.38,n-1)
    }else if(roll()<.2) {
      for(let v=0;v<r(2,9);v++){
        oval(choose(['#4c371b','#623e14','#301a10','#8f4a1e']),xx+j(5),yy+j(7),r(.8,2.2),r(2,5),j(1))
      }
    }
  }
  function overlook(){
    c.translate(-46,0)
    tree(154,510,215,.6,'#56431a',-.14)
    tree(193,552,139,.14)
    tree(38,524,210,.32)
    for(let i=0;i<23;i++){
      let x=r(-20,215)
      leaves(x,525+x*.24+j(40),r(12,52),r(13,42),choose(['#443619','#332616','#683013','#7a4317']),2)
    }
    oldWood(69,616,-.1,224,65,8)
    oldWood(85,501,.34,149,31,7)
    oldWood(94,425,.12,167,21,7)
    oldWood(57,380,.74,149,18,7)
    oldWood(105,301,.16,130,12,7)
    oldWood(110,290,1.15,83,8,6)
    oldWood(0,95,1.63,133,10,7)
    oldWood(41,127,.97,157,11,7)
    c.translate(46,0)
  }

  // Break the contours into short strokes. The grain is tied to the panel,
  // never the display resolution or elapsed time.
  function varnish() {
    const im=c.getImageData(0,0,W,H)
    const d=im.data,src=new Uint8Array(d)
    for(let iy=0,i=0;iy<H;iy++) {
      let y=iy/S-top
      for(let ix=0;ix<W;ix++,i+=4){
        let x=ix/S
        let loose=(extended?.77:1)*(.75+.39*sat((y-395)/405))
        const p=noise(x*.39+y*.21,y*.39),q=noise(x*.55,y*.69+x*.12)
        const a=noise(x*.124,y*.22),b=noise(x*.21+55,y*.106)
        let u=(p-.5)*1.86+(b-.5)*1.46+j(.48)
        let v=(q-.5)*1.52+(a-.5)*1.34+j(.45)
        const X=max(0,min(W-1,ix+Math.round(u*loose*S))),Y=max(0,min(H-1,iy+Math.round(v*loose*S)))
        let o=4*(X+Y*W)
        let lum=.24*src[o]+.6*src[o+1]+.16*src[o+2]
        let dry=(a+b+p+q-2)*12+(roll()+roll()-1)*22 + (noise(x/17,y/16)-.5)*16
        dry+=((iy%3===1?-1:0)+(ix%4===2?1:0))*4
        let edge=((x-679)/793)**2+((y-338)/(extended?1110:616))**2
        let dark=1.108-.21*edge-.16*sat((y-558)/260)
        let away=.31*sat(1-abs(y-153)/177)*sat((x-267)/228)
        let glow=exp(-((x-840)**2)/69000-((y-151)**2)/9700)
        let haze=away*(1-glow*.37)
        const dab=roll()*.24+.15
        let red=mix(src[o],src[i],dab), green=mix(src[o+1],src[i+1],dab), blue=mix(src[o+2],src[i+2],dab)
        let tooth=(.55+lum*.0011)*dry
        let adjust=-12+tooth
        d[i]=mix((red*.94+.06*lum)*dark+adjust+4,202,haze)+glow*21
        d[i+1]=mix((green*.91+.09*lum)*dark+adjust,190,haze)+glow*14
        d[i+2]=mix((blue*.99+.01*lum)*dark+adjust+5,161,haze)+glow*10
      }
    }
    c.putImageData(im,0,0)
  }

  function earthworks(){
    // Breaks in the grass pick out the former flood line. Low pools lie in
    // the trampled fields after the main sheet of water has drained away.
    k=seed+775
    for(let [x,y,rx,ry] of [[447,488,34,4],[552,460,24,3],[625,389,27,3],[730,345,42,3],[864,418,24,2],[572,450,11,2],[503,501,17,2],[848,339,11,2]]){
      for(let i=0;i<40;i++){
        const u=j(1),v=j(1),a=x+u*rx,b=y+v*ry
        line(choose(['#5b7670a1','#464d3fc1','#c7b98cbb','#d1cd9b8b']),r(.5,1.77),a,b,a+(1-u)*rx*.46,b+j(.67))
      }
    }
    for(let i=0;i<71;i++) {
      let x=r(407,891),y=484-(x-432)*.18+j(47)
      grass(x,y,r(.59,1.46),roll()<.64)
    }
    // Leave open sea between the two ends of the land, below the masonry.
    clip(rough([946,335,972,285,1003,263,1059,284,1097,303,1112,367,1108,384,1030,374,1006,378,973,364,938,358],3,6),()=>{
      c.drawImage(pond,312,248,800,320)
    })
    // Gradually hand the water back to the painted plate at the mouth.
    const wetEdge=pond.getContext('2d')
    wetEdge.globalCompositeOperation='destination-in'
    const feather=wetEdge.createLinearGradient(956,0,1038,0)
    feather.addColorStop(0,'#ffffff')
    feather.addColorStop(1,'#ffffff00')
    wetEdge.fillStyle=feather
    wetEdge.fillRect(312,248,800,320)
    wetEdge.globalCompositeOperation='source-over'
  }
  function orchard() {
    tree(587,414,35,.06)
    tree(612,405,24,.09)
    tree(651,386,28,.04)
    fence(450,444,495,441,6,.84)
    fence(495,441,707,382,18,.88)
    fence(715,380,831,343,9,.79)
  }

  function basket(x,y,xx,yy,height,posts) {
    const end=[]
    for(let i=0;i<=posts;i++){
      let t=i/posts,px=mix(x,xx,t),py=mix(y,yy,t)
      end.push([px+j(2),py-height+j(2)])
    }
    for(let i=0;i<height;i+=1.34){
      let t=i/height
      const row=end.flatMap(([u,v],k)=>[mix(mix(x,xx,k/posts),u,t),mix(mix(y,yy,k/posts),v,t)+j(.78)])
      line(choose(['#362214','#785032','#643b1a','#b47a34','#a57a4d']),1.85,...row)
    }
    for(let i=0;i<=posts;i++) {
      let t=i/posts,px=mix(x,xx,t),py=mix(y,yy,t)
      const [u,v]=end[i]
      line('#372316',2.4,px,py,u,v-3)
      line('#dfa760',.85,px+.8,py,u+.8,v-3)
      if(i<posts)for(let q=0;q<height;q+=3.2)line('#fada8e98',.73,px,py-q,px+(xx-x)*.55/posts,py-q+(yy-y)*.6/posts)
    }
  }
  function breach() {
    shadow(1005,309,129,39,'#90aca273',-.2)
    shadow(944,342,137,32,'#cadeae60',-.12)
    shadow(1068,338,65,27,'#13242175',.75)
    for(let i=0;i<2190;i++) {
      let u=roll(),x=862+u*275,y=356-56*u+j(1)*sin(PI*u)*28+6*sin(x/22)
      let col=choose(['#ffedcc44','#a3b29077','#75827782','#fff6cf41','#152b2750'])
      line(col,r(.35,1.4),x,y,x+r(1,11),y+j(1)-1)
    }
    // The snapped spine of the revetment.
    for(let i=0;i<32;i++) {
      let t=i/31, x=980+t*146+j(3),y=261+135*t*t+j(2)
      let h=r(5,28),a=j(6)
      if(t>.28 && t<.68) {
        if(roll()<.52)continue
        h*=.42
      }
      line('#24231c8e',2.7,x,y,x+j(2),y+h*.85)
      line('#271f18',r(2.1,4.6),x,y,x+a,y-h)
      line('#c8975e',.92,x+1,y,x+a+1,y-h)
      glint(x,y,r(.45,1))
    }
    for(let i=0;i<70;i++){
      const t=roll()
      glint(990+t*134+j(6),263+130*t*t+j(5),r(.22,1.1))
    }
    for(let [x,y,dir,f] of [[966,253,1,.78],[1137,415,-1,1.14]]) {
      local(x,y,f,()=>{
        poly('#49351d',...rough([-35,-1,-8,-5,29,6,42,28,27,51,-3,52,-18,38],4))
        poly('#82613d',...rough([-37,4,8,-10,24,5,19,31,-16,30],3))
        for(let i=0;i<280;i++){
          let a=j(29),b=r(0,54)-a*.19
          if(b>48 && abs(a)>19)continue
          rubble(a+.4*b,b,r(1.3,4.9),b>12 && roll()<.6)
        }
        basket(-29,22,18,28,12,8)
        basket(18,28,29,43,12,4)
        for(let i=0;i<15;i++){
          let u=j(32),v=r(36,55)
          line('#533219',1.7,u,v,u-6,v-r(6,21))
          line(straw,.72,u+.8,v,u-5,v-11)
        }
        for(let i=0;i<27;i++)glint(r(-12,47),r(45,59),.63)
      },1,dir===1?-.58:3.62)
    }
    for(let i=0;i<160;i++){
      let t=r(.06,1.57),[x,y]=levee(t,53+j(8),29)
      glint(x,y,r(.34,.91))
    }
  }

  // Cart ironwork and the harness are drawn in profile at the turn in the road.
  function wheel(x,y,radius,turn) {
    local(x,y,radius/23,()=>{
      for(let i=0;i<6;i++){
        const a=i*PI/6+turn
        line('#231711',3.3,22*cos(a),21*sin(a),-22*cos(a),-21*sin(a))
        line('#976339',1.16,22*cos(a),21*sin(a)-.6,-22*cos(a),-21*sin(a)-.6)
      }
      for(let [t,col,w] of [[1,'#160e0b',5],[.93,'#81502a',2],[.89,'#c3945a',.86]]) {
        c.beginPath();c.ellipse(0,0,21*t,22*t,0,0,TAU);c.strokeStyle=col;c.lineWidth=w;c.stroke()
      }
      oval('#24180f',0,0,6);oval('#794323',-2,0,4.4);oval('#cf9654',-2,-1,2)
    })
  }
  function horse(coat,white,gait) {
    const shade=blend(coat,ink,.63),lit=blend(coat,'#f9cc83',.57)
    const black='#241911'
    // A four-beat walk. The hoof moves back relative to the load on its
    // planted half, then flexes and lifts for the recovery.
    function leg(shoulder,phase,front,far) {
      const stride=sin(phase)*14, lift=max(0,cos(phase))*8
      const low=far?-7:-3
      const end=shoulder+stride+(front?3:-3)
      const joint=shoulder+stride*.46+(front?3:-6)+(front?lift:-.55*lift)
      const rise=-24-lift*.7
      const foot=low-lift
      const color=far?shade:coat
      poly(color,shoulder-8,-51,shoulder+8,-45,joint+4,rise,joint-4,rise)
      line(color,6,joint,rise,end-2,foot-5)
      line(shade,2.4,shoulder+5,-42,joint+2,rise,end+.5,foot-4)
      oval(color,joint,rise,4.3,4.2)
      poly(black,end-5,foot-4,end+2,foot-6,end+7,foot,end-4,foot)
    }
    leg(26,gait+PI,false,true)
    leg(72,gait+PI/2,true,true)
    shape(black,'M15 -73 Q-3 -73 -3 -52 Q-2 -37 -14 -25 Q-6 -26 1 -36 L-4 -21 Q6 -26 8 -49 Q9 -63 17 -65Z')
    for(let a=0;a<18;a++){
      stroke(choose(['#0e0b09','#573923','#967445']),r(.4,1.6),'M15 -70 C'+j(6)+' -67 '+(9+j(7))+' -40 '+(-6+j(10))+' '+(-26+j(7)))
    }
    // Rounded working horse, neck, inclined poll and muzzle
    shape(coat,'M18 -73 C28 -77 41 -71 48 -71 Q59 -73 68 -82 Q83 -99 98 -86 L106 -78 L108 -70 Q117 -55 118 -51 L115 -45 L107 -44 L101 -54 Q95 -58 89 -65 Q86 -51 79 -45 Q75 -36 65 -36 C49 -30 32 -35 23 -41 Q11 -43 8 -54 Q5 -69 18 -73Z')
    shape(shade,'M9 -64 Q13 -47 32 -48 Q59 -37 73 -48 L91 -69 L92 -62 Q88 -47 78 -43 Q67 -31 46 -35 L25 -40 Q8 -39 9 -64Z')
    leg(18,gait,false,false)
    leg(66,gait-PI/2,true,false)
    if(white) {
      shape('#e8dcc1','M15 -71 Q28 -79 42 -69 L40 -60 Q33 -61 35 -47 L29 -50 Q29 -64 19 -60 L12 -54 Z M49 -66 Q64 -73 70 -82 L65 -67 L76 -66 L63 -49 L53 -45 L44 -51Z')
    }
    shape(lit,'M9 -62 Q12 -83 48 -70 Q32 -71 25 -68 L18 -70 Z M70 -79 Q85 -96 100 -84 L102 -79 Q93 -83 88 -78 L83 -83 Z')
    shape(black,'M42 -72 Q53 -75 65 -84 Q82 -102 98 -86 Q83 -92 74 -76 L65 -71 L67 -75 L55 -66 L57 -71 Z')
    shape(black,'M94 -84 L92 -99 L99 -87 L104 -95 L103 -82 L98 -78Z')
    line(lit,1.2,103,-84,103,-92)
    shape('#d9b378','M104 -76 L116 -53 L110 -56 L103 -69Z')
    oval(ink,113,-50,2.1,1.36,-1)
    oval(ink,99,-73,2.3,2,-.17)
    oval(flake,99,-73,.67)
    line(black,1.2,116,-46,108,-48)
    for(let i=0;i<26;i++) {
      let x=r(53,84),y=-71-.6*(x-53)
      line(choose(['#241a11','#674631','#15100e']),r(.55,1.6),x,y,x-4,y+4,x-r(6,14),y+r(6,15))
    }
    // Felt collar, breeching, traces
    stroke(black,9,'M67 -80 Q75 -45 86 -43')
    stroke('#794222',5,'M68 -80 Q76 -47 86 -44')
    stroke('#c69b5d',1.6,'M70 -81 Q77 -50 87 -46')
    stroke(black,3,'M36 -71 Q44 -50 40 -36 M11 -68 Q10 -57 6 -54 Q36 -50 78 -56')
    stroke('#d9a261',1,'M36 -71 Q44 -51 40 -36 M11 -68 Q11 -57 6 -54 Q36 -50 78 -56')
    line(black,2.7,94,-85,94,-66,107,-50,116,-55)
    line(black,2.1,94,-69,106,-76)
    for(let [x,y] of [[94,-70],[106,-51],[42,-53],[75,-67],[80,-56]]){
      oval('#bf8538',x,y,2);oval('#f9d994',x+.6,y-.7,1)
    }
    stroke('#2d1c10',1.43,'M107 -50 Q91 -48 69 -59 L-39 -61')
    stroke('#3c2214',1.2,'M107 -49 Q90 -38 49 -54 L-36 -62')
  }
  function wagon(x,y,s,tilt,white,dir,turn,load,yaw) {
    // At the two turning places the team arcs past the shaft and presents
    // its chest to the viewer. The load stays on the far side of the axle.
    const profile=1-ease(sat((yaw-.55)/.4))
    c.save()
    c.globalAlpha*=profile
    local(x,y,s,()=>{
      c.scale(1-yaw*yaw*.48,1)
      shadow(-30,-4,156,15,'#1a0e0ae5')
      wheel(-57,-30,20,turn)
      line('#322016',4,-83,-36,73,-45)
      poly('#362418',-128,-42,-30,-53,-22,-33,-104,-30)
      for(let i=0;i<Math.round(66*load);i++){
        let x=r(-118,-39)
        rubble(x,r(-53,-40)+abs(x+78)*.23,r(3,10),roll()<.29)
      }
      k=seed+947
      horse(white?'#ad8867':'#8d411f',white,turn*2.93)
      line('#402112',5,-87,-29,74,-48)
      line('#c58445',1.4,-88,-31,74,-50)
      poly('#522c19',-127,-49,-104,-40,-95,-22,-120,-33)
      poly('#8e5024',-104,-40,-25,-48,-36,-30,-95,-23)
      for(let a=0;a<=3;a++){
        line('#2f1b12',2.4,-129+a*2,-49+a*5,-105+a*2,-39+a*5,-24-a*3,-48+a*5)
        line('#c48544',1,-105+a*2,-40+a*5,-24-a*3,-49+a*5)
      }
      for(let i=0;i<5;i++){
        let x=-103+19*i
        line('#3b2012',3,x,-52,x+5,-22-i)
        line('#d09557',.9,x,-52,x+4,-25-i)
      }
      wheel(-78,-21,23,turn)
      wheel(-36,-18,15,turn*1.52)
    },dir,tilt*(1-yaw*.56))
    c.restore()
    if(profile<1)alpha(1-profile,()=>local(x,y,s,()=>{
      const lean=dir*sqrt(1-yaw*yaw)
      const axle=-58*lean
      shadow(0,9,72,12,'#140e0abb')
      line(ink,9,axle-27,-46,axle-27,-11)
      line(ink,9,axle+27,-46,axle+27,-11)
      poly('#472216',axle-30,-49,axle+30,-49,axle+24,-22,axle-24,-22)
      for(let i=0;i<4;i++)line('#9e5726',2,axle-28,-48+i*7,axle+28,-48+i*7)
      const coat=white?'#dbbd8d':'#9c4a22'
      const face=49*lean
      for(let side of [-1,1]) {
        line('#362518',7,axle+side*10,-37,axle+side*10,-4)
        line(coat,8,face+side*9,-31,face+side*12,10)
        line('#241910',7,face+side*12,10,face+side*12,13)
        line('#3b2214',3,axle+side*23,-35,face+side*20,-21)
      }
      oval('#60412f',lean*22,-38,22,25)
      local(face,-5,1,()=>{
        const shade=white?'#847055':'#612819'
        shape(shade,'M-18 -44 Q-19 -67 -5 -73 L12 -66 L21 -48 L18 -19 L12 -12 L-15 -16 Z')
        shape(coat,'M-15 -37 L-9 -55 L7 -57 L17 -37 L14 -21 L9 -17 L0 -25 L-8 -15 L-16 -19 Z')
        shape(shade,'M-2 -21 L-1 -9 L-9 -6 L-14 13 L-15 -14 Z M11 -15 L10 13 L16 15 L13 -4 Z')
        stroke('#301b12',6,'M-16 -49 Q-19 -26 -9 -23 L6 -21 Q20 -22 17 -51')
        stroke('#b07c47',1.3,'M-15 -49 Q-17 -25 -6 -23 L6 -23 Q19 -22 17 -49')
        shape(ink,'M-11 -59 L-15 -78 L-6 -68 L6 -69 L12 -80 L11 -63 L9 -54 L10 -37 L4 -32 L-7 -34Z')
        shape(shade,'M-12 -57 L-10 -66 L4 -68 L11 -60 L6 -48 L8 -39 L4 -35 L-6 -36Z')
        shape(coat,'M-6 -61 L5 -61 L6 -52 L3 -47 L5 -38 L-2 -37 L-4 -49 Z')
        shape('#26180f','M-12 -68 L9 -70 L4 -61 L-3 -56 L0 -62 L-8 -56 Z')
        line('#eac78a',2.7,-2,-55,1,-46,-1,-41)
        line('#43261b',2,-10,-55,-6,-42,7,-42,11,-55)
        oval('#5a3928',0,-36,8,5)
        for(let i of [-1,1]){
          oval('#191411',8*i,-54,1.7,1.2)
          oval('#291810',4*i,-36,1.7,2.3,.3*i)
          oval(straw,13*i,-26,2)
          line('#301f17',1,11*i,-24,18*i,-11)
        }
      })
    }))
  }

  const madder='#ad3018', woad='#375061', moss='#636334', flax='#c6a36c', smoke='#443432'
  function bundle(x,y,s,rot=-.3) {
    local(x,y,s,()=>{
      poly('#291b11',-50,-9,41,-12,43,14,-48,8)
      for(let i=0;i<74;i++){
        let h=j(13),a=r(-75,-41),b=r(39,60)
        let col=choose(['#281c11','#b06c2f','#684420','#ae8147','#371e10','#916137','#493625'])
        line(col,r(.52,2.1),a,h*1.7+j(5),-25,h*.66,9,h*.82,26,h*.75,b,h*1.2+j(3))
        if(i%3===0)line(col,.78,a+7,h*1.46,a-j(10),h*2.2)
      }
      for(let u of [-22,20]) {
        stroke(ink,6,'M'+u+' -10 q-4 10 0 22')
        for(let i=0;i<3;i++)stroke(i===1?'#735128':'#dba25e',1.6,'M'+(u+i*1.71)+' -10 q-4 10 0 22')
      }
      for(let i=0;i<14;i++)oval(choose(['#c5955a','#95602e',ink]),r(40,58),j(11),r(.8,1.6),r(1,1.8))
    },1,rot)
  }
  function villager(x,y,s,col,dir=1,pose='walk',hood=false,step=null) {
    local(x,y,s,()=>{
      const dark=blend(col,ink,.58),light=blend(col,'#fdc378',.42)
      const stride=step===null ? (pose==='walk'||pose==='load'?r(.38,1.14):pose==='dig'?.69:.26) : sin(step)
      const stoop=pose==='dig'?1:pose==='load'?.63:.18
      oval('#2417077f',-12,0,26,3.4,-.09)
      poly('#1a170f49',-3,3,9,0,-26,-3,-53,2,-42,6)
      for(let i of [1,-1]) {
        let X=i*((step===null?5:2)+stride*11),Y=-2*i
        if(step!==null)Y-=max(0,i*cos(step))*6
        let k=X*.54+3-Y*.31
        line('#231614',8,i*5,-41,k,-20,X,Y-4)
        line(i===1?'#69492d':'#524332',5.6,i*5,-40,k,-21,X,Y-5)
        line('#291d16',6,k,-18,X,Y-4)
        oval('#34231a',k,-19,4.25,4.2)
        line('#755334',1.2,k+2,-16,X+1,Y-6)
        line('#795436',.92,X-3,Y-2,X+4,Y-1)
        poly('#281813',X-3,Y-7,X+3,Y-5,X+9,Y-3,X+9,Y,X-3,Y+1)
      }
      if(pose==='dig') {
        line('#27190f',2.8,4,-67,35,-5)
        line('#c99354',1.5,5,-67,36,-6)
        poly('#312922',27,-11,37,-14,45,0,33,1)
      }
      if(pose==='pole') {
        line('#392314',2.7,12,-111,29,1)
        line(straw,.88,13,-111,30,0)
      }
      if(pose==='yoke') {
        line('#3e2212',3.2,-48,-65,46,-72)
        for(let a of [-36,39]){
          line(ink,1.25,a,-67,a-7,-29,a+5,-30,a,-67)
          poly('#593419',a-9,-33,a+7,-34,a+4,-19,a-6,-18)
          line('#cb8946',1.9,a-8,-31,a+6,-31)
        }
      }
      local(0,-39,1,()=>{
        // Back and skirt
        shape(dark,'M-14 -27 Q-7 -36 4 -32 Q15 -31 14 -22 L10 -5 L19 12 Q8 17 -19 13 L-12 -2 Z')
        shape(col,'M-13 -24 Q-6 -38 9 -29 L13 -22 L8 -9 L12 8 L2 12 L3 4 L-2 12 L-17 10 L-9 -5Z')
        shape(light,'M-11 -27 L0 -33 L7 -28 L4 -26 Q0 -31 -11 -27 M-5 -18 L0 -5 L-11 -9 L-3 -9Z')
        shape(dark,'M-6 -14 L9 -8 L8 -14 L9 -6 L3 -3 L-4 -4Z M-5 2 L-8 9 L-4 10 L-8 11 L-15 10Z M0 2 L8 8 L3 11Z')
        stroke(light,1.3,'M-14 8 L-8 3 M8 0 L10 7 M-9 -14 L-1 -10')
        line('#311e13',3,-11,-6,0,-4,12,-6)
        oval('#64401f',-8,-2,5,6)
        line('#d09555',1,-11,-4,-6,-2)
        // Profile and cap
        shape('#3c2116','M-5 -31 Q-11 -43 -2 -47 L8 -45 L9 -39 L12 -36 L9 -35 L8 -30 L4 -29 L2 -26 Z')
        shape('#c28152','M2 -43 L9 -42 L12 -36 L9 -35 L8 -31 L5 -31 L3 -35 L0 -37Z')
        shape('#713a24','M2 -39 L5 -35 L8 -35 L7 -31 L5 -32 L4 -35 L2 -34Z')
        oval('#ce8956',2,-37,1.6,2.3)
        line('#f4b974',1.3,7,-37,5,-36)
        line('#572617',.7,7,-34,9,-34)
        line('#422417',.9,6,-38,9,-38)
        line('#f3c180',1,9,-39,11,-36)
        if(hood) {
          shape('#eee1c3','M-10 -41 Q-6 -51 6 -47 L10 -42 Q-1 -42 1 -33 L-11 -28 L-7 -36Z')
          line('#927458',1.5,-9,-40,-5,-39,-4,-33)
          shape('#be9a66','M-7 -45 Q-1 -48 3 -46 L-3 -45 L-1 -43 L-9 -40Z M-3 -34 L-4 -42 L0 -34Z')
          poly('#dfc69c',-12,-31,-4,-35,1,-31,-4,-27,3,-22,-8,-26)
        } else {
          let cap=col===madder?'#611c14':'#8c2817'
          shape('#482415','M-7 -40 L1 -39 L-3 -30 L-11 -31Z M3 -35 Q5 -32 9 -33 L7 -28 L3 -30Z')
          oval(cap,0,-44,10,5,-.2)
          line('#e09054',1,-5,-48,3,-49,7,-48)
          line('#351d12',1.4,-10,-41,10,-44)
          line('#ca4b22',1.5,-10,-43,11,-45)
        }
      },1,stoop*.8)
      let elbow=pose==='load'?[4,-48]:[2+stoop*16,-47]
      let hand={walk:[13,-39],pole:[22,-46],yoke:[23,-67],dig:[24,-31],load:[5,-65]}[pose]
      line(dark,9,-4+stoop*20,-62,...elbow,...hand)
      line(col,6,-4+stoop*20,-62,...elbow,...hand)
      line(light,1.4,-6+stoop*20,-63,elbow[0]-1,elbow[1],hand[0],hand[1]-2)
      oval('#b67845',...hand,3.6,3)
      if(pose==='load'){
        bundle(-16,-70,.54,.35)
        oval('#b47542',5,-65,3.6,3)
        for(let i=0;i<3;i++)line('#e7ab68',.6,2,-65-i,6,-64-i)
      }
    },dir)
  }
  function villagers() {
    // Villagers bringing stores up from the houses
    for(let [x,y] of [[375,415],[406,399],[424,407],[389,436],[418,441],[291,453],[537,367],[559,375],[571,376],[618,287],[779,290],[453,434],[348,382],[930,430],[943,437],[901,501],[728,526],[718,521],[877,459]]) {
      villager(x,y,r(.175,.24),choose([smoke,madder,flax,moss]),choose([1,-1]),roll()<.23?'yoke':'walk',roll()<.49)
    }
  }
  function hound(x,y,s,spots=true) {
    local(x,y,s,()=>{
      let body=spots?'#c3955f':'#43281a'
      const cream=spots?'#e9d6a8':'#785738'
      oval('#2e170da1',-8,-1,47,4,-.04)
      shape('#3b2215','M-18 -22 L-4 -15 L-6 -5 L0 -4 L-5 -2 L-11 -3 L-11 -14 L-24 -17 Z M16 -20 L19 -14 L27 -8 L23 -5 L29 -5 L29 -9 L21 -19Z')
      shape(body,'M-24 -31 Q-16 -33 -8 -30 Q5 -27 14 -31 L24 -43 L32 -44 L36 -39 L45 -38 L43 -34 L34 -32 L26 -32 Q23 -21 16 -15 L12 -5 L18 -2 L11 -2 L8 -5 L11 -15 Q2 -15 0 -19 Q-12 -25 -17 -18 L-25 -11 L-28 -5 L-21 -2 L-31 -2 L-29 -11 L-24 -17 Q-31 -26 -24 -31Z')
      shape(cream,'M-23 -31 Q-13 -33 1 -28 L14 -31 L22 -41 L24 -33 L18 -29 L16 -20 L9 -18 L1 -21 L-5 -26 L-15 -28 L-18 -22 Z M28 -41 L40 -38 L43 -36 L33 -35 L27 -31 Z')
      if(spots)shape('#6c3519','M-12 -30 Q-4 -31 7 -29 Q14 -20 4 -20 L-5 -23Z M20 -40 Q20 -45 31 -44 L27 -38 L19 -31 L14 -32Z')
      shape('#2c1b10','M22 -41 Q18 -41 14 -46 Q11 -41 17 -38 L11 -37 L19 -35Z')
      line('#531c11',2.6,16,-35,25,-30)
      oval(ink,43,-38,1.7);oval(ink,32,-40,1.1)
    })
  }
  function guardian(x,y,s) {
    local(x,y,s,()=>{
      shadow(-12,-3,88,13,'#130e0ac9')
      // Gaiters, clogs and the split surcoat
      shape('#3a2119','M3 -83 Q25 -87 28 -58 L43 -42 L46 -20 L39 -15 L32 -17 L25 -35 L3 -53Z')
      shape('#201712','M29 -44 L43 -44 L45 -23 L58 -19 L56 -15 L36 -13 L31 -26 Z')
      shape('#83472e','M31 -39 L41 -40 L40 -28 L37 -19 L33 -32Z')
      stroke('#bd8251',1.8,'M29 -43 L45 -44 M37 -16 L58 -18')
      shape('#38251f','M-22 -82 Q-5 -64 -9 -49 L-16 -29 L-14 -6 Q-18 4 -33 -2 L-32 -28 L-36 -51Z')
      shape('#211814','M-36 -47 L-14 -39 L-21 -15 L-18 -5 L-21 1 L-34 1 L-35 -7 L-32 -22Z')
      shape('#664127','M-28 -41 L-17 -39 L-24 -19 L-27 -6 L-31 -11Z')
      stroke('#94663b',2,'M-34 -41 L-17 -37 M-34 -1 Q-26 -4 -21 -1')
      shape('#2b1a15','M-34 -136 L14 -154 L49 -137 L32 -92 L51 -63 L17 -49 L10 -57 L6 -46 Q-37 -43 -62 -61 L-34 -104Z')
      shape('#69311b','M-23 -112 L28 -112 L46 -66 Q31 -53 17 -56 L11 -63 L7 -48 L-4 -51 L-40 -63Z')
      shape('#874822','M-26 -103 Q-6 -94 20 -102 L27 -65 L18 -59 L10 -68 L3 -50 L-32 -60Z')
      for(let i=0;i<34;i++){
        let a=r(-38,21)
        line(choose(['#32191290','#cb673c63','#f2924c4f']),r(.5,2.4),a*.55,-93,a,-60+j(6))
      }
      shape('#39271d','M32 -137 Q50 -144 51 -126 L55 -109 L71 -130 L80 -121 L66 -90 Q45 -83 32 -102 Z')
      stroke('#9a4c23',4,'M42 -136 L52 -110 L47 -101 M51 -93 L64 -94 L74 -108')
      shape('#311c12','M42 -124 L51 -119 L47 -114 L54 -109 L65 -115 L53 -97 L47 -111 L41 -106Z')
      shape('#3e2518','M-30 -129 Q-9 -136 7 -117 L-14 -76 L-31 -61 L-52 -70 L-54 -88Z')
      shape('#744224','M-27 -121 L1 -116 L-22 -76 L-37 -74 L-41 -89Z')
      // The red hood laid down around the shoulders.
      shape('#571b10','M-40 -130 Q-22 -144 4 -150 L11 -163 L37 -158 L37 -145 Q54 -141 52 -122 L23 -116 L10 -105 L-15 -111 L-38 -118 L-55 -99Z')
      shape('#a72011','M-40 -134 L-20 -145 L5 -151 L12 -166 L39 -155 L32 -144 Q53 -140 51 -126 L24 -124 L9 -111 L-12 -113 L-26 -120 L-46 -116Z')
      shape('#cd3716','M-34 -136 Q-21 -148 6 -150 L-6 -135 L-28 -126 L-14 -126 L-28 -119 L-40 -127 Z M27 -148 L46 -138 L51 -128 L41 -131 L21 -125Z')
      shape('#741b11','M-3 -146 L18 -140 L2 -134 L-8 -120 L-20 -122 L-6 -129Z')
      stroke('#e05221',3,'M-37 -132 Q-17 -145 3 -145 M24 -129 L33 -139 L45 -134')
      stroke('#dc401a',1.4,'M-44 -115 L-28 -121 L-16 -116 L6 -113')
      shape('#51150e','M-13 -136 Q-12 -130 -6 -125 L-20 -123 L-36 -116 L-21 -130 L-26 -130 Z M15 -137 L25 -126 L18 -122 L21 -131Z')
      stroke('#e24a1b',1.35,'M-41 -124 L-34 -127 M10 -146 L14 -140 L22 -136 M22 -126 L35 -133 L40 -132')
      shape('#442716','M-41 -114 L-21 -116 L-26 -104 L-35 -107 L-49 -95 Z M-45 -78 L-34 -79 L-23 -85 L-21 -74 L-36 -66Z')
      stroke('#ac6730',2.1,'M-47 -94 Q-39 -99 -36 -108 M-36 -82 L-26 -90 M-50 -79 L-43 -73 L-34 -74')
      // Weathered profile and cap
      shape('#261813','M2 -174 L11 -191 L36 -187 L45 -178 L46 -169 L51 -163 L46 -161 L43 -150 L32 -145 L10 -150 L-1 -155Z')
      shape('#995233','M23 -175 L42 -180 L46 -168 L51 -163 L46 -163 L45 -158 L39 -152 L30 -156 L22 -166Z')
      shape('#db9154','M38 -174 L42 -177 L44 -170 L51 -164 L44 -165 L40 -162 L35 -170 Z')
      oval('#b9713d',27,-163,4.3,6,-.4)
      stroke('#efad69',1.4,'M25 -166 Q29 -170 30 -163')
      line('#2b180f',1.3,37,-171,43,-172)
      oval('#301a11',41,-169,1.6,1.1)
      line('#dc8b53',.8,38,-165,43,-166)
      line('#3d1a11',1.1,40,-159,45,-159)
      for(let i=0;i<36;i++) {
        const a=r(29,42)
        line(choose(['#23170e','#342012','#412314','#5f3720']),r(.6,1.5),a,-165+.53*(a-27)+j(1.7),a+r(-3,3),-149+j(3))
      }
      for(let i=0;i<35;i++){
        let a=r(-1,24)
        stroke(choose(['#321812','#1c140f','#624025']),r(1,3),'M'+a+' -178 q3 13 -6 '+r(17,29))
      }
      shape('#481813','M-13 -175 Q-12 -197 9 -201 Q28 -201 45 -188 L57 -186 L42 -178 Q24 -170 -4 -168Z')
      shape('#a62a14','M-12 -180 Q-11 -199 8 -201 L31 -196 L43 -189 Q25 -179 -8 -175Z')
      shape('#da401b','M-10 -185 Q3 -206 30 -195 L18 -193 L26 -189 L-5 -184Z')
      stroke('#ec6f33',2,'M14 -200 L30 -196 L43 -189 L53 -187')
      stroke('#35160f',3,'M-9 -176 Q27 -181 42 -187')
      for(let i=0;i<36;i++){
        let x=r(-5,31)
        line(choose(['#da5622af','#6a1d0e6e','#69231580']),r(.49,1.4),x,-184-x*.2+j(4),x+5,-187-x*.2+j(5))
      }
      // Leather sling and satchel
      stroke('#271711',11,'M-18 -142 Q-8 -126 27 -91')
      stroke('#734522',7,'M-18 -142 Q-8 -126 27 -91')
      stroke('#c3884b',1.2,'M-17 -146 Q-2 -124 33 -94')
      for(let i=0;i<16;i++) {
        const a=i/16
        oval('#cd9451',-20+43*a,-142+52*a,.68,1,-.6)
      }
      stroke('#dfa555',1.8,'M-2 -127 L-9 -122 L-1 -112 L6 -117 Z')
      line('#a26634',1.4,-6,-119,-1,-120)
      shape('#2b1a12','M12 -100 L38 -111 L48 -86 Q38 -69 16 -78Z')
      shape('#784022','M16 -99 L35 -105 L42 -95 L37 -82 L20 -81Z')
      stroke('#b16530',2,'M17 -99 L32 -91 L41 -99')
      oval('#db9a54',31,-89,2,2.4)
      // Shod pole
      line('#2a1a11',6.7,48,-226,102,0)
      line('#915325',3.7,50,-226,103,-1)
      line('#ecaa5e',1.2,51,-227,104,-3)
      poly('#27201a',42,-245,52,-224,45,-220)
      line('#cdba92',1.45,43,-242,52,-225)
      oval('#764127',74,-122,8,9,-.22)
      for(let i=0;i<4;i++)line('#d8894f',2.1,74,-129+i*3,81,-128+i*3)
    })
  }
  function watch() {
    for(let i=0;i<19;i++){
      const x=r(-45,199),y=657+x*.34+j(40)
      bundle(x,y,r(1.42,2.25),r(.28,.47))
    }
    // Stacked withies lean against a raised timber rail
    line('#281b13',21,-14,618,249,741)
    line('#624328',10,-14,613,251,737)
    line('#a97542',2,-14,608,252,731)
    for(let a of [44,181]) {
      poly('#281b13',a-11,569+a*.51,a+10,564+a*.51,a+24,810,a-3,812)
      poly('#6f4326',a+5,569+a*.51,a+10,564+a*.51,a+24,810,a+15,807)
      line('#c99458',2.4,a-11,569+a*.51,a+9,564+a*.51)
    }
    bundle(102,781,2.25,.23)
    bundle(82,747,2.14,.39)
    bundle(61,804,2.6,.19)
    villager(533,659,1.18,'#84441e',1,'pole',false)
    villager(462,690,1.59,'#374957',1,'load',true)
    hound(555,734,1.29)
    shadow(277,748,132,17,'#120c0ad5',-.2)
    shadow(451,690,109,12,'#27130980',-.13)
    shadow(514,735,74,8,'#1e120999',-.06)
    guardian(302,760,1.15)
    hound(473,766,1.09,false)
  }

  function gull(x,y,s,angle,flex,black=false) {
    local(x,y,s,()=>{
      const main=black?'#241f17':'#eadfc6', back=black?'#181a16':'#9a9d90'
      poly(back,-4,1,-10,-3*flex,-24,-5*flex,-33,-14*flex,-22,-10*flex,-11,-10*flex,3,-3)
      poly(main,-3,1,5,-7*flex,14,-11*flex,22,-10*flex,35,-16*flex,24,-6*flex,13,-6*flex,4,1)
      poly('#332e23',21,-10*flex,35,-16*flex,24,-6*flex,18,-6*flex)
      poly(main,7,-2,13,-1,8,1,4,4,-3,4,-13,7,-10,3,-14,1,-6,2)
      oval(main,7,0,3.6,2.5)
      line('#e1af62',.88,9,0,14,.7)
    },1,angle)
  }
  function banks() {
    fence(695,552,669,534,4)
    fence(669,534,583,552,8)
    fence(772,309,850,301,10,.62)
    fence(898,448,968,430,6,.8)
    fence(595,338,535,372,7,.93)
    // A group of slender standers beyond the farm
    for(let [x,y,h] of [[884,306,42],[869,306,33],[890,310,31],[383,455,28],[638,523,48],[660,524,36],[737,464,39]])tree(x,y,h,.14)
    for(let i=0;i<93;i++){
      const x=r(441,633),y=567-(x-462)*.25+j(12)
      if(roll()<.28)grass(x,y,r(.68,1.12),true)
      else line('#c99d5397',1.1,x,y,x-1.3,y-5)
    }
    for(let i=0;i<45;i++) {
      let t=r(2.05,2.95),[x,y]=levee(t,8,3)
      grass(x,y,r(.61,1.6))
    }
    for(let i=0;i<6;i++) {
      let [x,y]=levee(2.78+.047*i,3,1)
      villager(x,y,.3,choose([woad,madder,moss,smoke]),1,i%2?'walk':'yoke',i%3===0)
    }
  }
  function glass() {
    // A low cloud shadow traverses the village. Leave a shaft of light on the cut.
    shadow(359,351,351,165,'#251d1856',-.16)
    shadow(220,494,212,85,'#25180685',.33)
    shadow(765,372,262,88,'#fff0ad30',-.15)
    shadow(833,167,296,134,'#fff0ba38',.07)
    shadow(775,213,279,64,'#eaaf7735',.12)
    shadow(976,319,243,112,'#ffebac35',-.44)
    shadow(703,591,220,35,'#190f0c61',-.13)
    shadow(323,687,318,119,'#130e0c44',.31)
    shadow(7,697,203,196,'#110c0bcc')
    shadow(1273,600,114,536,'#090a0d33')
  }

  // Extra sky and close ground only come into the field of view on narrow screens.
  // These masses extend the same vanishing line and leave the ring untouched.
  function upland() {
    const hill=rough([-20,710,290,755,502,727,717,778,834,800,975,828,1156,799,1324,771,1320,1610,-30,1609],9,21)
    poly(wash(730,1500,'#663718','#452613','#221b11','#2a1c10'),...hill)
    clip(hill,()=>{
      for(let i=0;i<15500;i++) {
        let x=r(0,1280),y=r(733,1304)
        let h=noise(x/106+y*.002,y/48)+noise(x/57,y/23)*.52
        let col=h<.64?'#140d0777':h<.79?'#49220e96':h<.9?'#a4551d65':'#b5782788'
        line(col,r(1.4,8),x,y,x+r(2,38),y+j(11))
      }
    })
    shape(wash(722,1122,'#96582a','#5b321a','#2e180900'),'M-66 1150 Q154 879 330 774 L565 708 Q584 818 470 943 L480 1124Z')
    for(let i=0;i<10800;i++){
      let y=r(745,1070),x=r(0,695)
      let col=choose(['#290f066b','#97502047','#e09a4326','#31190d75'])
      line(col,r(.6,6),x,y,x+r(2,30),y+j(8))
    }
    for(let i=0;i<410;i++){
      let x=r(560,1280),y=829+r(1,159)
      grass(x,y,r(2,8),roll()>.16)
      if(i%5===0)rubble(x,y,r(7,23),true)
    }
    for(let i=0;i<54;i++){
      const x=r(545,1320)
      leaves(x,r(932,1031),r(34,100),r(29,82),choose(['#522c10','#261f0e','#473711','#653917']),3)
    }
    for(let i=0;i<120;i++){
      let x=r(724,1280),y=r(867,1001)
      const a=x-r(12,65),b=y-r(31,157)
      line('#372514',2,x,y,a,b)
      oval(choose(['#1c190d','#613b1c','#372817']),a,b,3,r(9,22),-.42)
      line('#aa7835',.88,x+1,y,a+1,b-8)
    }
    for(let i=0;i<20;i++)bundle(r(-71,211),r(823,987),r(2,3),.39)
    shadow(468,1130,1053,399,'#120b09ae')
    // A second, nearer limb of the framing tree
    c.save()
    c.translate(195,-12); c.scale(1.65,1.65); c.rotate(.34)
    oldWood(-90,193,-.15,202,49,7)
    c.restore()
    c.save()
    c.translate(114,-416); c.rotate(.02);c.scale(1.66,1.66)
    oldWood(-65,253,-.37,216,42,8)
    oldWood(-70,79,1.52,137,15,6)
    c.restore()
    c.save()
    c.translate(47,-674);c.scale(2.12,2.12)
    oldWood(-25,116,.92,157,21,6)
    c.restore()
    for(let p of [[790,-315,1.68,-.32,.82],[986,-238,1.07,-.15,-1.24],[966,-281,.65,.53,.82],[824,-192,.38,-.14,-.62],[723,-161,.52,.39,1.34]])
      gull(...p,true)
  }
    function nearDetail() {
    const lastSeed=k
    k=seed+178
    // Ivy on the exposed roots and deep flecks of last year's leaves.
    for(let i=0;i<13;i++){
      let x=r(-13,79),y=r(492,549)
      leaves(x,y,r(9,28),r(6,24),choose(['#412d17','#302410','#69341b','#674218']),1.85)
    }
    for(let i=0;i<1150;i++){
      let x=r(130,558),y=r(478,797)
      if(y<472+(x-132)*.45||y>562+x*.46)continue
      const col=choose(['#25140e6f','#ae5d248f','#ffb7537a','#79341283'])
      oval(col,x,y,r(.63,3.22),r(.35,1.12),j(.8))
    }
    for(let i=0;i<69;i++) {
      let x=r(185,326)
      grass(x,535+(x-186)*.42+j(13),r(.6,2.5),roll()>.2)
    }
    // Amber grasses overlap the front edge of the road and tie it to the hill.
    for(let i=0;i<220;i++){
      let t=r(.18,1.44),[x,y]=levee(t,r(17,37),r(6,14))
      if(roll()<.39)grass(x,y,r(.36,.97),true)
      else oval('#e7b35d9c',x,y,r(.7,2.4),r(.4,1.42),j(.6))
    }
    k=lastSeed
  }

  function connect() {
    // Ruts and scattered pebbles on the close slope
    shadow(433,831,255,115,'#6734109b',-.3)
    stroke('#3217038e',6,'M422 747 Q286 934 158 1033')
    stroke('#311c0db5',8,'M557 726 Q451 930 374 1086')
    for(let i=0;i<2200;i++){
      const x=r(286,623),y=r(768,957)
      line(choose(['#3a1c0e92','#7f492e78','#c1804e48']),r(.66,4),x,y,x+r(3,21),y+j(8))
    }
    for(let i=0;i<112;i++) {
      let x=r(345,546),y=r(812,960)
      rubble(x,y,r(1,6),true)
    }
    for(let i=0;i<55;i++)grass(r(540,718),r(787,921),r(2,7),true)
  }
  function parapet() {
    local(630,1168,1,()=>{
      rect(wash(0,472,'#20150e','#140e09','#241d11'),-920,-1,1950,600)
      for(let i=0;i<6;i++){
        let a=-84+i*83
        rect(i===0?'#603d1e':'#281a0d',-920,a,1850,77)
        for(let z=0;z<660;z++) {
          let x=r(-820,712),y=a+r(0,75)
          line(choose(['#d597522e','#100d08a1','#83491d6b','#110c0898']),r(.8,6),x,y,x+r(10,402),y+j(4))
        }
      }
      poly('#99612d',-980,-121,901,-121,918,-82,-935,-82)
      for(let i=0;i<1000;i++){
        const x=r(-819,860),y=r(-121,-86)
        line(choose(['#ffa64542','#2616086b','#ffbb5c14']),r(1,3),x,y,x+r(10,220),y+j(2))
      }
      for(let x of [-404,448]){
        rect('#2d190e',x,-161,121,814)
        poly('#492c15',x,-161,x+26,-189,x+125,-189,x+121,-161)
        poly('#231809',x+121,-161,x+125,-189,x+128,708,x+122,701)
        for(let i=0;i<410;i++) {
          let u=x+r(1,120),v=r(-161,575)
          line(choose(['#120e09a1','#94481e55','#74451e82']),r(.4,4),u,v,u+j(4),v+r(10,241))
        }
        for(let i=0;i<2;i++){
          let h=49+i*222
          oval('#130d09',x+66,h,13,12)
          oval('#4f3823',x+63,h-3,9,8)
          line('#a37244',2,x+60,h-9,x+69,h-7)
        }
      }
      // A length of hemp laid over the sill.
      for(let ring=0;ring<4;ring++){
        const cord='M'+(45+ring*16)+' -121 q-14 22 -7 56 q16 158 195 '+(105+ring*21)+' q59 -32 29 -161'
        stroke('#21190e',18,cord)
        stroke('#6f4825',12,cord)
        stroke('#b07d40',3.6,cord)
      }
    },1,-.124)
    for(let i=0;i<9;i++)bundle(r(-65,282),r(1160,1550),r(4,5.4),.33)
    shadow(522,1510,1260,553,'#100c0bbf')
  }

  function glint(x,y,s,bright=1) {
    for(let i=0;i<10;i++) {
      let u=x+j(9)*s,v=y+j(3)*s
      line(choose(bright?['#fff4d2aa','#fff9cf85','#fff9ebe3','#97a2918c']:['#141e1f77','#18221e91','#80603499']),r(.3,1.46)*s,u,v,u+r(1,7)*s,v+j(.85)*s)
    }
  }

  function basinPlate() {
    // Preserve the painted sea ground before the fields are laid over it.
    const plate=document.createElement('canvas')
    plate.width=800*S; plate.height=320*S
    const sea=plate.getContext('2d')
    sea.drawImage(board,312*S,(248+top)*S,800*S,320*S,0,0,800*S,320*S)
    sea.scale(S,S)
    sea.translate(-312,-248)
    const land=c
    c=sea
    k=seed+295
    shadow(615,418,216,83,'#152122c8',-.47)
    shadow(858,355,286,62,'#f5f3b964',-.17)
    shadow(963,322,213,47,'#c6ead664',-.24)
    for(let i=0;i<8200;i++){
      const x=r(328,1087),y=r(276,550)
      let n=fbm(x/42,y/5,3)
      line(n<.4?'#1e211f82':n<.58?'#747e713a':'#f7e5ad69',r(.46,1.7),x,y,x+r(1,15),y+j(.9))
    }
    const im=sea.getImageData(0,0,plate.width,plate.height)
    const rgba=im.data, orig=new Uint8Array(rgba)
    for(let i=0;i<rgba.length;i+=4){
      const idx=i>>2
      const u=idx%plate.width,v=floor(idx/plate.width)
      const dx=Math.round(S*(noise(u/12,v/4)-.5+j(.41)))
      const dy=Math.round(S*(noise(u/7,v/13)-.5+j(.38)))
      const at=max(0,min(i+4*(dx+dy*plate.width),rgba.length-4))
      const grain=(roll()+roll()-1)*16
      for(let channel=0;channel<3;channel++)rgba[i+channel]=.29*orig[i+channel]+.71*orig[at+channel]+grain
    }
    sea.putImageData(im,0,0)
    c=land
    return plate
  }

  function castOff(level,high,t) {
    const shore=waterline(level)
    k=seed+388
    // The edge is cut from a continuous set of cross sections through the
    // pasture. Drawing the same ground underneath makes each ebb reversible.
    c.save()
    c.beginPath(); c.rect(322,260,658,291); c.clip()
    line('#322d1c75',4.7,...shore)
    line('#9b744698',2.6,...shore)
    c.restore()
    c.save()
    clip(shore,()=>{
      c.drawImage(pond,312,248,800,320)
      for(let i=0;i<485;i++){
        let x=r(370,1084),y=r(279,531)
        let phase=t*r(.64,2.12)+x
        let u=x+4*sin(phase)
        alpha(.39+.31*sin(phase),()=>line(choose(['#ecebc5','#182021']),r(.45,1.22),u,y,u+r(1,12),y+j(.6)))
      }
      // Reflections in the orchard and half-covered runs of paling.
      for(const [x,y] of [[587,414],[612,405],[651,386]]) {
        for(let i=0;i<65;i++){
          let py=r(0,26),dx=x+j(2+py*.2)+2*cos(py+t*1.4)
          line('#27231c80',r(.43,1.2),dx,y+py-6,dx+r(1,5),y+py-6)
        }
        glint(x,y-2,.53)
      }
      for(let i=0;i<27;i++) {
        let x=495+12.2*i,y=i<18?441-i*3.28:382-(i-18)*4.2
        const h=7-5*level+j(1.6)
        line('#2e271e',1.6,x,y,x-1,y-h)
        line('#dcc08994',.74,x-2,y-h,x+.3,y-h)
        line('#2a241a98',1,x,y,x+sin(t+x)*1.5,y+h)
        line('#f9efbc8f',.9,x-3,y+1,x+3,y)
      }
      // A pale drift of foam entering through the gap.
      shadow(968,328,182,28,'#f3ebc943',-.31)
      for(let i=0;i<215;i++) {
        const a=(t*.036+roll())%1, x=1060-194*a
        const y=302+49*a+sin(x*.08)*4+j(21)
        line(choose(['#f9f8dd85','#bfdeca76','#13282843']),r(.34,1.5),x,y,x+1+sin(PI*a)*8,y-1.1)
      }
    })
    for(let i=0;i<shore.length;i+=2) {
      const x=shore[i],y=shore[i+1]
      if(x>978 || (i%6>0 && i%10!==0)) continue
      const s=sin(t*1.25+x*.28)
      if(i%8===0)grass(x,y,.65,true)
      if(i%12===0){
        line('#372b1edb',1.76,x-3,y+1,x+3,y+2)
        line('#9a864baa',1.25,x-3,y-1,x+2,y-2)
      }
      line('#efe5b797',.65,x-2,y,x+4+s*1.7,y+j(.53))
      line('#291e1487',1.4,x-4,y+1,x+2,y+1+j(.85))
    }
    c.restore()
    for(const [x,y,s] of [[587,414,.67],[612,405,.55],[651,386,.58]]){
      line('#37291c',s*2,x,y-2,x-.9,y-14)
      line('#37291c',s*1.2,x,y-9,x-6,y-19)
      line('#37291c',s*1.2,x-1,y-13,x+3,y-22)
    }
    for(const home of homesteads) lowHouse(home,level,high,t)
  }

  function lowHouse(home,level,high,t) {
    const {x,y,scale,face,sill,depth,wall,roof}=home
    const submersion=v=>sat((v-sill)/(1-sill))*depth
    const wet=submersion(level), mark=submersion(high)
    const base=y-wet
    k=seed+x
    const bank=sat((sill+.05-level)*4.32)
    if(bank>0) {
      const w=scale*bank
      local(x,y,w,()=>{
        poly('#433022d8',...rough([-55,4,-26,-15,12,-21,46,-8,32,8,-3,11,-18,8],2.3,5))
        poly('#7b622e',...rough([-53,1,-25,-18,16,-23,42,-9,34,7,-3,9,-18,6],2.5,4))
        for(let j=0;j<10;j++)grass(r(-42,38),r(-9,6),r(.6,1.5),true)
        for(let i=0;i<64;i++) {
          let u=r(0,TAU),v=r(.6,1.27)
          let a=37*cos(u)*v,b=10*sin(u)*v
          line(choose(['#3c321a','#605328','#d6b254','#a88546']),r(.64,2),a,b,a+4,b+j(2))
        }
      })
    }
    if(level>sill-.10){
      for(let i=0;i<123;i++) {
        let a=x+j(21*scale),b=base+r(1,26)
        const wobble=2*sin(t*2.4+b*.68)
        line(choose(['#49322172','#b3754482','#21221e7f','#d0a4736f']),r(.6,1.97),a+wobble,b,a+wobble+r(1,9),b-.4)
      }
    }
    k=seed+x
    const edge=wet>0?base:y+6*scale
    clip([x-45,y-66,x+45,y-66,x+45,edge,x-45,edge],()=>{
      cottage(x,y,scale,face,wall,roof,level<sill)
      if(mark) local(x,y,scale,()=>{
        const m=mark/scale
        clip([-22,-m,27,-m,27,-4,9,0,-22,-4],()=>{
          rect('#40251481',-23,-m,51,m+2)
          for(let i=0;i<32;i++) {
            const a=r(-22,27)
            line('#35200fc0',r(.52,1.45),a,-m+j(1.45),a+4,-m+j(1.4))
          }
          line('#dfc2889f',1,-21,-m+1.9,26,-m+1.9)
        })
      },face)
    })
    if(wet>0) {
      line('#292716',1.9,x-23*scale,edge,x+22*scale,edge)
      for(let i=0;i<23;i++) {
        const u=x+j(23*scale),v=edge+r(.6,4)
        line('#fff6caaf',r(.5,1.2),u,v,u+4+2*sin(t*2.2+i),v+.43)
      }
    }
  }

  function wallPoint(t) {
    return [984+143*t,266+115*t*t]
  }

  function repairs(frame,t) {
    const {state:s, signals:g}=frame
    const n=s.courses.length, full=n===courseOrder.length
    // Overlaid stones age and darken. A subsequent storm lifts the open end
    // first, exposing the broken posts. The surviving end is never reset.
    for(let bay=0;bay<courseOrder.length;bay++){
      const order=courseOrder.indexOf(bay)
      const laid=order<n, raised=full ? order===n-1 : order>=n && order<n+s.load
      const part=order-(full?n-1:n)
      let woven=laid?1:raised?s.wicker?1:sat(g.weave*s.load-part):0
      let stone=laid?1:raised?sat(g.ballast*s.load-part):0
      if(laid && s.storm && g.scour>0) {
        const lost=sat(g.scour*s.lost-(n-1-order))
        woven*=1-lost
        stone*=1-lost
      }
      if(woven===0)continue
      k=seed+2261+bay
      const [a,b]=wallPoint(bay/7),[d,e]=wallPoint((bay+1)/7)
      const u=mix(a,d,woven),v=mix(b,e,woven)
      const height=9+bay*.8
      const fresh=laid?s.cycle-s.courses[order]:0
      poly('#231c15bb',a-9,b,u-10,v,u-14,v+9,a-14,b+11)
      poly('#482b13',a-7,b-height,u-8,v-height,u+10,v-height-8,a+10,b-height-7)
      basket(a+8,b-7,u+7,v-7,height,6)
      basket(a-10,b+3,u-10,v+3,height,6)
      line('#eed390',1.4,a-10,b-height+3,u-10,v-height+3)
      for(let j=0;j<38;j++){
        const f=j/38
        let x=mix(a,d,f)+r(-9,7),y=mix(b,e,f)-height+r(-7,.6)
        if(f<stone)rubble(x,y,r(1.8,4.5),fresh>=3)
      }
      if(stone>0){
        line(fresh>=3?'#7c6038':'#d8ae70',3,a-3,b-height-5,mix(a,d,stone)-3,mix(b,e,stone)-height-5)
        line('#ebc994',1.03,a-4,b-height-6,mix(a,d,stone)-4,mix(b,e,stone)-height-6)
      }
      // Signal cloth marks the end of each delivered run. Surviving
      // sections retain their markers when the water rises.
      if((bay===0||bay===5||bay===3)&&stone>.95) {
        const x=bay===0?u-4:a-6
        const y=(bay===0?v:b)-height
        line('#291e13',1.7,x,y,x-2,y-27)
        line('#ddb472',.65,x+.65,y,x-1,y-28)
        const flutter=2*sin(4.2*t+bay)
        poly(fresh>2?'#7d2e16':'#b33018',x-2,y-27,x+6,y-27+flutter,x+16,y-24-flutter,x+7,y-21+flutter,x-1,y-20)
        line('#e7984f',.91,x-2,y-27,x+6,y-27+flutter)
      }
      if(raised && g.presence>.95 && (s.load||s.wicker)){
        const x=mix(a,u,.63)-4,y=mix(b,v,.63)-height-5
        villager(x,y,.19+bay*.012,part===0?madder:woad,bay<3?1:-1,'dig',false)
      }
      for(let i=0;i<6;i++){
        let f=i/6
        glint(mix(a,u,f)-12,mix(b,v,f)+5+sin(t+i),.52)
      }
    }
  }

  function punt(level,t) {
    // Shallow enough for the punt only along the submerged fence. At
    // low water the arc contracts to the narrow channel behind the cottage.
    const cycle=t*TAU/46
    const reach=39+level*37
    const x=829-reach*cos(cycle), y=383-(x-829)*.32+level*9+sin(cycle)*4.2
    const heading=1
    const oar=sin(t*2.95)*17
    shadow(x-2,y+4,43,6,'#251d15bc',-.19)
    local(x,y,.92,()=>{
      for(let i=0;i<16;i++){
        let n=r(0,1)
        const v=(n+t*.31)%1
        line('#efe0af80',r(.3,1.08),-28-v*28,j(3)+v*5,-23-v*28,j(2)+v*4)
      }
      poly('#211e18',-34,-8,-24,-4,19,-10,35,-20,24,-8,17,-3,-24,1)
      poly('#5d3e21',-32,-8,-14,-13,32,-19,18,-11,-13,-5)
      line('#cc9e66',1.1,-33,-8,-14,-13,32,-19)
      villager(-10,-6,.205,madder,1,'pole')
      villager(13,-12,.17,woad,-1,'dig',true)
      const blade=9-4*cos(t*2.95)
      line('#341c12',1.7,5-oar*.3,-18,10+oar,blade)
      line('#cc9d58',.68,6-oar*.3,-18,11+oar,blade)
      line('#331d0e',2.8,9+oar*.88,blade-6,10+oar,blade)
      line('#9c6538',2.8,-31,-6,-17,-6,18,-11,31,-17)
      line('#e19e59',.8,-31,-8,-19,-7,18,-12,31,-18)
      if(blade>8)glint(10+oar,blade,.46)
    },heading,.018*sin(3.4*t))
  }

  function flock(t,weather,crew) {
    k=seed+787
    for(let i=0;i<22;i++) {
      let x=820+(r(0,304)+t*3)%304,y=105+.00069*(x-956)**2+j(11)
      gull(x,y+3*sin(x*.03+t*.3),r(.064,.15),j(.4),sin(t*3+i),true)
    }
    // The crows tack along the upper margin of the squall.
    for(let [x,y,s,a] of [[542,112,.82,-.39],[605,77,.37,-.1],[629,101,.23,.36],[618,115,.28,-.24],[577,131,.34,.06]]) {
      const phase=t*.096+y*.008
      const u=x+92+120*sin(phase),v=y+23*cos(phase)+sin(t*.64+y)*8
      gull(u,v,s,a+sin(phase)*.18,.84*sin(t*3.9+y)+.19,true)
    }
    let i=0
    for(let [x,y,s,a] of [[1132,275,.52,.19],[1083,281,.34,-.27],[1110,303,.43,.25],[1097,297,.25,.44],[1153,287,.21,.2],[1205,312,.37,.12],[1048,322,.26,-.5],[1128,312,.19,.14],[1187,304,.34,-.6]]){
      i++
      const phase=t*.33+i*.81
      const updraft=crew*(32+11*sin(t*.28+i))+weather*55
      const u=x+46*cos(phase)+7*sin(phase*3)+weather*9*sin(t*2)
      const v=y+17*sin(phase*1.3)-updraft
      gull(u,v,s,a+.42*cos(phase),.2+sin(t*5.2+i)*.91)
    }
  }

  function surf(g,t) {
    k=seed+1421
    for(let i=0;i<338;i++) {
      let x=r(534,1280), y=r(155,794)
      if(y>200&&x<1061 && y<670)continue
      if(y>=670&&x<y+184)continue
      if(x<1185&&y>360&&y<640)continue
      let u=sin(t*r(.51,1.26)+i)
      line(u<0?'#18232140':'#fff2c069',.4+abs(u)*.71,x+u*4,y,x+u*12,y+j(.52))
    }
    for(let i=0;i<128;i++){
      k=seed+491+i*89121
      let a=r(.08,1.47), z=.5+.5*sin(t*2.1+a*24)
      let [x,y]=levee(a,53+j(7)+7*z,31+j(5)-z*7)
      if(z>.25)glint(x,y,.36+z*.46+g.squall*.35)
    }
    // Small, wind-driven wavelets, deflected by the existing piles.
    for(let i=0;i<215;i++){
      const u=r(0,1)
      const phase=(t*.34+roll())%1
      let [x,y]=wallPoint(u)
      const e=26*phase
      x+=9+e*u+j(5)
      y-=e*(1-u)+7*g.tide+j(3)
      const intensity=(.45+.34*g.tide+.2*g.squall)*(1-phase)
      alpha(intensity,()=>line('#fff6dc',r(.7,2.2),x,y,x+r(1,8),y+j(1.62)))
    }
  }

  function procession(frame,t,reduced) {
    const {hours:h,presence:p,ballast}=frame.signals
    const s=frame.state
    // Keep the foreman's team and the horses on the same winding incline.
    const easeJourney=f=>ease(sat(f))
    const march=(x,y,size,hue,dir,pose,cap,phase,active=true)=>{
      villager(x,y,size,hue,dir,pose,cap,!reduced&&active?phase:null)
    }
    const gait=t*3.8
    k=seed+492
    // Maintenance crews waiting at high water gather near the cottages.
    for(let i=0;i<9;i++) {
      k=seed+492+i*137
      let a=4.19+.032*i+p*(.43+.047*i)+j(.014),[x,y]=levee(a,j(5),0)
      march(x,y,.13+r(0,.03),choose([madder,smoke,moss,flax]),h<7.5?1:-1,
            i%2||h>7.5?'walk':'load',i%4===0,gait+i,p>0&&p<1)
    }
    for(let i=0;i<6;i++) {
      k=seed+874+i*281
      let x=560+i*27+j(6),y=294+j(7)
      x+=p*(940+i*7-x)
      y+=p*(258+j(7)-y)
      villager(x,y,r(.15,.21),choose([madder,woad,smoke,flax]),i%2?1:-1,i%3?'dig':'pole',i%3===0)
    }

    // The outward journey ends before the stone is tipped into the cribs.
    const outbound=h<7.65||h>11.68
    const advance=sat((h-1.6)/4.2)
    const home=sat((h-7.85)/3.54)
    const f=easeJourney(advance)-easeJourney(home)
    const a=1.235-.925*f
    let [x,y]=levee(a,-2,1)
    y+=5*sat((a-1.1)/.25)
    const teamSize=.84-.415*f*f
    const tilt=-.152-.386*f**4
    const dir=outbound?1:-1
    const rolling=(f>0 && f<1)
    const turn=reduced?0:26*(easeJourney(advance)+easeJourney(home))
    const pivot=ease(sat((h-7.45)/.40))-ease(sat((h-11.48)/.40))
    const yaw=sin(PI*pivot)
    const facing=cos(PI*pivot)
    const cargo=h<1.6?sat(h/1.6):s.wicker?1-ballast:s.load?1:0
    k=seed+51
    march(x-27*facing*teamSize,y-14*teamSize,teamSize*.93,madder,dir,'pole',false,gait,rolling)
    wagon(x,y,teamSize,tilt,s.cycle%3!==1,dir,turn,cargo,yaw)
    march(x-17*teamSize,y+13*teamSize,teamSize*.78,smoke,dir,'walk',true,gait+1.1,rolling)
    k=seed+208
    for(let [a,b,style,col] of [
      [.153,-1,'walk',madder],[.21,3,'load',smoke],[.278,7,'pole',smoke],
      [.24,-8,'dig',flax],[.51,-12,'load',woad],[.552,5,'walk',madder],
      [.605,1,'load',smoke],[.74,-11,'pole',woad],[.78,12,'walk',flax],
      [.855,16,'yoke',madder],[.827,-14,'pole',flax]
    ]){
      k=seed+10921+Math.round(a*13182)
      const shift=mix(1.403+a*.351,a,p)
      let [u,v]=levee(shift,b,0)
      v+=teamSize*18*sat(1.8-abs(u-x)/(82*teamSize))
      v+=(1-p)*12*sat(shift*6-9)
      const walk=p>0 && p<1
      const fade=(a===.21||a===.24||a===.552||a===.855||a===.78)?p:1
      alpha(fade,()=>march(u,v,.32+shift*.2,col,h<7.5?1:-1,h>7.5?'walk':style,roll()<.26,gait+a*13,walk))
    }
    // A separate party passes baskets to the lip. At high water it retreats
    // far enough for the empty scaffolds to be clearly visible.
    for(const [i,person] of [
      [1120,380,.29,smoke,'pole'],[1144,383,.28,flax,'dig'],[1129,385,.32,madder,'dig'],
      [1097,399,.3,woad,'pole'],[1085,397,.3,flax,'load'],[1114,407,.31,smoke,'dig'],
      [1133,417,.32,madder,'pole'],[1096,422,.34,flax,'walk']
    ].entries()) {
      const [a,b,z,col,pose]=person
      const shift=(1-p)*(.51+i*.056)
      const [u,v]=levee(shift,-11+i%4*5,-1)
      const dx=mix(u,a,sat(1-shift*4.2))
      const dy=mix(v,b,sat(1-shift*4.2))
      const working=p>.95
      const bob=working&&pose==='dig'&&!reduced?sin(t*2.6+i)*1.3:0
      march(dx,dy+bob,z+.14*shift,col,h>7.5?-1:1,working?pose:'walk',i%4===2,gait+i,p>0&&!working)
    }
    // The moment the rubble leaves the cart is also the moment of the splash.
    if(ballast>0 && !reduced){
      for(let i=0;i<11;i++){
        k=seed+501+i*323621
        const q=(ballast*6+i/11)%1
        let u=mix(1077,1114,q)+j(3),v=mix(473,393,q)-14*sin(q*PI)
        rubble(u,v,r(1.4,3.1))
        if(q>.71)glint(u,v,.9)
      }
    }
  }

  function atmosphere(frame,t) {
    const g=frame.signals
    const dusk=(1-g.daylight)
    const storm=g.squall
    const coat=wash(-top,800+bottom,'#101730','#323a4a','#182030')
    alpha(.245*dusk+.23*storm,()=>rect(coat,0,-top,1280,800+top+bottom))
    if(storm>0) {
      alpha(storm,()=>shadow(888,105,771,314,'#2429345f',.07))
      alpha(storm*.42,()=>{
        k=seed+913
        for(let i=0;i<350;i++) {
          let x=(r(0,1280)-t*61)%1280
          if(x<0)x+=1280
          let y=(r(0,812)+t*146)%812
          line('#e6ecee93',.68,x,y,x-5,y+11)
        }
      })
    }
    if(dusk>.15)alpha((dusk-.15)*1.45,()=>{
      for(let [x,y] of [[410,278],[419,280],[424,305],[502,357],[523,361],[390,355],[480,400],[466,401],[701,370],[786,467],[800,466],[342,423],[552,344]]) {
        shadow(x,y,9,9,'#f6943480')
        rect('#ffe385',x-1,y-1.5,2.4,3)
      }
    })
  }

  function canvasTooth() {
    const sample=document.createElement('canvas')
    sample.width=sample.height=256
    const grain=sample.getContext('2d')
    const im=grain.createImageData(256,256)
    k=seed+911
    for(let i=0;i<im.data.length;i+=4) {
      const x=(i>>2)%256,y=(i>>10)
      const v=roll()-.51+.49*(noise(x*.19,y*.32)-.45)
      const light=v>0
      im.data[i]=light?241:29
      im.data[i+1]=light?208:20
      im.data[i+2]=light?165:17
      im.data[i+3]=Math.round(abs(v)*38)
    }
    grain.putImageData(im,0,0)
    return grain.createPattern(sample,'repeat')
  }

  // The glazed landscape is immutable. Moving details share its coordinate
  // system and sample the same keyed pigments on every draw.
  weather()
  shores()
  for(let i=0;i<17;i++)coaster(r(527,1302),r(158,184),r(.10,.27),choose(['#dfc9a2','#8c6650','#d69c6c']),choose([-1,1]))
  coaster(1171,230,.96,'#a65330',-1)
  coaster(1225,216,.68,'#ded4b5')
  coaster(1099,199,.43,'#e8c48e')
  const pond=basinPlate()
  polder()
  earthworks()
  k=seed+32
  dike()
  k=seed+77
  hamlet()
  orchard()
  k=seed+306
  breach()
  k=seed+1925
  banks()
  villagers()
  glass()
  if(extended) upland()
  k=seed+97
  apron()
  k=seed+485
  overlook()
  nearDetail()
  if(extended) connect()
  k=seed+442
  watch()
  if(extended) parapet()
  varnish()
  let tooth=canvasTooth()

  return {
    render(context,frame,reduced) {
      c=context
      c.lineCap='round'
      c.lineJoin='round'
      const g=frame.signals
      const t=reduced?0:g.seconds
      c.imageSmoothingQuality='high'
      c.drawImage(board,0,-top,1280,800+top+bottom)
      c.imageSmoothingQuality='low'
      castOff(g.basin,frame.state.highMark,t)
      repairs(frame,t)
      surf(g,t)
      for(const [x,y,s,body,tip] of [[555,734,1.29,'#c3955f','#e9d6a8'],[473,766,1.09,'#43281a','#785738']]){
        local(x,y,s,()=>{
          const w=sin(t*4.4+x)*(.6+.4*cos(.83*t))
          const end=-51-5*w, high=-48+9*w
          stroke(body,3.4,'M-22 -29 C-38 -24 -38 '+(high-6)+' '+end+' '+high)
          stroke(tip,1.4,'M-24 -30 C-38 -26 -38 '+(high-6)+' '+(end-1)+' '+high)
        })
      }
      k=seed+172
      punt(g.basin,t)
      sails(reduced?0:t*.41+g.wind*.98+.15*sin(.19*t))
      procession(frame,t,reduced)
      flock(t,g.squall,g.presence)
      atmosphere(frame,t)
      rect(tooth,0,-top,1280,800+top+bottom)
    },
    dispose() {
      board.width=board.height=pond.width=pond.height=1
      tooth=c=null
    }
  }
}
