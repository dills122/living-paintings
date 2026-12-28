import {HOUR} from '../../engine/living-timeline.js'
import {tau} from './paint.js'
import {ramp} from './workbasket.js'

const {sin,cos,max,min}=Math
const blend=(a,b,t)=>a+(b-a)*t
const rgb=(r,g,b)=>'rgb('+r+','+g+','+b+')'

function weather(frame,reduced){
  const {air,waft,breeze,shade,daylight,cloud,hour}=frame.signals
  const wind=reduced ? .35 : .48+.28*sin(air*tau)+.12*cos(waft*tau)+.2*(breeze-.5)
  const sun=sin((hour-12)*tau/24)
  const fleck=reduced ? .35:.4+.28*cos(waft*tau+.23)+.22*shade
  const clear=daylight*(1-cloud*.58)
  return {wind,sun,fleck,clear}
}

// A free panel of voile, with the cut edge, pulled threads, hem and
// shadow sharing the wind. The bottom lags behind the top of each fold.
export function air(p,frame,reduced){
  const {c,F,S,E,L,group,clip,stain,dash}=p
  const {wind,fleck}=weather(frame,reduced)
  const {air,waft}=frame.signals
  const ripple=reduced?0:sin(air*tau-1.8)*9+cos(waft*tau+.2)*8
  // Last bough outside the sash. New leaves turn their brighter faces
  // into view before the moving shade reaches the machine.
  clip('M173 38 L244 28 L244 305 L193 312 Q143 191 173 38',()=>{
    const endX=205+19*wind+ripple*.32,endY=127+21*fleck
    const twig=new Path2D()
    twig.moveTo(259,55)
    twig.quadraticCurveTo(199+35*wind,79,endX,endY)
    twig.quadraticCurveTo(endX-26,178+fleck*19,153+19*wind,194)
    S(twig,'#7f6c3f8e',2.3)
    for(let j=0;j<23;j++){
      const t=j/23,a=2.3*j
      const xx=endX+22*cos(a)+19-44*t+ripple*.39*t
      const yy=endY+45*sin(t*3.6-1.43)+9*cos(a*2)
      E(xx,yy,9+4*cos(a),4+1.9*wind,j%3?'#42724279':'#c5ac41b0',a*.27+wind*.78)
      E(xx-2,yy-2,5+sin(a)*3,1.9,j%4?'#f9de737e':'#f8fcbaa1',a*.27+wind*.78)
    }
  })
  const x=151+89*wind
  const edge=x+7+ripple
  const curve=new Path2D()
  curve.moveTo(181,-330)
  curve.bezierCurveTo(157,-23,154+wind*46,43,165+wind*28,96)
  curve.bezierCurveTo(151+wind*26,171,133+wind*70,215,x-12,269)
  curve.bezierCurveTo(x+6,323,edge+30,358,edge,405-30*wind)
  curve.quadraticCurveTo(edge-25,432-28*wind,edge-53,405-8*wind)
  curve.quadraticCurveTo(126,418,89,430)
  curve.lineTo(94,-340)
  curve.closePath()
  const hem=405-30*wind
  // A warm translucent half-tone with the light concentrated at the edges.
  clip('M10 -460 H307 V405 Q258 376 164 429 L10 387Z',()=>{
    F(curve,L(103,230,x+15,211,'#ffefb000','#f6dd9b48','#fffcd479','#b0996e59','#ffefb9b8'))
    clip(curve,()=>{
      for(let i=0;i<10;i++){
        const a=i*2.3
        const fold=new Path2D()
        fold.moveTo(142+a,-112)
        fold.bezierCurveTo(186+a,110,89+wind*59+a,135,x-33+a,300)
        fold.quadraticCurveTo(edge+a+7,392,edge+a-53,426)
        S(fold,i===5?'#8a86683d':'#fff7c850',i===5?7:1.6)
      }
      for(let j=0;j<2;j++){
        const hemline=new Path2D()
        hemline.moveTo(128,385-j*6)
        hemline.quadraticCurveTo(edge-68,391-j*4,edge-54,hem-10-j*6)
        hemline.quadraticCurveTo(edge-29,hem+4-j*7,edge+12,hem-21-j*6)
        if(j===0) S(hemline,'#fffbcbbc',3.3)
        else dash(hemline,'#f9edb9c2',5.3,[3,6])
      }
      for(let i=0;i<5;i++){
        const q=i/4
        E(edge-47+q*48,hem-27+6*sin(q*3.4),3.8,3,'#ad895d65',.25,'#fff2b984',1.8)
      }
    })
    const selvedge=new Path2D()
    selvedge.moveTo(165+wind*28,96)
    selvedge.bezierCurveTo(151+wind*26,171,133+wind*70,215,x-12,269)
    selvedge.bezierCurveTo(x+6,323,edge+30,358,edge,hem)
    selvedge.quadraticCurveTo(edge-25,432-28*wind,edge-53,405-8*wind)
    S(selvedge,'#fffbbe84',3.1)
    dash(selvedge,'#fffccc7a',1.2,[11,4])
    stain(x-13,299,46,126,'#ffe0a243',-.41)
  })
  stain(166+wind*68,417,101,18,'#674e3d4f',.17)
  stain(233+wind*72,198+fleck*42,46,219,'#785b4233',-.06)
}

