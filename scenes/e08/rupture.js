import { tooth } from './ice.js'

// These two faces meet along a single surveyed seam. The water gets the
// western half of this contour, complete with the little notch at its tip.
export const seam='M668 97 L656 132 L660 144 L643 183 L645 193 L653 221 L649 247 L630 264 L624 287 L595 311 L602 323 L600 342 L625 364 L629 389 L613 410 L614 431 L631 456'
export const slab=tooth.slice(0,tooth.indexOf(' Q674'))+' L668 97'+seam.slice(7)+' L597 455 L520 454Z'
const newEdge='M479 441 L491 378 L499 345 L526 317 L541 293 L557 251 L570 261 L599 233 L604 200 L622 182 L625 158 L636 156 L651 122 L668 97'
export const bank=newEdge+' L691 124 L1120 118 L1113 485 L479 480Z'

export function exposed(p, stroke) {
  const {fill,line,grad,clip,rand}=p
  const fault=newEdge+seam.slice(7)+' L505 456Z'
  if (stroke) {
    line(newEdge,grad(500,410,630,176,'#5298c6','#b8efe5','#fff4cf'),2.1,.88)
    line(seam,'#113870',2,.54)
    for(const mark of [
      'M670 113 L651 153 L644 188 L646 205 L643 237 L624 259 L620 289 L604 304',
      'M641 157 L630 176 L630 199 L622 214 L622 234 L605 256',
      'M610 213 L608 229 L604 246 L580 278 L579 295 L572 304 L556 341',
      'M549 292 L540 330 L525 346 L517 375 L516 397',
      'M584 328 L594 338 L589 351 L613 376 L618 397 L605 411'
    ]) line(mark,'#baf6e7',1.17,.81)
    return
  }
  fill(fault,grad(642,142,584,430,'#f2f4d2','#95f2df','#27c6d5','#1074ba','#193779'))
  clip(fault,()=>{
    fill('M668 97 L704 135 L648 262 L582 323 L600 288 L599 272 L617 241 L627 212 L634 212 L633 191 L648 167Z',
      grad(630,151,659,216,'#cef7e6','#46d8dd','#208fc6'))
    fill('M670 103 L654 146 L637 170 L626 204 L598 238 L612 176Z','#fbf4ce')
    fill('M572 286 L594 254 L601 235 L618 217 L612 246 L598 258 L594 277 L557 340Z','#d4ffea',.8)
    fill('M548 317 L564 274 L601 225 L562 266 L528 317 L523 345Z','#54b9d5')
    fill('M572 312 L581 310 L586 320 L599 297 L618 308 L636 389 L599 367 L583 349 L555 360 L537 377Z','#1787ba')
    fill('M555 450 L564 403 L552 377 L536 376 L555 359 L581 356 L595 376 L605 420 L599 445Z','#085297')
    fill('M493 439 L544 398 L554 380 L568 373 L587 382 L595 402 L571 394 L565 417 L552 439Z','#073473')
    fill('M522 343 L543 326 L557 285 L539 314 L517 332 L508 367 L509 404Z','#74e5db')
    const r=rand('lens of air')
    for(let i=0;i<215;i++){
      const x=499+r()*172,y=109+r()*290
      const h=14+r()*59
      line(`M${x} ${y} q${(r()-.89)*h*.52} ${h*.7} ${(r()-.76)*h*.36} ${h}`,
        r()>.4?'#d2fff6':'#042467',.4+r()**3*5,r()*.28)
    }
  })
}

export const profiles=[
  'M-51 14 L-32 -11 L-29 -25 L-32 -48 L-22 -56 L-10 -94 L3 -90 L15 -62 L24 -54 L22 -30 L39 -6 L64 10',
  'M-63 2 L-46 -31 L-29 -34 L-6 -47 L21 -46 L27 -40 L49 -41 L53 -24 L65 -13 L67 7',
  'M-60 4 L-55 -17 L-41 -19 L-35 -64 L-18 -67 L-6 -62 L1 -65 L19 -54 L34 -22 L58 -13 L66 12',
  'M-53 4 L-55 -12 L-41 -18 L-20 -58 L-16 -57 L-9 -44 L0 -42 L19 -72 L29 -65 L32 -40 L43 -33 L54 12'
]

export function openCrack(p, front, progress) {
  if (!progress) return
  const {ctx,line} = p
  ctx.save()
  if(!front.id){
    ctx.setLineDash([progress*440,550])
    line(seam,'#ddfff2',3+progress*4,.74)
    line(seam,'#0b2350',.8+progress*4,.93)
    ctx.setLineDash([])
    for(const cut of ['M642 182 L617 168 L596 169 L563 158','M649 245 L671 251 L686 284','M595 311 L569 334 L539 332 L518 361']) {
      line(cut,'#082768',1.4,progress)
    }
  } else {
    const [x,y]=front.origin
    ctx.translate(x,y-24)
    ctx.scale(front.size,front.size)
    const d=profiles[front.variant]
    p.fill(d+' L52 49 L-52 49Z',p.grad(-21,-68,23,4,'#8ccada','#10256d'),progress*.72)
    ctx.setLineDash([progress*288,310])
    line(d,'#7aedec',2+3*progress,.82)
    line(d,'#041d56',1.7*progress,.97)
  }
  ctx.restore()
}
