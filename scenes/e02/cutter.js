import { paper, ink, lerp, PI } from './block.js'

function sheaf(b) {
  const {r,at,poly,pick,cut,line,oval,path,grad}=b
  at(11,-88,1,()=>{
    poly([-14,69,-12,15,-16,-18,-29,-70,22,-76,18,-34,12,-18,10,21,13,69],grad(-64,65,'#d7a65c','#ab6d33','#493134'),ink,1.4)
    for(let i=0;i<46;i++){
      const x=r(-1,1),y=r(-101,-62)
      const cx=x*26+r(-5,5)
      const col=pick(['#523323','#bb7838','#b47830','#dd9d47','#603822','#80502a'])
      line(x*12,69+r(-6,4),x*11,-19,col,1.25)
      line(x*11,-19,cx,y,col,1.5)
      cut(x*11,-19,cx,y,1.26,pick(['#ffd783','#ffc977','#744431','#2d2328']),r(-1.72,.93))
      cut(x*11,-16,cx+r(-18,9),y+r(0,16),r(.52,1.34),'#e5a74b',r(-5,4))
      if (r()<.45){
        const l=r(7,21)
        cut(cx,y+4,cx+l*.49,y-l,1.6,'#e8b35d',r(-7,-3))
        cut(cx-.6,y,cx+l*.49,y-l,1.2,'#ffdc8c',r(-5,-2))
      }
    }
    for(const y of [-28,21,49]){
      const w=y<0?15:13
      for(let j=0;j<3;j++) {
        line(-w,y+1.7*j,w,y+1.75*j-3,ink,2.6)
        line(-w,y+1.7*j,w,y+1.75*j-3,'#bd8c45',.8)
      }
    }
    path('M10 -29 Q38 0 10 36 M-13 -26 Q-34 -19 -23 48',null,ink,1.65)
  },.78)
}

function kasa(b) {
  const {path,poly,at,oval,cut,line,r,pick,grad}=b
  at(-25,-113,1,()=>{
    // The shadow below the brim hides all but the cheek and nose.
    path('M-15 -2 Q-18 8 -11 15 L-11 21 L5 22 L16 11 Q16 -3 10 -12Z','#191f29',ink,1.5)
    poly([-17,3,-5,4,-7,16,-15,16,-17,11,-20,10],'#c57843','#1e222b',.93)
    line(-16,6,-12,7,ink,1.58)
    line(-13,4,-10,16,'#eabe79',1)
    oval(-2,1,34,5.5,'#291f24',0,'#101e2b',1.2)
    const top=path('M-37 .6 Q-19 -13 -5 -23 L.1 -25 Q10 -18 33 -2 L35 0 Q12 4 -37 .6Z',grad(-25,4,'#eebe6b','#dd9e51','#9a5728'),'#241d21',1.3)
    for(let j=0;j<37;j++){
      const x=r(-34,32)
      cut(-2+r(-1.6,2.1),-23,x,1.2-.001*x*x,r(.37,1.08),pick(['#402322','#664025','#ffe094','#ffca78']),r(-.7,.6))
    }
    path('M-37 0 Q5 2 34 -.8 L35 .8 Q12 5 -37 1Z','#f8c175',ink,.7)
    path('M-28 -8 Q-13 -17 -9 -22 Q-3 -28 1 -26 Q6 -24 7 -21 C0 -22 -1 -16 -8 -17 Q-9 -13 -17 -13Z','#f1e5c8')
    cut(4,-20,32,-2,2.3,'#ffe3ac',.6)
  },-.19)
}

