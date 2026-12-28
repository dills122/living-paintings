import {noise} from './paint.js'

function shore(x) {
  if(x<390) return 422
  if(x<540) return 422+(x-390)*.213
  if(x<730) return 454+(x-540)*.054
  if(x<924) return 464-(x-730)*.033
  return Math.min(475,457+(x-924)*.036)
}

export function foot(p) {
  const {fill, grad, oval, rand, line} = p
  fill('M378 424 L428 428 L507 435 L566 433 L607 440 L728 449 L857 448 L931 440 L1053 448 L1280 446 L1577 461 L2000 445 L2000 500 L440 490 L433 441Z',
    grad(366,430,899,444,'#4d72a4','#132d67','#061542','#081744'))
  const r=rand('shelf shadow')
  for (let i=0; i<620; i++) {
    const x=373+1250*r()
    const y=shore(x)-2-r()**2*16
    const w=2+r()**3*23
    const color=x<537?'#87c5da':'#3d88be'
    oval(x,y,w,r()*1.35+.34,color,.06+r()**2*.29,-.03)
    if(r()>.75)line(`M${x} ${y}l${r()*16} -1`,'#8cb4d8',r()*1.3,.55)
  }
}

// Reflect each vertical at its own foot. The intervals between wavelets
// lengthen rapidly nearer the shingle. Broad, calmer lanes cross the current.
export function water(p,box) {
  const {ctx,rand,fill,line,grad,rect} = p
  const {left,top,width,height} = box
  const n = noise(rand('crosswind'))
  const image = ctx.getImageData(0,0,width,height)
  const a=image.data
  const source=a.slice(0,(485-top)*width*4)
  for(let i=0;i<width;i++){
    const x=i+left
    const base=shore(x)+1.4*n(x/16,7)+2*n(x/38,14)
    for(let j=Math.floor(base)-top;j<height;j++){
      const y=top+j, t=(y-base)
      const d=Math.max(.001,t/330)
      const h=y+x*.016
      const b=n(x*.014,h*.37) + n(x*.031,h*.78)*.56
      const v=n(x*.007,h*.226)
      const m=n(x*.004,h*.038)
      const s= Math.max(.16,Math.min(1,Math.abs(m)*1.35+.34))
      const u=(b+v*.64)*s
      const X=Math.min(width-1,Math.max(0,Math.round(i+(.6+16*d)*u+m*d*24)))
      const Y=Math.min(Math.floor(base)-top-2,Math.max(0,Math.floor(base-t*1.08+(3+55*d)*u+21*d*m-top)))
      let t0=(Y*width+X)*4
      // Some small inlets recede above the nominal shore curve.
      while(t0>=4*width && !source[t0+2]) t0-=4*width
      const t1=(j*width+i)*4
      const f=Math.max(.04,.79-d*.52+u*.053)
      const shine=(v*.5+u)*(.25+d)*14
      a[t1] = source[t0]*f*.97 + 10*(1-f)+shine*.53
      a[t1+1] = source[t0+1]*f + (51-Math.min(1,d)*18)*(1-f)+shine*.8
      a[t1+2] = source[t0+2]*f + (100-Math.min(1,d)*40)*(1-f)+shine
      a[t1+3]=255
    }
  }
  ctx.putImageData(image,0,0)
  rect(-708,457,2800,707,grad(0,457,0,1020,'#05366c00','#02143269','#030b20bd'))
  fill('M-370 464 Q153 437 430 434 L364 437 L509 438 Q180 444 -370 464Z','#f8c89f',.36)
  fill('M-140 533 Q223 479 539 468 L506 472 L733 471 Q367 479 34 524Z',
    grad(170,509,632,483,'#de98a77c','#f8bc9e','#b9d4dd33'),.6)
  fill('M403 550 C602 507 1110 459 1545 499 Q1195 490 1066 497 Q727 501 403 550Z',
    grad(403,550,1210,475,'#e1d8d744','#97ccec','#5691c800'),.32)
  fill('M228 647 Q624 555 1038 538 L948 551 L1102 542 Q628 580 283 639Z','#6caecb',.17)
  fill('M532 634 Q1109 531 1769 535 L1644 541 L1720 544 Q1231 541 824 597Z','#87c5d7',.16)
  fill('M375 706 Q693 644 1119 626 Q813 647 438 701Z','#94bdcf',.21)
  const r=rand('trailing edges')
  for(let i=0;i<1870;i++){
    let x=r()*2100-395
    const d=r()**1.9, y=shore(x)+2+d*320
    const l=1.4+r()**3*(33+75*d)
    const v=r()*.7-.3
    const tone= x<460 && y<515 ? '#ffdab0' : x>780?'#82bde1':'#b4e8e8'
    line(`M${x} ${y}q${l*.59} ${v+1.3*d} ${l} ${v-.2*d}`,r()>.48?tone:'#05173d',.32+r()**2*(.66+d*.91),(.068+r()**3*.51)*(1-d*.5))
  }
}

