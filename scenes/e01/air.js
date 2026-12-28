import {brush,tint,noise,clamp} from './paint.js'

// Threads of smoke out of the chimney pots, and low vapour over the roofs.
// Scatter each successive wisp along a widening, wind-bent path.
function smoke(b,n,x,y,size,light) {
  const {r,glow,drag}=b
  for(let i=0;i<94;i++) {
    const t=i/94
    const X=x+size*(t**1.54*343 + Math.sin(t*14)*3)
    const Y=y+size*(5-150*(1-(1-t)**3)+17*n(5+t*6,x))
    const w=size*(9+71*t)
    const a=light*(.058+n(t*9,x)*.016)*(1-t)**.85
    glow(X,Y,w*1.63,w*1.44,[50,62,63],a)
    glow(X+4,Y-w*.34,w*1.34,w*1.27,[192,190,162],a*.82)
    for(let j=0;j<31;j++){
      const dx=r(-1,1),dy=r(-1,1)
      const amount=clamp(1-dx*dx-dy*dy)
      drag(tint(j%2===0?[198,194,160]:[41,56,59],0,amount*a),X+dx*w,Y+dy*w,
        r(1,w*.9),r(.8,6),-.6*(1-t))
    }
  }
}

export function cityHaze(c,seed) {
  const b=brush(c,seed^1319)
  const {r,drag,glow,lamp,line,box}=b
  const n=noise(seed^239)
  for(const [x,y,s] of [[225,617,.41],[481,602,.28],[1471,620,.51],[571,642,.63],[874,634,.66]]) {
    smoke(b,n,x,y,s,.69)
  }
  for(let i=0;i<4300;i++){
    const x=r(-6,1600), y=r(477,712)
    const cloud=clamp(.6+n(.009*x,.032*y)+n(.05*x,.1*y)*.27)
    const col = y<555 ? [184,195,169] : [207,181,132]
    const a = r(.01,.075)*cloud
    drag(tint(col,0,a),x,y,r(1,65),r(.8,6.3),r(-.04,.05))
  }
  glow(494,597,536,104,[248,172,77],.16)
  glow(706,648,456,85,[125,152,144],.22)
  // A chain of lamps glimpsed in the streets between houses.
  for(let j=0;j<34;j++){
    const x=r(397,915),y=619+r(-11,13)+Math.sin(x*.032)*8
    const sz=r(.65,1.5)
    lamp(x,y,sz,r(.37,1.23))
    if(j%4===0) line('#e79c4955',1.4,x,y+5,x-2,y+18)
  }
  for(let j=0;j<9;j++){
    const x=567+j*9,y=696+4*Math.sin(.12*x)+j*2
    if(j!==2 && j!==5) {
      box('#ffb54fbe',x,y,2.6,6)
      glow(x,y,18,25,[239,124,31],.29)
    }
  }
}

export function nearHaze(c,seed) {
  const b=brush(c,seed^826)
  const {drag,r,line,glow}=b
  const n=noise(seed^578)
  smoke(b,n,112,438,1.03,1.08)
  smoke(b,n,219,557,.56,.67)
  smoke(b,n,1536,658,.67,.84)
  glow(289,611,284,97,[117,124,107],.15)
  glow(1385,876,213,92,[255,121,42],.067)
  // Light caught on the high edges of the slates.
  for(let j=0;j<893;j++) {
    const x=r(5,463), y=869+x*.15-r(3,89)
    const amber=Math.abs(x-232)<54
    const strength = amber? .47 : .2*clamp((x-18)/337)
    const ink=amber?[255,151,47]:[167,193,174]
    drag(tint(ink,0,strength*r(.02,1)),x,y,r(1,13),r(.52,2.2),r(.07,.24))
  }
  for(let j=0;j<530;j++){
    const x=r(1331,1600), y=986-(x-1331)*.34+r(-19,32)
    if(Math.abs(x-1445)<50) continue
    drag(tint([227,139,55],0,r(.04,.28)),x,y,r(2,21),r(.55,2),r(-.34,-.19))
  }
  // The wet ridge, caught in short dabs.
  for(let j=0;j<120;j++){
    const x=r(-10,399)
    drag('#bebd926e',x,604+x*.383+r(-2,1),r(1,12),r(.3,2.1),.38)
  }
  line('#7c837941',1,47,480,48,453)
}