export function cutter(b,job,wind,phase) {
  if(!job)return
  const {at,line,oval,path,poly,cut,pick,r,grad,c}=b
  const {x,y,k,walking,swing,bend,retreat,hand}=job
  const step=Math.sin(swing)*walking
  const lift=Math.cos(swing)*walking
  at(x,y,k,()=>{
    path('M-16 -4 L21 -5 10 1 Q-39 9 -76 17 L-99 11 -72 6 Q-56 10 -16 -4Z','#5e82a5aa')
    cut(-47,5,41,-4,7,'#6784a0',1.8)
    oval(0,0,25,2.2,'#416285')
    if(retreat)c.scale(-1,1)
    const blue='#284666',dark='#121f32',red='#cf3721',lit='#f16032'
    function leg(x,y,theta,k) {
      at(x,y,k,()=>{
        path('M-6 -64 L12 -60 Q6 -36 6 -22 L5 -7 Q10 -2 5 0 L-16 1 Q-22 0 -18 -4 L-7 -9 Q-5 -18 -10 -48Z',dark,'#0d1b2a',1.3)
        poly([-9,-26,6,-29,5,-11,-6,-9],'#845134',ink,1)
        for(let j=0;j<5;j++){
          line(-7,-10-j*3.5,5,-13-j*3.5,'#d09558',1.22)
          line(-7,-15-j*3.4,5,-12-j*3.2,ink,.92)
        }
        line(5,-28,4,-12,'#ffce78',1.1)
        path('M-17 -2 L-4 -1 L6 -3 L8 -.1 Q3 2 -17 1Z','#c58c4f',ink,1)
        line(-3,-8,-10,-2,'#cca360',1.3)
        cut(0,-49,4,-31,2.7,'#456080',2)
      },theta)
    }
    leg(19-17*step,-2-9*Math.max(0,lift),-.20+.255*step,1.04)
    leg(-12+17*step,-7*Math.max(0,-lift),.12-.255*step,1.025)
    c.save()
    c.translate(-2,-11+Math.abs(lift)*2+7*bend)
    c.scale(.955,1)
    c.translate(0,-40)
    c.rotate(-bend*(.33+.05*hand)-.022*lift)
    c.translate(0,40)
    if(job.bundle){
      c.save()
      c.translate(-55*job.swingDown,20*job.swingDown)
      c.rotate(-.49*job.swingDown+.038*step)
      if(job.reclaim){
        // Only a few straight splints are needed when most reeds survive.
        c.translate(2,-19)
        c.scale(.67,.81)
      }
      sheaf(b)
      c.restore()
    }
    // Indigo padded coat, patched with a double line of rice stitches.
    path('M-25 -99 C-10 -114 4 -107 10 -92 L12 -66 Q18 -55 32 -40 C25 -33 -1 -28 -27 -33 Q-23 -44 -25 -53 L-32 -76Z',grad(-95,-29,'#395577','#233f5f','#14243c'),'#0c1826',1.8)
    poly([-4,-63,12,-65,29,-41,17,-39],'#3a5977')
    path('M-26 -54 L-20 -66 L-16 -34 L-25 -35Z','#142136')
    for(let j=0;j<12;j++){
      const x=-25+4.35*j,y=-36-.0027*(x+9)**2
      line(x,y,x+2,y-.35,'#bdc7b5',.74)
      line(x+1,y-2.8,x+3,y-3,'#bbcab9',.74)
    }
    path('M-28 -90 Q-13 -104 3 -96 L20 -74 L-3 -67 L-30 -70Z','#977040',ink,1.2)
    for(let j=0;j<38;j++){
      const x=r(-31,25),y=r(-81,-66)
      cut(-15+x*.52,-95,x,y,r(1,2.4),pick(['#412b2a','#ecb05c','#c0833d','#ffdaa0','#795033']),r(-6,-1))
    }
    // The shoulder rope comes off and the mitten reaches to tie the panel.
    c.save()
    c.translate(-11,-76)
    c.rotate(bend*(.38+.16*hand)+(job.bundle?0:.18*step))
    c.scale(1+.32*bend,1)
    c.translate(11,76)
    path('M-20 -85 C-30 -78 -43 -66 -35 -56 L-16 -59 Q-4 -74 -7 -81Z',blue,dark,1.7)
    path('M-36 -57 Q-29 -49 -20 -64 L-17 -78 L-28 -81 Q-32 -70 -36 -57Z',dark,dark,1.9)
    poly([-35,-60,-29,-67,-26,-75,-21,-75,-26,-59],blue)
    line(-28,-75,-19,-72,'#b1b6a9',1.1)
    path('M-28 -76 Q-30 -81 -26 -86 L-20 -87 L-20 -84 Q-14 -85 -18 -79 L-20 -75Z','#33242a',ink,1.25)
    c.restore()
    if(bend>0){
      // Lay a binding loop over the top cord. The hand and the end
      // of the loose rope travel together as the knot is pulled tight.
      const u=-26-bend*(43+5*hand),v=-62-bend*(19+7*hand)
      const rope=new Path2D()
      rope.moveTo(u,v)
      rope.quadraticCurveTo(u-7,v+18,u+4,v+30+4*hand)
      rope.quadraticCurveTo(u+8,v+26,u+13,v+6)
      c.save()
      c.globalAlpha=bend
      path(rope,null,'#452b20',1.75)
      path(rope,null,'#db9f51',.71)
      line(-28,-61,u+6,v+2,dark,13)
      line(-27,-63,u+7,v,blue,7)
      line(u+9,v-4,u+7,v+6,'#d9d7b5',1.42)
      oval(u,v,7,5,'#32232b',-.36,ink,1)
      c.restore()
    }
    if(job.bundle) {
      path('M-24 -82 Q-16 -99 -1 -100 Q4 -98 8 -104',null,'#3a2426',4)
      path('M-24 -82 Q-16 -99 -1 -100 Q4 -98 8 -104',null,'#edbe70',1.92)
    }
    // A strip of vermilion cotton takes the full wind off the sea.
    c.save()
    c.translate(-6,-100)
    if(retreat){
      c.scale(-1,1)
      c.translate(-16,-3)
    }
    c.rotate(.08*Math.sin(phase*2)-wind*.15+bend*.28)
    c.translate(6,100)
    path('M-10 -102 C15 -116 27 -100 43 -105 S71 -100 81 -106 Q67 -97 58 -99 L67 -96 Q46 -100 39 -96 C20 -91 12 -108 -8 -94Z',red,'#62212a',.92)
    path('M-8 -101 C18 -107 34 -85 67 -90 Q49 -80 18 -92 L-7 -94Z','#a92d24','#572329',.93)
    cut(14,-104,49,-101,3.3,lit,2)
    c.restore()
    kasa(b)
    path('M-38 -94 C-33 -94 -14 -103 -12 -105 Q-4 -111 1 -105 L-1 -98 Q-16 -96 -26 -88 Q-39 -85 -38 -94Z',red,'#52202b',1.12)
    cut(-35,-91,-1,-104,2.45,lit,2.8)
    poly([-39,-95,-33,-90,-27,-94,-36,-92],'#f88447')
    b.c.restore()
    oval(-14+17*step,.5,12,1.45,'#dce0d1')
  })
}