// Cool silver on the window side. The amber light falls off quickly
// at the presser foot, spilling a little on the quilt and the chair.
function illumination(p,frame,sewing,view){
  const {group,c,G,L,rect,stain}=p
  const {hour,lamp,morning,daylight,cloud}=frame.signals
  const {x,y,w,h}=view
  const blue=1-daylight
  const dusk=ramp(15,18.1,hour)*(1-ramp(18.5,20.4,hour))
  const flame=lamp*(1-sewing.handling*.42)
  const shadow=.09*cloud
  const red=blend(248,89,blue)-24*morning+11*dusk
  const green=blend(253,116,blue)-13*dusk
  const deep=blend(253,186,blue)-20*dusk
  group(()=>{
    c.globalCompositeOperation='multiply'
    const near=rgb(blend(red,255,flame),blend(green,241,flame),blend(deep,181,flame))
    const mid=rgb(blend(red,233,flame*.76),blend(green,168,flame*.72),blend(deep,103,flame*.72))
    const outside=rgb(red*(1-shadow),green*(1-shadow),deep*(1-shadow))
    const far=rgb(red*(1-shadow-blue*.22),green*(1-shadow-blue*.29),deep*(1-shadow-blue*.20))
    rect(x,y,w,h,G(428,485,802,[0,near],[.17,near],[.43,mid],[.68,outside],[1,far]))
    // Window glass stays blue when the work light comes on.
    if(flame>0){
      c.globalAlpha=.76*flame
      stain(99,90,271,406,'#3458b3e0',.085)
      stain(128,204,193,305,'#3e79c2d8')
    }
  })
  group(()=>{
    c.globalCompositeOperation='screen'
    c.globalAlpha=morning
    stain(232,220,750,821,'#cbeaff22')
    stain(463,551,505,270,'#fffcc420',.28)
    stain(1043,216,282,219,'#ffdc9f30')
    c.globalAlpha=dusk
    stain(338,236,517,568,'#f9642027')
    stain(804,494,580,385,'#e9502b19')
    c.globalAlpha=flame
    stain(385,430,214,266,'#ffaf3b35',.18)
    stain(424,496,360,137,'#fd9b3122',.29)
    stain(451,517,155,89,'#ffef9a21',.34)
    stain(839,365,108,263,'#f3883b26',-.02)
    stain(1057,532,279,269,'#f9793024',-.36)
    stain(825,358,200,329,'#fa822019')
    stain(1034,509,225,157,'#ff803c1c')
    c.globalAlpha=blue
    stain(1097,270,304,120,'#8576b327',.2)
    stain(548,641,360,202,'#b089ce1b')
    stain(158,133,248,405,'#68b0ff32')
    stain(1116,307,164,184,'#4b83e422')
    const moon=hour>12 ? hour-24 : hour
    if(lamp<1){
      c.globalAlpha=blue*(1-lamp)
      stain(363+37*moon,531,462,109,'#8ec9ff61',.37)
      stain(305+52*moon,505,260,49,'#e9f4ff38',.32)
      stain(322+48*moon,232,204,470,'#b396df26',-.6)
      stain(857+27*moon,686,362,75,'#769be82a',.38)
    }
    stain(500+16*moon,195,504,103,'#70baf126',.3)
  })
  if(sewing.handling){
    group(()=>{
      c.globalAlpha=sewing.handling
      stain(1137,361,227,298,'#25172b98',.3)
      stain(748,496,509,145,'#160f208b',-.35)
    })
  }
}