// A few shards in the lee. A dark underside and a broken echo distinguish
// small floating ice from the white glints on open water.
export function floe(p, x,y,scale,flip=1) {
  const {fill,grad,line,move,oval} = p
  move(x,y,scale*flip,scale,()=>{
    oval(2,1,58,2,'#061536',.85)
    fill('M-40 0 L-26 10 L-20 10 L-21 17 L9 16 L25 7 L17 7 L45 1Z','#66add3',.4)
    line('M-38 6 L4 6 L9 5 L54 4','#06285b',1.9,.7)
    line('M-22 12 L19 10','#072c61',2,.7)
    fill('M-45 -1 L-38 -6 L-27 -7 L-24 -12 L-10 -14 L-4 -21 L7 -25 L13 -21 L16 -15 L21 -13 L26 -5 L36 -6 L45 -2 L42 0 L4 2Z',
      grad(2,-25,5,0,'#fff0d1','#89d1e2','#3281bd'))
    fill('M5 -24 L7 -25 L13 -21 L16 -15 L21 -13 L26 -5 L36 -6 L45 -2 L39 0 L21 2 L11 -1 L1 -1 L4 -8 L-2 -12Z','#22519a')
    fill('M5 -24 L-1 -12 L-10 -9 L-18 -9 L-26 -4 L-38 -6 L-27 -7 L-24 -12 L-10 -14 L-4 -21Z','#ffebc7',.94)
    line('M-41 0 L-6 1 L2 2 L24 2','#8adbe6',1.6)
  })
}

export function brash(p) {
  const {rand,oval} = p
  const r=rand('ice fields')
  for(let i=0;i<136;i++){
    const x=180+(r()**.69)*1240
    const y=shore(x)+r()**3*55+1
    const s=(.8+r()**3*3.2)*(1+(y-460)/83)
    p.move(x,y,s*(r()*.7+.68),s,()=>{
      oval(.5,.18,3,.31,'#03113a',.88)
      p.fill('M-2 0 L-1.1 -.36 L-.29 -.49 L0 -.92 L.9 -.64 L1.3 -.14 L2 0Z',r()>.71?'#fff2ca':'#b7ebf9',.88)
      p.fill('M0 -.92 L.9 -.64 L1.3 -.14 L2 0 L.4 0Z','#4279ad')
      p.line('M-2 .5 L.9 .5','#9ad4f7',.21,.45)
    })
  }
}

export function pack(p) {
  const {oval,line}=p
  floe(p,430,450,.15)
  floe(p,507,477,.28,-1)
  floe(p,977,478,.42)
  floe(p,1024,482,.18,-1)
  p.move(226,470,1.22,.65,()=>floe(p,0,0,.27))
  p.move(394,528,1,1,()=>{
    oval(1,1,40,1.3,'#051a47')
    p.fill('M-31 -1 L-27 -4 L-20 -5 L-13 -12 L-10 -12 L-8 -21 L-3 -19 L6 -9 L16 -10 L19 -6 L28 -5 L31 -1 L18 1 L-8 1Z',
      p.grad(-14,-14,-8,0,'#fff0ca','#9adfe5','#407eb9'))
    p.fill('M-8 -21 L-3 -19 L6 -9 L16 -10 L19 -6 L28 -5 L31 -1 L2 -2 L-4 -6 L-3 -10Z','#295798')
    p.fill('M-8 -21 L-7 -14 L-16 -6 L-23 -5 L-13 -12 L-10 -12Z','#fff5d3')
    p.fill('M-22 2 L23 2 L10 7 L-13 8 L-10 11 L2 14 L-17 15 L-13 10 L-25 6Z','#71b6d3',.67)
    line('M-34 6 L18 4','#203264',1.6,.71)
    line('M-24 10 L6 9','#426ca1',1)
  })
  floe(p,351,531,.2,-1)
  p.move(826,510,1.5,.75,()=>floe(p,0,0,.34))
  p.move(737,594,1.5,.61,()=>floe(p,0,0,.29,-1))
  p.move(1096,567,1,1,()=>{
    oval(-8,2,107,3.2,'#061634')
    p.fill('M-84 -1 L-76 -6 L-62 -6 L-49 -13 L-34 -12 L-28 -18 L-25 -33 L-11 -30 L2 -22 L12 -22 L27 -16 L53 -11 L56 -7 L75 -5 L81 1 L32 0 L-10 4Z',
      p.grad(-10,-30,-16,4,'#e0f5eb','#7ac7de','#2277b4'))
    p.fill('M-25 -33 L-10 -30 L2 -22 L12 -22 L27 -16 L53 -11 L56 -7 L75 -5 L81 1 L32 0 L-10 4 L-15 -10 L-12 -16Z',
      p.grad(0,-22,2,2,'#6199cf','#134383','#142a66'))
    p.fill('M-79 -5 L-55 -7 L-49 -13 L-34 -12 L-28 -18 L-25 -33 L-19 -23 L-18 -18 L-29 -10 L-45 -10 L-47 -8Z','#fff2d5')
    p.fill('M-10 -28 L1 -20 L12 -21 L18 -16 L6 -17 L16 -6 L-1 -16Z','#9bc6e0',.8)
    p.fill('M-67 4 L-41 10 L-25 9 L-32 15 L-18 19 L-27 24 L-11 26 L1 20 L-10 18 L14 17 L22 14 L10 11 L27 8 L45 7 L72 4Z',
      p.grad(-35,11,-10,16,'#3884b3','#5c9ecb','#12366d'),.55)
    line('M-92 5 L-44 6 L8 4 L26 5 L109 4','#66a6cc',1.2,.7)
    line('M-61 12 L-4 11 L48 10','#07205c',1.65,.91)
    line('M-49 21 L1 19','#4284b5',1.7)
  })
  floe(p,984,563,.36)
  floe(p,1195,590,.34)
  line('M967 575 L1121 572 L1144 573','#7bbde4',1.25,.66)
}