function dapple(p,frame,field,reduced){
  const {c,group,R,stain,E,pick,L,F,S}=p
  const {hour,lamp,daylight}=frame.signals
  const {wind,clear,fleck,sun}=field
  const shift=wind*139+sun*94
  // A long, soft-edged strip of shade from the curtain crosses the
  // falling quilt. The same fold interrupts the light on the rear wall.
  group(()=>{
    c.globalAlpha=.27+.57*clear
    stain(72+shift,524,78,317,'#221c4f55',-1.17)
    stain(-50+shift,603,94,406,'#32335644',-1.21)
    stain(483+shift,57,117,421,'#21394736',-.87)
    c.globalCompositeOperation='screen'
    stain(211+shift,503,58,281,'#ffdc8049',-1.17)
    stain(164+shift,499,43,290,'#fff3cd35',-1.16)
    stain(611+shift,26,51,312,'#f7dd754b',-.87)
    stain(242+shift,636,53,199,'#ffda712c',-1.14)
  })
  // Dabs of sun pass across the plaster at the speed of the pear branches.
  group(()=>{
    c.globalCompositeOperation='screen'
    c.globalAlpha=.82*clear
    for(let j=0;j<30;j++){
      const x=R(337,799)+93*sun+wind*54,y=R(-113,131)+49*sun+fleck*14
      stain(x,y,R(9,27),R(8,23),pick(['#fff4a13b','#f2d4815f','#ffd97738']),R(-.5,.9))
    }
    for(let j=0;j<23;j++){
      const x=R(165,565)+131*sun+wind*61,y=R(414,520)+.23*(x-192)+fleck*23
      stain(x,y,R(8,29),R(3,10),pick(['#eac8524b','#f7d87a46','#ffde5d38']),R(.1,.59))
    }
  })
  // Loose lint. A moving mote catches the light only while in a shaft.
  if(!reduced){
    const t=frame.time/HOUR
    group(()=>{
      c.globalCompositeOperation='screen'
      for(let j=0;j<92;j++){
        const u=R(0,tau),v=R(0,tau)
        const x=R(91,860)+47*sin(u+t*.63)+27*wind
        const y=R(16,552)+40*cos(v+t*.91)+7*sin(t*2.89+u)
        const beam=max(0,1-Math.abs(x-(shift+185+y*.42))/241)
        const halo=max(0,1-Math.hypot(x-426,y-395)/342)
        const factor=.53+.47*sin(u+v+t*2.78)
        c.globalAlpha=min(.85,(.11+.64*beam+.68*halo*lamp)*factor)
        E(x,y,R(.42,1.95),R(.38,1.4),'#ffedb0',u)
      }
    })
  }
}

export function light(p,frame,reduced,sewing,view){
  const field=weather(frame,reduced)
  illumination(p,frame,sewing,view)
  dapple(p,frame,field,reduced)
  const {stain,S,E,group,c}=p
  const {lamp,daylight,hour}=frame.signals
  const {wind,fleck}=field
  // Reflected light on the needle, thread, pearl, scissors and wheel.
  group(()=>{
    c.globalCompositeOperation='screen'
    c.globalAlpha=.34+.25*lamp+.22*daylight
    stain(375,451,29,13,'#ffe9a94e')
    stain(632,166,31,11,'#efc47063')
    stain(499+wind*133,227+wind*10,55,4,'#ffff9f6d',.12)
    stain(983+fleck*64,642,26,14,'#fbd07781',-.16)
    stain(994+wind*72,513,64,57,'#ed824b31')
    const a=-2+1.52*wind
    stain(835+68*cos(a),319+108*sin(a)-39*cos(a),23,12,'#ffe58a83',a)
    if(frame.state.sleeve==='quilt'){
      stain(485,666,21,17,'#fff09559')
      E(480,662,3.8,1.9,'#fffacc',-.5)
    } else if(frame.state.sleeve==='dress'){
      stain(1175,436,19,14,'#fffba489')
      E(1172,434,3,2,'#fffdd9',-.5)
    }
  })
}
